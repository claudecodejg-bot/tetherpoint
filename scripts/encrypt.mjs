#!/usr/bin/env node
// Encrypt data/*.raw.json → src/data/*.enc.json using AES-GCM + PBKDF2 key derivation.
// Usage:
//   TETHERPOINT_PASSPHRASE=... node scripts/encrypt.mjs
//   node scripts/encrypt.mjs            (will prompt for passphrase)
import { webcrypto as crypto } from 'node:crypto';
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { stdin, stdout, env } from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SOURCES = [
  { raw: 'data/portfolio.raw.json', enc: 'src/data/portfolio.enc.json' },
  { raw: 'data/ideas.raw.json', enc: 'src/data/ideas.enc.json' },
  { raw: 'data/ratings.raw.json', enc: 'src/data/ratings.enc.json' },
];

const PBKDF2_ITERS = 250_000;

function toB64(buf) {
  return Buffer.from(buf).toString('base64');
}

async function deriveKey(passphrase, salt) {
  const base = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );
}

async function prompt(question, { silent = false } = {}) {
  if (!silent) {
    const rl = createInterface({ input: stdin, output: stdout });
    return new Promise((res) => rl.question(question, (a) => { rl.close(); res(a); }));
  }
  stdout.write(question);
  return new Promise((res) => {
    const onData = (c) => {
      const s = c.toString('utf8');
      if (s === '\n' || s === '\r' || s === '\r\n') {
        stdin.removeListener('data', onData);
        stdin.setRawMode?.(false);
        stdin.pause();
        stdout.write('\n');
        res(buf);
      } else if (s === '\u0003') process.exit(1);
      else if (s === '\u007f') buf = buf.slice(0, -1);
      else buf += s;
    };
    let buf = '';
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.on('data', onData);
  });
}

async function fileExists(p) {
  try { await access(p); return true; } catch { return false; }
}

async function main() {
  let passphrase = env.TETHERPOINT_PASSPHRASE;
  if (!passphrase) passphrase = await prompt('Passphrase: ', { silent: true });
  if (!passphrase || passphrase.length < 8) {
    console.error('✗ Passphrase must be at least 8 characters.');
    process.exit(1);
  }

  await mkdir(join(ROOT, 'src/data'), { recursive: true });

  for (const { raw, enc } of SOURCES) {
    const rawPath = join(ROOT, raw);
    const encPath = join(ROOT, enc);
    if (!(await fileExists(rawPath))) {
      console.warn(`⚠  skipping ${raw} (not found)`);
      continue;
    }
    const plaintext = await readFile(rawPath);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt);
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);
    const payload = {
      v: 1,
      alg: 'AES-GCM',
      kdf: 'PBKDF2-SHA256',
      iters: PBKDF2_ITERS,
      salt: toB64(salt),
      iv: toB64(iv),
      ct: toB64(new Uint8Array(ct)),
    };
    await writeFile(encPath, JSON.stringify(payload, null, 2) + '\n');
    console.log(`✓ encrypted ${raw} → ${enc} (${plaintext.length} bytes)`);
  }
}

main().catch((err) => {
  console.error('✗ encryption failed:', err.message);
  process.exit(1);
});
