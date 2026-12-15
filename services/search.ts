// Search on this device only. Entries are searched in memory, where they already are once the account is open
// (decrypted at sign-in when there is a passcode). Nothing about a search is stored, logged or sent.
import type { LogEntry } from '../types';

const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[‘’]/g, "'");

/** True when every word of the query appears somewhere in the text (any order, any case). */
export function matches(text: string, query: string): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const t = fold(text);
  return words.length > 0 && words.every(w => t.includes(w));
}

/** The words of an entry that a search looks at. */
export function entryText(e: LogEntry): string {
  switch (e.type) {
    case 'journal': return [e.text, e.summary, e.emotions.join(' '), e.prompt ?? ''].join(' ');
    case 'mood': return [e.note ?? '', (e.feelings ?? []).join(' ')].join(' ');
    case 'practice': return [e.kind, e.session ?? ''].join(' ');
    case 'lifestyle': return 'sleep activity stress';
  }
}

/** Entries matching the query, newest first as given. An empty query matches nothing. */
export const searchEntries = (entries: LogEntry[], query: string) => entries.filter(e => matches(entryText(e), query));
