/**
 * produtos.ts — Router tRPC de produtos
 * Localização: server/routers/produtos.ts
 *
 * No frontend, as chamadas ficam:
 *   trpc.produtos.listar.useQuery({ categoria: "seruns" })
 *   trpc.produtos.buscarPorSlug.useQuery({ slug: "serum-ghk-cu" })
 *   trpc.produtos.criar.useMutation()
 *   trpc.produtos.atualizar.useMutation()
 */

import { TRPCError } from "@trpc/server";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db";
import { produtos, itensKit, leads } from "../../shared/schema";
import { CATEGORIAS_VALIDAS } from "../../shared/const";
import { enviarEmail, emailNovoProduto } from "../lib/email";
import { publicProcedure, adminProcedure, router } from "../_core/trpc";

const categoriaSchema = z.enum(CATEGORIAS_VALIDAS);

export const produtosRouter = router({
  // ── Admin — lista tudo, inclusive os ocultos ────────────────
  listarTodos: adminProcedure.query(() => db.query.produtos.findMany()),

  // ── Listar produtos (com filtro opcional de categoria) ──────
  listar: publicProcedure
    .input(z.object({ categoria: categoriaSchema.optional() }).optional())
    .query(async ({ input }) => {
      const categoria = input?.categoria;

      return db.query.produtos.findMany({
        // Produto inativo nunca aparece na vitrine, com ou sem filtro
        where: categoria
          ? and(eq(produtos.categoria, categoria), eq(produtos.ativo, true))
          : eq(produtos.ativo, true),
        orderBy: asc(produtos.id), // ordem de cadastro = ordem da rotina
      });
    }),

  // ── Buscar um produto pelo slug ──────────────────────────────
  buscarPorSlug: publicProcedure
    .input(z.object({ slug: z.string().min(1) }))
    .query(async ({ input }) => {
      const produto = await db.query.produtos.findFirst({
        where: eq(produtos.slug, input.slug),
      });

      if (!produto) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Produto não encontrado",
        });
      }

      if (produto.ehKit) {
        const itens = await db.query.itensKit.findMany({
          where: eq(itensKit.kitId, produto.id),
          with: { produto: true },
        });
        return { ...produto, itensDoKit: itens };
      }

      return produto;
    }),

  // ── Criar produto (admin) ────────────────────────────────────
  criar: adminProcedure
    .input(
      z.object({
        nome: z.string().min(1),
        slug: z.string().min(1),
        categoria: categoriaSchema,
        descricao: z.string().optional(),
        precoBase: z.string(),
        precoSobConsulta: z.boolean().default(false),
        controlarEstoque: z.boolean().default(false),
        estoque: z.number().int().min(0).default(0),
        ehKit: z.boolean().default(false),
        conteudo: z.string().max(20).nullable().optional(),
        ativos: z.array(z.string()).default([]),
        modoDeUso: z.string().nullable().optional(),
        composicao: z.string().nullable().optional(),
        advertencias: z.string().nullable().optional(),
        processoAnvisa: z.string().max(60).nullable().optional(),
        imagens: z.array(z.string()).default([]),
        ativo: z.boolean().default(true),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const [novo] = await db.insert(produtos).values(input).returning();
        return novo;
      } catch (erro) {
        console.error("Erro ao criar produto:", erro);
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Não foi possível criar o produto. Verifique os dados enviados.",
        });
      }
    }),

  // ── Atualizar produto (admin) ────────────────────────────────
  atualizar: adminProcedure
    .input(
      z.object({
        id: z.number().int(),
        dados: z.record(z.string(), z.unknown()),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const [atualizado] = await db
          .update(produtos)
          .set({ ...input.dados, atualizadoEm: new Date() })
          .where(eq(produtos.id, input.id))
          .returning();

        if (!atualizado) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Produto não encontrado" });
        }
        return atualizado;
      } catch (erro) {
        if (erro instanceof TRPCError) throw erro;
        console.error(`Erro ao atualizar produto ${input.id}:`, erro);
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Não foi possível atualizar o produto. Verifique os dados enviados.",
        });
      }
    }),

  // ── Avisar assinantes da newsletter sobre um produto (manual,
  //    disparado pelo admin — não é automático a cada produto criado,
  //    pra não virar spam se vários produtos forem cadastrados seguidos) ──
  notificarNovidade: adminProcedure
    .input(z.object({ produtoId: z.number().int() }))
    .mutation(async ({ input }) => {
      const produto = await db.query.produtos.findFirst({
        where: eq(produtos.id, input.produtoId),
      });
      if (!produto) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Produto não encontrado" });
      }

      const assinantes = await db.query.leads.findMany({
        where: eq(leads.ativo, true),
      });

      const html = emailNovoProduto({
        nomeProduto: produto.nome,
        slug: produto.slug,
        descricao: produto.descricao,
      });

      for (const assinante of assinantes) {
        await enviarEmail({
          para: assinante.email,
          assunto: `Novidade Zyviah: ${produto.nome}`,
          html,
        });
      }

      return { sucesso: true as const, enviados: assinantes.length };
    }),
});
