/* Rastreio próprio de visitas: de onde cada pessoa chegou e se clicou no WhatsApp ou na compra.
   O Meta Pixel só manda dados para a Meta; este registro fica no nosso banco (tabela site_eventos)
   e alimenta a página /admin.

   - Guarda por 30 dias, só neste navegador, a primeira origem (campanha, rede social, Google, direto)
     e um código aleatório do visitante. Não guarda IP, nome, e-mail nem telefone.
   - O banco só aceita inserir (RLS); falha de rede nunca atrapalha o site.
   - Não registra em localhost, em prévias da Vercel nem na página /admin. */
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './supabase-publico';

const CHAVE = 'fs_visita';
const TRINTA_DIAS = 30 * 24 * 60 * 60 * 1000;
const SITES = ['appfinancasdoservidor.digital', 'www.appfinancasdoservidor.digital'];

type Entrada = { v: string; origem: string; ref: string; pagina: string; fbclid: boolean; ts: number };

const limpar = (valor: string | null | undefined, max = 30) =>
  (valor ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, max)
    .replace(/^-+|-+$/g, '');

const aleatorio = () => {
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => (b % 36).toString(36)).join('');
};

/** Só o endereço do site de onde veio (sem caminho nem parâmetros). */
function hostDoReferrer(): string {
  try {
    const h = new URL(document.referrer).hostname.replace(/^www\./, '');
    return SITES.some((s) => s.replace(/^www\./, '') === h) ? '' : h.slice(0, 80);
  } catch {
    return '';
  }
}

/** Classifica a chegada no formato fonte|meio|campanha|conteudo (o mesmo de usuarios.origem). */
function classificar(q: URLSearchParams, host: string): string {
  const fonteUtm = limpar(q.get('utm_source'));
  if (fonteUtm) {
    return [fonteUtm, limpar(q.get('utm_medium')), limpar(q.get('utm_campaign')), limpar(q.get('utm_content'))]
      .join('|')
      .replace(/\|+$/, '');
  }
  const fbclid = q.has('fbclid');
  if (/(^|\.)instagram\.com$/.test(host)) return 'instagram|social';
  if (/(^|\.)(facebook\.com|fb\.com|messenger\.com)$/.test(host)) return 'facebook|social';
  if (fbclid) return 'meta|clique';
  if (q.has('gclid')) return 'google|anuncio';
  if (/(^|\.)google\.[a-z.]+$/.test(host)) return 'google|organico';
  if (/(^|\.)(bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org)$/.test(host)) return `${limpar(host.split('.')[0])}|organico`;
  if (/(^|\.)(wa\.me|whatsapp\.com)$/.test(host)) return 'whatsapp|link';
  if (/(^|\.)(youtube\.com|youtu\.be)$/.test(host)) return 'youtube|social';
  if (/(^|\.)(t\.co|twitter\.com|x\.com)$/.test(host)) return 'x|social';
  if (/(^|\.)(tiktok\.com)$/.test(host)) return 'tiktok|social';
  if (host) return `${limpar(host.replace(/\./g, '-'))}|referencia`;
  return 'direto|direto';
}

const semMarcacao = (origem: string) => origem === 'direto|direto';

function lerEntrada(): Entrada | null {
  try {
    const e = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Entrada | null;
    if (e && typeof e.v === 'string' && Date.now() - e.ts < TRINTA_DIAS) return e;
  } catch {
    /* ignora */
  }
  return null;
}

/** Primeira origem vale por 30 dias; uma chegada "direta" antiga é trocada por uma marcada. */
function entradaAtual(novaVisita: boolean): { entrada: Entrada; primeira: boolean } {
  const salva = lerEntrada();
  const q = new URLSearchParams(window.location.search);
  const host = hostDoReferrer();
  const origem = classificar(q, host);
  if (salva && (!semMarcacao(salva.origem) || semMarcacao(origem))) {
    return { entrada: salva, primeira: false };
  }
  const entrada: Entrada = {
    v: salva?.v ?? aleatorio(),
    origem,
    ref: host,
    pagina: window.location.pathname.slice(0, 60) || '/',
    fbclid: q.has('fbclid'),
    ts: salva?.ts ?? Date.now(),
  };
  if (novaVisita || !salva) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(entrada));
    } catch {
      /* navegação privada: segue sem guardar */
    }
  }
  return { entrada, primeira: true };
}

function enviar(tipo: 'visita' | 'whatsapp' | 'compra', e: Entrada, oferta?: string) {
  const corpo = {
    tipo,
    visitante: e.v,
    origem: e.origem,
    referrer_host: e.ref || null,
    pagina: e.pagina,
    fbclid: e.fbclid,
    oferta: oferta ? limpar(oferta, 20) || null : null,
  };
  try {
    void fetch(`${SUPABASE_URL}/rest/v1/site_eventos`, {
      method: 'POST',
      keepalive: true,
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(corpo),
    }).catch(() => undefined);
  } catch {
    /* nunca atrapalha o site */
  }
}

/** Origem e código do visitante desta visita (usados no formulário do /diagnostico). */
export function visitaAtual(): { origem: string; visitante: string | null } {
  try {
    const salva = lerEntrada();
    const origem = classificar(new URLSearchParams(window.location.search), hostDoReferrer());
    if (salva && (!semMarcacao(salva.origem) || semMarcacao(origem))) return { origem: salva.origem, visitante: salva.v };
    return { origem, visitante: salva?.v ?? null };
  } catch {
    return { origem: 'direto|direto', visitante: null };
  }
}

function ativo() {
  const h = window.location.hostname;
  if (!SITES.includes(h)) return false; // localhost, prévias da Vercel etc.
  if (window.location.pathname.startsWith('/admin')) return false;
  return true;
}

export function iniciarRastreio() {
  if (!ativo()) return;
  try {
    // 1 visita por sessão do navegador
    const novaSessao = !sessionStorage.getItem(`${CHAVE}_sessao`);
    const { entrada } = entradaAtual(novaSessao);
    if (novaSessao) {
      sessionStorage.setItem(`${CHAVE}_sessao`, '1');
      enviar('visita', entrada);
    }

    document.addEventListener(
      'click',
      (ev) => {
        const a = (ev.target as Element | null)?.closest?.('a[href]');
        if (!a) return;
        const href = a.getAttribute('href') ?? '';
        const atual = lerEntrada() ?? entrada;
        if (href.includes('pay.hotmart.com')) {
          let oferta = '';
          try {
            oferta = new URL(href).searchParams.get('off') ?? '';
          } catch {
            /* ignora */
          }
          enviar('compra', atual, oferta);
        } else if (href.includes('wa.me/5554994197878') && /test|gr[aá]tis/i.test(decodeURIComponent(href))) {
          // teste grátis: abre o WhatsApp do assistente; o botão clicado (topo/planos/rodapé) vai no campo "oferta"
          enviar('whatsapp', atual, a.getAttribute('data-botao') ?? '');
        }
      },
      true,
    );
  } catch {
    /* nunca atrapalha o site */
  }
}
