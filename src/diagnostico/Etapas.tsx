/* Etapas depois do formulário: resultado -> um pouco do app -> planos (cada um no seu checkout da Hotmart). */
import React from 'react';
import { BarChart3, Bell, Calculator, CreditCard, FileText, LineChart, Target, TrendingUp } from 'lucide-react';
import { ANUAL_12X, LINKS, PRECOS, brl } from '../landing/data';
import { FERRAMENTAS, GRUPOS, NIVEIS, type Extra, type Ferramenta, type Resultado } from './conteudo';

const Voltar: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button onClick={onClick} className="-ml-2 px-2 py-2 text-sm text-slate-400 underline underline-offset-2">
    Voltar
  </button>
);

const Selo: React.FC<{ children: React.ReactNode; forte?: boolean }> = ({ children, forte }) => (
  <span
    className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${
      forte ? 'bg-amber-400 text-navy-950' : 'border border-amber-400/40 text-amber-300'
    }`}
  >
    {children}
  </span>
);

/* ---------- 1. Resultado: nota, problema que mais pesa e a solução ---------- */
export const EtapaResultado: React.FC<{ r: Resultado; avancar: () => void }> = ({ r, avancar }) => (
  <section>
    <div className="card flex items-center gap-5 p-5">
      <div className="shrink-0 text-center">
        <div className="text-xs text-slate-400">Sua nota</div>
        <div className={`font-display text-5xl font-bold leading-none tabular-nums ${NIVEIS[r.nivel].cor}`}>{r.nota}</div>
        <div className="mt-1 text-xs text-slate-400">de 100</div>
      </div>
      <h2 className="font-display text-xl font-bold leading-snug text-white">{NIVEIS[r.nivel].titulo}</h2>
    </div>

    {r.problema && (
      <div className="mt-7">
        <p className="text-sm font-semibold text-slate-400">O que mais pesa para você hoje</p>
        <h3 className="mt-1 font-display text-[1.7rem] font-bold leading-tight text-white text-balance">{r.problema.texto}</h3>
        <p className="mt-3 leading-relaxed text-slate-300">
          <b className="text-white">Para começar:</b> {r.problema.dica}
        </p>
      </div>
    )}

    <div className="card mt-7 border-amber-400/60 p-5">
      <h3 className="font-display text-xl font-bold text-amber-300">
        {r.problema ? 'Temos a solução para isso' : 'Temos como facilitar isso'}
      </h3>
      <p className="mt-2 leading-relaxed text-slate-200">{r.solucao}</p>
      <button onClick={avancar} className="btn-gold mt-5 w-full rounded-xl py-4 text-lg">
        Ver como funciona
      </button>
    </div>

    {r.outrasDicas.length > 0 && (
      <div className="mt-8">
        <h3 className="font-display text-lg font-bold text-white">
          {r.outrasDicas.length > 1 ? 'Mais duas dicas para você' : 'Mais uma dica para você'}
        </h3>
        <ul className="mt-3 space-y-4 text-[15px] leading-relaxed text-slate-300">
          {r.outrasDicas.map((d) => (
            <li key={d} className="border-l-2 border-amber-400/60 pl-4">
              {d}
            </li>
          ))}
        </ul>
      </div>
    )}
  </section>
);

/* ---------- 2. Um pouco do app, começando pelo que resolve o problema da pessoa ---------- */

/* Conversa no formato das mensagens reais do assistente (src/landing/Respostas.tsx), com valores de exemplo */
const ConversaExemplo: React.FC = () => (
  <div className="wa-wallpaper space-y-2 px-3 py-4 text-[14px] leading-[19px] text-[#111b21]">
    <div className="ml-auto w-fit max-w-[84%] rounded-lg rounded-tr-none bg-[#d9fdd3] px-3 py-2 shadow-sm">gastei 45 no almoço</div>
    <div className="w-fit max-w-[88%] rounded-lg rounded-tl-none bg-white px-3 py-2 shadow-sm">
      Transação registrada com sucesso!
      <span className="mt-2 block">🏷️ Descrição: Almoço</span>
      <span className="block">💸 Valor: R$ 45,00</span>
      <span className="block">🔄 Tipo: 🟥 Despesa</span>
      <span className="block">🏷️ Categoria: Alimentação</span>
    </div>
  </div>
);

/* Aviso de meta no formato da mensagem real do assistente, com valores de exemplo */
const AlertaExemplo: React.FC = () => (
  <div className="wa-wallpaper px-3 py-4 text-[14px] leading-[19px] text-[#111b21]">
    <div className="w-fit max-w-[90%] rounded-lg rounded-tl-none bg-white px-3 py-2 shadow-sm">
      ⚠️ <b>Alerta de meta: Mercado do mês</b>
      <span className="mt-2 block">
        Carlos, você já usou <b>86%</b> do limite deste mês: R$ 1.204,30 de R$ 1.400,00.
      </span>
      <span className="mt-2 block">
        Ainda restam <b>R$ 195,70</b>. 💡
      </span>
    </div>
  </div>
);

const ICONES: Record<Extra['icone'], React.ElementType> = {
  meta: Target,
  lembrete: Bell,
  resumo: BarChart3,
  cartao: CreditCard,
  simular: Calculator,
  previsto: LineChart,
  relatorio: FileText,
  investir: TrendingUp,
};

const ListaExtras: React.FC<{ extras: Extra[]; alerta?: boolean }> = ({ extras, alerta }) => (
  <div className="card overflow-hidden">
    {alerta && <AlertaExemplo />}
    <ul className="divide-y divide-white/10 px-5">
      {extras.map((e) => {
        const Icone = ICONES[e.icone];
        return (
          <li key={e.nome} className="flex gap-3.5 py-4">
            <Icone aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <div className="min-w-0">
              <h4 className="font-display text-base font-bold leading-snug text-white">{e.nome}</h4>
              <p className="mt-0.5 text-[15px] leading-snug text-slate-300">{e.texto}</p>
            </div>
          </li>
        );
      })}
    </ul>
  </div>
);

/* Os outros pontos que a pessoa marcou, cada um com o recurso que ajuda */
const TambemAjuda: React.FC<{ itens: Resultado['tambem'] }> = ({ itens }) => (
  <div className="mt-8">
    <h3 className="font-display text-xl font-bold text-white">Também ajuda no que você respondeu</h3>
    <ul className="mt-3 space-y-4">
      {itens.map((t) => (
        <li key={t.problema} className="border-l-2 border-amber-400/60 pl-4">
          <p className="text-sm text-slate-400">{t.problema}</p>
          <p className="mt-0.5 text-[15px] leading-snug text-slate-200">
            <b className="text-white">{t.recurso}:</b> {t.texto}
            {t.soAnual && <span className="whitespace-nowrap font-semibold text-amber-300"> Só no plano Anual.</span>}
          </p>
        </li>
      ))}
    </ul>
  </div>
);

const CartaoFerramenta: React.FC<{ f: Ferramenta; principal: boolean }> = ({ f, principal }) => (
  <div className={`card overflow-hidden ${principal ? 'border-amber-400' : ''}`}>
    <div className="p-5">
      {(principal || f.soAnual) && (
        <div className="mb-2.5 flex flex-wrap gap-2">
          {principal && <Selo forte>Para o seu caso</Selo>}
          {f.soAnual && <Selo>Só no plano Anual</Selo>}
        </div>
      )}
      <h3 className="font-display text-lg font-bold leading-snug text-white">{f.nome}</h3>
      <p className="mt-1.5 text-[15px] leading-relaxed text-slate-300">{f.texto}</p>
    </div>
    {f.print ? (
      <img
        src={f.print.src}
        alt={f.print.alt}
        width={364}
        height={f.print.altura}
        decoding="async"
        className={`block w-full border-t border-white/10 bg-[#0b0d12] object-cover ${principal ? 'h-80' : 'h-52'}`}
        style={{ objectPosition: f.print.posicao }}
      />
    ) : (
      <ConversaExemplo />
    )}
  </div>
);

