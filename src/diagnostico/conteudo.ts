/* Textos e regras da página /diagnostico (perguntas, nota, problema que mais pesa e ferramentas do app).
   Atenção: a ordem das perguntas e das opções é gravada em site_leads (diagnostico.respostas). Não reordenar.
   Nomes e planos das ferramentas: os mesmos do site (src/landing/Pricing.tsx) e do app
   (planos_sistema: Calculadora em todos os planos; Diagnóstico e Simuladores só no Anual). */

export type FerramentaId = 'whatsapp' | 'painel' | 'calculadora' | 'simuladores' | 'diagnostico';

export type Pergunta = {
  titulo: string;
  /* problema: frase do resultado para quem marcou esta opção (a melhor resposta não tem) */
  opcoes: { texto: string; pontos: number; problema?: string }[];
  dica: string;
  solucao: string;
  ferramenta: FerramentaId;
  /* versão curta, para a lista "Também ajuda no que você respondeu" */
  curta: { recurso: string; texto: string; soAnual?: boolean };
};

/* pontos: 3 = ótimo ... 0 = precisa de atenção. */
export const PERGUNTAS: Pergunta[] = [
  {
    titulo: 'No fim do mês, sobra dinheiro do seu salário?',
    opcoes: [
      { texto: 'Sempre sobra', pontos: 3 },
      { texto: 'Às vezes sobra um pouco', pontos: 2, problema: 'Sobra pouco do seu salário, e nem todo mês' },
      { texto: 'Quase nunca sobra', pontos: 1, problema: 'Quase nunca sobra dinheiro do seu salário' },
      { texto: 'Falta antes do mês acabar', pontos: 0, problema: 'Seu salário acaba antes do mês' },
    ],
    dica: 'Anote todo gasto por 30 dias, até o cafezinho. Quem enxerga para onde o dinheiro vai quase sempre encontra gastos pequenos que, somados, pesam no mês.',
    solucao: 'No painel você vê quanto entrou, quanto saiu e quanto ainda sobra, com os gastos separados por categoria. Assim dá para agir antes de o dinheiro acabar.',
    ferramenta: 'painel',
    curta: { recurso: 'Painel financeiro', texto: 'Mostra quanto entrou, quanto saiu e quanto ainda sobra.' },
  },
  {
    titulo: 'Você sabe quanto gastou no mês passado?',
    opcoes: [
      { texto: 'Sei o valor certinho', pontos: 3 },
      { texto: 'Tenho uma ideia aproximada', pontos: 1, problema: 'Você só sabe por alto quanto gasta' },
      { texto: 'Não faço ideia', pontos: 0, problema: 'Você não sabe para onde o seu dinheiro vai' },
    ],
    dica: 'Registre cada gasto na hora em que ele acontece, nem que seja por áudio. Em um mês você sabe exatamente quanto vai para mercado, transporte, lazer e dívidas.',
    solucao: 'Você manda o gasto pelo WhatsApp, na hora em que ele acontece. O assistente registra, separa por categoria e mostra tudo no painel.',
    ferramenta: 'whatsapp',
    curta: { recurso: 'Registro pelo WhatsApp', texto: 'Você manda o gasto na hora e vê para onde foi cada real.' },
  },
  {
    titulo: 'Quanto do seu salário vai para consignado e empréstimos?',
    opcoes: [
      { texto: 'Nada', pontos: 3 },
      { texto: 'Até 15%', pontos: 2, problema: 'Parte do seu salário já sai para pagar empréstimo' },
      { texto: 'De 15% a 30%', pontos: 1, problema: 'Os empréstimos levam até 30% do seu salário' },
      { texto: 'Mais de 30%', pontos: 0, problema: 'Os empréstimos levam mais de 30% do seu salário' },
    ],
    dica: 'Faça uma lista de todos os consignados: valor da parcela e quantas faltam. Antes de pegar outro, veja quanto sobra no mês e se não vale quitar primeiro o mais caro.',
    solucao: 'Os simuladores mostram quanto o empréstimo custa até o fim e quanto de juros você economiza se amortizar.',
    ferramenta: 'simuladores',
    curta: { recurso: 'Simuladores de crédito', texto: 'Mostram o custo total e quanto de juros você economiza amortizando.', soAnual: true },
  },
  {
    titulo: 'Você tem uma reserva para imprevistos?',
    opcoes: [
      { texto: 'Sim, de 6 meses de gastos ou mais', pontos: 3 },
      { texto: 'Sim, de 1 a 5 meses', pontos: 2, problema: 'Sua reserva ainda é curta para um imprevisto maior' },
      { texto: 'Menos de 1 mês', pontos: 1, problema: 'Sua reserva não cobre nem um mês de gastos' },
      { texto: 'Não tenho reserva', pontos: 0, problema: 'Você está sem reserva para um imprevisto' },
    ],
    dica: 'Comece pequeno: separe um valor fixo assim que o salário cair, antes de gastar. Uma primeira meta boa é juntar o equivalente a 1 mês dos seus gastos.',
    solucao: 'A calculadora mostra quanto separar do seu salário para a reserva, por mês, semana e dia. Depois você acompanha isso como meta no app.',
    ferramenta: 'calculadora',
    curta: { recurso: 'Calculadora e metas', texto: 'Mostram quanto separar por mês e se você está cumprindo.' },
  },
  {
    titulo: 'Como você paga a fatura do cartão de crédito?',
    opcoes: [
      { texto: 'Pago tudo, sempre em dia', pontos: 3 },
      { texto: 'Às vezes parcelo a fatura', pontos: 1, problema: 'A fatura do cartão nem sempre cabe no seu mês' },
      { texto: 'Pago o mínimo ou atraso', pontos: 0, problema: 'A fatura do cartão está virando dívida' },
    ],
    dica: 'Rotativo e parcelamento da fatura estão entre os juros mais altos que existem. Antes de novas compras parceladas, a prioridade é conseguir pagar a fatura inteira.',
    solucao: 'No painel você acompanha as compras e parcelas no mês da fatura e recebe um lembrete no WhatsApp antes de vencer.',
    ferramenta: 'painel',
    curta: { recurso: 'Controle do cartão', texto: 'Reúne fatura e parcelas, com lembrete antes de vencer.' },
  },
  {
    titulo: 'Você planeja o que fazer com o 13º e as férias?',
    opcoes: [
      { texto: 'Sim, já sei o destino de cada real', pontos: 3 },
      { texto: 'Mais ou menos', pontos: 1, problema: 'Seu 13º e suas férias ainda não têm destino certo' },
      { texto: 'Gasto quando cai na conta', pontos: 0, problema: 'Seu 13º e suas férias somem quando caem na conta' },
    ],
    dica: 'Decida antes de o dinheiro cair: quanto vai para dívidas, quanto para a reserva e quanto para aproveitar. Dinheiro extra sem destino some rápido.',
    solucao: 'A calculadora divide o que você recebe entre contas obrigatórias, gastos variáveis e reserva, antes de o dinheiro cair na conta.',
    ferramenta: 'calculadora',
    curta: { recurso: 'Calculadora da renda', texto: 'Divide o dinheiro extra antes de ele cair na conta.' },
  },
];

