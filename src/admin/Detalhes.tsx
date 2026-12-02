/* Linhas que abrem ao clicar, com os detalhes de cada conversão e de cada visita. */
import type { ReactNode } from 'react';
import { PERFIS, PUBLICACOES } from './publicacoes';

export type OrigemInfo = { rotulo: string; detalhe: string };

const fmtCompleta = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });

function Campo({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-wide text-slate-500">{nome}</dt>
      <dd className="mt-0.5 break-words text-sm text-slate-100">{children}</dd>
    </div>
  );
}

const linkClasse = 'font-medium text-amber-300 underline underline-offset-2';

/** Bloco "de onde veio": partes do link e atalho para a publicação, o perfil ou o afiliado. */
export function BlocoOrigem({ origem, info }: { origem: string | null; info: OrigemInfo }) {
  const partes = (origem && origem !== 'sem' ? origem : '').split('|');
  const [fonte = '', meio = '', campanha = '', conteudo = ''] = partes;
  const publicacao = PUBLICACOES[conteudo] ?? PUBLICACOES[campanha];
  const perfil = PERFIS[fonte];
  const afiliado = fonte.startsWith('afil');
  return (
    <>
      <Campo nome="Caminho">{info.rotulo}</Campo>
      {fonte && <Campo nome="Rede / fonte">{fonte}</Campo>}
      {meio && <Campo nome="Tipo do link">{meio}</Campo>}
      {campanha && <Campo nome="Campanha">{campanha}</Campo>}
      {conteudo && <Campo nome="Publicação ou anúncio (código)">{conteudo}</Campo>}
      {afiliado && <Campo nome="Afiliado">{partes.slice(1).filter(Boolean).join(' · ') || 'sem identificação'}</Campo>}
      <Campo nome="Abrir">
        {publicacao ? (
          <a href={publicacao} target="_blank" rel="noopener noreferrer" className={linkClasse}>
            Ver a publicação ou anúncio
          </a>
        ) : perfil ? (
          <span>
            <a href={perfil} target="_blank" rel="noopener noreferrer" className={linkClasse}>
              Abrir o perfil
            </a>
            <span className="mt-1 block text-xs text-slate-500">
              {conteudo || campanha
                ? `Para abrir direto a publicação "${conteudo || campanha}", cadastre o link dela em src/admin/publicacoes.ts.`
                : 'Este link não diz qual publicação foi. Use utm_content no link de divulgação.'}
            </span>
          </span>
        ) : afiliado ? (
          <span className="text-slate-400">Veja o afiliado na Hotmart, em Vendas.</span>
        ) : (
          <span className="text-slate-400">Sem link para abrir.</span>
        )}
      </Campo>
    </>
  );
}

const Seta = () => (
  <svg className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" />
  </svg>
);

export function Expansivel({ resumo, children }: { resumo: ReactNode; children: ReactNode }) {
  return (
    <li>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 text-sm hover:bg-white/[0.03] [&::-webkit-details-marker]:hidden">
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">{resumo}</div>
          <Seta />
        </summary>
        <dl className="grid grid-cols-1 gap-3 border-t border-white/5 bg-black/30 px-4 py-4 sm:grid-cols-2">{children}</dl>
      </details>
    </li>
  );
}

export { Campo, fmtCompleta };
