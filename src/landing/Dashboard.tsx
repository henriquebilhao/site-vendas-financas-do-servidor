import React from 'react';
import { ArrowRight, CalendarClock, LineChart, Smartphone, Tags, TrendingUp, Wallet } from 'lucide-react';
import { Reveal, SectionTitle } from './ui';

/* ==========================================================================
   Dobra: o painel por dentro (computador + celular), só com as descrições
   ========================================================================== */

const PARTES = [
  { icon: Wallet, t: 'Saldo do mês', d: 'Quanto entrou, quanto saiu e quanto ainda sobra, logo no topo do painel.' },
  { icon: TrendingUp, t: 'Receitas e despesas', d: 'Salário, rendas extras e gastos do período, comparados com o mês anterior.' },
  { icon: CalendarClock, t: 'A receber e parcelas', d: 'O que ainda vai entrar e as compras parceladas que ainda faltam pagar.' },
  { icon: LineChart, t: 'Fluxo de caixa de 12 meses', d: 'Um gráfico que mostra como suas receitas e despesas vêm evoluindo.' },
  { icon: Tags, t: 'Categorias e metas', d: 'Para onde o dinheiro está indo e quanto você ainda pode gastar em cada meta.' },
  { icon: Smartphone, t: 'No computador e no celular', d: 'O que você manda pelo WhatsApp aparece no painel, onde você estiver.' },
];

const BrowserBar: React.FC<{ url: string }> = ({ url }) => (
  <div className="flex items-center gap-1.5 border-b border-white/5 bg-navy-950 px-4 py-2.5">
    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
    <span className="ml-3 min-w-0 truncate rounded-md bg-white/5 px-3 py-1 text-[11px] text-slate-400">🔒 {url}</span>
  </div>
);

/* Print real do painel no computador (conta com dados de exemplo) */
const DesktopMock: React.FC = () => (
  <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-950 shadow-2xl shadow-black/50">
    <BrowserBar url="membros.appfinancasdoservidor.digital/dashboard" />
    <img
      src="/prints/painel-computador.png"
      alt="Painel do Finanças do Servidor no computador: saldo do mês, receitas, despesas, fluxo de caixa de 12 meses e despesas por categoria"
      width={800}
      height={499}
      loading="lazy"
      decoding="async"
      className="block h-auto w-full"
    />
  </div>
);

/* Print real do painel no celular (conta com dados de exemplo) */
const MobileMock: React.FC = () => (
  <div className="rounded-[28px] border border-slate-600/60 bg-gradient-to-b from-slate-700 to-slate-900 p-[6px] shadow-2xl shadow-black/60">
    <div className="overflow-hidden rounded-[23px] bg-navy-950">
      <img
        src="/prints/painel-celular.png"
        alt="Painel do Finanças do Servidor no celular: saldo do mês, receitas, despesas, valores a receber e compras parceladas"
        width={364}
        height={788}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full"
      />
    </div>
  </div>
);

export const DashboardFeatures: React.FC = () => (
  <section id="painel" className="relative overflow-hidden bg-navy-900 py-12 sm:py-16">
    <div className="pointer-events-none absolute right-0 top-1/3 h-[500px] w-[700px] rounded-full bg-blue-700/20 blur-[140px]" />
    <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
      <SectionTitle
        eyebrow="Conheça o app"
        title={
          <>
            Seu mês inteiro em um <span className="text-amber-300">painel simples</span> de entender.
          </>
        }
        sub="Você conversa no WhatsApp. O painel organiza tudo sozinho, no computador ou no celular."
      />

      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <Reveal delay={0.15} className="relative min-w-0 pb-24 pr-4 sm:pb-20 sm:pr-14 lg:order-2">
          <DesktopMock />
          <div className="float-slow absolute -bottom-2 right-0 w-[150px] sm:w-[190px]">
            <MobileMock />
          </div>
        </Reveal>

        <Reveal className="min-w-0 lg:order-1">
          <ul className="space-y-5">
            {PARTES.map(({ icon: I, t, d }) => (
              <li key={t} className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                  <I className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-[16px] font-bold leading-snug text-white sm:text-[17px]">{t}</h3>
                  <p className="mt-1 text-[14.5px] leading-relaxed text-slate-300">{d}</p>
                </div>
              </li>
            ))}
          </ul>
          <a href="#planos" data-proxima className="btn-gold mt-8 rounded-full px-6 py-3.5 text-[15px]">
            Quero esse painel <ArrowRight className="h-4 w-4" />
          </a>
        </Reveal>
      </div>
    </div>
  </section>
);
