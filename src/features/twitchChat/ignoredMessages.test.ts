import { describe, expect, it } from 'vitest';
import type { RootState } from '../../app/store';
import { isIgnoredMessage } from './twitchChatMiddleware';

const storeWith = (ignoredMessagePrefixes?: string[]) => ({
  getState: () => ({ settings: { ignoredMessagePrefixes } }) as unknown as RootState,
});

describe('isIgnoredMessage', () => {
  it('ignores song requests by default', () => {
    const store = storeWith(undefined);
    expect(isIgnoredMessage(store, '!sr https://youtu.be/abc')).toBe(true);
    expect(isIgnoredMessage(store, '!SR https://youtu.be/abc')).toBe(true);
    expect(isIgnoredMessage(store, '  !sr https://youtu.be/abc')).toBe(true);
    expect(isIgnoredMessage(store, '!songrequest https://youtu.be/abc')).toBe(true);
    expect(isIgnoredMessage(store, '!songs request https://youtu.be/abc')).toBe(true);
  });

  it('keeps normal messages and similar commands', () => {
    const store = storeWith(undefined);
    expect(isIgnoredMessage(store, 'look https://youtu.be/abc')).toBe(false);
    expect(isIgnoredMessage(store, '!srx https://youtu.be/abc')).toBe(false);
    expect(isIgnoredMessage(store, 'hey !sr https://youtu.be/abc')).toBe(false);
  });

  it('uses the configured list, and an empty list ignores nothing', () => {
    expect(isIgnoredMessage(storeWith(['!musica']), '!musica https://youtu.be/abc')).toBe(true);
    expect(isIgnoredMessage(storeWith(['!musica']), '!sr https://youtu.be/abc')).toBe(false);
    expect(isIgnoredMessage(storeWith([]), '!sr https://youtu.be/abc')).toBe(false);
  });
});
