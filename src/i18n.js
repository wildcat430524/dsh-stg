// The host owns its language. STG can override it in this browser without
// writing a DSH preference or adding anything to a learner's workspace.
export const LANGUAGE_KEY = 'dsh-stg.language.v1';
const listeners = new Set();
const preferenceOf = value => value === 'en' || value === 'zh' ? value : 'auto';
const hostLanguage = id => /^en(?:[-_]|$)/i.test(id || '') ? 'en' : 'zh';
let host = 'zh';
function readPreference() {
  try { return preferenceOf(globalThis.localStorage?.getItem(LANGUAGE_KEY)); }
  catch { return 'auto'; }
}
let preference = readPreference();

export const languagePreference = () => preference;
export const language = () => preference === 'auto' ? host : preference;
export const isEnglish = () => language() === 'en';
export const uiLocale = () => isEnglish() ? 'en-US' : 'zh-CN';
export const tr = (zh, en) => isEnglish() ? en : zh;
export const languageSnapshot = () => preference + '/' + language();
export function subscribeLanguage(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function update(next, active) {
  const previous = languageSnapshot();
  preference = next;
  host = active;
  if (previous !== languageSnapshot()) for (const fn of listeners) fn();
}
export function setLanguage(value) {
  const next = preferenceOf(value);
  try {
    if (next === 'auto') globalThis.localStorage?.removeItem(LANGUAGE_KEY);
    else globalThis.localStorage?.setItem(LANGUAGE_KEY, next);
  } catch { /* Still allow a per-window choice when storage is disabled. */ }
  update(next, host);
}

export function bindLanguage(locale) {
  const sync = () => update(preference, hostLanguage(locale?.getSnapshot?.()?.active
    || globalThis.document?.documentElement?.lang || globalThis.navigator?.language));
  const storage = event => {
    if (event.key === LANGUAGE_KEY || event.key === null) update(readPreference(), host);
  };
  sync();
  const unsubscribe = locale?.subscribe?.(sync);
  globalThis.addEventListener?.('storage', storage);
  return () => {
    unsubscribe?.();
    globalThis.removeEventListener?.('storage', storage);
  };
}
