import { Link } from "wouter";
import { trpc } from "../../lib/trpc";
import { labelCategoria } from "@shared/const";
import AdminGuard from "./AdminGuard";
import AdminLayout from "./AdminLayout";
import { Card, Badge, BotaoLink, EmptyState } from "./AdminUI";

function ListaProdutos() {
  const { data: produtos = [], isLoading } = trpc.produtos.listarTodos.useQuery();

  return (
    <AdminLayout
      titulo="Produtos"
      acoes={
        <BotaoLink href="/admin/produtos/novo" variante="primario">
          + Novo produto
        </BotaoLink>
      }
    >
      {isLoading && <p className="text-sm text-[#6F675C]">Carregando…</p>}

      {!isLoading && produtos.length === 0 && (
        <EmptyState>Nenhum produto cadastrado ainda.</EmptyState>
      )}

      {produtos.length > 0 && (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-black/5 bg-black/[0.02] text-left text-xs uppercase tracking-wide text-[#6F675C]">
                <th className="px-5 py-3 font-medium">Produto</th>
                <th className="px-3 py-3 font-medium">Categoria</th>
                <th className="px-3 py-3 font-medium">Preço</th>
                <th className="px-3 py-3 font-medium">Estoque</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((p) => (
                <tr key={p.id} className="border-b border-black/5 last:border-0 hover:bg-black/[0.015]">
                  <td className="px-5 py-3 font-medium text-[#1B1714]">{p.nome}</td>
                  <td className="px-3 py-3 text-[#6F675C]">{labelCategoria(p.categoria)}</td>
                  <td className="px-3 py-3 text-[#6F675C]">
                    {p.precoSobConsulta ? "Sob consulta" : `R$ ${Number(p.precoBase).toFixed(2).replace(".", ",")}`}
                  </td>
                  <td className="px-3 py-3 text-[#6F675C]">
                    {p.controlarEstoque ? p.estoque : <span className="text-[#6F675C]/60">—</span>}
                  </td>
                  <td className="px-3 py-3">
                    <Badge cor={p.ativo ? "bg-ghk-claro text-ghk" : "bg-black/5 text-[#6F675C]"}>
                      {p.ativo ? "Ativo" : "Inativo"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/produtos/${p.slug}/editar`}
                      className="text-sm font-medium text-ouro hover:underline"
                    >
                      Editar
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </AdminLayout>
  );
}

export default function AdminProdutos() {
  return (
    <AdminGuard>
      <ListaProdutos />
    </AdminGuard>
  );
}
