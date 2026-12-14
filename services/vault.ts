// Optional passcode lock. With a passcode, a person's data is stored as AES-GCM ciphertext; the key is derived from
// the passcode with PBKDF2-SHA-256 (a fresh random salt and IV on every save). The passcode and key are never stored:
// forgetting the passcode means the data cannot be read, by anyone. Web Crypto only, no extra library.

export interface Sealed { v: 1; salt: string; iv: string; data: string }

export const ITERATIONS = 310_000;
const enc = new TextEncoder();
const dec = new TextDecoder();

const toB64 = (b: Uint8Array) => {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); // chunked: large journals
  return btoa(s);
};
const fromB64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));

const keys = new Map<string, Promise<CryptoKey>>(); // derived keys for this session only, never stored

function key(passcode: string, salt: Uint8Array): Promise<CryptoKey> {
  const id = `${toB64(salt)}:${passcode}`;
  if (!keys.has(id)) keys.set(id, derive(passcode, salt));
  return keys.get(id)!;
}

async function derive(passcode: string, salt: Uint8Array): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', enc.encode(passcode), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations: ITERATIONS },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  );
}

/** Encrypts `value`. Pass the salt of the record being replaced to reuse its key (the IV is always fresh). */
export async function seal(value: unknown, passcode: string, saltB64?: string): Promise<Sealed> {
  const salt = saltB64 ? fromB64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(passcode, salt), enc.encode(JSON.stringify(value)));
  return { v: 1, salt: toB64(salt), iv: toB64(iv), data: toB64(new Uint8Array(ct)) };
}

export class WrongPasscode extends Error {
  constructor() { super('That passcode does not match.'); }
}

export async function open<T>(sealed: Sealed, passcode: string): Promise<T> {
  try {
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(sealed.iv) }, await key(passcode, fromB64(sealed.salt)), fromB64(sealed.data));
    return JSON.parse(dec.decode(pt)) as T;
  } catch {
    keys.delete(`${sealed.salt}:${passcode}`);
    throw new WrongPasscode(); // AES-GCM authentication fails for a wrong passcode or tampered data
  }
}

export const isSealed = (x: unknown): x is Sealed =>
  !!x && typeof x === 'object' && (x as Sealed).v === 1 && typeof (x as Sealed).data === 'string';

/** Forget derived keys (on sign-out or lock). */
export const forgetKeys = () => keys.clear();
