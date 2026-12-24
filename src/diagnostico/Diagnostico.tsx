/* Página /diagnostico: isca para os anúncios do Meta (captação de leads).
   Fluxo: apresentação -> 6 perguntas -> formulário (nome, WhatsApp, e-mail opcional, consentimento)
   -> resultado com nota, 3 dicas e o botão da Hotmart.
   O formulário vai para a função lead-site do Supabase (grava em site_leads com a chave de serviço).
   O evento Lead do Pixel só dispara depois que o servidor aceitou, com o mesmo event_id que a
   função manda para a API de Conversões (a Meta não conta em dobro). */
import { useEffect, useState } from 'react';
import { ANUAL_12X, LINKS, PRECOS, brl } from '../landing/data';
import { visitaAtual } from '../landing/rastreio';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../landing/supabase-publico';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

const POLITICA = 'https://membros.appfinancasdoservidor.digital/politica-de-privacidade';
const CONSENTIMENTO =
  'Quero receber meu resultado e contato do Finanças do Servidor por WhatsApp e e-mail. Li a Política de Privacidade.';

type Pergunta = { titulo: string; opcoes: { texto: string; pontos: number }[]; dica: string };

/* pontos: 3 = ótimo ... 0 = precisa de atenção. A dica aparece quando a resposta não foi a melhor. */
const PERGUNTAS: Pergunta[] = [
  {
    titulo: 'No fim do mês, sobra dinheiro do seu salário?',
    opcoes: [
      { texto: 'Sempre sobra', pontos: 3 },
      { texto: 'Às vezes sobra um pouco', pontos: 2 },
      { texto: 'Quase nunca sobra', pontos: 1 },
      { texto: 'Falta antes do mês acabar', pontos: 0 },
    ],
    dica: 'Anote todo gasto por 30 dias, até o cafezinho. Quem enxerga para onde o dinheiro vai quase sempre encontra gastos pequenos que, somados, pesam no mês.',
  },
  {
    titulo: 'Você sabe quanto gastou no mês passado?',
    opcoes: [
      { texto: 'Sei o valor certinho', pontos: 3 },
      { texto: 'Tenho uma ideia aproximada', pontos: 1 },
      { texto: 'Não faço ideia', pontos: 0 },
    ],
    dica: 'Registre cada gasto na hora em que ele acontece, nem que seja por áudio. Em um mês você sabe exatamente quanto vai para mercado, transporte, lazer e dívidas.',
  },
  {
    titulo: 'Quanto do seu salário vai para consignado e empréstimos?',
    opcoes: [
      { texto: 'Nada', pontos: 3 },
      { texto: 'Até 15%', pontos: 2 },
      { texto: 'De 15% a 30%', pontos: 1 },
      { texto: 'Mais de 30%', pontos: 0 },
    ],
    dica: 'Faça uma lista de todos os consignados: valor da parcela e quantas faltam. Antes de pegar outro, veja quanto sobra no mês e se não vale quitar primeiro o mais caro.',
  },
  {
    titulo: 'Você tem uma reserva para imprevistos?',
    opcoes: [
      { texto: 'Sim, de 6 meses de gastos ou mais', pontos: 3 },
      { texto: 'Sim, de 1 a 5 meses', pontos: 2 },
      { texto: 'Menos de 1 mês', pontos: 1 },
      { texto: 'Não tenho reserva', pontos: 0 },
    ],
    dica: 'Comece pequeno: separe um valor fixo assim que o salário cair, antes de gastar. Uma primeira meta boa é juntar o equivalente a 1 mês dos seus gastos.',
  },
  {
    titulo: 'Como você paga a fatura do cartão de crédito?',
    opcoes: [
      { texto: 'Pago tudo, sempre em dia', pontos: 3 },
      { texto: 'Às vezes parcelo a fatura', pontos: 1 },
      { texto: 'Pago o mínimo ou atraso', pontos: 0 },
    ],
    dica: 'Rotativo e parcelamento da fatura estão entre os juros mais altos que existem. Antes de novas compras parceladas, a prioridade é conseguir pagar a fatura inteira.',
  },
  {
    titulo: 'Você planeja o que fazer com o 13º e as férias?',
    opcoes: [
      { texto: 'Sim, já sei o destino de cada real', pontos: 3 },
      { texto: 'Mais ou menos', pontos: 1 },
      { texto: 'Gasto quando cai na conta', pontos: 0 },
    ],
    dica: 'Decida antes de o dinheiro cair: quanto vai para dívidas, quanto para a reserva e quanto para aproveitar. Dinheiro extra sem destino some rápido.',
  },
];

