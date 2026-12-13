import { Router } from "express";
import { and, eq } from "drizzle-orm";
import { db } from "../db";
import { pedidos, pedidoEventos } from "../../shared/schema";
import { enviarEmail, emailPagamentoConfirmado } from "../lib/email";
import { ENV } from "../_core/env";

const asaasWebhookRouter = Router();

// POST /api/webhooks/asaas — recebido pelo Asaas em mudanças de status
asaasWebhookRouter.post("/", async (req, res) => {
  // Sem o token, qualquer pessoa poderia marcar um pedido como pago.
  // Configure o mesmo valor no painel do Asaas (Webhooks > token de acesso).
  if (ENV.isProduction && !ENV.asaasWebhookToken) return res.sendStatus(503);
  if (ENV.asaasWebhookToken && req.header("asaas-access-token") !== ENV.asaasWebhookToken) {
    return res.sendStatus(401);
  }

  try {
    const { event, payment } = req.body ?? {};

    if (
      (event === "PAYMENT_CONFIRMED" || event === "PAYMENT_RECEIVED") &&
      payment?.id
    ) {
      const [atualizado] = await db
        .update(pedidos)
        .set({ status: "pago", atualizadoEm: new Date() })
        // só avança pedido que ainda espera pagamento (evita reprocessar)
        .where(
          and(
            eq(pedidos.gatewayReferenciaId, payment.id),
            eq(pedidos.status, "aguardando_pagamento")
          )
        )
        .returning();

      if (atualizado) {
        await db.insert(pedidoEventos).values({
          pedidoId: atualizado.id,
          status: "pago",
          descricao: "Pagamento confirmado pelo gateway.",
        });

        await enviarEmail({
          para: atualizado.clienteEmail,
          assunto: `Pagamento confirmado — Pedido ${atualizado.codigoPedido}`,
          html: emailPagamentoConfirmado({
            nomeCliente: atualizado.clienteNome,
            codigoPedido: atualizado.codigoPedido,
          }),
        });
      }
    }

    res.sendStatus(200);
  } catch (erro) {
    console.error("Erro ao processar webhook Asaas:", erro);
    // Responde 200 mesmo em erro interno para evitar reenvios agressivos do
    // gateway; o erro já foi logado para investigação manual.
    res.sendStatus(200);
  }
});

export default asaasWebhookRouter;
