import React from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

/* ==========================================================================
   Desenho da primeira dobra: o mês passado (R$ 0) atrás e, na frente, o mês em que sobrou,
   no jeito do painel do app, com o aviso real de "Meta batida" do WhatsApp.
   Todos os valores são de exemplo e isso está escrito embaixo do desenho.

   As medidas são de um quadro de 358 x 292. A variável --u é o tamanho de 1 ponto do quadro:
   assim o desenho inteiro cresce ou encolhe junto com a tela.
   ========================================================================== */
const u = (n: number) => `calc(var(--u) * ${n})`;

const WHATSAPP =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z';

const Moeda: React.FC<{ tam: number; x: number; y: number; giro: number; className?: string }> = ({ tam, x, y, giro, className = '' }) => (
  <div className={`absolute ${className}`} style={{ left: u(x), top: u(y) }} aria-hidden>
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

const Resumo: React.FC<{ nome: string; valor: string; entrou?: boolean }> = ({ nome, valor, entrou }) => {
  const Seta = entrou ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="flex-1 border border-[#232c3b] bg-[#161c27]" style={{ borderRadius: u(12), padding: `${u(8)} ${u(11)} ${u(9)}` }}>
      <p className="flex items-center text-[#9aa5b5]" style={{ fontSize: u(12), gap: u(5), lineHeight: 1.3 }}>
        <Seta strokeWidth={3} className={entrou ? 'text-[#00e676]' : 'text-[#f87171]'} style={{ width: u(13), height: u(13) }} />
        {nome}
      </p>
      <p className="font-display font-bold tracking-tight text-white" style={{ fontSize: u(16.5), lineHeight: 1.3 }}>
        {valor}
      </p>
    </div>
  );
};

export const HeroVisual: React.FC = () => (
  <div className="flex flex-col items-center [--u:min(calc((100vw_-_2rem)/358),1.15px)] lg:[--u:1.18px] xl:[--u:1.45px]">
    <div className="relative text-left" style={{ width: u(358), height: u(292) }}>
      <div
        className="absolute bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.55),transparent_70%)]"
        style={{ left: u(29), top: u(40), width: u(300), height: u(200) }}
        aria-hidden
      />
      <Moeda tam={48} x={304} y={0} giro={18} className="float-slow" />
      <Moeda tam={27} x={262} y={18} giro={-14} className="float-slower" />

      {/* mês passado, atrás */}
      <div
        className="absolute -rotate-[7deg] border-[1.5px] border-red-500 bg-gradient-to-br from-[#7f1d1d] to-[#450a0a] shadow-xl shadow-black/50"
        style={{ left: u(4), top: u(12), width: u(246), height: u(120), borderRadius: u(18), padding: `${u(6)} ${u(14)} ${u(6)} ${u(16)}` }}
      >
        <p className="flex items-center justify-between font-bold text-red-200" style={{ fontSize: u(13.5) }}>
          Mês passado sobrou{' '}
          <b className="font-display tracking-tight text-white" style={{ fontSize: u(24), lineHeight: 1.3 }}>
            R$ 0
          </b>
        </p>
      </div>

      {/* este mês, na frente */}
      <div
        className="absolute border-2 border-amber-400 bg-[#0b0f16] shadow-[0_26px_44px_-12px_rgba(0,0,0,0.75)]"
        style={{ left: u(14), top: u(56), width: u(330), borderRadius: u(22), padding: `${u(13)} ${u(15)} ${u(15)}` }}
      >
        <p className="flex items-center justify-between font-bold text-slate-200" style={{ fontSize: u(14), lineHeight: 1.3 }}>
          Este mês sobrou{' '}
          <span
            className="rounded-full bg-gradient-to-r from-[#fde047] to-[#fbbf24] font-extrabold text-navy-900"
            style={{ fontSize: u(12.5), padding: `${u(3)} ${u(10)}` }}
          >
            20% do salário
          </span>
        </p>
        <p className="font-display font-bold tracking-[-0.04em] text-[#00e676]" style={{ fontSize: u(54), lineHeight: 1.12 }}>
          R$ 1.000
        </p>
        <div className="flex" style={{ gap: u(9), marginTop: u(7) }}>
          <Resumo nome="Receitas" valor="R$ 5.000" entrou />
          <Resumo nome="Despesas" valor="R$ 4.000" />
        </div>
      </div>

      <Moeda tam={42} x={-6} y={206} giro={-16} className="float-slow" />

      {/* aviso do WhatsApp: mesmo texto da mensagem real de meta batida (ver msgMetaBatida em Respostas.tsx) */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, delay: 0.5, ease: 'easeOut' }}
        className="absolute flex items-start bg-white shadow-[0_10px_18px_-10px_rgba(0,0,0,0.6)]"
        style={{ left: u(22), top: u(222), width: u(332), borderRadius: u(16), padding: `${u(9)} ${u(12)} ${u(10)}`, gap: u(10) }}
      >
        <span className="flex shrink-0 items-center justify-center rounded-full bg-[#25d366]" style={{ width: u(34), height: u(34) }}>
          <svg viewBox="0 0 24 24" fill="#fff" style={{ width: u(21), height: u(21) }} aria-hidden>
            <path d={WHATSAPP} />
          </svg>
        </span>
        <div className="min-w-0">
          <p className="font-bold text-[#111b21]" style={{ fontSize: u(13), lineHeight: 1.3 }}>🎉 Meta batida</p>
          <p className="text-slate-700" style={{ fontSize: u(12.5), lineHeight: 1.35 }}>
            Você juntou R$ 1.000,00 e completou a sua meta de economia deste mês.
          </p>
        </div>
      </motion.div>
    </div>
    <p className="relative mt-1.5 text-[12px] text-slate-200">Valores de exemplo, com salário de R$ 5.000</p>
  </div>
);
