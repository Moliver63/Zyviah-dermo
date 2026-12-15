import { Link } from "wouter";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Seo from "../components/Seo";

export default function Marca() {
  return (
    <div>
      <Seo titulo="A marca" descricao="Zyviah Dermocosméticos: ciência, beleza e longevidade." caminho="/marca" />
      <Header />
      <section className="mx-auto max-w-2xl px-6 py-16 text-center">
        <img src="/marca/logo.png" alt="Zyviah Dermocosméticos" className="mx-auto w-full max-w-sm" />
        <h1 className="mt-10 font-serif text-4xl text-tinta">Cuidado pensado para o longo prazo</h1>
        <div className="mt-6 space-y-5 text-left leading-relaxed text-grafite">
          <p>
            A Zyviah é uma linha de dermocosméticos com ativos de alta performance,
            voltada para a firmeza, a hidratação e a longevidade da pele.
          </p>
          <p>
            A linha reúne gel de limpeza, bruma facial, os séruns GHK-Cu e
            PDRN + Exossomos, creme para olhos e creme hidratante.
          </p>
        </div>
        <video
          src="/marca/abertura.mp4"
          poster="/marca/abertura-poster.jpg"
          controls
          playsInline
          preload="none"
          className="mt-10 w-full rounded-2xl shadow-xl"
        />
        <Link href="/" className="mt-10 inline-block rounded-full bg-tinta px-7 py-3 text-sm font-semibold text-white">
          Ver os produtos
        </Link>
      </section>
      <Footer />
    </div>
  );
}