/* Empate no pior ponto: vale o que costuma pesar mais no bolso (índices de PERGUNTAS). */
const DESEMPATE = [0, 4, 2, 3, 1, 5];

export type Nivel = 'organizado' | 'atencao' | 'alerta';
export const NIVEIS: Record<Nivel, { titulo: string; cor: string }> = {
  organizado: { titulo: 'Suas finanças estão no caminho certo', cor: 'text-emerald-300' },
  atencao: { titulo: 'Atenção: dá para organizar melhor', cor: 'text-amber-300' },
  alerta: { titulo: 'Alerta: hora de arrumar a casa', cor: 'text-red-300' },
};

export type Resultado = {
  /* 0 a 100: é o que vai para o banco (site_leads.diagnostico.nota), igual aos contatos antigos */
  nota: number;
  /* 1 a 10: o que a pessoa vê (pedido do Henrique, 31/12/2026) */
  notaDez: number;
  nivel: Nivel;
  /* null = respondeu o melhor em tudo */
  problema: { texto: string; dica: string } | null;
  solucao: string;
  ferramenta: FerramentaId;
  outrasDicas: string[];
  /* os outros pontos fracos da pessoa, cada um com o recurso do app que ajuda (até 3) */
  tambem: { problema: string; recurso: string; texto: string; soAnual?: boolean }[];
};

export function calcular(respostas: number[]): Resultado {
  const max = PERGUNTAS.reduce((s, p) => s + Math.max(...p.opcoes.map((o) => o.pontos)), 0);
  const soma = respostas.reduce((s, r, i) => s + PERGUNTAS[i].opcoes[r].pontos, 0);
  const nota = Math.round((soma / max) * 100);
  const nivel: Nivel = nota >= 75 ? 'organizado' : nota >= 45 ? 'atencao' : 'alerta';
  // 0-44 vira 1 a 4, 45-74 vira 5 a 7, 75-100 vira 8 a 10: cada nota de 1 a 10 fica num nível só
  const notaDez = Math.max(1, Math.round(nota / 10));
  const pontosFracos = respostas
    .map((r, i) => ({ i, r, falta: 3 - PERGUNTAS[i].opcoes[r].pontos }))
    .filter((x) => x.falta > 0)
    .sort((a, b) => b.falta - a.falta || DESEMPATE.indexOf(a.i) - DESEMPATE.indexOf(b.i));

  const pior = pontosFracos[0];
  if (!pior) {
    return {
      nota,
      notaDez,
      nivel,
      problema: null,
      solucao: 'Você manda o gasto pelo WhatsApp e o assistente registra tudo no painel. O controle continua, sem planilha para preencher.',
      ferramenta: 'whatsapp',
      outrasDicas: [],
      tambem: [],
    };
  }
  const p = PERGUNTAS[pior.i];
  return {
    nota,
    notaDez,
    nivel,
    problema: { texto: p.opcoes[pior.r].problema ?? p.titulo, dica: p.dica },
    solucao: p.solucao,
    ferramenta: p.ferramenta,
    outrasDicas: pontosFracos.slice(1, 3).map((x) => PERGUNTAS[x.i].dica),
    tambem: pontosFracos.slice(1, 4).map((x) => ({
      problema: PERGUNTAS[x.i].opcoes[x.r].problema ?? PERGUNTAS[x.i].titulo,
      ...PERGUNTAS[x.i].curta,
    })),
  };
}

