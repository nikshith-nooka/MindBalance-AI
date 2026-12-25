# Safety, privacy and security

How typed text is checked for crisis wording, what is stored and how it is encrypted, and the security policy. The threat model is in [security.md](security.md).

## Safety

Every place you can type is checked first by `services/safety.ts`: journal entries, the check-in note, Companion and
Media Finder messages, thoughts in the reframing tool, the onboarding note, habit names, the Library search, the
journal search, the sign-in name and the name of a restored space. Passcode fields are not checked: they are secrets
that are never shown or stored.

- **Suicide, self-harm or overdose language** opens Get help now with your local emergency number (112, 108, 911, 999),
  **Tele-MANAS 14416** (India), **988** (call or text, US and Canada) and **Samaritans 116 123** (UK and Ireland), as
  tap-to-call and tap-to-text links. Common misspellings, worry about someone else, and some Hindi and Telugu phrases
  (in their own script or in English letters) are covered too. Nothing is saved or sent. In the two search boxes the words are also cleared; in the journal and the
  Companion they stay in the box, unsaved and unsent, so nothing you wrote is lost.
- **Indirect wording** ("the world would be lighter without me") is compared by meaning (`services/safetyModel.ts`), using
  the same on-device model as the Companion. It adds the support line to the reply; it does not open Get help now. It
  covers the Companion, Media Finder, journal and reframing tool, not names or searches.
- **Hopelessness** ("I feel hopeless", "I can't take it anymore") gets a normal reply plus a line pointing to the
  same services.
- **Signs of a medical emergency** ("he is unconscious", "she is having a heart attack") get a reply that says to call an
  ambulance, in the Companion and Media Finder. Chest pain or trouble breathing keeps the normal reply, because it is
  often panic, with a line that says when to call for help. The journal adds the same line to its reflection.
- **Wanting to hurt someone** gets advice to step away and call emergency services.
- **Diagnosis or medication questions** get a reply that the app cannot diagnose or advise on medication, with a
  suggestion to see a doctor or counsellor.

The patterns are written rules: tuned to over-trigger rather than miss, and checked on every push (see
[Measured, not claimed](results.md#measured-not-claimed)), but they miss many phrasings outside the labelled set, above all
indirect ones. The meaning check finds many of those, not all. **Get help now** is on every screen for that reason.

## Privacy in short

- **Everything stays in your browser.** Entries live in this browser's storage. Nothing is uploaded, and the app's
  security policy blocks connections to any other site.
- **Optional passcode lock.** With a passcode, everything you write is encrypted on your device. The app locks
  itself after a while without use, and wrong guesses make you wait longer each time. A forgotten passcode cannot be
  recovered by anyone.
- **You stay in control.** See and forget "What MindBalance remembers", download an encrypted backup, restore it
  over what is here, or delete everything, including the offline copy, all on the **Your data** page (`/your-data`).
- **No journal text in addresses, logs or searches.**

The full picture, including what this does not protect against, is in [docs/security.md](security.md) and
under [Privacy and storage](#privacy-and-storage).

## Privacy and storage

- **No accounts.** One guest space per browser, opened without a name or password. Named spaces from earlier versions
  are moved into it on start (a passcode-locked one from the Your data page, with its passcode), so nothing is lost.
- **Passcode lock.** With a passcode, your entries, habits and answers are encrypted with AES-GCM (256-bit) using a
  key derived from the passcode with PBKDF2-SHA-256 (310,000 iterations), with a fresh random salt and IV on every
  save. The derived key is non-extractable and kept in memory only while the space is open. A locked space locks
  itself after 15 minutes without use (1, 5, 30 or 60 minutes, or never, in Settings), optionally as soon as the tab
  is hidden, and after three wrong passcodes each try waits longer (30 seconds, doubling up to 15 minutes). Mood
  corrections are stored with their entry text encrypted the same way. `tests/vault.test.ts`,
  `tests/accounts.test.ts` and `tests/feedback.test.ts` check this, and the end-to-end suite checks that the stored
  record holds only ciphertext.
- **Backup and deletion.** Download an encrypted backup sealed with a backup passcode you choose, and restore it
  on the Your data page. A readable JSON copy is still available after a warning that it is not encrypted. "Delete
  all MindBalance data in this browser" clears every storage key and the IndexedDB database, and can remove the
  offline copy and the service worker (`tests/security.test.tsx`).
- **No journal text in logs or URLs.** Each screen has a fixed address (`/journal`, `/your-data`, ...). A prompt chosen in the Library
  is handed to the Journal in memory, not in the address.
- **Journal search stays on the device.** It searches the copy of your entries already in memory once your space is
  open. The search words and results are never stored, logged or sent (`tests/storage-keys.test.tsx`).
- **What is in storage with the passcode on.** Only three localStorage keys (plus `mindbalance:attempts:guest`, a
  count of wrong passcodes, only after a wrong one): `mindbalance:accounts` (whether the space is locked),
  `mindbalance:user:guest` (the AES-GCM record: `v`, `salt`, `iv`, `data`) and `mindbalance:prefs` (theme and reduced
  motion). IndexedDB holds only mood corrections, with their text
  encrypted. The offline cache holds only the app's own files and models, never your data.
- **Migration.** Data saved by earlier versions (`logEntries_<name>`, named spaces) is merged into the guest space.

## Security

The threat model (what is protected, against whom, and where it stops) is in [docs/security.md](security.md);
how to report a problem is in [SECURITY.md](../SECURITY.md).

**Content-Security-Policy.** The production build carries this policy in a `<meta>` tag (added at build time by
`vite.config.ts`; the dev server goes without, because hot reload injects inline code):

```
default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'sha256-…'; style-src 'self'; img-src 'self' data: blob:;
font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'
```

- Everything loads from the app's own origin. Nothing may connect anywhere else.
- `'wasm-unsafe-eval'` lets the on-device model's WebAssembly compile. There is no `'unsafe-eval'` and no
  `'unsafe-inline'`.
- The hash allows only the one small inline script that applies the saved theme before the first paint.
- transformers.js is set not to re-wrap the model runtime as a `blob:` script (`env.useWasmCache = false` in
  `services/runtime.ts`).

`vite preview` sends the same policy as a header, plus `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`
and `Referrer-Policy: no-referrer`. The live Cloudflare site sends the full policy with `frame-ancestors 'none'`, HSTS,
`nosniff`, `Referrer-Policy: no-referrer`, a `Permissions-Policy` (no camera, location or payment; microphone for this
site only) and `Cross-Origin-Opener-Policy: same-origin` (`cloudflare/prepare.mjs`; CI checks them). The self-hosting
container sends headers too; GitHub Pages cannot (see [docs/deploy.md](deploy.md)).
