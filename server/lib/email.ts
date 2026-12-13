import { Resend } from "resend";
import { ENV } from "../_core/env";

let clienteResend: Resend | null = null;
export function getResend(): Resend | null {
  if (!ENV.resendApiKey) return null;
  if (!clienteResend) clienteResend = new Resend(ENV.resendApiKey);
  return clienteResend;
}

/**
 * Envia um e-mail via Resend. Se RESEND_API_KEY não estiver configurada,
 * só loga um aviso e segue em frente — nunca derruba o fluxo principal
 * (criar pedido, mudar status) por causa de e-mail.
 *
 * Retorna true/false pra quem precisa saber se realmente saiu (como a
 * resposta manual do admin, onde faz sentido avisar se falhou) — as
 * chamadas automáticas (pedido recebido, etc.) seguem ignorando o
 * retorno, como sempre.
 */
export async function enviarEmail(params: {
  para: string;
  assunto: string;
  html: string;
  remetente?: string;
  responderPara?: string;
}): Promise<boolean> {
  const resend = getResend();

  if (!resend) {
    console.warn(
      `[email] RESEND_API_KEY não configurada — e-mail para ${params.para} ("${params.assunto}") não foi enviado.`
    );
    return false;
  }

  try {
    await resend.emails.send({
      from: params.remetente ?? ENV.emailRemetente,
      to: params.para,
      subject: params.assunto,
      html: params.html,
      ...(params.responderPara && { replyTo: params.responderPara }),
    });
    return true;
  } catch (erro) {
    // E-mail é "melhor esforço" — se falhar, loga e segue. O pedido já
    // foi salvo no banco, não faz sentido quebrar a compra por causa
    // de um e-mail que não saiu.
    console.error(`[email] Falha ao enviar e-mail para ${params.para}:`, erro);
    return false;
  }
}

function envelopeHtml(conteudo: string) {
  return `
    <div style="font-family: Helvetica, Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1B1714; line-height: 1.6;">
      <img src="${ENV.siteUrl}/marca/wordmark.png" alt="Zyviah" style="height: 26px; display: block; margin-bottom: 24px;" />
      ${conteudo}
      <p style="margin-top: 32px; font-size: 12px; letter-spacing: 2px; color: #8A6A16;">
        CIÊNCIA • BELEZA • LONGEVIDADE
      </p>
    </div>
  `;
}

const titulo = (t: string) => `<h1 style="font-size: 20px; color: #1B1714;">${t}</h1>`;

export function emailPedidoRecebido(params: { nomeCliente: string; codigoPedido: string }) {
  return envelopeHtml(`
    ${titulo("Recebemos seu pedido")}
    <p>Olá, ${escaparHtml(params.nomeCliente)}!</p>
    <p>Seu pedido <strong>${params.codigoPedido}</strong> foi registrado. Assim que o pagamento for confirmado, ele entra em separação.</p>
    <p>No envio, você recebe outro e-mail com o código de rastreio.</p>
  `);
}

export function emailPedidoEnviado(params: {
  nomeCliente: string;
  codigoPedido: string;
  transportadora?: string | null;
  codigoRastreio?: string | null;
}) {
  return envelopeHtml(`
    ${titulo("Seu pedido está a caminho")}
    <p>Olá, ${escaparHtml(params.nomeCliente)}!</p>
    <p>O pedido <strong>${params.codigoPedido}</strong> foi despachado.</p>
    ${
      params.codigoRastreio
        ? `<p>Transportadora: <strong>${escaparHtml(params.transportadora ?? "não informada")}</strong><br/>
           Código de rastreio: <strong>${escaparHtml(params.codigoRastreio)}</strong></p>`
        : ""
    }
  `);
}

export function emailBoasVindasNewsletter() {
  return envelopeHtml(`
    ${titulo("Bem-vindo(a) à Zyviah")}
    <p>Seu e-mail está cadastrado. Avisamos por aqui quando houver produto novo ou oferta.</p>
  `);
}

