import React from 'react';

/* ==========================================================================
   Desenho da primeira dobra: o servidor feliz apontando para o celular com o app.
   A tela do celular já faz parte da imagem e usa valores inventados (nenhum dado de cliente).
   Personagem feito para o site (Canva); fundo recortado, arquivos em public/hero/.
   index.html carrega a mesma imagem antes do JavaScript: se trocar o arquivo, trocar lá também.

   Animação por tiras de quadros (public/hero/olhos, boca e conversa.webp) por cima da mesma imagem:
   os olhos piscam, a boca fecha e abre, e a tela alterna entre o painel (na imagem) e a conversa no WhatsApp.
   As tiras só encaixam nesta versão da imagem: se trocar o personagem, refazer as três.
   Os tempos estão em src/index.css ("Primeira dobra"); tudo para com "reduzir movimento" ligado no aparelho.

   As medidas são de um quadro de 390 x 312. A variável --u é o tamanho de 1 ponto do quadro:
   assim moedas e selo crescem ou encolhem junto com a imagem.
   ========================================================================== */
const u = (n: number) => `calc(var(--u) * ${n})`;

const Moeda: React.FC<{ tam: number; giro: number; lugar: string }> = ({ tam, giro, lugar }) => (
  <div className={`absolute ${lugar}`} aria-hidden>
    <div style={{ transform: `rotate(${giro}deg)` }}>
      <div
        className="hero-moeda flex items-center justify-center rounded-full bg-[linear-gradient(140deg,#fef08a,#fbbf24_45%,#b45309)] shadow-[0_10px_18px_-4px_rgba(0,0,0,0.55)]"
        style={{ width: u(tam), height: u(tam), animationDelay: `${giro * -0.4 - 8}s` }}
      >
        <span
          className="font-display flex h-[78%] w-[78%] items-center justify-center rounded-full border-2 border-[#92400e]/55 bg-gradient-to-br from-[#fde047] to-[#f59e0b] font-bold leading-none text-[#92400e]"
          style={{ fontSize: u(tam * 0.34) }}
        >
          R$
        </span>
      </div>
    </div>
  </div>
);

/* tira de quadros lado a lado; lugar e tamanho em % da imagem do personagem */
const Tira: React.FC<{ arquivo: string; quadros: number; lugar: [number, number, number, number]; anima: string; className?: string }> = ({
  arquivo,
  quadros,
  lugar: [left, top, width, height],
  anima,
  className = '',
}) => (
  <div className={`absolute overflow-hidden ${className}`} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }} aria-hidden>
    <img src={`/hero/${arquivo}.webp`} alt="" decoding="async" fetchPriority="low" className={`h-full max-w-none ${anima}`} style={{ width: `${quadros * 100}%` }} />
  </div>
);

export const HeroVisual: React.FC = () => (
  <div
    className="relative mx-auto [--u:min(calc(100vw/390),1.45px)] lg:mx-0 lg:[--u:min(calc(54vw/390),1.77px)]"
    style={{ width: u(390), height: u(312) }}
  >
    <div
      className="absolute inset-x-[5%] bottom-[8%] top-[12%] bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.5),transparent_68%)]"
      aria-hidden
    />
    <Moeda tam={24} giro={14} lugar="float-slower left-[14.4%] top-[8.3%]" />
    <Moeda tam={40} giro={-16} lugar="float-slow left-[2%] top-[21%] lg:left-[5.6%] lg:top-[37.8%]" />
    <Moeda tam={30} giro={16} lugar="float-slow left-[91%] top-[62.8%]" />
    {/* no celular a parte de baixo some aos poucos, atrás do botão */}
    <div className="absolute inset-0 max-lg:[mask-image:linear-gradient(#000_80%,transparent_98%)]">
      <div className="hero-respira absolute inset-0">
        <img
          src="/hero/servidor-1240.webp"
          srcSet="/hero/servidor-800.webp 800w, /hero/servidor-1240.webp 1240w"
          sizes="(min-width: 1280px) 690px, (min-width: 1024px) 54vw, (min-width: 566px) 566px, 100vw"
          width={1240}
          height={992}
          alt="Servidor público sorrindo e apontando para o celular com o app Finanças do Servidor aberto"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full"
        />
        <Tira arquivo="olhos" quadros={4} lugar={[31.774, 14.819, 13.952, 8.569]} anima="hero-olhos" />
        <Tira arquivo="boca" quadros={6} lugar={[30.726, 23.992, 12.177, 17.137]} anima="hero-boca" />
        <Tira arquivo="conversa" quadros={4} lugar={[55.806, 18.851, 30.726, 70.262]} anima="hero-conversa" className="hero-tela" />
      </div>
    </div>
    <p
      className="hero-selo absolute flex rotate-[7deg] flex-col items-center border-white bg-gradient-to-r from-[#fde047] to-[#fbbf24] text-navy-900 shadow-[0_10px_22px_-6px_rgba(0,0,0,0.6)]"
      style={{ left: u(300), top: u(6), borderWidth: u(2), borderRadius: u(14), padding: `${u(5)} ${u(12)} ${u(6)}` }}
      aria-hidden
    >
      <span className="font-extrabold" style={{ fontSize: u(11), lineHeight: 1.1 }}>até</span>
      <span className="font-display font-bold tracking-[-0.04em]" style={{ fontSize: u(27), lineHeight: 1 }}>20%</span>
    </p>
  </div>
);
