/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FINNHUB_KEY?: string;
  readonly VITE_GISCUS_REPO?: `${string}/${string}`;
  readonly VITE_GISCUS_REPO_ID?: string;
  readonly VITE_GISCUS_CATEGORY?: string;
  readonly VITE_GISCUS_CATEGORY_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.enc.json' {
  interface EncPayload {
    v: number;
    alg: 'AES-GCM';
    kdf: 'PBKDF2-SHA256';
    iters: number;
    salt: string;
    iv: string;
    ct: string;
  }
  const value: EncPayload;
  export default value;
}