export function emailPagamentoConfirmado(params: { nomeCliente: string; codigoPedido: string }) {
  return envelopeHtml(`
    ${titulo("Pagamento confirmado")}
    <p>Olá, ${escaparHtml(params.nomeCliente)}!</p>
    <p>Confirmamos o pagamento do pedido <strong>${params.codigoPedido}</strong>. Ele já vai para separação.</p>
  `);
}

export function emailPedidoEntregue(params: { nomeCliente: string; codigoPedido: string }) {
  return envelopeHtml(`
    ${titulo("Seu pedido chegou")}
    <p>Olá, ${escaparHtml(params.nomeCliente)}!</p>
    <p>O pedido <strong>${params.codigoPedido}</strong> consta como entregue.</p>
    <p>Qualquer dúvida sobre o uso, responda este e-mail.</p>
  `);
}

export function emailNovoProduto(params: { nomeProduto: string; slug: string; descricao?: string | null }) {
  return envelopeHtml(`
    ${titulo("Novidade Zyviah")}
    <p><strong>${escaparHtml(params.nomeProduto)}</strong></p>
    ${params.descricao ? `<p>${escaparHtml(params.descricao)}</p>` : ""}
    <p><a href="${ENV.siteUrl}/produto/${params.slug}" style="color: #8A6A16;">Ver o produto</a></p>
  `);
}

export function emailLembreteAbandono(params: { nomeCliente: string; codigoPedido: string }) {
  return envelopeHtml(`
    ${titulo("Seu pedido ainda está aberto")}
    <p>Olá, ${escaparHtml(params.nomeCliente)}!</p>
    <p>O pedido <strong>${params.codigoPedido}</strong> aguarda pagamento. Para concluir, use o link de cobrança ou responda este e-mail.</p>
    <p>Se desistiu, pode ignorar esta mensagem.</p>
  `);
}

// ──────────────────────────────────────────────────────────
// Assinatura da caixa de contato — diferente do envelope
// transacional (pedidos), tom mais pessoal, com a logo de verdade.
// A URL da logo precisa ser absoluta (clientes de e-mail não
// resolvem caminho relativo).
// ──────────────────────────────────────────────────────────

function assinaturaContatoHtml() {
  const contato = ENV.emailExibicao
    ? `<a href="mailto:${ENV.emailExibicao}" style="color: #8A6A16;">${ENV.emailExibicao}</a> · `
    : "";
  return `
    <div style="margin-top: 28px; padding-top: 18px; border-top: 1px solid #E8DFCE;">
      <img src="${ENV.siteUrl}/marca/wordmark.png" alt="Zyviah" style="height: 22px; display: block; margin-bottom: 10px;" />
      <p style="margin: 0; font-size: 13px; color: #6F675C;">
        Equipe Zyviah Dermocosméticos<br/>
        ${contato}<a href="${ENV.siteUrl}" style="color: #8A6A16;">${ENV.siteUrl.replace(/^https?:\/\//, "")}</a>
      </p>
    </div>
  `;
}

function escaparHtml(texto: string) {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br/>");
}

/**
 * Corpo de uma resposta manual do admin a uma mensagem recebida em
 * contato@ — o texto vem cru de um textarea (sem HTML), por isso escapa
 * antes de virar HTML, e sempre fecha com a assinatura da marca.
 */
export function emailRespostaContato(params: {
  corpoResposta: string;
  citacao?: { remetente: string; data: string; corpo: string };
}) {
  return `
    <div style="font-family: Helvetica, Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1B1714; font-size: 15px; line-height: 1.6;">
      <div>${escaparHtml(params.corpoResposta)}</div>
      ${assinaturaContatoHtml()}
      ${
        params.citacao
          ? `
        <div style="margin-top: 24px; padding-left: 12px; border-left: 2px solid #E8DFCE; color: #6F675C; font-size: 13px;">
          <p style="margin: 0 0 6px;">Em ${params.citacao.data}, ${escaparHtml(params.citacao.remetente)} escreveu:</p>
          <div>${escaparHtml(params.citacao.corpo)}</div>
        </div>
      `
          : ""
      }
    </div>
  `;
}
