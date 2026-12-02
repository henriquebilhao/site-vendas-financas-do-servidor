/* Links das publicações e anúncios, para o /admin abrir direto na publicação que trouxe a pessoa.
   A chave é o valor de utm_content usado no link de divulgação (minúsculas, sem acento, sem espaço).
   Exemplo: link com ?utm_source=instagram&utm_medium=bio&utm_campaign=perfil&utm_content=reel-salario
   -> 'reel-salario': 'https://www.instagram.com/reel/XXXXXXXX/'
   Também vale a campanha (utm_campaign), caso a divulgação não tenha utm_content.
   Publicação que não estiver aqui abre o perfil da rede social. */
export const PUBLICACOES: Record<string, string> = {
  // 'reel-salario': 'https://www.instagram.com/reel/XXXXXXXX/',
};

export const PERFIS: Record<string, string> = {
  instagram: 'https://www.instagram.com/appfinancasdoservidor/',
};
