/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WHATSAPP?: string;
  readonly VITE_EMAIL_CONTATO?: string;
  readonly VITE_INSTAGRAM?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
