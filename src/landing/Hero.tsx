import React, { useEffect, useState } from 'react';
import { ArrowRight, Lock, Menu, ShieldCheck, X } from 'lucide-react';
import { LogoFS } from '../components/LogoFS';
import { CUPOM, LANCAMENTO_FIM, LINKS } from './data';
import { HeroVisual } from './HeroVisual';

/* ---------- Faixa do topo: oferta de lançamento com cronômetro ---------- */
const pad = (n: number) => String(n).padStart(2, '0');

const useCountdown = (fim: Date) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(i);
  }, []);
  const ms = Math.max(0, fim.getTime() - now);
  const s = Math.floor(ms / 1000);
  return { ms, d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
};

const TimeBox: React.FC<{ v: string; l: string }> = ({ v, l }) => (
  <span className="flex min-w-[36px] flex-col items-center rounded-lg bg-white/10 px-1 py-0.5 leading-none ring-1 ring-white/10 sm:min-w-[52px] sm:px-2 sm:py-1">
    <span className="font-display text-[17px] font-bold tabular-nums text-white sm:text-[24px]">{v}</span>
    <span className="mt-0.5 text-[8.5px] font-semibold uppercase tracking-wider text-amber-200/90 sm:text-[10px]">{l}</span>
  </span>
);

/* Faixa fixa: "Oferta de Lançamento" + contagem regressiva. Some quando a oferta acaba. */
export const TopBar: React.FC = () => {
  const t = useCountdown(LANCAMENTO_FIM);
  if (t.ms <= 0) return null;
  return (
    <div className="sticky top-0 z-50 border-b border-amber-400/30 bg-gradient-to-r from-[#3a1d00] via-[#1a1033] to-[#0d1f4d] px-2 py-1.5 text-white shadow-lg shadow-black/30 sm:px-3 sm:py-2.5">
      <div
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:gap-x-5"
        role="timer"
        aria-label="Tempo restante da oferta de lançamento"
      >
        <span className="inline-flex animate-pulse items-center rounded-full bg-amber-400 px-3 py-0.5 text-[12px] font-extrabold uppercase tracking-wide text-slate-950 sm:py-1 sm:text-[15px]">
          🚀 Oferta de Lançamento
        </span>
        <div className="flex items-center gap-1.5">
          <span className="mr-0.5 text-[12.5px] font-semibold text-slate-200 sm:text-[15px]">Termina em:</span>
          {t.d > 0 && <TimeBox v={String(t.d)} l={t.d === 1 ? 'dia' : 'dias'} />}
          <TimeBox v={pad(t.h)} l="h" />
          <TimeBox v={pad(t.m)} l="min" />
          <TimeBox v={pad(t.s)} l="seg" />
        </div>
      </div>
      {CUPOM.codigo && (
        <p className="mx-auto mt-1 max-w-7xl text-center text-[12.5px] text-slate-200 sm:text-[14px]">
          Cupom <b className="tracking-wide text-amber-300">{CUPOM.codigo}</b>: {CUPOM.pct}% de desconto já aplicado nos botões de assinatura
        </p>
      )}
    </div>
  );
};

/* ---------- Navegação ---------- */
const NAV = [
  ['Depoimentos', '#depoimentos'],
  ['Como funciona', '#como-funciona'],
  ['Painel', '#painel'],
  ['Ferramentas', '#ferramentas'],
  ['Planos', '#planos'],
  ['Dúvidas', '#faq'],
  ['Quem somos', '#quem-somos'],
];

