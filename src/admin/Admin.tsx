/* Página /admin do site de vendas: por qual caminho as pessoas chegaram e quem virou teste ou compra.
   Segurança: não há chave de serviço aqui. O login é o do Supabase Auth (conta de admin do painel) e
   quem decide se pode ver é o banco (função admin_site_resumo, que confere usuarios.is_admin).
   O token fica só na aba (sessionStorage) e some ao fechar. */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../landing/supabase-publico';
import { BlocoOrigem, Campo, Expansivel, fmtCompleta } from './Detalhes';
import Leads from './Leads';

type Periodo = 'hoje' | '7d' | '30d';
type Evento = { origem: string; tipo: 'visita' | 'whatsapp' | 'compra'; n: number; visitantes: number };
type Contagem = { origem: string; n: number };
type Conversao = { quando: string; tipo: 'cadastro' | 'compra'; nome: string; telefone: string; plano: string | null; origem: string | null; email?: string | null; situacao?: string | null; data_final_plano?: string | null; ultimo_acesso?: string | null; ultima_mensagem?: string | null; dias_teste?: number | null; criou_senha?: boolean | null };
type Ultimo = { quando: string; tipo: 'visita' | 'whatsapp' | 'compra'; visitante?: string | null; origem: string | null; referrer_host: string | null; pagina: string | null; fbclid: boolean; oferta: string | null };
type Resumo = { desde: string; eventos: Evento[]; ultimos?: Ultimo[]; cadastros: Contagem[]; compras: Contagem[]; conversoes: Conversao[] };

const TOKEN = 'fs_admin_token';

/* ---------- origem em português claro ---------- */

const ANUNCIO = /^(anuncio|anuncios|ads|ad|paid|cpc|pago|cpm|trafego-pago)/;

function rotuloOrigem(origem: string | null | undefined): string {
  if (!origem || origem === 'sem') return 'Sem registro (compra ou cadastro antigo)';
  const [fonte, meio = '', campanha = ''] = origem.split('|');
  const anuncio = ANUNCIO.test(meio) || ANUNCIO.test(campanha);
  if (fonte === 'instagram' || fonte === 'ig') return anuncio ? 'Instagram anúncio' : 'Instagram orgânico';
  if (fonte === 'facebook' || fonte === 'fb') return anuncio ? 'Facebook anúncio' : 'Facebook orgânico';
  if (fonte === 'meta') return 'Meta (Instagram ou Facebook, não dá para separar)';
  if (fonte === 'google') return meio === 'organico' || !meio ? 'Google (busca)' : 'Google anúncio';
  if (fonte.startsWith('afil')) return 'Afiliado';
  if (fonte === 'whatsapp') return 'WhatsApp (link compartilhado)';
  if (fonte === 'direto' || fonte === 'site' || fonte === 'painel') return 'Direto ou sem marcação';
  if (fonte === 'youtube' || fonte === 'tiktok' || fonte === 'x') return fonte === 'x' ? 'X (Twitter)' : fonte[0].toUpperCase() + fonte.slice(1);
  return `Outros: ${fonte.replace(/-/g, '.')}`;
}

const MEIOS: Record<string, string> = { bio: 'link da bio', story: 'story', stories: 'story', reel: 'reel', reels: 'reel', organico: 'orgânico', social: 'orgânico', anuncio: 'anúncio', ads: 'anúncio', cpc: 'anúncio' };

/** Detalhe do link: "instagram|bio|perfil|joao" -> "Instagram · link da bio · campanha: perfil · publicação/anúncio: joao". */
function rotuloLink(origem: string | null | undefined): string {
  if (!origem || origem === 'sem') return 'Sem registro';
  const [fonte, meio, campanha, conteudo] = origem.split('|');
  if (!meio && !campanha && !conteudo) return rotuloOrigem(origem);
  if (['direto', 'site', 'painel'].includes(fonte)) return rotuloOrigem(origem);
  const partes = [fonte[0].toUpperCase() + fonte.slice(1)];
  if (meio) partes.push(MEIOS[meio] ?? meio);
  if (campanha) partes.push(`campanha: ${campanha}`);
  if (conteudo) partes.push(`publicação/anúncio: ${conteudo}`);
  return partes.join(' · ');
}

const NOME_TIPO: Record<Ultimo['tipo'], string> = { visita: 'Visita', whatsapp: 'Clicou no teste grátis', compra: 'Clicou em comprar' };