export const EtapaApp: React.FC<{ r: Resultado; avancar: () => void; voltar: () => void }> = ({ r, avancar, voltar }) => {
  const principal = FERRAMENTAS.find((f) => f.id === r.ferramenta)!;
  return (
    <section>
      <Voltar onClick={voltar} />
      <h2 className="mt-1 font-display text-[1.7rem] font-bold leading-tight text-white text-balance">
        Um controle financeiro completo, feito para servidor
      </h2>
      <p className="mt-2 text-slate-300">Veja tudo o que você passa a ter. As telas são do app, com valores de exemplo.</p>
      <div className="mt-6">
        <CartaoFerramenta f={principal} principal />
      </div>
      {r.tambem.length > 0 && <TambemAjuda itens={r.tambem} />}
      {GRUPOS.map((g) => (
        <div key={g.titulo} className="mt-10">
          <h3 className="font-display text-2xl font-bold text-white">{g.titulo}</h3>
          <div className="mt-4 space-y-4">
            {FERRAMENTAS.filter((f) => g.ferramentas.includes(f.id) && f.id !== principal.id).map((f) => (
              <CartaoFerramenta key={f.id} f={f} principal={false} />
            ))}
            <ListaExtras extras={g.extras} alerta={g.alerta} />
          </div>
        </div>
      ))}
      {/* botão sempre à mão no celular */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-navy-950 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button onClick={avancar} className="btn-gold mx-auto flex w-full max-w-xl rounded-xl py-4 text-lg">
          Ver os planos
        </button>
      </div>
    </section>
  );
};

/* ---------- 3. Planos: Mensal, Trimestral e Anual ---------- */

/* LINKS já leva a origem (sck); o src=diagnostico aparece no relatório da Hotmart.
   O clique em pay.hotmart.com dispara o InitiateCheckout (diagnostico/index.html). */
const comSrc = (link: string) => {
  const url = new URL(link);
  url.searchParams.set('src', 'diagnostico');
  return url.toString();
};

const PLANOS = [
  {
    nome: 'Mensal',
    chamada: 'Quer experimentar só um mês? Comece por aqui.',
    preco: PRECOS.mensalSem,
    periodo: 'por mês',
    detalhe: 'Cancele quando quiser.',
    extras: [] as string[],
    botao: 'Assinar o Mensal',
    link: comSrc(LINKS.mensalSem),
  },
  {
    nome: 'Trimestral',
    chamada: 'Três meses para criar o hábito.',
    preco: PRECOS.trimestralSem,
    periodo: 'a cada 3 meses',
    detalhe: `Dá R$ ${brl(PRECOS.trimestralSem / 3)} por mês.`,
    extras: [] as string[],
    botao: 'Assinar o Trimestral',
    link: comSrc(LINKS.trimestralSem),
  },
  {
    nome: 'Anual VIP',
    chamada: 'O ano inteiro, com todas as ferramentas.',
    preco: PRECOS.anual,
    periodo: 'à vista, por 12 meses',
    detalhe: `Ou 12x de R$ ${brl(ANUAL_12X.normal)} no cartão, com acréscimo.`,
    extras: [
      'Simuladores de crédito e amortização',
      'Diagnóstico financeiro completo',
      'Dependente incluso, sem custo extra',
      'Comunidade VIP e encontro mensal ao vivo',
    ],
    botao: 'Assinar o Anual',
    link: comSrc(LINKS.anual),
  },
];

const Itens: React.FC<{ itens: string[] }> = ({ itens }) => (
  <ul className="space-y-1.5 text-[15px] leading-snug text-slate-200">
    {itens.map((t) => (
      <li key={t} className="flex gap-2.5">
        <span aria-hidden className="text-emerald-400">✓</span>
        <span>{t}</span>
      </li>
    ))}
  </ul>
);

export const EtapaPlanos: React.FC<{ voltar: () => void }> = ({ voltar }) => (
  <section>
    <Voltar onClick={voltar} />
    <h2 className="mt-1 font-display text-[1.7rem] font-bold leading-tight text-white">Escolha como quer começar</h2>
    <div className="mt-4">
      <p className="mb-2 text-sm font-semibold text-slate-400">Todos os planos têm</p>
      <Itens
        itens={[
          'Registros ilimitados pelo WhatsApp',
          'Painel, saldo previsto e relatórios em PDF',
          'Metas, lembretes de contas e resumo semanal',
          'Cartões, faturas e parcelas',
          'Calculadoras de renda e de investimento',
        ]}
      />
    </div>

    <ul className="mt-6 space-y-4">
      {PLANOS.map((p) => (
        <li key={p.nome} className="card p-5">
          <h3 className="font-display text-xl font-bold text-white">{p.nome}</h3>
          <p className="mt-0.5 text-[15px] text-slate-300">{p.chamada}</p>
          <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
            <span className="font-display whitespace-nowrap text-3xl font-bold tabular-nums text-white">R$ {brl(p.preco)}</span>
            <span className="text-[15px] text-slate-300">{p.periodo}</span>
          </p>
          <p className="mt-1 text-sm text-slate-400">{p.detalhe}</p>
          {p.extras.length > 0 && (
            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="mb-2 text-sm font-semibold text-amber-300">Só o Anual tem</p>
              <Itens itens={p.extras} />
            </div>
          )}
          <a href={p.link} className="btn-gold mt-4 w-full rounded-xl py-3.5 text-base">
            {p.botao}
          </a>
        </li>
      ))}
    </ul>

    <p className="mt-5 text-center text-sm leading-relaxed text-slate-300">
      Pagamento seguro pela Hotmart. Garantia de 7 dias: se não for para você, peça o reembolso.
    </p>
    <p className="mt-3 text-center text-sm">
      <a href={`/${window.location.search}#planos`} className="inline-block py-2 text-amber-300 underline underline-offset-2">
        Ver planos com dependente
      </a>
    </p>
  </section>
);
