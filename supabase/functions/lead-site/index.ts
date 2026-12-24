// Função lead-site (Supabase Edge Function, roda no Supabase e não na Vercel).
// Recebe o formulário da página /diagnostico, confere os dados e grava em public.site_leads
// com a chave de serviço (o navegador não tem permissão nenhuma na tabela).
// Se existir o segredo META_CAPI_TOKEN, também manda o evento Lead para a API de Conversões da Meta
// com o mesmo event_id do Pixel (a Meta junta os dois e não conta em dobro). Telefone, e-mail e nome
// vão com hash SHA-256, como a Meta pede. Nada de IP é guardado no banco.
// Publicada com verify_jwt = true: o site manda a chave pública (anon) no Authorization.
// Código-fonte: repositório do site, supabase/functions/lead-site/index.ts

const PIXEL_ID = '2111306882932626';
const ORIGENS = [
  'https://appfinancasdoservidor.digital',
  'https://www.appfinancasdoservidor.digital',
  'http://localhost:3100', // teste local (preview)
  'http://localhost:3000',
];
const CONSENTIMENTO =
  'Quero receber meu resultado e contato do Finanças do Servidor por WhatsApp e e-mail. Li a Política de Privacidade.';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

function cors(origem: string | null) {
  return {
    'Access-Control-Allow-Origin': origem && ORIGENS.includes(origem) ? origem : ORIGENS[0],
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const utm = (v: unknown) => texto(v, 60).replace(/[^\p{L}\p{N} ._\-+|/]/gu, '') || null;

async function sha256(valor: string) {
  const dados = new TextEncoder().encode(valor);
  const hash = await crypto.subtle.digest('SHA-256', dados);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
}

const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

async function enviarCapi(lead: Record<string, unknown>, extra: { ip: string; ua: string; fbp: string; fbc: string; url: string }) {
  const token = Deno.env.get('META_CAPI_TOKEN');
  if (!token) return false;
  const nomes = semAcento(String(lead.nome)).toLowerCase().split(/\s+/).filter(Boolean);
  const user_data: Record<string, unknown> = {
    ph: [await sha256(String(lead.celular))],
    country: [await sha256('br')],
    fn: [await sha256(nomes[0])],
  };
  if (nomes.length > 1) user_data.ln = [await sha256(nomes[nomes.length - 1])];
  if (lead.email) user_data.em = [await sha256(String(lead.email).toLowerCase())];
  if (extra.ip) user_data.client_ip_address = extra.ip;
  if (extra.ua) user_data.client_user_agent = extra.ua;
  if (extra.fbp) user_data.fbp = extra.fbp;
  if (extra.fbc) user_data.fbc = extra.fbc;

  const corpo: Record<string, unknown> = {
    data: [{
      event_name: 'Lead',
      event_time: Math.floor(Date.now() / 1000),
      event_id: lead.event_id,
      action_source: 'website',
      event_source_url: extra.url,
      user_data,
      custom_data: { content_name: 'diagnostico' },
    }],
  };
  const teste = Deno.env.get('META_CAPI_TEST_CODE');
  if (teste) corpo.test_event_code = teste;

  try {
    const r = await fetch(`https://graph.facebook.com/v21.0/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) console.error('capi', r.status, (await r.text()).slice(0, 300));
    return r.ok;
  } catch (e) {
    console.error('capi falhou', String(e));
    return false;
  }
}

async function rest(caminho: string, init: RequestInit = {}) {
  return fetch(`${SUPABASE_URL}/rest/v1/${caminho}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
}

Deno.serve(async (req) => {
  const origem = req.headers.get('origin');
  const h = { ...cors(origem), 'Content-Type': 'application/json' };
  const responder = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status, headers: h });

  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(origem) });
  if (req.method !== 'POST') return responder(405, { erro: 'método' });
  if (origem && !ORIGENS.includes(origem)) return responder(403, { erro: 'origem' });

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return responder(400, { erro: 'Dados inválidos.' });
  }

  // campo escondido: robô preenche, pessoa não vê
  if (texto(b.site, 10)) return responder(200, { ok: true });

  const nome = texto(b.nome, 80).replace(/\s+/g, ' ');
  let celular = String(b.celular ?? '').replace(/\D/g, '');
  if ((celular.length === 12 || celular.length === 13) && celular.startsWith('55')) celular = celular.slice(2);
  const email = texto(b.email, 120).toLowerCase() || null;
  const eventId = texto(b.event_id, 64);

  if (nome.length < 2) return responder(400, { erro: 'Digite seu nome.' });
  if (!/^[1-9][0-9]9?[0-9]{8}$/.test(celular) || celular.length < 10) return responder(400, { erro: 'Confira o número do WhatsApp com DDD.' });
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return responder(400, { erro: 'Confira o e-mail.' });
  if (b.consentimento !== true) return responder(400, { erro: 'Marque a caixa de consentimento.' });
  if (!/^[a-zA-Z0-9-]{8,64}$/.test(eventId)) return responder(400, { erro: 'Dados inválidos.' });

  // diagnóstico: 6 respostas (0 a 3), nota 0 a 100
  const d = (b.diagnostico ?? {}) as Record<string, unknown>;
  const respostas = Array.isArray(d.respostas) ? d.respostas.slice(0, 10).map((n) => Math.max(0, Math.min(3, Number(n) | 0))) : [];
  const nota = Math.max(0, Math.min(100, Number(d.nota) | 0));
  const nivel = ['organizado', 'atencao', 'alerta'].includes(String(d.nivel)) ? String(d.nivel) : null;

  const origemLead = texto(b.origem, 130);
  const visitante = texto(b.visitante, 32);
  const lead = {
    nome,
    celular: `55${celular}`,
    email,
    consentimento: true,
    consentimento_texto: CONSENTIMENTO,
    isca: 'diagnostico',
    diagnostico: { respostas, nota, nivel },
    origem: /^[a-z0-9-]{1,30}(\|[a-z0-9-]{0,30}){0,3}$/.test(origemLead) ? origemLead : null,
    utm_source: utm(b.utm_source),
    utm_medium: utm(b.utm_medium),
    utm_campaign: utm(b.utm_campaign),
    utm_content: utm(b.utm_content),
    utm_term: utm(b.utm_term),
    fbclid: b.fbclid === true,
    visitante: /^[a-z0-9]{8,32}$/.test(visitante) ? visitante : null,
    pagina: texto(b.pagina, 60) || '/diagnostico',
    event_id: eventId,
  };

  // mesma pessoa reenviando em 10 minutos: não duplica
  const desde = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const dup = await rest(`site_leads?select=id&celular=eq.${lead.celular}&criado_em=gte.${desde}&limit=1`);
  if (dup.ok && ((await dup.json()) as unknown[]).length) return responder(200, { ok: true, repetido: true });

  const ins = await rest('site_leads', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(lead) });
  if (!ins.ok) {
    const erro = await ins.text();
    if (erro.includes('duplicate')) return responder(200, { ok: true, repetido: true });
    console.error('insert', ins.status, erro.slice(0, 300));
    return responder(500, { erro: 'Não foi possível enviar agora. Tente de novo.' });
  }

  const enviado = await enviarCapi(lead, {
    ip: (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim(),
    ua: texto(req.headers.get('user-agent'), 400),
    fbp: texto(b.fbp, 120),
    fbc: texto(b.fbc, 200),
    url: texto(b.url, 300) || 'https://appfinancasdoservidor.digital/diagnostico',
  });
  if (enviado) await rest(`site_leads?event_id=eq.${encodeURIComponent(eventId)}`, { method: 'PATCH', body: JSON.stringify({ capi_enviado: true }) });

  return responder(200, { ok: true });
});
