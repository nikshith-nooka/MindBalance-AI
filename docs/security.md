# Security and privacy: threat model

MindBalance runs entirely in the browser. There is no server, no account database and no analytics: the app is a
set of static files, and everything a person writes stays in that browser's storage. This page says what is
protected, against whom, and where the protection stops. Each claim names the code or test that backs it. Where
something is not verified, the page says so.

## Why there is no server

A server would add the biggest risks for this kind of app: a breach of many people's journals, an operator who can
read entries, and logs that leak text. Without one, those risks do not exist. The cost is that nothing can be
recovered or synced for you: a lost passcode or a cleared browser means the data is gone (see "What it does not
protect"). Your words are never sent anywhere: the Content-Security-Policy below allows connections only to the
app's own origin, and the app only fetches its own files and models from there.

## What is worth protecting

| Asset | Where it lives |
|---|---|
| Journal text, check-in notes, habits, answers, Companion ratings, favourites | `localStorage`, key `mindbalance:user:<name>`: plain JSON, or AES-GCM ciphertext with a passcode |
| Mood corrections (entry text, the app's mood, the chosen mood) | IndexedDB database `mindbalance`. With a passcode the text is encrypted, the moods are not |
| The passcode | Only in memory while the space is open. Never written to storage |
| The derived key | Only in memory (`services/vault.ts`), created as non-extractable, dropped on lock and sign-out |
| Account names, and whether each is locked | `localStorage`, key `mindbalance:accounts`, not encrypted |
| Wrong-passcode count | `localStorage`, key `mindbalance:attempts:<name>` (a count and a time), removed after a correct passcode |
| Backup files | Wherever the person saves them (downloads folder, a synced drive) |

Companion conversations are kept in memory only and are not stored.

## Who it defends against

1. **Someone else using the same device or browser profile** (a partner, a family member, a shared computer).
2. **Someone who gets a backup file** (from a downloads folder, a synced drive, an email).
3. **Someone who copies the browser's storage** (a stolen laptop that is not encrypted, a copied profile folder).
4. **A malicious browser extension.**
5. **Cross-site scripting (XSS)**: text that tries to run as code when it is shown.

## What the passcode lock protects

With a passcode (`services/vault.ts`, `services/accounts.ts`):

- **Data at rest is encrypted.** The record is AES-GCM (256-bit) with a key derived from the passcode with
  PBKDF2-SHA-256, 310,000 iterations. Every save gets a **fresh random 16-byte salt and a fresh random 12-byte IV**.
  So that a new salt does not mean waiting for PBKDF2 on every save, the key for the next salt is derived ahead of
  time in memory (`nextSalt`). `tests/security.test.tsx` checks four saves in a row get four different salts and IVs
  and that the record still opens.
- **Mood corrections** are sealed with the account's current salt (one derived key, a fresh IV each time). Their
  moods and dates are not encrypted, only the text.
- **The passcode and key are never stored.** Keys are derived with `extractable: false`. `tests/security.test.tsx`
  checks every `deriveKey` call asks for a non-extractable key, and that no localStorage, sessionStorage or IndexedDB
  value contains the passcode or the entry text. `tests/storage-keys.test.tsx` lists every key that exists after a
  full round of use.
- **Tampering is detected.** AES-GCM authenticates the data; a changed byte or a wrong passcode both fail to open
  (`tests/vault.test.ts`).
- **Wrong passcodes are slowed down** (`backoffMs`). The first three wrong tries cost nothing; then each try must
  wait 30 seconds, doubling up to 15 minutes. The count is kept per account and survives a reload. During the wait
  even the right passcode is refused. `tests/security.test.tsx` covers the schedule, the reload and the reset.
- **Auto-lock.** A locked space locks itself after a stretch without use: 15 minutes by default, or 1, 5, 30 or 60
  minutes, or never (Settings, Privacy and security). Use means a tap, click, key, scroll or wheel in the app.
  Optionally it also locks as soon as the tab or app is hidden. There is a "Lock now" button. Locking drops the
  decrypted data and the derived keys from the app and shows the passcode screen. Background tabs slow timers down,
  so the time is checked again when the tab comes back. `tests/security.test.tsx` covers the default, a custom time,
  "never" and lock-on-hide. Text that was typed but not saved yet is lost when the space locks.

## What it does not protect

Stated plainly, because a wellbeing app should not promise more than it does:

- **Data while the space is open.** Once unlocked, entries are decrypted in the page's memory. Anyone at the
  unlocked device can read them, and so can any code running in the page.
- **Memory.** JavaScript cannot reliably wipe memory. After a lock, decrypted text and the passcode may stay in the
  browser's memory until it is reused; a memory dump of a running browser could find them. This is not tested.
- **A malicious extension.** An extension allowed to read and change pages on the app's site can read what is on
  screen, read storage, and record the passcode as it is typed. No web app can defend against that. Use a browser
  profile without such extensions.
- **No recovery.** There is no reset link and no copy anywhere else. A forgotten passcode means the data cannot be
  read, by anyone. The same goes for a backup whose passcode is forgotten.
- **Offline guessing.** Someone who copies the encrypted record or a backup file can try passcodes on their own
  hardware, without the app's backoff. Only PBKDF2's cost slows them: one derivation took about 20 ms in Chrome on
  the development Mac (measured in the browser, five runs), and dedicated hardware is much faster. A short or common
  passcode can be guessed. The app requires at least 6 characters; a long passphrase is much safer. The backoff
  only slows guessing through the app itself, and clearing site data resets it.
- **What is not encrypted.** Account names and whether each is locked, the theme setting, the name last signed in,
  the wrong-passcode count, and the moods and dates of mood corrections. Without a passcode nothing is encrypted:
  anyone using the browser can open the space by typing its name (the sign-in screen says so).
- **The device itself.** Malware on the computer or phone, a keylogger, or someone watching the screen are out of
  scope. Full-disk encryption and a device lock protect the browser's files when the device is off.
- **Readable exports.** Settings can still download a readable copy of your data or mood corrections, after a
  warning that the file is not encrypted. Once downloaded, the file is outside the app's protection.

## Backups

Settings offers **Download an encrypted backup**. You choose a backup passcode (at least 6 characters, typed twice);
the file holds your name and data sealed with it (the same AES-GCM and PBKDF2 settings, its own fresh salt and IV)
and nothing readable apart from a format marker and the export time. To restore, use **Restore from a backup file** on
the sign-in screen: pick the file, give the new space a name that is not taken, and enter the backup passcode. The
restored space is locked with that passcode. Nothing is written if the passcode is wrong or the file is not a
backup. Mood corrections are not part of the backup. `tests/security.test.tsx` checks that the file contains no
entry text or name, cannot be opened or restored with another passcode, and restores into a new account with the
right one, from the sign-in screen too.

## Deleting everything

**Delete my account** removes the person's record, their mood corrections and their wrong-passcode count. When it
was the only account on the browser, it also removes every other key the app keeps in localStorage and
sessionStorage (`currentUser`, `mindbalance:*`) and deletes the IndexedDB database. A checkbox also removes the
offline copy of the app: every Cache Storage entry (the app files and models, 51.3 MiB or 53.8 MB) and the service worker
registration. That is off by default, because those caches hold only the app's own files, never anyone's data, and
the app would have to download them again. When other accounts remain, their data and the shared settings stay.
`tests/security.test.tsx` walks localStorage, sessionStorage, the IndexedDB database list, Cache Storage and the
service worker registrations after deletion, with and without the checkbox, and with a second account present.
The browser walk on the built app showed all of them empty after deletion with the checkbox on.

## Cross-site scripting

- React renders all user text as text. The code has no `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`,
  `insertAdjacentHTML`, `document.write` or `eval` (checked by searching the source).
- Links built at run time are the YouTube searches (a fixed `https://www.youtube.com/results?search_query=` prefix
  and the query passed through `encodeURIComponent`; the queries come from the app's own playlist list), the
  Library sources (fixed addresses in `data/sources.ts`) and the crisis links (fixed `tel:` and `sms:` addresses).
  No address is built from what a person types.
- Navigation uses `#/tab` addresses only; journal text never goes into a URL.
- `tests/security.test.tsx` saves a journal entry and sends a Companion message containing
  `<script>` and `<img onerror>`; both show as text and no element is created. The browser walk did the same on the
  built app.

## Content-Security-Policy

The production build carries this policy in a `<meta>` tag (added by `vite.config.ts`):

```
default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'sha256-…'; style-src 'self'; img-src 'self' data: blob:;
font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'
```

- Scripts load only from the app's origin. There is no `'unsafe-inline'` and no `'unsafe-eval'`. The hash allows the
  one inline script that applies the saved theme before the first paint. `'wasm-unsafe-eval'` lets the on-device
  model's WebAssembly compile.
- `connect-src 'self'` means the page cannot send data to any other site, even if an attacker managed to run code
  in it (an extension is not bound by this).
- A meta tag cannot set `frame-ancestors` or other security headers. `vite preview` sends them as headers
  (`frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`); a host should do the
  same. Whether a given host does is not something the app can check.
- The browser walk on the built app for this release (sign-up with a passcode, journal, Companion with the
  on-device model, Library, Settings, auto-lock, backup, delete and restore) logged no CSP violations.

## Safety checks on typed text

Every place to type goes through `guard()` (`components/ui/Safety.tsx`, patterns in `services/safety.ts`) before
anything is saved or sent. This release adds the sign-in name and the restored space's name. Passcode fields are
not checked: they are secrets and are never shown or stored. The safety evaluation still catches 155 of 155 crisis
phrasings (`tests/safety-eval.test.ts`).

## Dependencies

`npm audit` for this release: no known vulnerabilities in production dependencies. One high-severity advisory in the
test-only DOM (`happy-dom`) was fixed by updating it to 21.0.4. Four moderate advisories remain in build-time
tooling only (`glob` and `minimatch`, pulled in by `workbox-build` through `vite-plugin-pwa`); `npm audit` can only
fix them by going back to `vite-plugin-pwa` 1.1.0, a breaking downgrade. They run on the developer's machine at
build time, never in the browser.