export type Ferramenta = {
  id: FerramentaId;
  nome: string;
  texto: string;
  soAnual?: boolean;
  /* print real do app, com valores de exemplo (public/prints); o WhatsApp é desenhado na página */
  print?: { src: string; alt: string; altura: number; posicao: string };
};

export const FERRAMENTAS: Ferramenta[] = [
  {
    id: 'whatsapp',
    nome: 'Registro pelo WhatsApp',
    texto: 'Mande o gasto por texto, áudio, foto da nota fiscal ou PDF. O assistente registra e separa por categoria.',
  },
  {
    id: 'painel',
    nome: 'Painel financeiro',
    texto: 'Quanto entrou, quanto saiu e quanto sobra no mês, com categorias, parcelas e contas a vencer. No celular e no computador.',
    print: { src: '/prints/painel-celular.png', alt: 'Painel do app no celular com o saldo do mês', altura: 788, posicao: '50% 18%' },
  },
  {
    id: 'calculadora',
    nome: 'Calculadora de distribuição da renda',
    texto: 'Mostra quanto separar por mês, semana e dia para despesas obrigatórias, variáveis e reservas.',
    print: { src: '/prints/calculadora.png', alt: 'Calculadora do app com os padrões de vida 50/30/20 e 60/30/10', altura: 600, posicao: '50% 5%' },
  },
  {
    id: 'simuladores',
    nome: 'Simuladores de crédito e amortização',
    texto: 'Compare consignado, empréstimo e financiamento e veja quanto de juros você economiza amortizando.',
    soAnual: true,
    print: { src: '/prints/simuladores.png', alt: 'Simulador do app com o total a pagar e o total de juros de um empréstimo', altura: 600, posicao: '50% 58%' },
  },
  {
    id: 'diagnostico',
    nome: 'Diagnóstico financeiro completo',
    texto: 'Vai além destas 6 perguntas: usa os seus números, mostra se a renda está no Ideal, Aceitável ou Crítico e monta um plano do que reduzir ou cortar.',
    soAnual: true,
    print: { src: '/prints/diagnostico.png', alt: 'Diagnóstico do app com a classificação Ideal e as despesas do mês', altura: 600, posicao: '50% 0%' },
  },
];

/* Tudo o que o app entrega, em três grupos. "extras" sem selo vêm em todos os planos.
   Conferido em 25/12/2026: telas do app (metas, futuros, cartão, relatórios, saldo previsto, calculadora),
   planos_sistema e fluxos ativos do n8n (10 lembretes, 12 alerta de meta, resumos semanal e mensal). */
export type Extra = { icone: 'meta' | 'lembrete' | 'resumo' | 'cartao' | 'simular' | 'previsto' | 'relatorio' | 'investir'; nome: string; texto: string };

export const GRUPOS: { titulo: string; ferramentas: FerramentaId[]; extras: Extra[]; alerta?: boolean }[] = [
  {
    titulo: 'No seu WhatsApp',
    ferramentas: ['whatsapp'],
    alerta: true,
    extras: [
      { icone: 'meta', nome: 'Metas com aviso', texto: 'Defina quanto quer gastar. O assistente avisa quando você chega a 70%, 80%, 90% e 100% do limite.' },
      { icone: 'lembrete', nome: 'Lembrete de contas', texto: 'Cadastre contas e parcelas e receba o aviso antes de vencer.' },
      { icone: 'resumo', nome: 'Resumo da semana e do mês', texto: 'Quanto entrou, quanto saiu e onde você mais gastou, sem precisar abrir o app.' },
    ],
  },
  {
    titulo: 'No painel',
    ferramentas: ['painel'],
    extras: [
      { icone: 'cartao', nome: 'Cartões de crédito', texto: 'Limite, faturas e parcelas de cada cartão em um só lugar.' },
      { icone: 'simular', nome: 'À vista ou parcelado?', texto: 'Simule a compra antes de passar o cartão e veja o que compensa.' },
      { icone: 'previsto', nome: 'Saldo previsto', texto: 'Veja quanto deve sobrar nos próximos 12 meses, com o que já está cadastrado.' },
      { icone: 'relatorio', nome: 'Relatórios em PDF', texto: 'Entradas, saídas e categorias do período, prontas para guardar.' },
    ],
  },
  {
    titulo: 'Para planejar',
    ferramentas: ['calculadora', 'simuladores', 'diagnostico'],
    extras: [
      { icone: 'investir', nome: 'Calculadoras de investimento', texto: 'Simule juros compostos e renda fixa e crie uma meta para acompanhar mês a mês.' },
    ],
  },
];