type Nivel = 'organizado' | 'atencao' | 'alerta';
const NIVEIS: Record<Nivel, { titulo: string; texto: string; cor: string }> = {
  organizado: {
    titulo: 'Suas finanças estão no caminho certo',
    texto: 'Você já tem bons hábitos. O próximo passo é manter o controle sem esforço e transformar o que sobra em metas.',
    cor: 'text-emerald-300',
  },
  atencao: {
    titulo: 'Atenção: dá para organizar melhor',
    texto: 'Você tem uma base, mas alguns pontos estão tirando dinheiro do seu bolso todo mês. Com pequenos ajustes, sobra mais.',
    cor: 'text-amber-300',
  },
  alerta: {
    titulo: 'Alerta: hora de arrumar a casa',
    texto: 'Hoje o salário está indo embora sem controle. A boa notícia: o primeiro passo é simples e começa por saber para onde vai cada real.',
    cor: 'text-red-300',
  },
};

function calcular(respostas: number[]) {
  const max = PERGUNTAS.reduce((s, p) => s + Math.max(...p.opcoes.map((o) => o.pontos)), 0);
  const soma = respostas.reduce((s, r, i) => s + PERGUNTAS[i].opcoes[r].pontos, 0);
  const nota = Math.round((soma / max) * 100);
  const nivel: Nivel = nota >= 75 ? 'organizado' : nota >= 45 ? 'atencao' : 'alerta';
  const dicas = respostas
    .map((r, i) => ({ i, falta: 3 - PERGUNTAS[i].opcoes[r].pontos }))
    .filter((x) => x.falta > 0)
    .sort((a, b) => b.falta - a.falta)
    .slice(0, 3)
    .map((x) => PERGUNTAS[x.i].dica);
  return { nota, nivel, dicas };
}

const novoEventId = () =>
  typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

const cookie = (nome: string) => document.cookie.match(new RegExp(`(?:^|; )${nome}=([^;]*)`))?.[1] ?? '';

function mascaraCelular(v: string) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/* Botão da Hotmart: plano anual, com a origem (sck) e src=diagnostico para aparecer no relatório da Hotmart */
const linkCompra = (() => {
  const url = new URL(LINKS.anual);
  url.searchParams.set('src', 'diagnostico');
  return url.toString();
})();

function Topo() {
  return (
    <div className="flex h-16 items-center gap-2.5 border-b border-white/5 bg-navy-950 px-4 sm:px-6">
      <img src="/logo.png" alt="" width="34" height="34" className="rounded-lg" />
      <span className="font-display text-[17px] font-bold tracking-tight text-white">Finanças do Servidor</span>
    </div>
  );
}

