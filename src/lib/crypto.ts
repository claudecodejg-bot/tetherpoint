// Browser-side decryption of the bundled .enc.json payloads.
// Mirrors scripts/encrypt.mjs: AES-GCM + PBKDF2-SHA256 (250k iters).

export interface EncPayload {
  v: number;
  alg: 'AES-GCM';
  kdf: 'PBKDF2-SHA256';
  iters: number;
  salt: string;
  iv: string;
  ct: string;
}

function fromB64(s: string): Uint8Array {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function deriveKey(passphrase: string, salt: Uint8Array, iters: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: iters, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
}

export async function decryptPayload<T>(payload: EncPayload, passphrase: string): Promise<T> {
  const salt = fromB64(payload.salt);
  const iv = fromB64(payload.iv);
  const ct = fromB64(payload.ct);
  const key = await deriveKey(passphrase, salt, payload.iters);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  const text = new TextDecoder().decode(pt);
  return JSON.parse(text) as T;
}
