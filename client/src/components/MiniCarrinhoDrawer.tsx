import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useCarrinho } from "../lib/carrinho-context";

export default function MiniCarrinhoDrawer() {
  const { ultimoItemAdicionado, drawerAberto, fecharDrawer, itens, totalItens, subtotal } =
    useCarrinho();
  const [, navegar] = useLocation();

  // Fecha sozinho com Esc — comportamento padrão de qualquer drawer/modal
  useEffect(() => {
    if (!drawerAberto) return;
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "Escape") fecharDrawer();
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [drawerAberto, fecharDrawer]);

  if (!drawerAberto || !ultimoItemAdicionado) return null;

  const item = ultimoItemAdicionado;
  const precoUnitario = Number(item.produto.precoBase);

  function irParaCheckout() {
    fecharDrawer();
    navegar("/checkout");
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* Fundo escurecido — clicar fora fecha, igual qualquer drawer */}
      <button
        aria-label="Fechar"
        onClick={fecharDrawer}
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
      />

      <aside className="relative flex h-full w-full max-w-md flex-col bg-marfim shadow-2xl animate-[entrar_0.25s_ease-out]">
        <div className="flex items-center justify-between border-b border-linha px-6 py-5">
          <p className="flex items-center gap-2 font-serif text-lg text-tinta">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ghk text-xs text-marfim">
              ✓
            </span>
            Adicionado ao carrinho
          </p>
          <button
            onClick={fecharDrawer}
            aria-label="Fechar"
            className="text-2xl leading-none text-grafite hover:text-ouro"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="flex gap-4 rounded-lg border border-linha p-3">
            {item.produto.imagens?.[0] && (
              <img
                src={item.produto.imagens[0]}
                alt=""
                className="h-20 w-20 flex-shrink-0 rounded-lg object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-tinta">{item.produto.nome}</p>
              <p className="mt-1 text-xs text-grafite">Quantidade: {item.quantidade}</p>
              <p className="mt-1 text-sm text-tinta">
                R$ {precoUnitario.toFixed(2).replace(".", ",")}
              </p>
            </div>
          </div>

          {itens.length > 1 && (
            <p className="mt-4 text-sm text-grafite">
              Você tem <strong>{totalItens}</strong> {totalItens === 1 ? "item" : "itens"} no
              carrinho — subtotal de{" "}
              <strong>R$ {subtotal.toFixed(2).replace(".", ",")}</strong>.
            </p>
          )}
        </div>

        <div className="space-y-2.5 border-t border-linha px-6 py-5">
          <button
            onClick={irParaCheckout}
            className="w-full rounded-full bg-tinta py-3 text-sm font-semibold text-white transition hover:bg-[#3A322C]"
          >
            Finalizar compra
          </button>
          <Link
            href="/carrinho"
            onClick={fecharDrawer}
            className="block w-full rounded-full border border-tinta py-3 text-center text-sm font-semibold text-tinta transition hover:bg-linha/30"
          >
            Ver carrinho
          </Link>
          <button
            onClick={fecharDrawer}
            className="w-full py-2 text-sm text-grafite hover:text-ouro"
          >
            Continuar comprando
          </button>
        </div>
      </aside>
    </div>
  );
}