export const Nav: React.FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <header className="relative border-b border-white/5 bg-navy-950/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <a href="#" className="flex shrink-0 items-center gap-2.5">
          <LogoFS size={34} />
          <span className="font-display text-[17px] font-bold tracking-tight text-white">Finanças do Servidor</span>
        </a>
        <nav className="hidden items-center gap-7 whitespace-nowrap text-[14px] text-slate-300 xl:flex">
          {NAV.map(([l, h]) => (
            <a key={h} href={h} className="transition-colors hover:text-white">{l}</a>
          ))}
        </nav>
        <div className="hidden items-center gap-3 whitespace-nowrap xl:flex">
          <a href={LINKS.areaCliente} target="_blank" rel="noopener noreferrer" className="text-[14px] text-slate-300 hover:text-white">
            Já sou cliente
          </a>
          <a href="#planos" data-proxima className="btn-gold rounded-full px-5 py-2 text-[14px]">
            Começar agora <ArrowRight className="h-4 w-4" />
          </a>
        </div>
        <div className="flex items-center gap-1 xl:hidden">
          <button className="rounded-lg p-2 text-slate-300" onClick={() => setOpen(!open)} aria-label="Abrir menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="space-y-1 border-t border-white/5 bg-navy-950 px-4 pb-5 pt-2 xl:hidden">
          {NAV.map(([l, h]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-2.5 text-[15px] text-slate-200 hover:bg-white/5">
              {l}
            </a>
          ))}
          <a href={LINKS.areaCliente} target="_blank" rel="noopener noreferrer" className="block rounded-lg px-2 py-2.5 text-[15px] text-slate-400">
            Já sou cliente
          </a>
          <a href="#planos" data-proxima onClick={() => setOpen(false)} className="btn-gold mt-2 w-full rounded-xl py-3 text-[15px]">
            Começar agora
          </a>
        </div>
      )}
    </header>
  );
};

/* ---------- Botão fixo no rodapé (só celular e tablet) ----------
   Aparece depois que o topo sai da tela e some enquanto os planos estão visíveis. */
