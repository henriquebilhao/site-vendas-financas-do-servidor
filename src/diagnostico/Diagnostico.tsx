/* Página /diagnostico: destino dos anúncios do Meta (captação de leads e venda).
   Fluxo (pedido do Henrique, 24/12/2026): 6 perguntas -> formulário (nome, WhatsApp, e-mail opcional,
   consentimento) -> resultado com a nota e o problema que mais pesa -> um pouco do app -> planos (Hotmart).
   O lead já fica salvo no formulário, mesmo que a pessoa saia nas etapas seguintes.
   O formulário vai para a função lead-site do Supabase (grava em site_leads com a chave de serviço).
   O evento Lead do Pixel só dispara depois que o servidor aceitou, com o mesmo event_id que a
   função manda para a API de Conversões (a Meta não conta em dobro).
   Prévia da Vercel (*.vercel.app): não salva lead nem carrega o Pixel (ver diagnostico/index.html). */
import { useEffect, useState } from 'react';
import { LINKS } from '../landing/data';
import { visitaAtual } from '../landing/rastreio';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../landing/supabase-publico';
import { EtapaApp, EtapaPlanos, EtapaResultado } from './Etapas';
import { PERGUNTAS, calcular } from './conteudo';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

const POLITICA = 'https://membros.appfinancasdoservidor.digital/politica-de-privacidade';

/** Prévia para conferir a página antes de publicar: o caminho anda, mas nada é salvo. */
const PREVIA = window.location.hostname.endsWith('.vercel.app');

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

function Topo() {
  return (
    <div className="flex h-16 items-center gap-2.5 border-b border-white/5 bg-navy-950 px-4 sm:px-6">
      <img src="/logo.png" alt="" width="34" height="34" className="rounded-lg" />
      <span className="font-display text-[17px] font-bold tracking-tight text-white">Finanças do Servidor</span>
    </div>
  );
}

export default function Diagnostico() {
  const [etapa, setEtapa] = useState<'perguntas' | 'contato' | 'resultado' | 'app' | 'planos'>('perguntas');
  const [atual, setAtual] = useState(0);
  const [respostas, setRespostas] = useState<number[]>([]);
  const [nome, setNome] = useState('');
  const [celular, setCelular] = useState('');
  const [email, setEmail] = useState('');
  const [aceito, setAceito] = useState(false);
  const [robo, setRobo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  // um só por visita: se a pessoa precisar enviar de novo, a Meta não conta dois leads
  const [eventId] = useState(novoEventId);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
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
    if (PREVIA) return setEtapa('resultado');
    setErro('');
    if (nome.trim().length < 2) return setErro('Digite seu nome.');
    const digitos = celular.replace(/\D/g, '');
    if (digitos.length < 10 || digitos.length > 11) return setErro('Digite o WhatsApp com DDD, por exemplo (61) 99999-9999.');
    if (!aceito) return setErro('Para ver o resultado, marque a caixa de consentimento.');

    const q = new URLSearchParams(window.location.search);
    const { origem, visitante } = visitaAtual();
    const fbclid = q.get('fbclid');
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
      {PREVIA && (
        <p className="bg-amber-400 px-4 py-1.5 text-center text-xs font-semibold text-navy-950">
          Prévia: nada é salvo, pode avançar sem preencher
        </p>
      )}
      <main className="mx-auto max-w-xl px-4 pb-16 pt-8 sm:pt-12">
        {etapa === 'perguntas' && (
          <section>
            {atual === 0 && (
              <div className="mb-7">
                <h1 className="font-display text-2xl font-bold leading-tight text-white text-balance sm:text-3xl">
                  Controle financeiro completo para <span className="text-amber-300">servidor</span>
                </h1>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-300">
                  WhatsApp, painel, calculadora, simuladores e diagnóstico em um só app. Responda 6 perguntas e veja por onde começar.
                </p>
              </div>
            )}
            <div className="flex min-h-9 items-center justify-between text-sm text-slate-400">
              <span>
                Pergunta {atual + 1} de {PERGUNTAS.length}
              </span>
              {atual > 0 && (
                <button onClick={() => setAtual(atual - 1)} className="-mr-2 px-2 py-2 underline underline-offset-2">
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
            <p className="mt-2 text-slate-300">Diga para quem é e veja a sua nota, o que mais pesa no seu bolso e como resolver.</p>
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
              <button type="submit" disabled={enviando} className="btn-gold w-full rounded-xl py-4 text-lg disabled:opacity-60">
                {enviando ? 'Enviando...' : 'Ver meu resultado'}
              </button>
              <p className="text-center text-xs text-slate-500">Não vendemos seus dados. Você pode pedir a exclusão quando quiser.</p>
            </form>
          </section>
        )}

        {etapa === 'resultado' && resultado && <EtapaResultado r={resultado} avancar={() => setEtapa('app')} />}
        {etapa === 'app' && resultado && (
          <EtapaApp primeira={resultado.ferramenta} avancar={() => setEtapa('planos')} voltar={() => setEtapa('resultado')} />
        )}
        {etapa === 'planos' && <EtapaPlanos voltar={() => setEtapa('app')} />}
      </main>
      {/* na etapa do app há um botão fixo embaixo: sobra espaço para ele não cobrir o rodapé */}
      <footer className={`border-t border-white/5 px-4 pt-6 text-center text-xs text-slate-500 ${etapa === 'app' ? 'pb-32' : 'pb-6'}`}>
        Finanças do Servidor ·{' '}
        <a href={POLITICA} target="_blank" rel="noopener" className="underline">
          Política de Privacidade
        </a>{' '}
        · {LINKS.suporteEmail}
      </footer>
    </div>
  );
}
