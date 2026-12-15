import { useState } from "react";
import { Link } from "wouter";
import Abertura from "../components/Abertura";
import { trpc } from "../lib/trpc";
import { CATEGORIAS } from "@shared/const";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProdutoCard from "../components/ProdutoCard";
import Seo from "../components/Seo";
import { jsonLdSeguro } from "../lib/jsonld";

const CHAVE_ABERTURA = "zyviah-abertura-vista";

function deveMostrarAbertura() {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return sessionStorage.getItem(CHAVE_ABERTURA) !== "1";
  } catch {
    return false;
  }
}

export default function Home() {
  const [abertura, setAbertura] = useState(deveMostrarAbertura);
  function fecharAbertura() {
    try {
      sessionStorage.setItem(CHAVE_ABERTURA, "1");
    } catch {}
    setAbertura(false);
  }
  const { data: lista } = trpc.produtos.listar.useQuery();
  const { data: banners } = trpc.categorias.listarBanners.useQuery();
  const destaques = lista ?? [];

  return (
    <div>
      {abertura && <Abertura onFechar={fecharAbertura} />}
      <Seo
        titulo="Zyviah Dermocosméticos | Ciência, beleza e longevidade"
        descricao="Gel de limpeza, bruma, séruns e cremes Zyviah para a rotina do rosto."
        caminho="/"
      />
      <Header />

      <section className="overflow-hidden bg-gradient-to-b from-marfim to-linha/50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 md:grid-cols-2 md:py-20">
          <div>
            <p className="eyebrow text-ouro">Ciência • Beleza • Longevidade</p>
            <h1 className="mt-4 font-serif text-5xl leading-[1.05] text-tinta md:text-6xl">
              Sua rotina de rosto, do começo ao fim
            </h1>
            <p className="mt-6 max-w-md text-lg text-grafite">
              Limpeza, bruma, dois séruns faciais, creme para olhos e hidratante.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#linha" className="rounded-full bg-tinta px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90">
                Ver os produtos
              </a>
              <Link href="/catalogo/seruns" className="rounded-full border border-tinta px-7 py-3 text-sm font-semibold text-tinta transition hover:bg-linha/50">
                Conhecer os séruns
              </Link>
              <button
                type="button"
                onClick={() => setAbertura(true)}
                className="flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-ouro transition hover:bg-linha/50"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4v16l14-8z" /></svg>
                Ver o filme da marca
              </button>
            </div>
          </div>

          <div className="relative">
            <span className="arco" aria-hidden="true" />
            <img src="/produtos/linha-seruns.jpg" alt="Séruns faciais Zyviah PDRN + Exossomos e GHK-Cu com as embalagens" className="relative w-full rounded-2xl shadow-xl" />
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-6 pb-14">
          <img src="/produtos/linha-completa.jpg" alt="Gel de limpeza, creme hidratante, creme para olhos e bruma facial Zyviah" className="w-full rounded-2xl shadow-lg" />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pt-14 md:grid-cols-4">
        {CATEGORIAS.filter((cat) => cat.valor !== "kits").map((cat) => {
          const banner = banners?.[cat.valor];
          return (
            <Link
              key={cat.valor}
              href={`/catalogo/${cat.valor}`}
              className="group relative flex h-44 items-end overflow-hidden rounded-2xl bg-tinta bg-cover bg-center p-6"
              style={banner ? { backgroundImage: `url(${banner})` } : undefined}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-noite/85 via-noite/30 to-transparent" />
              <div className="relative">
                <p className="font-serif text-2xl text-marfim">{cat.label}</p>
                <p className="mt-1 text-sm text-marfim/80">{cat.descricao}</p>
              </div>
            </Link>
          );
        })}
        <Link href="/marca" className="flex h-44 flex-col justify-end rounded-2xl border border-linha p-6 transition hover:border-ouro">
          <p className="font-serif text-2xl text-tinta">A marca</p>
          <p className="mt-1 text-sm text-grafite">O que guia a Zyviah.</p>
        </Link>
      </section>

      {destaques.length > 0 && (
        <section id="linha" className="mx-auto max-w-6xl px-6 py-20">
          <p className="eyebrow text-grafite/60">Seleção atual</p>
          <h2 className="mb-8 mt-1 font-serif text-2xl text-tinta">Linha Zyviah</h2>
          <div className="grid grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3">
            {destaques.map((p) => (
              <ProdutoCard key={p.id} produto={p} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-3xl px-6 py-20">
        <p className="eyebrow text-grafite/60">Dúvidas frequentes</p>
        <h2 className="mb-8 mt-1 font-serif text-2xl text-tinta">Perguntas frequentes</h2>
        <div className="space-y-6">
          {FAQ.map((item) => (
            <div key={item.pergunta} className="border-b border-linha pb-6">
              <p className="font-medium text-tinta">{item.pergunta}</p>
              <p className="mt-2 text-sm leading-relaxed text-grafite">{item.resposta}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Schema.org FAQPage — ajuda o Google a mostrar as perguntas
          direto no resultado de busca */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdSeguro({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map((item) => ({
              "@type": "Question",
              name: item.pergunta,
              acceptedAnswer: { "@type": "Answer", text: item.resposta },
            })),
          }),
        }}
      />

      <Footer />
    </div>
  );
}

const FAQ = [
  {
    pergunta: "Qual a diferença entre os dois séruns?",
    resposta:
      "O GHK-Cu traz peptídeo de cobre e é voltado para a aparência de firmeza. O PDRN + Exossomos é voltado para hidratação e textura.",
  },
  {
    pergunta: "Como devo usar?",
    resposta:
      "Siga o modo de uso do rótulo. Se você tem alergia, pele sensibilizada, está grávida, amamentando ou em tratamento dermatológico, fale com um dermatologista antes.",
  },
  {
    pergunta: "Posso injetar ou usar com microagulhamento?",
    resposta: "Não. São cosméticos para aplicar sobre a pele íntegra.",
  },
  {
    pergunta: "Como funciona o frete?",
    resposta: "O valor é calculado pelo CEP no checkout, antes de você finalizar a compra.",
  },
  {
    pergunta: "Quais as formas de pagamento?",
    resposta: "Pix, boleto ou cartão de crédito.",
  },
  {
    pergunta: "Como acompanho meu pedido?",
    resposta:
      "Na página de Rastreamento, com o código do pedido e o e-mail usado na compra. Você também recebe avisos por e-mail.",
  },
];