export const StickyCta: React.FC = () => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const check = () => {
      const planos = document.getElementById('planos')?.getBoundingClientRect();
      const nosPlanos = !!planos && planos.top < window.innerHeight && planos.bottom > 0;
      setShow(window.scrollY > 700 && !nosPlanos);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-navy-950/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-transform duration-300 xl:hidden ${
        show ? 'translate-y-0' : 'pointer-events-none translate-y-full'
      }`}
      aria-hidden={!show}
    >
      <a href="#planos" data-proxima tabIndex={show ? 0 : -1} className="btn-gold mx-auto w-full max-w-md rounded-xl py-3.5 text-[15px]">
        Quero meu assistente <ArrowRight className="h-4 w-4" />
      </a>
    </div>
  );
};

/* ---------- Hero ---------- */
export const Hero: React.FC = () => (
  <section className="relative overflow-hidden bg-gradient-to-b from-[#1a3f9c] via-navy-800 to-navy-950 pb-14 pt-4 sm:pt-12 lg:pb-0 lg:pt-0">
    {/* raios de luz girando atrás do desenho (o desenho repete a cada 22,5 graus, então a volta não dá salto) */}
    <div className="pointer-events-none absolute left-1/2 top-[300px] h-0 w-0 [--fim:80%] lg:left-[73%] lg:top-1/2 lg:[--fim:58%]" aria-hidden>
      <div
        className="hero-raios absolute -left-[max(600px,100vw)] -top-[max(600px,100vw)] h-[max(1200px,200vw)] w-[max(1200px,200vw)]"
        style={{
          background: 'repeating-conic-gradient(from 5deg, rgba(147,197,253,0.3) 0deg 11.25deg, transparent 11.25deg 22.5deg)',
          maskImage: 'radial-gradient(circle closest-side, #000, rgba(0,0,0,0.12) var(--fim))',
          WebkitMaskImage: 'radial-gradient(circle closest-side, #000, rgba(0,0,0,0.12) var(--fim))',
        }}
      />
    </div>

    <div className="relative mx-auto grid max-w-7xl px-4 sm:px-6 lg:min-h-[640px] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:grid-rows-[auto_1fr] xl:grid-rows-[1fr_1fr]">
      <div className="relative z-10 text-center lg:self-end lg:pt-12 lg:text-left">
        {/* sem animação de entrada: o título aparece na hora (o mesmo bloco está em index.html).
            Título e texto escritos pelo Henrique em 31/12/2026. */}
        <p className="mb-5 hidden rounded-full border border-amber-400/45 bg-amber-400/10 px-3.5 py-1 text-[14px] font-semibold text-amber-200 sm:inline-flex">
          Controle financeiro completo para servidor
        </p>
        <h1 className="font-display font-bold leading-[1.08] tracking-[-0.03em] text-white">
          <span className="block text-[clamp(1.4rem,7.7vw,2.5rem)] sm:text-5xl lg:text-[2.5rem] xl:text-[3.25rem]">Servidor, faça sobrar</span>{' '}
          <span className="mb-2 mt-1 inline-block -rotate-[1.5deg] whitespace-nowrap rounded-xl bg-gradient-to-r from-[#fde047] to-[#fbbf24] px-[11px] pb-[7px] pt-0.5 text-[clamp(1.45rem,8vw,2.6rem)] text-navy-900 shadow-[0_12px_34px_-12px_rgba(251,191,36,0.55)] sm:mb-3 sm:mt-2 sm:rounded-2xl sm:px-[18px] sm:pb-2.5 sm:text-[3.2rem] lg:-ml-1.5 lg:text-[2.6rem] xl:text-[3.5rem]">
            até 20% do seu salário
          </span>{' '}
          <span className="block text-[clamp(1.15rem,6.4vw,1.9rem)] sm:text-4xl lg:text-[1.95rem] xl:text-[2.5rem]">
            todo mês, só mandando{' '}
            <br />mensagem no <span className="text-[#fde047]">WhatsApp</span>
          </span>
        </h1>
      </div>

      <div className="-mx-4 mt-1.5 sm:mx-0 sm:mt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-10 lg:self-end lg:justify-self-end">
        <HeroVisual />
      </div>

      {/* no celular o botão vem logo depois do desenho, para caber na primeira tela */}
      <div className="relative z-10 mx-auto -mt-[34px] flex w-full max-w-md flex-col gap-3 text-center lg:mx-0 lg:mt-5 lg:max-w-[440px] lg:flex-row lg:flex-wrap lg:self-start lg:pb-12 lg:text-left xl:max-w-[600px]">
        <p className="order-2 mt-1 text-[16px] leading-relaxed text-slate-200 lg:order-1 lg:mb-3 lg:mt-0 lg:basis-full lg:pr-10 lg:text-[17px] xl:text-[18px]">
          Para investir, quitar dívidas ou viajar sem culpa: você manda texto, áudio, foto da nota ou PDF, e o assistente faz todo o controle dos seus gastos por você.
        </p>
        <a href="#planos" data-proxima className="btn-gold order-1 rounded-full px-7 py-4 text-[17px] lg:order-2">
          Quero montar minha meta <ArrowRight className="h-5 w-5" />
        </a>
        {/* era "Testar 7 dias grátis" (WhatsApp); sem teste grátis desde 24/12/2026, desce direto aos planos */}
        <a
          href="#planos"
          className="order-3 inline-flex items-center justify-center rounded-full border border-white/20 px-7 py-3.5 text-[16px] font-semibold text-white transition hover:border-white/40 hover:bg-white/5"
        >
          Ver planos
        </a>
        <div className="order-4 mt-2 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] text-slate-300 lg:basis-full lg:justify-start">
          <span className="flex items-center gap-1.5"><Lock className="h-4 w-4 text-amber-400" /> Sem senha de banco ou Gov.br</span>
          <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-amber-400" /> Planos pagos com garantia de reembolso</span>
        </div>
      </div>
    </div>
  </section>
);

/* ---------- Faixa de confiança em loop ---------- */
const TRUST = [
  ['Sem senha de banco', 'NINGUÉM MEXE NO SEU DINHEIRO'],
  ['Sem senha do Gov.br', 'NEM DO PORTAL DO SERVIDOR'],
  ['Registro pelo WhatsApp', 'TEXTO, ÁUDIO, FOTO OU PDF'],
  ['Pagamento pela Hotmart', 'COMPRA 100% SEGURA'],
  ['Garantia de 7 dias', 'SEU DINHEIRO DE VOLTA'],
  ['Seus dados são seus', 'NÃO VENDEMOS INFORMAÇÕES'],
];

export const TrustMarquee: React.FC = () => (
  <div className="relative overflow-hidden border-y border-white/10 bg-navy-950 py-5">
    <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-navy-950 to-transparent" />
    <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-navy-950 to-transparent" />
    <div className="marquee flex w-max gap-12">
      {[...TRUST, ...TRUST].map(([a, b], i) => (
        <div key={i} className="flex shrink-0 items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-amber-400" />
          <div>
            <p className="text-[14px] font-semibold text-white">{a}</p>
            <p className="text-[10px] font-semibold tracking-[0.14em] text-slate-500">{b}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);