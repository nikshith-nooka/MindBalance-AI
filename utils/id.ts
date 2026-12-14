/** A unique id for entries and chat messages. Timestamps alone collide when two things happen in the same millisecond. */
export const newId = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
