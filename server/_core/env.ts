export const ENV = {
  databaseUrl: process.env.DATABASE_URL ?? "",
  asaasEnv: process.env.ASAAS_ENV ?? "sandbox",
  asaasApiKey: process.env.ASAAS_API_KEY ?? "",
  isProduction: process.env.NODE_ENV === "production",
  port: parseInt(process.env.PORT || "4000", 10),

  adminPassword: process.env.ADMIN_PASSWORD ?? "",
  // Segredo usado pra assinar o cookie de sessão do admin — não é a senha.
  adminSessionSecret: process.env.ADMIN_SESSION_SECRET ?? "",

  cloudflareAccountId: process.env.CLOUDFLARE_ACCOUNT_ID ?? "",
  cloudflareApiToken: process.env.CLOUDFLARE_API_TOKEN ?? "",

  resendApiKey: process.env.RESEND_API_KEY ?? "",
  emailRemetente: process.env.EMAIL_REMETENTE ?? "Zyviah <onboarding@resend.dev>",
  emailContato: process.env.EMAIL_CONTATO ?? "Zyviah <onboarding@resend.dev>",
  // Endereço público da loja, sem barra no final (SEO, sitemap, e-mails)
  siteUrl: (process.env.SITE_URL ?? "http://localhost:4000").replace(/\/$/, ""),
  emailExibicao: process.env.VITE_EMAIL_CONTATO ?? "",
  asaasWebhookToken: process.env.ASAAS_WEBHOOK_TOKEN ?? "",
  resendWebhookSecret: process.env.RESEND_WEBHOOK_SECRET ?? "",
  cronSecret: process.env.CRON_SECRET ?? "",
};
