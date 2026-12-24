/* Aba "Leads" do /admin: quem preencheu o diagnóstico (/diagnostico).
   Lê pela função admin_site_leads (só responde para conta de admin). Na tela o nome e o telefone
   aparecem mascarados; o botão "Baixar CSV" leva os dados completos (para público personalizado
   no Meta ou para contato), por isso só deve ser usado em computador de confiança. */
import { useEffect, useState } from 'react';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../landing/supabase-publico';

type Periodo = 'hoje' | '7d' | '30d' | 'tudo';
type Lead = {
  quando: string;
  nome: string;
  celular: string;
  email: string | null;
  nota: number | null;
  nivel: string | null;
  origem: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  fbclid: boolean;
  capi: boolean;
  comprou: boolean;
};

const PERIODOS: { id: Periodo; nome: string }[] = [
  { id: 'hoje', nome: 'Hoje' },
  { id: '7d', nome: '7 dias' },
  { id: '30d', nome: '30 dias' },
  { id: 'tudo', nome: 'Tudo' },
];
const NIVEL: Record<string, string> = { organizado: 'Organizado', atencao: 'Atenção', alerta: 'Alerta' };

const mascNome = (n: string) => {
  const p = n.trim().split(/\s+/);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0];
};
const mascCel = (c: string) => `(**) *****-${c.slice(-4)}`;
const fmt = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

function baixarCsv(leads: Lead[]) {
  const colunas: [string, (l: Lead) => string][] = [
    ['data', (l) => fmt(l.quando)],
    ['nome', (l) => l.nome],
    ['telefone', (l) => `+${l.celular}`],
    ['email', (l) => l.email ?? ''],
    ['nota', (l) => (l.nota ?? '').toString()],
    ['nivel', (l) => NIVEL[l.nivel ?? ''] ?? ''],
    ['comprou', (l) => (l.comprou ? 'sim' : 'nao')],
    ['origem', (l) => l.origem ?? ''],
    ['utm_source', (l) => l.utm_source ?? ''],
    ['utm_medium', (l) => l.utm_medium ?? ''],
    ['utm_campaign', (l) => l.utm_campaign ?? ''],
    ['utm_content', (l) => l.utm_content ?? ''],
    ['utm_term', (l) => l.utm_term ?? ''],
    ['clique_meta', (l) => (l.fbclid ? 'sim' : 'nao')],
  ];
  const celula = (v: string) => {
    const s = /^[=+\-@]/.test(v) && !/^\+\d+$/.test(v) ? `'${v}` : v; // evita fórmula no Excel
    return `"${s.replace(/"/g, '""')}"`;
  };
  const linhas = [colunas.map((c) => c[0]).join(';'), ...leads.map((l) => colunas.map(([, f]) => celula(f(l))).join(';'))];
  const blob = new Blob(['\ufeff' + linhas.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `leads-diagnostico-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function Leads({ token, aoExpirar }: { token: string; aoExpirar: (msg: string) => void }) {
  const [periodo, setPeriodo] = useState<Periodo>('30d');
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    let cancelado = false;
    setCarregando(true);
    setErro('');
    fetch(`${SUPABASE_URL}/rest/v1/rpc/admin_site_leads`, {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_periodo: periodo }),
    })
      .then(async (r) => {
        if (r.status === 401) return aoExpirar('Sua sessão expirou. Entre de novo.');
        if (r.status === 404) throw new Error('O banco ainda não tem a tabela de leads (falta rodar 20261224_site_leads.sql).');
        if (!r.ok) {
          const t = await r.text();
          if (r.status === 403 || t.includes('acesso negado')) return aoExpirar('Esta conta não é de administrador.');
          throw new Error('Não foi possível carregar os leads.');
        }
        const d = (await r.json()) as { leads: Lead[] };
        if (!cancelado) setLeads(d.leads);
      })
      .catch((x) => !cancelado && setErro(x instanceof Error ? x.message : 'Erro ao carregar.'))
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [token, periodo, aoExpirar]);

  const comprou = (leads ?? []).filter((l) => l.comprou).length;

  return (
    <div className="mt-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Período" className="inline-flex rounded-xl border border-white/10 bg-white/5 p-1">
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
        <button
          onClick={() => leads && baixarCsv(leads)}
          disabled={!leads?.length}
          className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-black disabled:opacity-40"
        >
          Baixar CSV ({leads?.length ?? 0})
        </button>
      </div>

      {erro && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">{erro}</p>}
      {carregando && !leads && <p className="text-sm text-slate-400">Carregando...</p>}

      {leads && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="text-xs text-slate-400">Leads</div>
              <div className="font-display text-3xl font-bold text-white">{leads.length}</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="text-xs text-slate-400">Já compraram</div>
              <div className="font-display text-3xl font-bold text-amber-300">{comprou}</div>
              <div className="text-[11px] text-slate-500">mesmo celular de um assinante</div>
            </div>
          </div>
          <section className={`rounded-2xl border border-white/10 bg-white/[0.03] ${carregando ? 'opacity-60' : ''}`}>
            <h2 className="border-b border-white/10 px-4 py-3 text-sm font-semibold text-white">Quem fez o diagnóstico</h2>
            {leads.length === 0 ? (
              <p className="px-4 py-6 text-sm text-slate-400">Nenhum lead neste período.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="text-[11px] uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-2 font-medium">Quando</th>
                      <th className="px-2 py-2 font-medium">Nome</th>
                      <th className="px-2 py-2 font-medium">WhatsApp</th>
                      <th className="px-2 py-2 font-medium">Nota</th>
                      <th className="px-2 py-2 font-medium">Origem</th>
                      <th className="px-4 py-2 font-medium">Comprou</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {leads.map((l, i) => (
                      <tr key={i}>
                        <td className="px-4 py-2.5 text-slate-400">{fmt(l.quando)}</td>
                        <td className="px-2 py-2.5 text-slate-100">{mascNome(l.nome)}</td>
                        <td className="px-2 py-2.5 tabular-nums">{mascCel(l.celular)}</td>
                        <td className="px-2 py-2.5">{l.nota ?? '-'} <span className="text-xs text-slate-500">{NIVEL[l.nivel ?? ''] ?? ''}</span></td>
                        <td className="px-2 py-2.5 text-xs text-slate-300">
                          {[l.utm_source, l.utm_campaign, l.utm_content].filter(Boolean).join(' · ') || l.origem || '-'}
                        </td>
                        <td className={`px-4 py-2.5 ${l.comprou ? 'font-bold text-amber-300' : 'text-slate-500'}`}>{l.comprou ? 'Sim' : 'Não'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <p className="text-xs leading-relaxed text-slate-500">
            Na tela, nome e telefone aparecem mascarados. O CSV tem os dados completos: use só em computador de confiança e apague o arquivo
            depois de subir no Meta. Leads com mais de 12 meses são apagados automaticamente.
          </p>
        </>
      )}
    </div>
  );
}