/* Código da oferta (off= do link da Hotmart) -> nome do plano. Igual a src/landing/data.ts. */
const OFERTAS: Record<string, string> = {
  jgetfxt8: 'Mensal',
  '7uwqfyck': 'Mensal com dependente',
  yrgr5ya5: 'Trimestral',
  llojfdtp: 'Trimestral com dependente',
  hljd903u: 'Anual',
};
const nomeOferta = (o: string | null | undefined) => (o ? (OFERTAS[o] ?? o) : 'plano não identificado');
/* Clique no teste grátis: o campo "oferta" guarda qual botão do site foi clicado (desde 08/12/2026). */
const BOTOES: Record<string, string> = { 'site-topo': 'botão do topo', 'site-planos': 'botão dos planos', 'site-rodape': 'botão do rodapé' };

/* A Hotmart não devolve quem clicou, então a ligação entre clique e compra é provável, não certa:
   mesma origem e a compra veio até 3 horas depois do clique. */
const JANELA_MS = 3 * 60 * 60 * 1000;
const dentroDaJanela = (clique: string, compra: string) => {
  const d = new Date(compra).getTime() - new Date(clique).getTime();
  return d >= -60_000 && d <= JANELA_MS;
};
const compraDoClique = (u: Ultimo, conversoes: Conversao[]) =>
  conversoes.find((c) => c.tipo === 'compra' && (c.origem ?? 'sem') === (u.origem ?? 'sem') && dentroDaJanela(u.quando, c.quando));
const cliquesDaCompra = (c: Conversao, ultimos: Ultimo[]) =>
  ultimos.filter((u) => u.tipo === 'compra' && (u.origem ?? 'sem') === (c.origem ?? 'sem') && dentroDaJanela(u.quando, c.quando));
/* ---------- acesso ---------- */

class ErroAcesso extends Error {
  constructor(public codigo: 'login' | 'negado' | 'sessao' | 'sql' | 'rede', msg: string) {
    super(msg);
  }
}

async function entrar(email: string, senha: string): Promise<string> {
  let r: Response;
  try {
    r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: senha }),
    });
  } catch {
    throw new ErroAcesso('rede', 'Sem conexão. Tente de novo.');
  }
  if (!r.ok) throw new ErroAcesso('login', 'E-mail ou senha incorretos. Se você entra no painel só com o Google, não há senha para usar aqui.');
  const dados = (await r.json()) as { access_token?: string };
  if (!dados.access_token) throw new ErroAcesso('login', 'Não foi possível entrar.');
  return dados.access_token;
}

