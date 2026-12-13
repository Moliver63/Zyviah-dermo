import { Link } from "wouter";
import type { Produto } from "../lib/types";
import { labelCategoria } from "@shared/const";

export default function ProdutoCard({ produto }: { produto: Produto }) {
  return (
    <Link href={`/produto/${produto.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-linha/30">
        {produto.imagens?.[0] ? (
          <img
            src={produto.imagens[0]}
            alt={produto.nome}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-grafite/40">
            <span className="font-serif text-sm">Zyviah</span>
          </div>
        )}

        {produto.controlarEstoque && produto.estoque === 0 && (
          <span className="absolute right-3 top-3 rounded-full bg-noite/80 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-marfim">
            Esgotado
          </span>
        )}
        {produto.controlarEstoque && produto.estoque > 0 && produto.estoque <= 3 && (
          <span className="absolute right-3 top-3 rounded-full bg-ouro px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-white">
            Últimas {produto.estoque}
          </span>
        )}

        <div className="absolute inset-0 flex items-end justify-center bg-noite/0 pb-4 opacity-0 transition group-hover:bg-noite/20 group-hover:opacity-100">
          <span className="rounded-full bg-marfim px-4 py-2 text-xs font-semibold text-tinta shadow">
            Ver produto
          </span>
        </div>
      </div>

      <p className="eyebrow mt-3 text-grafite/60">
        {labelCategoria(produto.categoria)}
      </p>
      <h3 className="font-serif text-xl text-tinta">{produto.nome}</h3>
      {produto.conteudo && <p className="text-xs text-grafite">{produto.conteudo}</p>}
      <p className="mt-0.5 text-ouro">
        {produto.precoSobConsulta
          ? "Sob consulta"
          : `R$ ${Number(produto.precoBase).toFixed(2).replace(".", ",")}`}
      </p>
    </Link>
  );
}
