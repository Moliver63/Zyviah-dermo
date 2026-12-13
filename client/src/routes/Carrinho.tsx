import { Link, useLocation } from "wouter";
import { useCarrinho } from "../lib/carrinho-context";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Seo from "../components/Seo";

export default function Carrinho() {
  const { itens, removerItem, atualizarQuantidade, subtotal } = useCarrinho();
  const [, navegar] = useLocation();

  if (itens.length === 0) {
    return (
      <div>
        <Seo titulo="Carrinho" descricao="Seu carrinho na Zyviah." caminho="/carrinho" semIndexar />
        <Header />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <p className="text-grafite">Seu carrinho está vazio.</p>
          <Link href="/" className="mt-4 inline-block text-ouro underline">
            Voltar para o catálogo
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <Seo titulo="Carrinho" descricao="Seu carrinho na Zyviah." caminho="/carrinho" semIndexar />
      <Header />

      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link href="/" className="text-sm text-grafite hover:text-ouro">
          ‹ Continuar comprando
        </Link>
        <h1 className="mt-2 font-serif text-3xl text-tinta">Seu carrinho</h1>

        <div className="mt-8 divide-y divide-linha">
          {itens.map((item) => {
            const precoUnit = Number(item.produto.precoBase);

            return (
              <div
                key={item.produtoId}
                className="flex items-center justify-between py-4"
              >
                <div>
                  <p className="font-medium text-tinta">{item.produto.nome}</p>
                  <p className="text-sm text-grafite">
                    R$ {precoUnit.toFixed(2).replace(".", ",")}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    value={item.quantidade}
                    onChange={(e) => atualizarQuantidade(item.produtoId, Number(e.target.value))}
                    className="w-16 rounded border border-linha px-2 py-1 text-center"
                  />
                  <button
                    onClick={() => removerItem(item.produtoId)}
                    className="text-sm text-grafite hover:text-red-600"
                  >
                    Remover
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-linha pt-6">
          <p className="text-lg font-medium text-tinta">
            Subtotal: R$ {subtotal.toFixed(2).replace(".", ",")}
          </p>
          <button
            onClick={() => navegar("/checkout")}
            className="rounded-lg bg-tinta px-6 py-3 text-white hover:bg-[#3A322C]"
          >
            Ir para o checkout
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
