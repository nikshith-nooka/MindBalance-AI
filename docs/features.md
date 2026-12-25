# Features in detail

Every feature of MindBalance, how each one works, the written content's sources, and the screenshot gallery. The short version is in the [README](../README.md).

<p align="center"><img src="banner.svg" width="100%" alt="MindBalance AI. Check in, journal, talk it through and breathe. Private, on your device, works offline. Need help now? Tele-MANAS 14416, Emergency 112."></p>

A quiet place to put your day down. MindBalance is a private wellbeing space that runs entirely in your browser:
check in with how you feel, keep a journal that gently reflects back what you wrote, talk things through with a
supportive companion, breathe along with a calm pacer, follow short guided meditations and see your own patterns
over time.

There is no account server, no cloud service and no tracking. Your entries stay on your device, and a passcode can
lock them so nobody else using the browser can read them. Once opened, the whole app works offline.

## Features

- **Check in** with a five-face mood scale, optional feeling words and a note. Your week shows as simple bars.
- **Journal** from a daily prompt, a prompt you choose in the Library, or a blank page. Each entry gets a short
  reflection on how you seem to feel, and you can correct it. Search your own entries; the search never leaves the
  device.
- **Companion** in four styles: Listener, Motivator, Mentor and Media Finder. Rate a reply as helpful or not, and it
  remembers what helped.
- **Mindful tools**: calm breathing and box breathing with a pacer circle, six written meditations, three exercises
  (5-4-3-2-1 grounding, a self-compassion break, worry postponement), thought reframing and quick tips.
- **Library**: 77 breathing patterns, meditations, exercises, journal prompts and topic guides, filtered by need
  (sleep, anxiety, stress, low mood, focus, self-kindness), length and type, with favourites. Each exercise names the
  public guidance it follows.
- **Progress**: mood over 14 or 30 days, streaks and the patterns in your own logs, worded as things that went
  together, never as causes, and only once there is enough data.
- **Things that seemed to help you**: ranked from your own before-and-after ratings, never guessed.
- **Get help now** on every screen, locked or not. Crisis language anywhere you type opens it, with 112 and Tele-MANAS 14416 first.
- **Your choice of look**: light and dark themes, reduced motion, a bottom navigation bar on phones.
- **Reminders** for a daily check-in and each habit, while the app is open in a tab.

| Feature | How it works |
|---|---|
| **Journal reflection** (mood, feelings, reflection) | An emotion and mood classifier trained on GoEmotions (TF-IDF + logistic regression, 590 kB), read sentence by sentence, plus the feeling words you use about yourself. The reflection names the main feelings, quotes the sentence that carried the most feeling, and closes with a supportive line. You can correct the mood on any entry. |
| **Daily prompt** | A journal prompt picked from written prompts by your last 5 moods (gentler prompts after low days, savouring prompts after good ones). It stays the same through the day. |
| **Companion** (Listener, Motivator, Mentor) | Safety check, then the message is matched to 34 written support topics with MiniLM sentence embeddings, and the chosen style decides how the reply is put together. Topics you rated helpful win a near-tie; ones you rated unhelpful give way to a close second. Details: [MODEL_CARD_COMPANION.md](../MODEL_CARD_COMPANION.md). |
| **Media Finder** | The same safety checks as the Companion, then the words in your message and the mood it reads as are matched to 19 playlist ideas. Each opens a YouTube search in a new tab. |
| **Things that seemed to help you** | Ranks breathing, each meditation and your habits by your own results: the average change from your "before" to "after" rating (at least 2 rated sessions), and your mood on days you did a habit against days you didn't. Until there is enough, it picks from your onboarding goals and says so. |
| **Library ranking** | An item rises when your own ratings show your mood went up on average over at least 2 rated sessions ("From your results", or "From sample data" while sample data is on), then when it suits a goal you picked. An item that did not seem to help moves to the end and says so. Nothing else is guessed. |
| **Patterns on Progress** | A pattern needs at least 8 mood logs, at least 3 days or logs on each side and a difference of at least half a point on the 1 to 5 scale, and says how much data it rests on ("Early pattern. Based on 9 mood logs."). |
| **Wellness snapshot** | Rules over your last 30 logs: mood balance, whether your mood is lifting or dipping, patterns with sleep, activity and stress, your most common feelings, and one gentle suggestion. |
| **Thought reframing** | Looks for 7 common thinking traps and gives 3 gentler perspectives. |
| **Meditations** | Six meditations and three exercises written for the app (3 to 8 minutes) with timed cues on screen. Screen readers hear the time left once a minute; with reduced motion the breathing circle stays still. The optional chime is synthesised in the browser; there are no audio files. |
| **Voice typing** (journal microphone) | Only with on-device speech recognition (Chrome's `processLocally`). Browsers without it don't show the microphone. |

**Written content and sources.** The meditations, exercises and prompts are written for MindBalance and are general
wellbeing practices, not treatment. Each one names what it follows: NHS (breathing for stress, mindfulness, worry
time, self-help CBT, sleep, 5 steps to wellbeing), NIMH (caring for your mental health), Cleveland Clinic (box
breathing), University of Rochester Medical Center (5-4-3-2-1 grounding, journaling) and Greater Good in Action, UC
Berkeley (self-compassion break). No text is copied. The list is in `data/sources.ts` and on the Library screen.

**Sample data** only appears when you press "Try with sample data", is labelled "Sample" everywhere, and can be
removed in one step.

## Screenshots

All screenshots show the real app, taken before the December 2026 restyle (Ledger theme, no sign-in screen), with its built-in **sample data** (the app labels
sample data "Sample" and "From sample data" wherever it appears). No real person's records are shown.

| Desktop, light | Desktop, light |
|---|---|
| ![Welcome screen: "A quiet place to put your day down." with the name field and Restore from a backup file](screenshots/desktop-light-welcome.webp) | ![Today: greeting, mood check-in, this week's mood and today's totals, labelled as including sample data](screenshots/desktop-light-today.webp) |
| ![Journal: today's prompt above an empty writing box, with Save and reflect](screenshots/desktop-light-journal.webp) | ![Companion: Listener style, a message about work stress and a supportive reply with helpful and not helpful buttons](screenshots/desktop-light-companion.webp) |
| ![Library: search, need, length and type filters, 77 items, with "From sample data" reasons on the first two](screenshots/desktop-light-library.webp) | ![Progress: a banner saying you are looking at sample data, mood over 30 days and totals](screenshots/desktop-light-progress.webp) |

| Desktop, dark | Desktop, dark |
|---|---|
| ![Today in the dark theme](screenshots/desktop-dark-today.webp) | ![Mindful in the dark theme: before-you-start faces, things that seemed to help (from sample data) and guided breathing](screenshots/desktop-dark-mindful.webp) |

| Phone, light | Phone, light | Phone, light | Phone, light | Phone, dark | Phone, dark |
|---|---|---|---|---|---|
| ![Today on a phone](screenshots/phone-light-today.webp) | ![Journal on a phone](screenshots/phone-light-journal.webp) | ![Companion on a phone](screenshots/phone-light-companion.webp) | ![Get help now on a phone: call Tele-MANAS 14416, call or text 988, call Samaritans 116 123, and local emergency numbers further down](screenshots/phone-light-get-help.webp) | ![Library on a phone, dark theme](screenshots/phone-dark-library.webp) | ![Settings on a phone, dark theme](screenshots/phone-dark-settings.webp) |
