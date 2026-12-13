import { useParams, Link } from "wouter";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Seo from "../components/Seo";

export default function PedidoConfirmado() {
  const { codigo } = useParams();

  return (
    <div>
      <Seo
        titulo="Pedido confirmado"
        descricao="Seu pedido na Zyviah foi confirmado."
        caminho={`/pedido/${codigo ?? ""}`}
        semIndexar
      />
      <Header />

      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <img src="/marca/icone.png" alt="" className="mx-auto h-24 w-24" />

        <h1 className="mt-8 font-serif text-3xl text-tinta">
          Pedido {codigo} recebido!
        </h1>
        <p className="mt-4 text-grafite">
          Assim que o pagamento for confirmado, separamos o pedido e avisamos por
          e-mail a cada etapa.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/rastreio"
            className="rounded-full border border-tinta px-7 py-3 text-sm font-semibold text-tinta transition hover:bg-linha/30"
          >
            Rastrear meu pedido
          </Link>
          <Link
            href="/"
            className="rounded-full bg-tinta px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#3A322C]"
          >
            Continuar comprando
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
