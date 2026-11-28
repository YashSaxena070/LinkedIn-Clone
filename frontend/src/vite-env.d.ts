/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_GATEWAY_TARGET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

