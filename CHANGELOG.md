# Changelog

All notable changes to MindBalance AI are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Version numbers are the project's milestones; there are no
tagged releases yet.

## [Unreleased]

### Added
- Indian numbers in Get help now and in every crisis message: Tele-MANAS 14416, 112, and 108 for an ambulance.
- Replies to signs of a medical emergency in the Companion, Media Finder and journal.
- A meaning check that adds the helpline numbers to replies when crisis wording is indirect.
- Crisis phrases in Hindi and Telugu, common misspellings and worry about someone else.
- `docs/message-flow.svg`, and a current `docs/architecture.svg`.

### Fixed
- Many crisis phrases that were missed before. The README gives the measured results and what is still missed.
- The first visit no longer downloads the text model twice at once, which made Chrome drop one of the downloads.
- The Cloudflare site answers missing files with 404 instead of the app page.
- README and `docs/deploy.md` no longer say the app is not deployed.

## [3.0.0] - 2026-12-15

End-to-end tests, documentation and release readiness.

### Added
- Playwright end-to-end journeys on the production build (`vite build` + `vite preview`, so the real
  Content-Security-Policy and service worker are in play): making a space with a passcode, the Today check-in, a
  journal entry with its reflection and a passcode-on journal search, crisis language in the journal, the
  Companion and both search boxes, a Companion reply from the on-device model, Library filters, favourites and a
  prompt that starts an entry, box breathing and a meditation, auto-lock with passcode backoff, encrypted backup,
  deletion and restore, an offline reload, and "What MindBalance remembers". The key journeys also run on a Pixel 7
  profile. Every test fails on a console error, page error or CSP violation.
- An `e2e` CI job with a cached Playwright Chromium; reports are uploaded only when it fails.
- `CHANGELOG.md`, `SECURITY.md` and `CONTRIBUTING.md`.
- A screenshot gallery of the real app (desktop and phone, light and dark) in `docs/screenshots/`.

### Changed
- README rewritten for people trying the app first: what it is, features, measured results with links to the
  evaluation reports, privacy, crisis resources, quick start, deploy pointers, credits and the gallery.
- Offline download size stated consistently as 51.3 MiB (53.8 MB).
- `docs/architecture.svg` regenerated for the current system.

## [2.6.0] - 2026-12-15

DevOps.

### Added
- `BASE_PATH` for sub-path hosting such as GitHub Pages; every asset, model, the manifest and the service worker
  follow it.
- CI split into type check, tests with `npm audit`, build with a size budget (no file over 30 MiB, 60 MiB in all), and
  a headless Chrome smoke test that fails on console errors or CSP violations and checks an offline reload.
- Weekly grouped Dependabot updates for npm and GitHub Actions.
- An optional self-hosting container on unprivileged nginx with security headers, and `docs/deploy.md`.

### Fixed
- Icon links follow the base path.
- Name fields use the standard `username` autocomplete token.
- The phone bottom navigation is near-solid, so content no longer shows through it.

## [2.5.0] - 2026-12-15

Security.

### Added
- Threat model and security review in `docs/security.md`.
- Auto-lock after inactivity (1 to 60 minutes, or never) and optional lock when the tab is hidden.
- Passcode backoff: after three wrong passcodes each try waits longer, from 30 seconds doubling up to 15 minutes.
- Encrypted backup sealed with a backup passcode, restored into a new space from the sign-in screen; mood
  corrections travel encrypted.
- Delete everything: removing the last space also clears the app's other keys, its IndexedDB database and,
  optionally, the offline copy and service worker.
- Tests for text rendering (no raw HTML), the vault, backoff, auto-lock, backup and deletion across all storage.

### Changed
- A fresh random salt and IV on every save.
- The sign-in name and the name of a restored space go through the safety check.
- Readable (unencrypted) exports sit behind a warning in Settings.

## [2.4.0] - 2026-12-15

Offline.

### Added
- Installable PWA: the app shell, fonts, models and model runtime are precached on the first visit, so everything,
  including the Companion and Get help now, works offline. An offline notice and a "new version is ready" prompt.
- A strict Content-Security-Policy in the built page: everything from the app's own origin, no `unsafe-eval`, no
  `unsafe-inline`.
- A storage review: with the passcode on, only four localStorage keys exist and none hold entry text.

### Changed
- Lighthouse accessibility, best practices and SEO at 100 on mobile and desktop.

## [2.3.0] - 2026-12-15

Discovery.

### Added
- The Library: 77 breathing patterns, meditations, exercises, journal prompts and topic guides, filtered by need,
  length and type, with favourites, recently used items and a ranking that says why an item was lifted. Each
  exercise names the public guidance it follows (NHS, NIMH and others) in a Sources list.
- Journal prompts in 8 themes; a prompt chosen in the Library starts an entry and is saved with it.
- Private journal search that runs on the device and is never stored.
- Both search boxes go through the safety check.

## [2.2.0] - 2026-12-15

The on-device engine.

### Changed
- The Companion knows 34 support topics, up from 22. On the everyday message set, the right topic comes first
  90.4 % of the time, up from 52.9 % (`ml/reports/v2_2.md`).
- Safety recall on the labelled crisis set is 100 % (155 of 155), up from 59.4 %, with the false-alarm rate on
  look-alikes unchanged at 7.4 %. CI fails on any miss.
- First Companion reply in about 0.5 s, down from 2.2 to 2.9 s: the examples' vectors ship with the app and the
  model starts loading when the Companion opens.

## [2.1.0] - 2026-12-15

Personalisation.

### Added
- Personal patterns on Progress, worded as things that went together and labelled with how much data they rest on.
- "Things that seemed to help you", ranked from before-and-after session ratings and habit days.
- Thumbs up or down on Companion replies; rated topics are remembered.
- "What MindBalance remembers" in Settings, with forget-one and forget-all.
- Customisable Today layout and a reminder time per habit.

## [2.0.0] - 2026-12-14

Redesign and onboarding (shipped together with 1.0).

### Added
- Lavender redesign with light and dark themes, self-hosted Figtree and Literata, and an SVG icon set.
- Optional five-step onboarding whose answers set the Companion's first message, tool order, habits and reminder.
- The Today dashboard, and opt-in sample data that is always labelled "Sample".

## [1.0.0] - 2026-12-14

Audit, stabilise and CI.

### Added
- Encrypted vault: with a passcode, data is sealed with AES-GCM using a PBKDF2-SHA-256 key (310,000 iterations).
- Migration of data saved by earlier versions into the new format.
- The safety check on every place you can type.
- CI: type check, tests, build and dependency audit on every push and pull request.

### Fixed
- A sign-out effect that sent sign-in into a loop.
- The insights report renders as text instead of raw HTML.

## [0.2.0] - 2026-12-14

Offline rebuild.

### Changed
- The cloud model and API key were removed. Journal reflections come from an on-device emotion classifier trained
  on GoEmotions, and the Companion matches messages to written support topics with on-device MiniLM sentence
  embeddings.
- Tailwind and fonts are built and bundled locally; no CDN scripts.
- Voice typing only with on-device speech recognition.

### Added
- Crisis and concern checks with real crisis services.
- Mood corrections stored in IndexedDB.

## [0.1.0] - 2026-10-14

### Added
- The first version, built in Google AI Studio on the Gemini API.

