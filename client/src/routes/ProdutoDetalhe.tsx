import { useParams, Link } from "wouter";
import { useCarrinho } from "../lib/carrinho-context";
import { trpc } from "../lib/trpc";
import { linkConsulta } from "../lib/contato";
import { labelCategoria } from "@shared/const";
import Header from "../components/Header";
import Footer from "../components/Footer";
import CarrosselImagens from "../components/CarrosselImagens";
import Seo from "../components/Seo";
import { jsonLdSeguro } from "../lib/jsonld";

export default function ProdutoDetalhe() {
  const { slug } = useParams();
  const { adicionarItem } = useCarrinho();

  const { data: produto } = trpc.produtos.buscarPorSlug.useQuery(
    { slug: slug ?? "" },
    { enabled: !!slug }
  );

  if (!produto)
    return (
      <div>
        <Header />
        <div className="p-10 text-center text-grafite">Carregando…</div>
        <Footer />
      </div>
    );

  const precoFinal = Number(produto.precoBase);
  const consulta = linkConsulta(`Olá! Quero saber o valor do ${produto.nome}.`);
  const ficha = [
    ["Ativos", produto.ativos?.join(", ")],
    ["Modo de uso", produto.modoDeUso],
    ["Composição (INCI)", produto.composicao],
    ["Advertências", produto.advertencias],
    ["Processo Anvisa", produto.processoAnvisa],
  ].filter((linha): linha is [string, string] => !!linha[1]);

  function handleAdicionarAoCarrinho() {
    if (!produto) return;
    adicionarItem({
      produtoId: produto.id,
      produto: {
        id: produto.id,
        nome: produto.nome,
        slug: produto.slug,
        precoBase: produto.precoBase,
        imagens: produto.imagens,
      },
      quantidade: 1,
    });
  }

  return (
    <div>
      <Seo
        titulo={produto.nome}
        descricao={
          produto.descricao ??
          `${produto.nome}, da Zyviah Dermocosméticos.`
        }
        caminho={`/produto/${produto.slug}`}
        imagem={produto.imagens?.[0]}
      />
      {/* Schema.org Product — ajuda o Google a mostrar preço/disponibilidade
          direto no resultado de busca (rich snippet) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdSeguro({
            "@context": "https://schema.org",
            "@type": "Product",
            name: produto.nome,
            description: produto.descricao ?? undefined,
            image: produto.imagens?.map((u) => new URL(u, window.location.origin).href),
            brand: { "@type": "Brand", name: "Zyviah" },
            ...(!produto.precoSobConsulta && {
              offers: {
                "@type": "Offer",
                url: `${window.location.origin}/produto/${produto.slug}`,
                priceCurrency: "BRL",
                price: precoFinal.toFixed(2),
                availability:
                  produto.controlarEstoque && produto.estoque === 0
                    ? "https://schema.org/OutOfStock"
                    : "https://schema.org/InStock",
              },
            }),
          }),
        }}
      />
      <Header />
      <div className="mx-auto max-w-5xl px-6 pt-8">
        <nav className="flex flex-wrap items-center gap-1.5 text-sm text-grafite">
          <Link href="/" className="hover:text-ouro">
            Início
          </Link>
          <span>/</span>
          <Link href={`/catalogo/${produto.categoria}`} className="hover:text-ouro">
            {labelCategoria(produto.categoria)}
          </Link>
          <span>/</span>
          <span className="text-tinta">{produto.nome}</span>
        </nav>
      </div>

      <div className="mx-auto grid max-w-5xl gap-10 px-6 py-10 md:grid-cols-2">
        <CarrosselImagens imagens={produto.imagens ?? []} nomeProduto={produto.nome} />

        <div>
          <p className="eyebrow text-grafite/60">
            {labelCategoria(produto.categoria)}
          </p>
          <h1 className="mt-1 font-serif text-3xl text-tinta">{produto.nome}</h1>
          {produto.conteudo && <p className="mt-1 text-sm text-grafite">{produto.conteudo}</p>}
          <p className="mt-3 text-grafite">{produto.descricao}</p>

          {produto.precoSobConsulta ? (
            <p className="mt-4 text-2xl text-ouro">Sob consulta</p>
          ) : (
            <p className="mt-4 text-2xl text-ouro">
              R$ {precoFinal.toFixed(2).replace(".", ",")}
            </p>
          )}

          {produto.controlarEstoque && (
            <p className={`mt-1 text-sm ${produto.estoque === 0 ? "text-red-600" : "text-grafite"}`}>
              {produto.estoque === 0
                ? "Esgotado no momento"
                : produto.estoque <= 3
                ? `Últimas ${produto.estoque} unidades em estoque`
                : `${produto.estoque} unidades disponíveis`}
            </p>
          )}

          {produto.precoSobConsulta ? (
            consulta ? (
              <a href={consulta} target="_blank" rel="noopener noreferrer" className="mt-6 block w-full rounded-full bg-tinta py-3 text-center text-white transition hover:opacity-90">
                Consultar valor
              </a>
            ) : (
              <p className="mt-6 rounded-full border border-linha py-3 text-center text-sm text-grafite">
                Venda online em breve
              </p>
            )
          ) : produto.controlarEstoque && produto.estoque === 0 ? (
            <button
              disabled
              className="mt-6 w-full cursor-not-allowed rounded-full bg-linha py-3 text-tinta/50"
            >
              Esgotado
            </button>
          ) : (
            <button
              onClick={handleAdicionarAoCarrinho}
              className="mt-6 w-full rounded-full bg-tinta py-3 text-white transition hover:bg-[#3A322C]"
            >
              Adicionar ao carrinho
            </button>
          )}

          {ficha.length > 0 && (
            <dl className="mt-8 divide-y divide-linha border-t border-linha">
              {ficha.map(([rotulo, valor]) => (
                <div key={rotulo} className="py-4">
                  <dt className="eyebrow text-grafite">{rotulo}</dt>
                  <dd className="mt-1 whitespace-pre-line text-sm text-tinta">{valor}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-4 text-xs text-grafite">Cosmético de uso externo. Leia o rótulo antes de usar.</p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
