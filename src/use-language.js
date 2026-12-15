import { useSyncExternalStore } from 'react';
import { languageSnapshot, subscribeLanguage, language } from './i18n.js';

// Re-render the current surface in place. In particular, never key the
// editor, tutor session or in-progress form by language.
export function useLanguage() {
  useSyncExternalStore(subscribeLanguage, languageSnapshot, languageSnapshot);
  return language();
}
