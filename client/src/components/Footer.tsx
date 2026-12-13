import { Link } from "wouter";
import { CATEGORIAS } from "@shared/const";
import { EMAIL_CONTATO, INSTAGRAM, WHATSAPP, linkConsulta } from "../lib/contato";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  return (
    <footer className="mt-24 bg-noite text-marfim/80">
      <div className="mx-auto max-w-6xl border-b border-marfim/10 px-6 py-12">
        <p className="eyebrow text-marfim/50">Novidades</p>
        <p className="mt-1 max-w-md font-serif text-2xl text-marfim">
          Produtos novos e ofertas no seu e-mail.
        </p>
        <div className="mt-5 max-w-md">
          <NewsletterForm />
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <img src="/marca/logo-creme.png" alt="Zyviah Dermocosméticos" className="h-auto w-56" />
        </div>

        <div>
          <p className="eyebrow text-marfim/50">Loja</p>
          <nav className="mt-4 flex flex-col gap-2 text-sm">
            {CATEGORIAS.map((c) => (
              <Link key={c.valor} href={`/catalogo/${c.valor}`} className="hover:text-white">
                {c.label}
              </Link>
            ))}
            <Link href="/marca" className="hover:text-white">A marca</Link>
            <Link href="/rastreio" className="hover:text-white">Rastrear pedido</Link>
          </nav>
        </div>

        <div>
          <p className="eyebrow text-marfim/50">Atendimento</p>
          <div className="mt-4 flex flex-col gap-2 text-sm">
            {WHATSAPP && (
              <a href={linkConsulta("Olá! Vim pelo site Zyviah.")!} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                WhatsApp
              </a>
            )}
            {EMAIL_CONTATO && (
              <a href={`mailto:${EMAIL_CONTATO}`} className="hover:text-white">{EMAIL_CONTATO}</a>
            )}
            {INSTAGRAM && (
              <a href={`https://www.instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                @{INSTAGRAM}
              </a>
            )}
            <p>Pagamento via Pix, boleto ou cartão.</p>
          </div>
        </div>
      </div>

      <div className="border-t border-marfim/10 px-6 py-6 text-center text-xs text-marfim/50">
        <p>Cosméticos de uso externo. Leia o rótulo antes de usar.</p>
        <p className="mt-2">© {new Date().getFullYear()} Zyviah Dermocosméticos</p>
      </div>
    </footer>
  );
}
