import { describe, expect, it } from 'vitest';
import { isSealed, open, seal, WrongPasscode } from '../services/vault';

const secret = { entries: [{ text: 'I argued with my sister and cried in the car.' }] };

describe('passcode vault (AES-GCM, PBKDF2 key)', () => {
  it('stores ciphertext that does not contain the words, and opens with the right passcode', async () => {
    const sealed = await seal(secret, 'river-walk-42');
    const atRest = JSON.stringify(sealed);
    expect(isSealed(sealed)).toBe(true);
    expect(atRest).not.toMatch(/sister|cried|entries/);
    expect(await open(sealed, 'river-walk-42')).toEqual(secret);
  });

  it('refuses a wrong passcode and tampered data', async () => {
    const sealed = await seal(secret, 'river-walk-42');
    await expect(open(sealed, 'river-walk-43')).rejects.toBeInstanceOf(WrongPasscode);
    const bytes = atob(sealed.data);
    const flipped = btoa(String.fromCharCode(bytes.charCodeAt(0) ^ 1) + bytes.slice(1));
    await expect(open({ ...sealed, data: flipped }, 'river-walk-42')).rejects.toBeInstanceOf(WrongPasscode);
  });

  it('uses a fresh IV on every save, also when the salt is reused', async () => {
    const a = await seal(secret, 'river-walk-42');
    const b = await seal(secret, 'river-walk-42', a.salt);
    expect(b.salt).toBe(a.salt);
    expect(b.iv).not.toBe(a.iv);
    expect(b.data).not.toBe(a.data);
    expect(await open(b, 'river-walk-42')).toEqual(secret);
  });

  it('handles a large journal', async () => {
    const big = { text: 'a calm evening. '.repeat(40000) };
    expect(await open(await seal(big, 'pass-123456'), 'pass-123456')).toEqual(big);
  });
});
