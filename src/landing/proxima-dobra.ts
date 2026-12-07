/* Botões "Quero meu assistente" / "Começar agora": em vez de pular direto para os planos,
   cada clique desce para a próxima dobra que também tem botão (pula as que não têm), até chegar nos planos.
   Basta o link ter o atributo data-proxima (o href="#planos" fica de reserva, se o script falhar).
   Depois dos planos (dúvidas, quem somos), o botão volta para os planos. */

const PLANOS = 'planos';
/** Altura da faixa do topo + menu: um ponto logo abaixo dela diz em que dobra a pessoa está. */
const TOPO = 120;

function dobras(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('main > section'));
}

function dobraAtual(link: Element, lista: HTMLElement[]): HTMLElement | undefined {
  const dentro = lista.find((s) => s.contains(link));
  if (dentro) return dentro;
  // botão fixo (menu do topo ou barra do celular): a dobra que está na tela
  return lista.find((s) => s.getBoundingClientRect().bottom > TOPO) ?? lista[lista.length - 1];
}

function destino(link: Element): HTMLElement | null {
  const lista = dobras();
  const planos = document.getElementById(PLANOS);
  const i = lista.findIndex((s) => s === dobraAtual(link, lista));
  const iPlanos = lista.findIndex((s) => s === planos);
  if (i < 0 || iPlanos < 0 || i >= iPlanos) return planos;
  // próxima dobra com botão; se não houver antes dos planos, os planos
  return lista.slice(i + 1, iPlanos).find((s) => s.querySelector('a[data-proxima]')) ?? planos;
}

export function iniciarProximaDobra() {
  document.addEventListener('click', (ev) => {
    const link = (ev.target as Element | null)?.closest?.('a[data-proxima]');
    if (!link) return;
    const alvo = destino(link);
    if (!alvo) return; // sem destino: segue o href normal (#planos)
    ev.preventDefault();
    alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