async function buscarResumo(token: string, periodo: Periodo): Promise<Resumo> {
  let r: Response;
  try {
    r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/admin_site_resumo`, {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_periodo: periodo }),
    });
  } catch {
    throw new ErroAcesso('rede', 'Sem conexão. Tente de novo.');
  }
  if (r.status === 401) throw new ErroAcesso('sessao', 'Sua sessão expirou. Entre de novo.');
  if (r.status === 404) {
    throw new ErroAcesso('sql', 'O banco ainda não tem o registro de visitas. Falta rodar o SQL 20261204_site_rastreio_visitas.sql no Supabase.');
  }
  if (!r.ok) {
    const texto = await r.text();
    if (r.status === 403 || texto.includes('acesso negado')) {
      throw new ErroAcesso('negado', 'Esta conta não é de administrador.');
    }
    throw new ErroAcesso('rede', 'Não foi possível carregar os dados.');
  }
  return (await r.json()) as Resumo;
}

/* ---------- números ---------- */

type Linha = { rotulo: string; visitas: number; whatsapp: number; compraClique: number; cadastros: number; compras: number };

function somar<T>(lista: T[], chave: (x: T) => string, valor: (x: T) => Partial<Linha>, rotulo: (k: string) => string) {
  const mapa = new Map<string, Linha>();
  for (const item of lista) {
    const k = chave(item);
    const l = mapa.get(k) ?? { rotulo: rotulo(k), visitas: 0, whatsapp: 0, compraClique: 0, cadastros: 0, compras: 0 };
    const v = valor(item);
    l.visitas += v.visitas ?? 0;
    l.whatsapp += v.whatsapp ?? 0;
    l.compraClique += v.compraClique ?? 0;
    l.cadastros += v.cadastros ?? 0;
    l.compras += v.compras ?? 0;
    mapa.set(k, l);
  }
  return mapa;
}

function montarLinhas(resumo: Resumo, chaveDe: (o: string) => string, rotuloDe: (k: string) => string): Linha[] {
  const mapa = new Map<string, Linha>();
  const juntar = (parcial: Map<string, Linha>) => {
    parcial.forEach((l, k) => {
      const atual = mapa.get(k) ?? { rotulo: l.rotulo, visitas: 0, whatsapp: 0, compraClique: 0, cadastros: 0, compras: 0 };
      atual.visitas += l.visitas;
      atual.whatsapp += l.whatsapp;
      atual.compraClique += l.compraClique;
      atual.cadastros += l.cadastros;
      atual.compras += l.compras;
      mapa.set(k, atual);
    });
  };
  juntar(
    somar(resumo.eventos, (e) => chaveDe(e.origem), (e) => ({
      visitas: e.tipo === 'visita' ? e.n : 0,
      whatsapp: e.tipo === 'whatsapp' ? e.n : 0,
      compraClique: e.tipo === 'compra' ? e.n : 0,
    }), rotuloDe),
  );
  juntar(somar(resumo.cadastros, (c) => chaveDe(c.origem), (c) => ({ cadastros: c.n }), rotuloDe));
  juntar(somar(resumo.compras, (c) => chaveDe(c.origem), (c) => ({ compras: c.n }), rotuloDe));
  return [...mapa.values()].sort(
    (a, b) => b.compras - a.compras || b.cadastros - a.cadastros || b.whatsapp + b.compraClique - (a.whatsapp + a.compraClique) || b.visitas - a.visitas,
  );
}

const fmtData = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

/* ---------- tela ---------- */

const PERIODOS: { id: Periodo; nome: string }[] = [
  { id: 'hoje', nome: 'Hoje' },
  { id: '7d', nome: '7 dias' },
  { id: '30d', nome: '30 dias' },
];

function Cartao({ titulo, valor, dica }: { titulo: string; valor: number; dica?: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="text-xs font-medium text-slate-400">{titulo}</div>
      <div className="mt-1 font-display text-3xl font-bold tabular-nums text-white">{valor}</div>
      {dica && <div className="mt-1 text-[11px] leading-tight text-slate-500">{dica}</div>}
    </div>
  );
}

function Tabela({ titulo, linhas, vazio }: { titulo: string; linhas: Linha[]; vazio: string }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03]">
      <h2 className="border-b border-white/10 px-4 py-3 text-sm font-semibold text-white">{titulo}</h2>
      {linhas.length === 0 ? (
        <p className="px-4 py-6 text-sm text-slate-400">{vazio}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">Caminho</th>
                <th className="px-2 py-2 text-right font-medium">Visitas</th>
                <th className="px-2 py-2 text-right font-medium">Teste grátis</th>
                <th className="px-2 py-2 text-right font-medium">Clique compra</th>
                <th className="px-2 py-2 text-right font-medium">Cadastros</th>
                <th className="px-4 py-2 text-right font-medium">Compras</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {linhas.map((l) => (
                <tr key={l.rotulo}>
                  <td className="px-4 py-2.5 text-slate-200">{l.rotulo}</td>
                  <td className="px-2 py-2.5 text-right tabular-nums">{l.visitas}</td>
                  <td className="px-2 py-2.5 text-right tabular-nums">{l.whatsapp}</td>
                  <td className="px-2 py-2.5 text-right tabular-nums">{l.compraClique}</td>
                  <td className="px-2 py-2.5 text-right tabular-nums">{l.cadastros}</td>
                  <td className={`px-4 py-2.5 text-right tabular-nums ${l.compras ? 'font-bold text-amber-300' : ''}`}>{l.compras}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function Login({ aoEntrar, aviso }: { aoEntrar: (token: string) => void; aviso: string }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState(aviso);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setErro('');
    try {
      aoEntrar(await entrar(email.trim(), senha));
    } catch (x) {
      setErro(x instanceof Error ? x.message : 'Não foi possível entrar.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5">
      <img src="/logo.png" alt="" width="44" height="44" className="mb-5 rounded-xl" />
      <h1 className="font-display text-2xl font-bold text-white">Origem das visitas</h1>
      <p className="mt-1 text-sm text-slate-400">Área restrita. Entre com a conta de administrador do painel.</p>
      <form onSubmit={enviar} className="mt-6 space-y-3">
        <input
          type="email"
          required
          autoComplete="username"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none focus:border-amber-400"
        />
        <input
          type="password"
          required
          autoComplete="current-password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none focus:border-amber-400"
        />
        {erro && <p role="alert" className="text-sm text-red-300">{erro}</p>}
        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-xl bg-amber-400 px-4 py-3 font-semibold text-black disabled:opacity-60"
        >
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}

export default function Admin() {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(TOKEN));
  const [aviso, setAviso] = useState('');
  const [periodo, setPeriodo] = useState<Periodo>('7d');
  const [aba, setAba] = useState<'visitas' | 'leads'>(() => (window.location.hash === '#leads' ? 'leads' : 'visitas'));
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  const sair = useCallback((mensagem = '') => {
    sessionStorage.removeItem(TOKEN);
    setToken(null);
    setResumo(null);
    setAviso(mensagem);
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancelado = false;
    setCarregando(true);
    setErro('');
    buscarResumo(token, periodo)
      .then((r) => !cancelado && setResumo(r))
      .catch((x) => {
        if (cancelado) return;
        if (x instanceof ErroAcesso && (x.codigo === 'sessao' || x.codigo === 'negado')) sair(x.message);
        else setErro(x instanceof Error ? x.message : 'Erro ao carregar.');
      })
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [token, periodo, sair]);

  const total = useMemo(() => {
    const soma = (t: Evento['tipo']) => (resumo?.eventos ?? []).filter((e) => e.tipo === t).reduce((s, e) => s + e.n, 0);
    return {
      visitas: soma('visita'),
      visitantes: (resumo?.eventos ?? []).filter((e) => e.tipo === 'visita').reduce((s, e) => s + e.visitantes, 0),
      whatsapp: soma('whatsapp'),
      compraClique: soma('compra'),
      cadastros: (resumo?.cadastros ?? []).reduce((s, c) => s + c.n, 0),
      compras: (resumo?.compras ?? []).reduce((s, c) => s + c.n, 0),
    };
  }, [resumo]);

  const porOrigem = useMemo(() => (resumo ? montarLinhas(resumo, (o) => rotuloOrigem(o), (k) => k) : []), [resumo]);
  const porLink = useMemo(() => (resumo ? montarLinhas(resumo, (o) => (o === 'sem' ? 'sem' : o), rotuloLink) : []), [resumo]);
  const semDados = resumo && !resumo.eventos.length && !resumo.cadastros.length && !resumo.compras.length;

  if (!token) {
    return (
      <Login
        aviso={aviso}
        aoEntrar={(t) => {
          sessionStorage.setItem(TOKEN, t);
          setAviso('');
          setToken(t);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="" width="34" height="34" className="rounded-lg" />
          <h1 className="font-display text-lg font-bold text-white sm:text-xl">Origem das visitas</h1>
        </div>
        <button onClick={() => sair()} className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-300">
          Sair
        </button>
      </header>

      <div role="tablist" aria-label="Seção" className="mt-5 flex gap-2 border-b border-white/10">
        {([['visitas', 'Visitas e vendas'], ['leads', 'Leads do diagnóstico']] as const).map(([id, nome]) => (
          <button
            key={id}
            role="tab"
            aria-selected={aba === id}
            onClick={() => {
              setAba(id);
              history.replaceState(null, '', id === 'leads' ? '#leads' : window.location.pathname);
            }}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-semibold ${aba === id ? 'border-amber-400 text-white' : 'border-transparent text-slate-400'}`}
          >
            {nome}
          </button>
        ))}
      </div>

      {aba === 'leads' ? (
        <Leads token={token} aoExpirar={sair} />
      ) : (
      <>
      <div role="tablist" aria-label="Período" className="mt-5 inline-flex rounded-xl border border-white/10 bg-white/5 p-1">
        {PERIODOS.map((p) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={periodo === p.id}
            onClick={() => setPeriodo(p.id)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${periodo === p.id ? 'bg-amber-400 text-black' : 'text-slate-300'}`}
          >
            {p.nome}
          </button>
        ))}
      </div>

      {erro && (
        <p role="alert" className="mt-5 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          {erro}
        </p>
      )}
      {carregando && !resumo && <p className="mt-6 text-sm text-slate-400">Carregando...</p>}

      {resumo && (
        <div className={`mt-5 space-y-5 ${carregando ? 'opacity-60' : ''}`}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Cartao titulo="Visitas" valor={total.visitas} dica={`${total.visitantes} pessoas diferentes`} />
            <Cartao titulo="Cliques no teste grátis" valor={total.whatsapp} dica="botão de teste grátis (abre o WhatsApp do assistente)" />
            <Cartao titulo="Cliques na compra" valor={total.compraClique} dica="botões da Hotmart" />
            <Cartao titulo="Cadastros" valor={total.cadastros} dica="teste grátis e compras" />
            <Cartao titulo="Compras" valor={total.compras} dica="planos pagos" />
          </div>

          {semDados && (
            <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm leading-relaxed text-amber-100">
              <strong>Ainda não há dados neste período.</strong> As visitas começam a aparecer assim que o registro do site entrar no ar e
              alguém abrir a página. Cadastros e compras vêm do banco de clientes.
            </div>
          )}

          <Tabela
            titulo="Por onde chegaram (Instagram, Facebook, Google...)"
            linhas={porOrigem}
            vazio="Sem visitas, cadastros ou compras neste período."
          />
          <Tabela
            titulo="Por link de divulgação (campanha, perfil de parceiro...)"
            linhas={porLink}
            vazio="Sem links marcados neste período."
          />

          <section className="rounded-2xl border border-white/10 bg-white/[0.03]">
            <h2 className="border-b border-white/10 px-4 py-3 text-sm font-semibold text-white">
              Últimas conversões <span className="font-normal text-slate-500">(toque para ver os detalhes)</span>
            </h2>
            {resumo.conversoes.length === 0 ? (
              <p className="px-4 py-6 text-sm text-slate-400">Nenhum cadastro ou compra neste período.</p>
            ) : (
              <ul className="divide-y divide-white/5">
                {resumo.conversoes.map((c, i) => (
                  <Expansivel
                    key={i}
                    resumo={
                      <>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                c.tipo === 'compra' ? 'bg-amber-400 text-black' : 'bg-white/10 text-slate-200'
                              }`}
                            >
                              {c.tipo === 'compra' ? 'Compra' : 'Cadastro'}
                            </span>
                            <span className="text-slate-100">{c.nome || 'Sem nome'}</span>
                            <span className="text-slate-400">{c.telefone}</span>
                          </div>
                          <div className="mt-0.5 text-xs text-slate-400">
                            {fmtData(c.quando)} · {c.plano || 'sem plano'}
                          </div>
                        </div>
                        <div className="max-w-[260px] text-right text-xs font-medium text-slate-300">{rotuloOrigem(c.origem)}</div>
                      </>
                    }
                  >
                    {c.tipo === 'compra' && (
                      <Campo nome="Foi até a Hotmart?">
                        {(() => {
                          const cl = cliquesDaCompra(c, resumo.ultimos ?? []);
                          return cl.length
                            ? `Sim, provavelmente: clicou em comprar o plano ${[...new Set(cl.map((x) => nomeOferta(x.oferta)))].join(', ')} e finalizou.`
                            : 'Nenhum clique registrado com a mesma origem nas 3 horas antes (pode ser antes do rastreio ou por outro caminho).';
                        })()}
                      </Campo>
                    )}
                    <Campo nome="Nome">{c.nome || 'Sem nome'}</Campo>
                    <Campo nome="Telefone">{c.telefone || '-'}</Campo>
                    <Campo nome="E-mail">{c.email || '-'}</Campo>
                    <Campo nome={c.tipo === 'compra' ? 'Compra em' : 'Cadastro em'}>{fmtCompleta(c.quando)}</Campo>
                    <Campo nome="Plano">{c.plano || 'sem plano'}</Campo>
                    <Campo nome="Situação">{c.situacao || '-'}</Campo>
                    {c.data_final_plano && <Campo nome="Plano vale até">{fmtCompleta(c.data_final_plano)}</Campo>}
                    {c.dias_teste != null && c.tipo === 'cadastro' && <Campo nome="Dias de teste restantes">{c.dias_teste}</Campo>}
                    <Campo nome="Mandou mensagem no WhatsApp">{c.ultima_mensagem ? fmtCompleta(c.ultima_mensagem) : 'ainda não'}</Campo>
                    <Campo nome="Último acesso ao painel">{c.ultimo_acesso ? fmtCompleta(c.ultimo_acesso) : 'nunca'}</Campo>
                    <Campo nome="Criou senha no painel">{c.criou_senha ? 'sim' : 'não'}</Campo>
                    <BlocoOrigem origem={c.origem} info={{ rotulo: rotuloOrigem(c.origem), detalhe: rotuloLink(c.origem) }} />
                  </Expansivel>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.03]">
            <h2 className="border-b border-white/10 px-4 py-3 text-sm font-semibold text-white">
              Últimas visitas e cliques <span className="font-normal text-slate-500">(toque para ver os detalhes)</span>
            </h2>
            {!resumo.ultimos || resumo.ultimos.length === 0 ? (
              <p className="px-4 py-6 text-sm text-slate-400">Nenhuma visita registrada neste período.</p>
            ) : (
              <ul className="divide-y divide-white/5">
                {resumo.ultimos.map((u, i) => (
                  <Expansivel
                    key={i}
                    resumo={
                      <>
                        <div>
                          <div className="font-medium text-slate-100">
                            {NOME_TIPO[u.tipo]}
                            {u.tipo === 'compra' ? ` · ${nomeOferta(u.oferta)}` : u.tipo === 'whatsapp' && u.oferta ? ` · ${BOTOES[u.oferta] ?? u.oferta}` : ''}
                          </div>
                          {u.tipo === 'compra' && (
                            <span
                              className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                compraDoClique(u, resumo.conversoes) ? 'bg-emerald-400 text-black' : 'bg-white/10 text-slate-300'
                              }`}
                            >
                              {compraDoClique(u, resumo.conversoes) ? 'Finalizou a compra' : 'Não finalizou (até agora)'}
                            </span>
                          )}
                          <div className="text-xs text-slate-400">{fmtData(u.quando)}</div>
                        </div>
                        <div className="max-w-[260px] text-right text-xs font-medium text-slate-300">{rotuloOrigem(u.origem)}</div>
                      </>
                    }
                  >
                    <Campo nome="Quando">{fmtCompleta(u.quando)}</Campo>
                    <Campo nome="O que fez">{NOME_TIPO[u.tipo]}</Campo>
                    <Campo nome="Página de entrada">{u.pagina || '/'}</Campo>
                    <Campo nome="Veio do site">{u.referrer_host || 'nenhum (abriu direto ou o app escondeu a origem)'}</Campo>
                    {u.fbclid && <Campo nome="Clique da Meta">Sim, veio de um clique do Instagram ou Facebook</Campo>}
                    {u.tipo === 'compra' && (
                      <>
                        <Campo nome="Plano que escolheu">{nomeOferta(u.oferta)}</Campo>
                        <Campo nome="Finalizou a compra?">
                          {(() => {
                            const c = compraDoClique(u, resumo.conversoes);
                            return c
                              ? `Provavelmente sim: ${c.nome}, plano ${c.plano || '-'} (${fmtCompleta(c.quando)})`
                              : 'Não até agora. A compra pode ainda sair, ou a pessoa desistiu no checkout.';
                          })()}
                        </Campo>
                      </>
                    )}
                    {u.visitante && (
                      <Campo nome="Outros passos desta pessoa">
                        {(resumo.ultimos ?? [])
                          .filter((x) => x.visitante === u.visitante && x !== u)
                          .map((x) => `${NOME_TIPO[x.tipo]}${x.tipo === 'compra' ? ` (${nomeOferta(x.oferta)})` : ''} · ${fmtCompleta(x.quando)}`)
                          .join(' | ') || 'nenhum outro registro neste período'}
                      </Campo>
                    )}
                    <BlocoOrigem origem={u.origem} info={{ rotulo: rotuloOrigem(u.origem), detalhe: rotuloLink(u.origem) }} />
                  </Expansivel>
                ))}
              </ul>
            )}
          </section>
          <p className="text-xs leading-relaxed text-slate-500">
            Visitas e cliques vêm do registro do site (a partir de quando ele entrou no ar). Cadastros e compras vêm dos clientes: só têm
            origem os que chegaram depois de 26/11/2026. Quem comprou antes aparece como "Sem registro".
          </p>
        </div>
      )}
      </>
      )}
    </div>
  );
}
