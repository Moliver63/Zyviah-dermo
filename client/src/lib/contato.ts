// Canais de atendimento. Vêm do .env; sem valor, nada é exibido.
export const WHATSAPP = (import.meta.env.VITE_WHATSAPP ?? "").replace(/\D/g, "");
export const EMAIL_CONTATO = import.meta.env.VITE_EMAIL_CONTATO ?? "";
export const INSTAGRAM = (import.meta.env.VITE_INSTAGRAM ?? "").replace("@", "");

export function linkConsulta(mensagem: string): string | null {
  if (WHATSAPP) return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
  if (EMAIL_CONTATO)
    return `mailto:${EMAIL_CONTATO}?subject=${encodeURIComponent(mensagem)}`;
  return null;
}
