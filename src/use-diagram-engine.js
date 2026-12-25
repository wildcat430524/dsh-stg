import { useSyncExternalStore } from 'react';
import { diagramEngineRevision, onDiagramEngine } from './diagram-engine.js';
import { useLanguage } from './use-language.js';

/** Repaint when the drawing engine arrives or the language changes. The value changes with both, for memos to depend on. */
export function useDiagramEngine() {
  useLanguage();
  return useSyncExternalStore(onDiagramEngine, diagramEngineRevision, diagramEngineRevision);
}
