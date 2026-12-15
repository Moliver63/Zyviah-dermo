import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  /** Chamado quando a abertura termina, é pulada ou fecha. */
  onFechar: () => void;
};

/**
 * Filme de abertura em tela cheia. Começa mudo (os navegadores bloqueiam
 * áudio automático), com botão para ligar o som e para pular.
 */
export default function Abertura({ onFechar }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [saindo, setSaindo] = useState(false);
  const [mudo, setMudo] = useState(true);
  const [progresso, setProgresso] = useState(0);
  const [precisaToque, setPrecisaToque] = useState(false);

  const fechar = useCallback(() => {
    setSaindo((jaSaindo) => {
      if (!jaSaindo) window.setTimeout(onFechar, 800);
      return true;
    });
  }, [onFechar]);

  // Trava a rolagem da página enquanto o filme está aberto.
  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, []);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [fechar]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.play().catch(() => setPrecisaToque(true));
  }, []);

  function alternarSom() {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMudo(v.muted);
    if (v.paused) v.play().catch(() => {});
  }

  function tocar() {
    videoRef.current?.play().then(() => setPrecisaToque(false)).catch(() => fechar());
  }

  return (
    <div
      role="dialog"
      aria-label="Apresentação da marca Zyviah"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-b from-[#F1E2D3] to-[#E6D0BB] transition-opacity duration-700 ${
        saindo ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <video
        ref={videoRef}
        src="/marca/abertura.mp4"
        poster="/marca/abertura-inicio.jpg"
        muted
        playsInline
        preload="auto"
        className="h-full w-full object-contain md:object-cover"
        onEnded={fechar}
        onError={fechar}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration) setProgresso(v.currentTime / v.duration);
        }}
      />

      {/* Em tela vertical o filme fica numa faixa; a marca preenche o resto */}
      <img
        src="/marca/logo.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[17%] w-44 -translate-x-1/2 md:hidden"
      />
      <p className="pointer-events-none absolute inset-x-0 bottom-[16%] px-8 text-center font-serif text-2xl leading-snug text-tinta md:hidden">
        Ciência que transforma
        <br />a sua pele
      </p>

      {precisaToque && (
        <button
          type="button"
          onClick={tocar}
          className="absolute rounded-full bg-tinta px-8 py-4 text-sm font-semibold tracking-wide text-white shadow-xl"
        >
          Assistir à apresentação
        </button>
      )}

      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 md:p-6">
        <button
          type="button"
          onClick={alternarSom}
          aria-label={mudo ? "Ligar o som" : "Desligar o som"}
          className="flex h-11 items-center gap-2 rounded-full bg-white/70 px-4 text-xs font-semibold text-tinta backdrop-blur transition hover:bg-white"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M11 5 6 9H2v6h4l5 4V5Z" />
            {mudo ? <path d="m22 9-6 6m0-6 6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
          </svg>
          {mudo ? "Ligar som" : "Som ligado"}
        </button>
        <button
          type="button"
          onClick={fechar}
          className="h-11 rounded-full bg-white/70 px-5 text-xs font-semibold text-tinta backdrop-blur transition hover:bg-white"
        >
          Pular e entrar na loja
        </button>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-1 bg-tinta/10">
        <div className="h-full bg-ouro" style={{ width: `${progresso * 100}%` }} />
      </div>
    </div>
  );
}
