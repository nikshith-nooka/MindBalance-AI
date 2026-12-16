# Security policy

MindBalance AI keeps journal entries, check-ins and other personal notes in the browser, optionally encrypted with
a passcode. Reports that help keep that data private are very welcome.

## Reporting a vulnerability

Please report privately through GitHub: on the repository page, open **Security → Report a vulnerability**
(GitHub private vulnerability reporting). Do not open a public issue, pull request or discussion for a security
problem.

Include what you found, the steps to reproduce it, the browser and version, and what an attacker could do with it.
You should get a first reply within 7 days. Once a fix is ready, the report is credited in the changelog unless you
would rather stay anonymous.

## Supported versions

There are no tagged releases yet. Fixes go to the `dev` branch and then to `main`.

| Version | Supported |
|---|---|
| `dev` and `main` (3.0) | Yes |
| Anything older | No |

## Scope

In scope:

- The passcode vault: AES-GCM encryption, PBKDF2 key derivation, auto-lock and passcode backoff
  (`services/vault.ts`, `services/accounts.ts`).
- Encrypted backups and restore, and "delete everything".
- Anything that writes journal text, feelings, goals or search words to storage, logs or URLs unencrypted when the
  passcode is on.
- Cross-site scripting, Content-Security-Policy bypasses, or any request the app makes to another origin.
- The service worker and offline cache serving content that is not the app's own.
- The self-hosting container (`Dockerfile`, `nginx.conf`).

Out of scope:

- Someone with the unlocked device, malware in the browser or operating system, or a malicious browser extension.
  These are outside what a web app can defend against; see the threat model.
- Spaces without a passcode: by design anyone using the same browser can open them by typing the name.
- A forgotten passcode: there is no recovery by design.
- Missing security headers on hosts that cannot set them (GitHub Pages).
- Phrasings the safety check misses. These matter, but please open a normal issue (without personal details) so the
  patterns and the labelled set can be extended in public.

## More detail

What the app protects, against whom, and where that stops is written up in the threat model:
[docs/security.md](docs/security.md).

MindBalance AI is not a crisis service. If you are in danger, call your local emergency number (112 in
India and Europe, 108 for an ambulance in India). In India, call Tele-MANAS on 14416. In the US and Canada, call or
text 988. In the UK and Ireland, call Samaritans on 116 123.
