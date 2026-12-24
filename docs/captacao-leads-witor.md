# Captação de leads: passo a passo para o Witor (Meta Ads)

Página: **https://appfinancasdoservidor.digital/diagnostico/** (diagnóstico financeiro em 2 minutos).
Pixel: `2111306882932626` (o do Witor). Eventos da página: `PageView` e `ViewContent` quando abre; `Lead` quando a pessoa envia o formulário (nome, WhatsApp, e-mail opcional, consentimento). Clicar na Hotmart = `InitiateCheckout`. A compra (`Purchase`) vem da Hotmart.
Os leads aparecem no **/admin/2026/** do site, na aba "Leads do diagnóstico", com o botão **Baixar CSV**.

## Links prontos (com UTM)

| Uso | Link |
|---|---|
| Campanha de cadastro | `https://appfinancasdoservidor.digital/diagnostico/?utm_source=facebook&utm_medium=cpc&utm_campaign=diagnostico-cadastro&utm_content={{ad.name}}` |
| Remarketing de venda | `https://appfinancasdoservidor.digital/?utm_source=facebook&utm_medium=cpc&utm_campaign=diagnostico-remarketing&utm_content={{ad.name}}#planos` |

`{{ad.name}}` a Meta troca sozinha pelo nome do anúncio. Pode colar o link inteiro no campo "Site" do anúncio.

## 1. Campanha de cadastro (gerar leads)

1. Criar campanha → objetivo **Cadastros** (Leads).
2. Local da conversão: **Site**. Pixel `2111306882932626`, evento **Lead**.
3. Público: Brasil, 25-60 anos, interesses de servidor público/concurso, ou o semelhante (item 3). Começar amplo.
4. Anúncio: destino = link "Campanha de cadastro" acima. Chamada: "Faça o diagnóstico grátis".

## 2. Públicos personalizados (Públicos → Criar público → Personalizado)

| Nome sugerido | Fonte | Regra |
|---|---|---|
| [FS] Leads diagnóstico - 180d | Site | Evento **Lead**, últimos 180 dias |
| [FS] Visitou diagnóstico - 30d | Site | Pessoas que visitaram páginas com URL contendo `diagnostico`, 30 dias |
| [FS] Compradores - 180d | Site | Evento **Purchase**, 180 dias (para excluir) |
| (opcional) [FS] Lista de leads | Lista de clientes | CSV baixado do /admin (colunas telefone, e-mail, nome) |

Obs.: o público "Lead" começa a encher depois dos primeiros cadastros. A Meta precisa de pelo menos 100 pessoas para usar como base de semelhante.

## 3. Público semelhante

Criar público → Semelhante → fonte **[FS] Leads diagnóstico - 180d** (ou a lista de clientes) → 1%. O país (Brasil) agora é escolhido no conjunto de anúncios, não no público.

## 4. Campanha de remarketing de venda

1. Criar campanha → objetivo **Vendas**, evento **Purchase** (se ainda tiver poucas compras, otimizar por **InitiateCheckout**).
2. Público: **incluir** [FS] Leads diagnóstico - 180d + [FS] Visitou diagnóstico - 30d. **Excluir** [FS] Compradores - 180d.
3. Anúncio: destino = link "Remarketing de venda". Mensagem focada no plano (texto, áudio, foto da nota fiscal e PDF no WhatsApp).

## Como conferir se o Lead está chegando

- **Pixel Helper** (extensão do Chrome): abrir a página, fazer o diagnóstico com dados de teste e ver "Lead" na extensão.
- **Gerenciador de Eventos** → pixel `2111306882932626` → **Testar eventos** → abrir o site pelo link mostrado e enviar o formulário. O evento `Lead` aparece em segundos.
- Lead de teste aparece no /admin; peça ao Henrique para apagar depois.

## API de Conversões (opcional, melhora a medição)

Já está pronta no servidor, só falta o token:
1. Witor: Gerenciador de Eventos → pixel → Configurações → **API de Conversões → Gerar token de acesso**.
2. Henrique: Supabase → Edge Functions → **Secrets** → criar `META_CAPI_TOKEN` com o token. **Nunca mandar o token por chat.**
3. Para testar: criar também `META_CAPI_TEST_CODE` com o código de "Testar eventos" e apagar depois do teste.
O mesmo código de evento vai no Pixel e na API, então a Meta não conta em dobro. Telefone, e-mail e nome vão com hash.
