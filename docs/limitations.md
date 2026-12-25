# Limitations and future work

The full list of known limits, and what is planned.

- **Narrower than a large cloud model.** The Companion knows 34 topics and does not remember a conversation beyond
  its last topic (it does remember the topics you rate). The journal reflection quotes your own sentence instead of
  writing a fresh summary. Tips, prompts, snapshots and reframes come from written text and rules.
- **The journal model was trained on Reddit comments, not journals.** It often calls low entries neutral. You can
  correct the mood on any entry.
- **Topic matching is imperfect**: right first time for about 9 in 10 short everyday messages, but about 4 in 10
  long counselling questions.
- **Safety checks miss things.** The rules miss most indirect wording, and the meaning check still missed 9 of 30 new
  phrases. It also adds the support line to about 3 in 10 messages from people who are sad or stressed, so a chat shows
  it at most once every five replies. It only understands English, and waits at most 4 seconds in the journal, so a
  first entry written while the model is still downloading may not get it.
- **English only**, apart from a list of Hindi and Telugu crisis phrases. No native speaker or clinician has reviewed
  that list.
- **Data stays on one device.** There is no sync, and clearing the browser's site data deletes your entries.
- **The first visit downloads 53.8 MB (51.3 MiB)** so that everything works offline afterwards. A Companion reply asked
  for during that download waits for it, for up to 30 seconds.
- **Offline calls need a phone signal.** Get help now works offline, but calling a helpline needs the phone network.
- **Reminders only work while a tab is open.**
- **Patterns are simple comparisons** and can be coincidences, especially early ones.
- **Playlist links open YouTube** and **source links open the guidance they name** in a new tab when you click them;
  those are the only times the app leads you to another site.

## Future work

- Review of the crisis wording and replies by a clinician and by Hindi and Telugu speakers.
- A safety model trained for journal and chat messages, precise enough to open Get help now by itself.
- Wellbeing content in more languages.
