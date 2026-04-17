#!/usr/bin/env node
// Decrypt src/data/*.enc.json → data/*.raw.json for local editing.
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

function fromB64(s) { return new Uint8Array(Buffer.from(s, 'base64')); }

async function deriveKey(passphrase, salt, iters) {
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

async function prompt(question) {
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
  if (!passphrase) passphrase = await prompt('Passphrase: ');
  if (!passphrase) { console.error('✗ Passphrase required.'); process.exit(1); }

  await mkdir(join(ROOT, 'data'), { recursive: true });

  for (const { raw, enc } of SOURCES) {
    const encPath = join(ROOT, enc);
    const rawPath = join(ROOT, raw);
    if (!(await fileExists(encPath))) {
      console.warn(`⚠  skipping ${enc} (not found)`);
      continue;
    }
    const payload = JSON.parse(await readFile(encPath, 'utf8'));
    const key = await deriveKey(passphrase, fromB64(payload.salt), payload.iters);
    try {
      const pt = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: fromB64(payload.iv) },
        key,
        fromB64(payload.ct),
      );
      await writeFile(rawPath, Buffer.from(pt));
      console.log(`✓ decrypted ${enc} → ${raw}`);
    } catch {
      console.error(`✗ decryption failed for ${enc} (wrong passphrase?)`);
      process.exit(1);
    }
  }
}

main().catch((err) => {
  console.error('✗ decrypt failed:', err.message);
  process.exit(1);
});
