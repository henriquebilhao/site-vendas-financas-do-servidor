import React from 'react';

/* ==========================================================================
   Desenho da primeira dobra: o servidor feliz apontando para o celular com o app.
   A tela do celular já faz parte da imagem e usa valores inventados (nenhum dado de cliente).
   Personagem feito para o site (Canva); fundo recortado, arquivos em public/hero/.
   index.html carrega a mesma imagem antes do JavaScript: se trocar o arquivo, trocar lá também.

   As medidas são de um quadro de 390 x 312. A variável --u é o tamanho de 1 ponto do quadro:
   assim moedas e selo crescem ou encolhem junto com a imagem.
   ========================================================================== */
const u = (n: number) => `calc(var(--u) * ${n})`;

const Moeda: React.FC<{ tam: number; giro: number; lugar: string }> = ({ tam, giro, lugar }) => (
  <div className={`absolute ${lugar}`} aria-hidden>
    <div
      className="flex items-center justify-center rounded-full bg-[linear-gradient(140deg,#fef08a,#fbbf24_45%,#b45309)] shadow-[0_10px_18px_-4px_rgba(0,0,0,0.55)]"
      style={{ width: u(tam), height: u(tam), transform: `rotate(${giro}deg)` }}
    >
      <span
        className="font-display flex h-[78%] w-[78%] items-center justify-center rounded-full border-2 border-[#92400e]/55 bg-gradient-to-br from-[#fde047] to-[#f59e0b] font-bold leading-none text-[#92400e]"
        style={{ fontSize: u(tam * 0.34) }}
      >
        R$
      </span>
    </div>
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
    <Moeda tam={30} giro={16} lugar="float-slow left-[91.3%] top-[62.8%] max-lg:left-[90.5%]" />
    {/* no celular a parte de baixo some aos poucos, atrás do botão */}
    <img
      src="/hero/servidor-1240.webp"
      srcSet="/hero/servidor-800.webp 800w, /hero/servidor-1240.webp 1240w"
      sizes="(min-width: 1280px) 690px, (min-width: 1024px) 54vw, (min-width: 566px) 566px, 100vw"
      width={1240}
      height={992}
      alt="Servidor público sorrindo e apontando para o celular com o app Finanças do Servidor aberto"
      fetchPriority="high"
      decoding="async"
      className="absolute inset-0 h-full w-full max-lg:[mask-image:linear-gradient(#000_80%,transparent_98%)]"
    />
    <p
      className="absolute flex rotate-[7deg] flex-col items-center border-white bg-gradient-to-r from-[#fde047] to-[#fbbf24] text-navy-900 shadow-[0_10px_22px_-6px_rgba(0,0,0,0.6)]"
      style={{ left: u(300), top: u(6), borderWidth: u(2), borderRadius: u(14), padding: `${u(5)} ${u(12)} ${u(6)}` }}
      aria-hidden
    >
      <span className="font-extrabold" style={{ fontSize: u(11), lineHeight: 1.1 }}>até</span>
      <span className="font-display font-bold tracking-[-0.04em]" style={{ fontSize: u(27), lineHeight: 1 }}>20%</span>
    </p>
  </div>
);