export default function Diagnostico() {
  const [etapa, setEtapa] = useState<'inicio' | 'perguntas' | 'contato' | 'resultado'>('inicio');
  const [atual, setAtual] = useState(0);
  const [respostas, setRespostas] = useState<number[]>([]);
  const [nome, setNome] = useState('');
  const [celular, setCelular] = useState('');
  const [email, setEmail] = useState('');
  const [aceito, setAceito] = useState(false);
  const [robo, setRobo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [etapa, atual]);

  const responder = (opcao: number) => {
    const novas = [...respostas.slice(0, atual), opcao];
    setRespostas(novas);
    if (atual + 1 < PERGUNTAS.length) setAtual(atual + 1);
    else setEtapa('contato');
  };

  const resultado = respostas.length === PERGUNTAS.length ? calcular(respostas) : null;

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultado) return;
    setErro('');
    if (nome.trim().length < 2) return setErro('Digite seu nome.');
    const digitos = celular.replace(/\D/g, '');
    if (digitos.length < 10 || digitos.length > 11) return setErro('Digite o WhatsApp com DDD, por exemplo (61) 99999-9999.');
    if (!aceito) return setErro('Para ver o resultado, marque a caixa de consentimento.');

    const q = new URLSearchParams(window.location.search);
    const { origem, visitante } = visitaAtual();
    const fbclid = q.get('fbclid');
    const eventId = novoEventId();
    setEnviando(true);
    try {
      const r = await fetch(`${SUPABASE_URL}/functions/v1/lead-site`, {
        method: 'POST',
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome.trim(),
          celular: digitos,
          email: email.trim() || null,
          consentimento: aceito,
          site: robo,
          event_id: eventId,
          diagnostico: { respostas, nota: resultado.nota, nivel: resultado.nivel },
          origem,
          visitante,
          utm_source: q.get('utm_source'),
          utm_medium: q.get('utm_medium'),
          utm_campaign: q.get('utm_campaign'),
          utm_content: q.get('utm_content'),
          utm_term: q.get('utm_term'),
          fbclid: Boolean(fbclid),
          fbp: cookie('_fbp'),
          fbc: cookie('_fbc') || (fbclid ? `fb.1.${Date.now()}.${fbclid}` : ''),
          pagina: window.location.pathname.slice(0, 60),
          url: `${window.location.origin}${window.location.pathname}`,
        }),
      });
      const dados = (await r.json().catch(() => ({}))) as { ok?: boolean; erro?: string };
      if (!r.ok || !dados.ok) throw new Error(dados.erro || 'Não foi possível enviar agora. Tente de novo.');
      window.fbq?.('track', 'Lead', { content_name: 'diagnostico' }, { eventID: eventId });
      setEtapa('resultado');
    } catch (x) {
      setErro(x instanceof Error && x.message !== 'Failed to fetch' ? x.message : 'Sem conexão. Tente de novo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-900 font-sans text-slate-100">
      <Topo />
      <main className="mx-auto max-w-xl px-4 pb-16 pt-8 sm:pt-12">
        {etapa === 'inicio' && (
          <section className="text-center">
            <span className="inline-block rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">
              Grátis · leva 2 minutos
            </span>
            <h1 className="mt-4 font-display text-[2.1rem] font-bold leading-tight tracking-tight text-white text-balance sm:text-5xl">
              Diagnóstico financeiro do <span className="text-amber-300">servidor público</span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-slate-300">
              Responda 6 perguntas rápidas sobre o seu salário e veja a nota das suas finanças, com 3 dicas práticas para começar hoje.
            </p>
            <button onClick={() => setEtapa('perguntas')} className="btn-gold mt-8 w-full max-w-xs py-4 text-lg">
              Começar o diagnóstico
            </button>
            <ul className="mx-auto mt-8 max-w-sm space-y-2 text-left text-sm text-slate-300">
              <li>✓ Feito para quem recebe salário de servidor</li>
              <li>✓ Sem perguntar quanto você ganha</li>
              <li>✓ Resultado na hora, na tela</li>
            </ul>
          </section>
        )}

        {etapa === 'perguntas' && (
          <section>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                Pergunta {atual + 1} de {PERGUNTAS.length}
              </span>
              {atual > 0 && (
                <button onClick={() => setAtual(atual - 1)} className="underline underline-offset-2">
                  Voltar
                </button>
              )}
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-white/10">
              <div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${(atual / PERGUNTAS.length) * 100}%` }} />
            </div>
            <h2 className="mt-6 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">{PERGUNTAS[atual].titulo}</h2>
            <div className="mt-6 space-y-3">
              {PERGUNTAS[atual].opcoes.map((o, i) => (
                <button
                  key={o.texto}
                  onClick={() => responder(i)}
                  className={`card w-full px-5 py-4 text-left text-base font-medium text-white ${respostas[atual] === i ? 'border-amber-400' : ''}`}
                >
                  {o.texto}
                </button>
              ))}
            </div>
          </section>
        )}

        {etapa === 'contato' && (
          <section>
            <h2 className="font-display text-2xl font-bold leading-snug text-white sm:text-3xl">Seu resultado está pronto!</h2>
            <p className="mt-2 text-slate-300">Diga para quem é o diagnóstico e veja sua nota com as 3 dicas.</p>
            <form onSubmit={enviar} className="mt-6 space-y-3" noValidate>
              <label className="block">
                <span className="text-sm text-slate-300">Seu nome</span>
                <input
                  required
                  autoComplete="name"
                  maxLength={80}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none focus:border-amber-400"
                />
              </label>
              <label className="block">
                <span className="text-sm text-slate-300">WhatsApp com DDD</span>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="(61) 99999-9999"
                  value={celular}
                  onChange={(e) => setCelular(mascaraCelular(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none focus:border-amber-400"
                />
              </label>
              <label className="block">
                <span className="text-sm text-slate-300">E-mail (se quiser)</span>
                <input
                  type="email"
                  autoComplete="email"
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none focus:border-amber-400"
                />
              </label>
              {/* campo escondido contra robôs */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={robo}
                onChange={(e) => setRobo(e.target.value)}
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
                name="site"
              />
              <label className="flex items-start gap-3 pt-1 text-sm leading-relaxed text-slate-300">
                <input
                  type="checkbox"
                  checked={aceito}
                  onChange={(e) => setAceito(e.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 accent-amber-400"
                />
                <span>
                  Quero receber meu resultado e contato do Finanças do Servidor por WhatsApp e e-mail. Li a{' '}
                  <a href={POLITICA} target="_blank" rel="noopener" className="text-amber-300 underline underline-offset-2">
                    Política de Privacidade
                  </a>
                  .
                </span>
              </label>
              {erro && (
                <p role="alert" className="text-sm text-red-300">
                  {erro}
                </p>
              )}
              <button type="submit" disabled={enviando} className="btn-gold w-full py-4 text-lg disabled:opacity-60">
                {enviando ? 'Enviando...' : 'Ver meu resultado'}
              </button>
              <p className="text-center text-xs text-slate-500">Não vendemos seus dados. Você pode pedir a exclusão quando quiser.</p>
            </form>
          </section>
        )}

        {etapa === 'resultado' && resultado && (
          <section>
            <div className="card p-6 text-center">
              <div className="text-sm text-slate-400">Sua nota</div>
              <div className={`font-display text-6xl font-bold tabular-nums ${NIVEIS[resultado.nivel].cor}`}>{resultado.nota}</div>
              <div className="text-xs text-slate-500">de 100</div>
              <h2 className="mt-4 font-display text-2xl font-bold text-white">{NIVEIS[resultado.nivel].titulo}</h2>
              <p className="mt-2 leading-relaxed text-slate-300">{NIVEIS[resultado.nivel].texto}</p>
            </div>

            <h3 className="mt-8 font-display text-xl font-bold text-white">
              {resultado.dicas.length ? 'Suas 3 dicas para começar' : 'Para continuar assim'}
            </h3>
            <ol className="mt-3 space-y-3">
              {(resultado.dicas.length
                ? resultado.dicas
                : ['Continue registrando todos os gastos e revise o mês antes de o salário cair. Constância é o que mantém o controle.']
              ).map((d, i) => (
                <li key={i} className="card flex gap-3 p-4 text-[15px] leading-relaxed text-slate-200">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-400 font-bold text-black">{i + 1}</span>
                  <span>{d}</span>
                </li>
              ))}
            </ol>

            <div className="card mt-8 p-6">
              <h3 className="font-display text-xl font-bold text-white">Faça isso sem planilha, direto no WhatsApp</h3>
              <p className="mt-2 leading-relaxed text-slate-300">
                No Finanças do Servidor você manda o gasto por texto, áudio, foto da nota fiscal ou PDF, e o assistente registra
                tudo. O painel mostra para onde foi cada real, com lembretes de contas e metas.
              </p>
              <a href={linkCompra} className="btn-gold mt-5 w-full py-4 text-lg">
                Quero organizar meu salário
              </a>
              <p className="mt-3 text-center text-sm text-slate-400">
                Plano anual: 12x de R$ {brl(ANUAL_12X.normal)} ou R$ {brl(PRECOS.anual)} à vista. Pagamento seguro pela Hotmart.
              </p>
              <p className="mt-2 text-center text-sm">
                <a href={`/${window.location.search}#planos`} className="text-amber-300 underline underline-offset-2">
                  Ver todos os planos
                </a>
              </p>
            </div>
          </section>
        )}
      </main>
      <footer className="border-t border-white/5 px-4 py-6 text-center text-xs text-slate-500">
        Finanças do Servidor ·{' '}
        <a href={POLITICA} target="_blank" rel="noopener" className="underline">
          Política de Privacidade
        </a>{' '}
        · {LINKS.suporteEmail}
      </footer>
    </div>
  );
}
