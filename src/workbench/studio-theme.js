import React, { useEffect, useState } from 'react';
import { motionCSS, tokensCSS } from './design-tokens.js';
import { languagePreference, setLanguage, tr } from '../i18n.js';
import { useLanguage } from '../use-language.js';

export const PALETTE_KEY = 'stg-learning.palette.v1';
const listeners = new Set();

function storage() {
  try { return globalThis.localStorage; } catch { return null; }
}

export function readPalette() {
  try {
    const saved = storage()?.getItem(PALETTE_KEY);
    return saved === 'classic' || saved === 'warm' ? saved : 'dsh';
  } catch {
    return 'dsh';
  }
}

function syncDocumentPalette(palette) {
  try {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dataset.stgPalette = palette;
    }
  } catch { /* Node test environment. */ }
}

export function applyPalette(next) {
  const palette = next === 'classic' || next === 'warm' ? next : 'dsh';
  try { storage()?.setItem(PALETTE_KEY, palette); } catch { /* Optional UI preference. */ }
  syncDocumentPalette(palette);
  for (const fn of listeners) { try { fn(palette); } catch { /* Isolate listeners. */ } }
  return palette;
}

export function useStudioPalette() {
  const [palette, setPalette] = useState(() => readPalette());
  useEffect(() => {
    const initial = readPalette();
    syncDocumentPalette(initial);
    setPalette(prev => prev === initial ? prev : initial);
    const sync = value => setPalette(value);
    listeners.add(sync);
    return () => listeners.delete(sync);
  }, []);
  return [palette, next => applyPalette(next)];
}

function Caret() {
  const h = React.createElement;
  return h('svg', { className: 'stgs-caret', width: 10, height: 10, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
    h('path', { d: 'm4 6 4 4 4-4', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }));
}

function LanguageSelect() {
  const lang = useLanguage();
  const h = React.createElement;
  const label = tr('工作台语言', 'Workbench language');
  return h('label', { className: 'stgs-language', title: label },
    h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true },
      h('circle', { cx: 12, cy: 12, r: 9 }), h('ellipse', { cx: 12, cy: 12, rx: 4, ry: 9 }), h('path', { d: 'M3 12h18' })),
    h('span', { 'aria-hidden': true }, lang === 'en' ? 'EN' : '中文'),
    h(Caret),
    h('select', { value: languagePreference(), 'aria-label': label, onChange: e => setLanguage(e.target.value) },
      h('option', { value: 'auto' }, tr('跟随 DSH', 'Match DSH')),
      h('option', { value: 'en', lang: 'en' }, 'English'),
      h('option', { value: 'zh', lang: 'zh-CN' }, '简体中文')));
}

export function PaletteSwitch({ compact = false }) {
  const [palette, setPalette] = useStudioPalette();
  useLanguage();
  const h = React.createElement;
  const labels = { dsh: tr('跟随 DSH', 'Match DSH'), warm: tr('暖纸', 'Warm'), classic: tr('经典', 'Classic') };
  const title = tr('工作台配色', 'Workbench palette');
  return h(React.Fragment, null, h(LanguageSelect), h('label', {
    className: `stgs-palette-toggle${compact ? ' stgs-palette-compact' : ''}`,
    'data-palette': palette,
    title,
  },
    h('span', { className: 'stgs-palette-dot', 'aria-hidden': true }),
    h('span', { 'aria-hidden': true }, labels[palette]),
    h(Caret),
    h('select', { value: palette, 'aria-label': title, onChange: e => setPalette(e.target.value) },
      h('option', { value: 'dsh' }, labels.dsh),
      h('option', { value: 'warm' }, tr('暖纸', 'Warm Paper')),
      h('option', { value: 'classic' }, labels.classic)),
  ));
}

/**
 * STG Studio skin: "Ink & Paper".
 *
 * Layered after every component stylesheet, so it is the one place where the
 * learning surfaces get their final look. Principles:
 * - Chrome sits on the canvas (s0) in one toolbar; content lives on paper (s1).
 * - Colour says who is speaking: ink for what the learner does, cinnabar for the
 *   tutor and the one next step, green for what is saved or mastered. Selection,
 *   counts and links stay in ink. See design-tokens.js.
 * - Hairlines are inset shadows, so states never shift layout.
 * - Motion explains change: entrances rise 4-8px, popovers drop in, the panel
 *   morph is geometry-only. Scripts that measure geometry are never fought:
 *   only opacity, translate and clip-path animate here, and everything stops
 *   under prefers-reduced-motion.
 */
const COL = '896px';
const GUTTER = '16px';
/* Every page keeps the same 720px reading measure, whatever it holds. */
const MARGIN = 'clamp(22px,calc((min(100%,896px) - 720px) / 2),88px)';
/* The scroller always keeps room for its bar, so the paper never shifts; notices
   above it leave the same room and share its edges. */
const BAR = '12px';
const ALIGN = `max(${GUTTER},calc((100% - ${BAR} - ${COL}) / 2))`;
const SCROLLERS = [
  '.stgw-root .stgw-scroll', '.stgj-welcome-scroll', '.stgw-library', '.stgw-onboarding', '.stgt-welcome', '.stgt-example',
  '.stgw-root .stgw-course-results', '.stgt-session-list', '.stgw-root .stgw-round-menu', '.stgw-root .stgw-section-list',
  '.stgw-root :is(.stgw-dialog-body,.stgw-history-list,.stgw-history-preview,.stgw-compare pre)', '.stgw-root :is(.stgw-markdown pre,.visual-document pre,.tableWrapper)',
  '.stgw-root textarea', '.stgj-root textarea', '.stgt-composer textarea', '.stgr-dialog textarea', '.stgr-dialog .stgr-body', '.stgm-dialog .stgm-canvas', '.stgv-stage',
].join(',');

export const studioThemeCSS = `
${tokensCSS}
${motionCSS}

/* ── 1. Foundations ─────────────────────────────────────────────────────── */
:is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding){font-family:var(--stg-font-ui);accent-color:var(--stg-act)}
:is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding) :is(p,li,blockquote,figcaption){text-wrap:pretty}
:is(.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding) :is(h1,h2,h3){text-wrap:balance}
:is(.stgw-root,.stgj-root,.stgt-frame) button svg{vertical-align:-.125em}
:is(.stgw-onboarding,.stgm-dialog,.stgr-dialog,.stgmm-zoom,.stgv-lightbox)::selection,
:is(.stgw-onboarding,.stgm-dialog,.stgr-dialog,.stgmm-zoom,.stgv-lightbox) ::selection{background-color:var(--stg-marker);color:var(--stg-marker-ink);text-shadow:none}
:is(.stgw-root,.stgj-root,.stgw-onboarding) :is(button,input,select,textarea,a,summary,[tabindex]):focus-visible:not(.stgw-mentor-native-content *,.visual-document,.stgw-dialog){outline:2px solid var(--stg-focus);outline-offset:2px}
.stgw-root .stgw-scroll:focus-visible{outline:0}

/* Scrollbars: a slim thumb without arrows. The standard properties must stay
   auto, or Chromium ignores the pseudo-elements and draws the platform bar. */
:is(${SCROLLERS}){scrollbar-width:auto!important;scrollbar-color:auto!important}
:is(${SCROLLERS})::-webkit-scrollbar{width:${BAR};height:${BAR};background:transparent}
:is(${SCROLLERS})::-webkit-scrollbar-button{display:none;width:0;height:0}
:is(${SCROLLERS})::-webkit-scrollbar-corner{background:transparent}
:is(${SCROLLERS})::-webkit-scrollbar-thumb{min-height:44px;border:4px solid transparent;border-radius:999px;background:var(--stg-hair-strong) content-box}
:is(${SCROLLERS})::-webkit-scrollbar-thumb:hover{border-width:3px;background-color:var(--stg-ink-faint)}

/* Buttons: one press feel everywhere; tabs never scale (their indicator measures them). */
.stgw-root button:not(.stgw-mentor-native-content *,.stgt-diagram *,.stgv-lightbox *){transition:background-color var(--stg-dur-2) var(--stg-ease-standard),color var(--stg-dur-2) var(--stg-ease-standard),box-shadow var(--stg-dur-2) var(--stg-ease-standard),scale var(--stg-dur-1) var(--stg-ease-standard),opacity var(--stg-dur-2)}
.stgw-root button:not(.stgw-mentor-native-content *,.stgt-diagram *,.stgv-lightbox *):disabled{opacity:.5}
:is(.stgw-root button.stgw-primary,.stgw-root button.stgw-outline-button,.stgj-kickoff button,.stgw-onboarding-primary,.stgw-onboarding-secondary,.stgr-primary,.stgr-secondary):active:not(:disabled){scale:.98}

/* Cinnabar fill: the one next step on a page, or a request to the tutor. */
.stgw-root button.stgw-primary{min-height:34px;padding:0 15px;border:0!important;border-radius:var(--stg-r-ctl);background:var(--stg-accent)!important;color:var(--stg-accent-on)!important;font-weight:600;letter-spacing:.01em;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.stgw-root button.stgw-primary:hover:not(:disabled){background:var(--stg-accent-hover)!important;filter:none!important}
.stgw-root button.stgw-primary:active:not(:disabled){background:var(--stg-accent-press)!important}
.stgw-root button.stgw-primary:disabled{background:var(--stg-s3)!important;color:var(--stg-ink-muted)!important;box-shadow:none;opacity:1}
/* Ink fill: the learner confirms their own work. */
.stgw-root :is(.stgw-dialog,.stgw-math-dialog) button.stgw-primary:not(:disabled){background:var(--stg-act)!important;color:var(--stg-act-on)!important}
.stgw-root :is(.stgw-dialog,.stgw-math-dialog) button.stgw-primary:hover:not(:disabled){background:var(--stg-act-hover)!important}
.stgw-root :is(.stgw-dialog,.stgw-math-dialog) button.stgw-primary:active:not(:disabled){background:var(--stg-act-press)!important}
.stgw-root button.stgw-outline-button{min-height:34px;padding:0 14px;border:0!important;border-radius:var(--stg-r-ctl);background:var(--stg-s-elev)!important;color:var(--stg-ink-heading)!important;font-weight:500;box-shadow:inset 0 0 0 1px var(--stg-hair-strong)}
.stgw-root button.stgw-outline-button:hover:not(:disabled){background:var(--stg-s2)!important;box-shadow:inset 0 0 0 1px var(--stg-ink-faint)}
.stgw-root button.stgw-outline-button:active:not(:disabled){background:var(--stg-s3)!important}
.stgw-root button:not(.stgw-mentor-native-content *,.stgt-diagram *,.stgv-lightbox *):active:not(:disabled,.stgw-primary,.stgw-outline-button){background:var(--stg-s3)}

/* ── 2. Language and palette menus ──────────────────────────────────────── */
label:is(.stgs-language,.stgs-palette-toggle){position:relative;display:inline-flex!important;align-items:center;gap:6px;flex:none;height:30px;min-height:30px!important;padding:0 8px!important;border:0!important;border-radius:var(--stg-r-ctl)!important;background:transparent!important;color:var(--stg-ink-muted)!important;font:500 12.5px/1 var(--stg-font-ui)!important;cursor:pointer;box-shadow:none!important;transition:background-color var(--stg-dur-2) var(--stg-ease-standard),color var(--stg-dur-2) var(--stg-ease-standard)}
label:is(.stgs-language,.stgs-palette-toggle):is(:hover,:focus-within){background:var(--stg-s3)!important;color:var(--stg-ink-heading)!important}
label:is(.stgs-language,.stgs-palette-toggle):has(select:focus-visible){outline:2px solid var(--stg-focus);outline-offset:1px}
:is(.stgs-language,.stgs-palette-toggle)>svg{flex:none}
.stgs-caret{color:var(--stg-ink-faint)}
.stgs-palette-toggle select,.stgs-language select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.stgs-palette-dot{width:13px;height:13px;border-radius:50%;flex-shrink:0;background:linear-gradient(120deg,var(--stg-s-elev) 0 50%,var(--stg-accent) 50% 100%);box-shadow:0 0 0 1px var(--stg-hair-strong)}

/* ── 3. App header (journey shell & standalone workbench) ───────────────── */
.stgt-frame,.stgj-root,.stgw-root{background:var(--stg-s0)!important;color:var(--stg-ink)}
.stgj-root .stgj-header,.stgw-root .stgw-header{height:44px;min-height:44px;padding:0 10px;gap:6px;background:var(--stg-s0)!important;border-bottom:0!important}
.stgj-root .stgj-header button:not(.stgs-palette-toggle),.stgw-root .stgw-header button{min-height:30px;height:30px;padding:0 8px;border:0;border-radius:var(--stg-r-ctl);color:var(--stg-ink-muted);background:transparent;font-size:12.5px;font-weight:500}
.stgj-root .stgj-header button:not(.stgs-palette-toggle):hover,.stgw-root .stgw-header button:hover:not(:disabled){background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgj-root .stgj-header-actions>button:not(.stgs-palette-toggle){width:30px;padding:0}
.stgj-divider,.stgw-root .stgw-header-divider{width:1px;height:14px;margin:0 4px;background:var(--stg-hair-strong);opacity:.8}
.stgj-brand strong,.stgw-root .stgw-space-title,.stgw-root .stgw-header-label{font:600 13.5px/1.3 var(--stg-font-ui);letter-spacing:-.005em;color:var(--stg-ink-heading)}
.stgj-header-actions{display:flex;align-items:center;gap:2px}
.stgj-root .stgj-tabs{position:relative;gap:2px;padding:3px;border-radius:10px;background:var(--stg-track)}
.stgj-root .stgj-tabs button{height:28px!important;min-height:28px;padding:0 12px!important;border-radius:7px!important;color:var(--stg-ink-muted)!important;font-size:12.5px!important;font-weight:500;background:transparent}
.stgj-root .stgj-tabs button:hover{color:var(--stg-ink-heading)!important;background:transparent!important}
.stgj-root .stgj-tabs button[aria-selected=true]{background:var(--stg-tab-active)!important;color:var(--stg-ink-heading)!important;box-shadow:var(--stg-tab-shadow)}
.stgj-root .stgj-statusline{min-height:30px;padding:0 18px 6px;gap:8px;border-bottom:0;background:var(--stg-s0);font-size:12px;color:var(--stg-ink-muted)}
.stgj-root .stgj-status-dot{width:6px;height:6px;background:var(--stg-accent)}
.stgj-root .stgj-error{margin:0 ${GUTTER} 8px;padding:10px 14px;border:0;border-radius:var(--stg-r-inner);background:var(--stg-danger-soft);color:var(--stg-danger)}

/* ── 4. Toolbar: where am I, which view, what can I do here ─────────────── */
.stgw-root .stgw-layout{padding:0;gap:0;background:var(--stg-s0)}
.stgw-root .stgw-main{border:0;border-radius:0;background:var(--stg-s0);box-shadow:none}
.stgw-root .stgw-main-tools{container:stg-tools / inline-size;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;min-height:44px;padding:2px 10px 8px;background:var(--stg-s0);border-bottom:0;box-shadow:none}

/* Location reads as a path: course / round. */
.stgw-root .stgw-lesson-location{display:flex;align-items:center;flex:1 1 0;min-width:176px;gap:0}
.stgw-lesson-location>.stgw-course-name,.stgw-lesson-location>.stgw-empty-course-tag{min-width:0;padding:0 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-lesson-location>.stgw-empty-course-tag{font-weight:500;color:var(--stg-ink-faint)}
.stgw-root .stgw-lesson-location button:is(.stgw-course-picker,.stgw-round-trigger){height:32px;min-height:32px;margin:0;padding:0 8px;gap:6px;border:0;border-radius:var(--stg-r-ctl);background:transparent!important;box-shadow:none;color:var(--stg-ink-heading)!important;font:500 13px/1.3 var(--stg-font-ui)}
.stgw-root .stgw-lesson-location button.stgw-course-picker{flex:0 1 auto;min-width:0;max-width:260px;font-weight:600}
.stgw-root .stgw-lesson-location button.stgw-round-trigger{position:relative;flex:none;max-width:44%;margin-left:9px;color:var(--stg-ink-muted)!important}
.stgw-root .stgw-lesson-location button.stgw-round-trigger::before{content:"/";position:absolute;left:-7px;color:var(--stg-ink-faint);font-weight:400;pointer-events:none}
.stgw-root .stgw-lesson-location button.stgw-round-trigger:first-child{margin-left:0}
.stgw-root .stgw-lesson-location button.stgw-round-trigger:first-child::before{content:none}
.stgw-root .stgw-lesson-location button:is(.stgw-course-picker,.stgw-round-trigger):is(:hover,[aria-expanded=true]){background:var(--stg-s3)!important;color:var(--stg-ink-heading)!important}
.stgw-root .stgw-lesson-location>button>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stgw-root .stgw-lesson-location svg{flex-shrink:0;color:var(--stg-ink-faint)}
.stgw-root .stgw-lesson-location .stgw-course-picker>svg:first-child{display:none}
.stgw-round-trigger svg,.stgw-course-picker>svg:last-child{transition:rotate var(--stg-dur-3) var(--stg-ease-out),transform var(--stg-dur-3) var(--stg-ease-out)}

/* Views: one segmented control. What I do now | what is recorded. */
.stgw-root .stgw-document-access{display:flex;justify-content:center;flex:0 1 auto;min-width:0;min-height:0;padding:0;background:none;border:0}
.stgw-root .stgw-page-tabs{display:flex;position:relative;align-items:center;min-width:0;max-width:100%;gap:0!important;padding:3px;overflow-x:auto;border-radius:10px;background:var(--stg-track);box-shadow:none}
.stgw-root .stgw-page-tabs>button[role=tab]{position:relative;z-index:1;flex:none;justify-content:center;height:28px;min-height:28px;padding:0 11px;gap:6px;border:0;border-radius:7px;background:transparent!important;color:var(--stg-ink-muted);font:500 12.5px/1 var(--stg-font-ui)}
.stgw-root .stgw-page-tabs>button[role=tab]:hover,.stgw-root .stgw-page-tabs>button[role=tab][aria-selected=true]{color:var(--stg-ink-heading)!important;font-weight:500}
.stgw-root .stgw-page-tabs>button[role=tab]>svg{display:none}
.stgw-root .stgw-page-tabs>button[role=tab]:nth-child(4){margin-inline-start:11px}
.stgw-root .stgw-page-tabs>button[role=tab]:nth-child(4)::before{content:"";position:absolute;inset:8px auto 8px -6px;width:1px;background:var(--stg-hair-strong);pointer-events:none}
.stgw-root .stgw-page-tabs button:focus-visible{outline-offset:-2px!important}
.stgw-root .stgw-page-tabs .stgw-indicator-line{top:3px;bottom:3px;height:auto;border-radius:7px;background:var(--stg-tab-active);box-shadow:var(--stg-tab-shadow)}
.stgw-sliding-indicator{transition:left var(--stgw-motion-normal) var(--stg-ease-out),width var(--stgw-motion-normal) var(--stg-ease-out)}
.stgw-root .stgw-tab-count{order:1;display:inline-grid;place-items:center;min-width:16px;height:16px;margin:0 -3px 0 0;padding:0 4px;border-radius:999px;background:var(--stg-s3)!important;color:var(--stg-ink-muted)!important;font:600 10.5px/1 var(--stg-font-ui);font-variant-numeric:tabular-nums}
/* One row needs short names; so does a phone-width pane. In between, the
   control takes its own row and spells the names out. */
@container stg-tools ((min-width:900px) and (max-width:1239px)) or (max-width:619px){
  .stgw-page-tabs>button[data-short] .stgw-tab-label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .stgw-page-tabs>button[data-short]::after{content:attr(data-short)}
}
@container stg-tools (max-width:899px){
  .stgw-root .stgw-document-access{order:3;flex:1 0 100%}
  .stgw-root .stgw-page-tabs{width:100%}
  .stgw-root .stgw-page-tabs>button[role=tab]{flex:1 1 auto}
}
@container stg-tools (max-width:379px){
  .stgw-root .stgw-page-tabs>button[role=tab]{padding-inline:5px;font-size:12px}
  .stgw-root .stgw-page-tabs .stgw-tab-count{display:none}
}

/* ── 5. Document actions ─────────────────────────────────────────────────── */
.stgw-root .stgw-doc-actions{display:flex;align-items:center;justify-content:flex-end;flex:1 0 0;min-width:max-content;gap:2px}
.stgw-root .stgw-doc-actions button{min-height:32px;height:32px;border:0;border-radius:var(--stg-r-ctl);background:transparent;color:var(--stg-ink-muted);font-size:12.5px;font-weight:500}
.stgw-root .stgw-doc-actions .stgw-icon{width:32px!important;height:32px!important;padding:0}
.stgw-root .stgw-doc-actions button:hover:not(:disabled){background:var(--stg-s3);color:var(--stg-ink-heading)}
/* Saving is one control: it reads "saved" at rest and turns to ink once there is
   something to save. Both faces share a cell, so nothing beside it moves. */
.stgw-root .stgw-save{display:grid;align-items:center;justify-items:end;margin:0 4px 0 6px}
.stgw-root .stgw-save>*{grid-area:1/1}
.stgw-root .stgw-save>.stgw-save-state{display:inline-flex;gap:6px;min-width:0;padding:0 6px;font-size:12.5px;white-space:nowrap;color:var(--stg-ink-faint)}
.stgw-root .stgw-save-state[data-state=saved] svg{color:var(--stg-ok)}
.stgw-root .stgw-save-state .stgw-spinner{width:11px;height:11px;border-color:var(--stg-hair-strong);border-top-color:var(--stg-ink-muted)}
.stgw-root .stgw-save[data-state=dirty]>.stgw-save-state{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.stgw-root .stgw-doc-actions .stgw-save-action{gap:6px;padding:0 12px 0 10px;background:var(--stg-act);color:var(--stg-act-on);font-weight:600}
.stgw-root .stgw-save:not([data-state=dirty])>.stgw-save-action{visibility:hidden}
.stgw-root .stgw-doc-actions .stgw-save-action:hover:not(:disabled){background:var(--stg-act-hover);color:var(--stg-act-on)}
.stgw-root .stgw-doc-actions .stgw-save-action:active:not(:disabled){background:var(--stg-act-press)}
.stgw-root .stgw-doc-actions .stgw-retell-action{padding:0 10px;margin-left:4px}
/* The tutor's door is the only coloured control in the toolbar. */
.stgw-root .stgw-doc-actions .stgw-teacher-launch{padding:0 12px;margin-left:4px;background:var(--stg-accent-soft);color:var(--stg-accent-text);font-weight:600}
.stgw-root .stgw-doc-actions .stgw-teacher-launch:hover:not(:disabled){background:var(--stg-accent);color:var(--stg-accent-on)}
.stgw-root .stgw-doc-actions .stgw-section-list{position:fixed;inset:auto;box-sizing:border-box;margin:0;width:min(320px,calc(100vw - 20px));padding:6px;border:0;border-radius:var(--stg-r-card);box-shadow:var(--stg-popover-shadow);overflow:auto;overscroll-behavior:contain;background:var(--stg-s-elev);color:var(--stg-ink);font:13px/1.5 var(--stg-font-ui)}
.stgw-root .stgw-doc-actions .stgw-section-list :is(button,small){display:block;text-align:start;padding:7px 10px;width:100%;height:auto;font-size:13px;font-weight:400;line-height:1.5;white-space:normal;overflow-wrap:anywhere;color:var(--stg-ink)}
.stgw-root .stgw-doc-actions .stgw-section-list button:first-child{color:var(--stg-ink-muted)}
.stgw-root .stgw-doc-actions .stgw-section-list button[data-level=H1]{font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-doc-actions .stgw-section-list button[data-level=H3]{padding-left:24px}
.stgw-root .stgw-doc-actions .stgw-section-list button[data-level=H4]{padding-left:36px}
.stgw-root[data-mobile=true] .stgw-main-tools{gap:4px 6px}
.stgw-root[data-mobile=true] .stgw-lesson-location{flex:1 1 168px}
.stgw-root[data-mobile=true] .stgw-doc-actions{flex:0 1 auto;min-width:0;margin-left:auto}
.stgw-root[data-mobile=true] .stgw-doc-actions :is(.stgw-teacher-launch,.stgw-retell-action){margin-left:0;padding-inline:8px}
.stgw-root[data-mobile=true] .stgw-doc-actions .stgw-icon{width:30px!important}
.stgw-root[data-mobile=true] .stgw-save{margin:0}
.stgw-tools-spacer{flex:1}
.stgw-root .stgw-tabs{gap:0;padding:3px;border:0;border-radius:10px;background:var(--stg-track)}
.stgw-spinner{border-color:var(--stg-hair-strong);border-top-color:currentColor}

/* Notices sit on the same axis as the paper and drop in. */
.stgw-root .stgw-note{align-items:center;margin:2px calc(${BAR} + ${ALIGN}) 8px ${ALIGN};padding:10px 10px 10px 16px;border:0;border-radius:var(--stg-r-inner);background:var(--stg-s1);box-shadow:var(--stg-card-shadow);font-size:13px;line-height:1.6;color:var(--stg-ink);animation:stg-drop var(--stg-dur-3) var(--stg-ease-out) both}
.stgw-root .stgw-note[data-tone=warning]{background:var(--stg-warn-bg);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--stg-warn) 24%,transparent)}
.stgw-root .stgw-note[data-tone=error]{background:var(--stg-danger-soft);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--stg-danger) 24%,transparent);color:var(--stg-danger)}
.stgw-root .stgw-note .stgw-note-actions{gap:6px;margin-top:8px}
.stgw-root .stgw-note .stgw-note-actions button{min-height:30px;padding:0 11px;background:var(--stg-s-elev);box-shadow:inset 0 0 0 1px var(--stg-hair-strong)}
.stgw-root .stgw-note .stgw-icon{width:28px!important;height:28px!important;margin:-4px -4px -4px 0;color:var(--stg-ink-muted)}
/* A floating teacher insets the scroll by --stgt-float-reserve and the paper
   re-centres in what is left; notices follow the same axis (16px scroll gutter). */
.stgt-reading[data-float-reserve] .stgw-root .stgw-note{--slack:max(0px,(100% - var(--stgt-float-reserve) - ${GUTTER} - ${BAR} - ${COL}) / 2);margin-inline:calc(${GUTTER} + var(--slack)) calc(var(--stgt-float-reserve) + ${BAR} + var(--slack))}

/* ── 6. The paper: one sheet on the canvas ─────────────────────────────── */
.stgw-root .stgw-scroll{padding-inline:${GUTTER};scrollbar-gutter:stable}
.stgw-root .stgw-scroll>:is(.stgw-content,.stgw-progress-page,.stgw-reading-skeleton){width:100%;max-width:${COL};margin:2px auto 40px;padding:44px ${MARGIN} 40px;border:0;border-radius:var(--stg-r-panel);background:var(--stg-s1);box-shadow:var(--stg-sheet-shadow)}
.stgw-root .stgw-scroll[data-reading=true]>.stgw-content{--stgw-soft:var(--stg-s2);--stgw-font:var(--stg-font-ui);--stgw-mono:var(--stg-font-mono);background:var(--stg-s1)}
.stgw-root .stgw-scroll>.stgw-ec-wrap{max-width:${COL};margin:2px auto 40px;min-block-size:calc(100% - 42px);border-radius:var(--stg-r-panel);background:var(--stg-s1);box-shadow:var(--stg-sheet-shadow)}
.stgw-root .stgw-scroll>.stgw-progress-page{animation:stg-rise var(--stg-dur-4) var(--stg-ease-out) backwards}

/* Files outside a lesson introduce themselves. Lesson pages are already named
   by the toolbar, so their title stays for assistive tech and the page opens
   with its own first line. */
.stgw-root .stgw-scroll[data-reading] .stgw-reader-header{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;column-gap:16px;row-gap:2px;margin-bottom:28px;padding-bottom:14px;border-bottom:0;box-shadow:inset 0 -1px 0 var(--stg-hair);overflow-wrap:anywhere}
.stgw-root .stgw-scroll[data-reading] .stgw-reader-header[data-guide=true]{position:absolute;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip-path:inset(50%);box-shadow:none}
.stgw-root .stgw-scroll[data-reading] .stgw-lesson-heading{grid-area:1/1;margin:0;min-width:0}
.stgw-root .stgw-scroll[data-reading] .stgw-lesson-context{grid-column:1/-1;margin:0}
.stgw-root .stgw-scroll[data-reading] .stgw-lesson-heading .stgw-lesson-title{font:600 13.5px/1.5 var(--stg-font-ui);letter-spacing:0;color:var(--stg-ink-heading)}
.stgw-root .stgw-scroll[data-reading] .stgw-lesson-eyebrow{grid-area:1/2;margin:0;gap:6px;font-size:12px;color:var(--stg-ink-muted)}
.stgw-root .stgw-round-tag{padding:0;border-radius:0;background:none;color:inherit;font-size:inherit;font-weight:500}
.stgw-root .stgw-lesson-eyebrow{color:var(--stg-ink-faint)}
.stgw-root .stgw-lesson-context{color:var(--stg-ink-muted)}

/* The page foot says where the words came from, in one quiet voice. */
.stgw-root .stgw-scroll .stgw-content>.stgw-file-label{display:flex;align-items:center;gap:7px;min-width:0;margin:36px 0 0;padding:14px 0 0;box-shadow:inset 0 1px 0 var(--stg-hair);font:12px/1.6 var(--stg-font-ui);color:var(--stg-ink-faint)}
.stgw-root .stgw-scroll .stgw-content>.stgw-file-label>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stgw-root .stgw-scroll .stgw-content>.stgw-file-label>svg{flex:none}
.stgw-root .stgw-scroll .stgw-content>.stgw-file-label>button{flex:none;min-height:26px;margin:0 -8px 0 auto;padding:0 8px;border-radius:6px;font:500 12px/1 var(--stg-font-ui);color:var(--stg-ink-muted)}
.stgw-root .stgw-scroll .stgw-content>.stgw-file-label>button:hover:not(:disabled){background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgw-root .stgw-bottom-hint{display:flex;align-items:center;gap:7px;margin-top:2px;padding-top:0;border-top:0;font-size:12px;color:var(--stg-ink-faint)}
.stgw-root .stgw-bottom-hint>svg{flex:none;color:var(--stg-ok)}
.stgw-root .stgw-bottom-hint[data-dirty=true]>svg{color:var(--stg-warn)}
.stgw-root .stgw-bottom-hint button{flex:none;min-height:30px;margin:0 -8px 0 auto;padding:0 8px;color:var(--stg-accent-text);font-weight:600}
.stgw-root .stgw-bottom-hint button:hover:not(:disabled){background:var(--stg-accent-soft)}

/* ── 7. Editorial typography ───────────────────────────────────────────── */
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-content>.stgw-markdown){font-size:16px;line-height:1.8;color:var(--stg-ink)}
.stgw-root :is(.visual-document,.stgw-markdown) :is(h1,h2,h3,h4){position:relative;color:var(--stg-ink-heading);font-family:var(--stg-font-display);font-weight:600}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h1{font-size:clamp(26px,2.4vw,32px);line-height:1.3;letter-spacing:-.018em;margin:0 0 .7em;padding:0;box-shadow:none}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h2{font-size:22px;line-height:1.4;letter-spacing:-.012em;margin:2em 0 .6em;padding:0;box-shadow:none}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h3{font-size:18px;line-height:1.45;letter-spacing:-.005em;margin:1.7em 0 .5em}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) h4{font-size:16px;line-height:1.5;margin:1.4em 0 .4em}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown)>:first-child{margin-top:0}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) p{margin:0 0 .95em}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) :is(h1,h2,h3)::before{display:none}
.stgw-root :is(.visual-document,.stgw-markdown) strong{font-weight:600;color:var(--stg-ink-heading)}
.stgw-root :is(.visual-document,.stgw-markdown) :is(ul,ol){padding-left:1.45em}
.stgw-root :is(.visual-document,.stgw-markdown) li{margin:.32em 0;padding-left:.2em}
.stgw-root :is(.visual-document,.stgw-markdown) li::marker{color:var(--stg-ink-faint)}
.stgw-root :is(.visual-document,.stgw-markdown) ol>li::marker{font-variant-numeric:tabular-nums;font-weight:500;color:var(--stg-ink-muted)}
.stgw-root :is(.visual-document,.stgw-markdown) a{color:var(--stg-ink-heading);text-decoration:underline;text-decoration-thickness:1px;text-decoration-color:var(--stg-accent-draw);text-underline-offset:4px;border-bottom:0;transition:color var(--stg-dur-2)}
.stgw-root :is(.visual-document,.stgw-markdown) a:hover{color:var(--stg-accent-text)}
.stgw-root :is(.visual-document,.stgw-markdown) hr{height:1px;margin:2.4em 0;border:0;background:var(--stg-hair)}
.stgw-root :is(.visual-document,.stgw-markdown) img{border-radius:var(--stg-r-inner);box-shadow:0 0 0 1px var(--stg-hair-subtle)}
.stgw-root :is(.visual-document,.stgw-markdown) mark{padding:.05em .2em;border-radius:3px;background:var(--stg-marker);color:var(--stg-marker-ink)}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) blockquote{margin:1.5em 0;padding:.1em 0 .1em 1.15em;border:0;border-inline-start:2px solid var(--stg-quote-border);border-radius:0;background:none;color:var(--stg-ink-muted)}
.stgw-root :is(.visual-document,.stgw-markdown) blockquote>:last-child{margin-bottom:0}
.stgw-root :is(.visual-document,.stgw-markdown) :not(pre)>code{padding:.12em .42em;border:0;border-radius:5px;background:var(--stg-inline-code-bg);color:var(--stg-inline-code-ink);font-family:var(--stg-font-mono);font-size:.86em}
.stgw-root .stgw-scroll[data-reading=true] :is(.visual-document,.stgw-markdown) pre{padding:14px 18px 16px;border:1px solid var(--stg-code-line);border-radius:var(--stg-r-card);background:var(--stg-code-bg);color:var(--stg-code-ink);font-family:var(--stg-font-mono);font-size:14px;line-height:1.7}
.stgw-root .stgw-scroll[data-reading=true] .edh-code-tools{min-height:34px;padding:3px 6px 3px 12px;border:1px solid var(--stg-code-line);border-bottom:0;border-radius:var(--stg-r-card) var(--stg-r-card) 0 0;background:var(--stg-code-bg)}
.stgw-root .stgw-scroll[data-reading=true] .edh-code-tools+pre{padding-top:4px;border-top:0;border-radius:0 0 var(--stg-r-card) var(--stg-r-card)}
.stgw-root .stgw-scroll[data-reading=true] .edh-code-tools :is(.edh-code-language,.edh-code-copy){color:var(--stg-ink-muted);font:500 12px/1 var(--stg-font-ui);border-radius:6px}
.stgw-root .stgw-scroll[data-reading=true] .edh-code-tools :is(.edh-code-language,.edh-code-copy):hover{color:var(--stg-ink-heading);background:var(--stg-s3)}
.stgw-root .stgw-markdown pre{border-color:var(--stg-code-line);background:var(--stg-code-bg);color:var(--stg-code-ink);border-radius:var(--stg-r-card)}
.stgw-root .stgw-markdown :is(.hljs-keyword,.hljs-selector-tag,.hljs-literal){color:var(--stg-syn-keyword)}
.stgw-root .stgw-markdown :is(.hljs-string,.hljs-attr){color:var(--stg-syn-string)}
.stgw-root .stgw-markdown .hljs-number{color:var(--stg-syn-number)}
.stgw-root .stgw-markdown .hljs-title{color:var(--stg-syn-title)}
.stgw-root .stgw-markdown .hljs-comment{color:var(--stg-syn-comment)}
.stgw-root .stgw-markdown table{display:table;width:100%;border-collapse:separate;border-spacing:0;overflow:hidden;border:0;border-radius:var(--stg-r-inner);box-shadow:0 0 0 1px var(--stg-hair)}
.stgw-root .stgw-markdown :is(th,td){border:0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle);padding:10px 14px}
.stgw-root .stgw-markdown tbody tr:last-child td{box-shadow:none}
.stgw-root .stgw-markdown th{background:var(--stg-s2);color:var(--stg-ink-heading);font-size:13px;font-weight:600}
.stgw-root .stgw-rich .visual-document .tableWrapper{border-color:var(--stg-hair);border-radius:var(--stg-r-inner)}
.stgw-root .stgw-rich .visual-document :is(td,th){border-color:var(--stg-hair-subtle)}
.stgw-root .stgw-rich .visual-document th{background:var(--stg-s2);color:var(--stg-ink-heading)}
.stgw-study-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:32px}
.stgw-study-actions:empty{display:none}
.stgw-root .stgw-study-actions button{min-height:36px;font-size:13px}
.stgw-root .stgw-study-actions button:is(.stgw-primary,:not(:first-child)):last-child{margin-left:auto}
/* Text buttons line up with the text column, not with their hover area. */
.stgw-root .stgw-study-actions button:not(.stgw-primary,.stgw-outline-button){padding-inline:10px;color:var(--stg-ink-muted)}
.stgw-root .stgw-study-actions button:not(.stgw-primary,.stgw-outline-button):hover{background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgw-root .stgw-study-actions button:not(.stgw-primary,.stgw-outline-button):first-child{margin-left:-10px}
.stgw-root .stgw-study-actions button:not(.stgw-primary,.stgw-outline-button,:first-child):last-child{margin-right:-10px}
html[data-stg-palette=dsh] .stgw-root .stgw-scroll>:is(.stgw-content,.stgw-progress-page,.stgw-reading-skeleton){padding-top:32px}
html[data-stg-palette=dsh] .stgw-root .stgw-scroll{border-top:1px solid var(--stg-hair-subtle)}
.stgw-root .stgw-source{border:0!important;border-radius:var(--stg-r-card)!important;background:var(--stg-code-bg)!important;box-shadow:inset 0 0 0 1px var(--stg-code-line);font-family:var(--stg-font-mono)!important;color:var(--stg-code-ink)}

/* ── 8. Answering ───────────────────────────────────────────────────────── */
.stgw-answer-guide{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px 24px;margin:0 0 40px;padding-bottom:20px;box-shadow:inset 0 -1px 0 var(--stg-hair)}
.stgw-answer-round{display:block;margin-bottom:2px;font-size:12.5px;font-weight:500;color:var(--stg-ink-muted)}
.stgw-answer-guide strong{font:600 26px/1.35 var(--stg-font-display);letter-spacing:-.018em;color:var(--stg-ink-heading)}
.stgw-answer-guide [role=status]{margin-inline-start:12px;color:var(--stg-ink-muted);font-size:13px;font-variant-numeric:tabular-nums}
.stgw-root .stgw-answer-guide p{margin:6px 0 0;color:var(--stg-ink-faint);font-size:12.5px;line-height:1.65}
.stgw-answer-guide>div[role=group]{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.stgw-root .stgw-answer-guide button{min-height:32px;min-width:32px;gap:4px;padding:0 9px;font-size:12.5px;font-weight:500;border-radius:8px;color:var(--stg-ink-muted)}
.stgw-root .stgw-answer-guide button[data-filled]{box-shadow:inset 0 0 0 1px var(--stg-hair-strong);font-variant-numeric:tabular-nums}
.stgw-root .stgw-answer-guide button[data-filled=true]{background:var(--stg-s3);box-shadow:none;color:var(--stg-ink-heading)}
.stgw-root .stgw-answer-guide button:hover{background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgw-root .stgw-question{margin:0 0 44px;padding:0;border-bottom:0;box-shadow:none}
.stgw-root .stgw-question-heading{align-items:baseline;gap:12px;margin-bottom:8px}
.stgw-root .stgw-question-number{flex-shrink:0;min-width:22px;padding:4px 6px;border-radius:6px;background:var(--stg-s3);font:600 12px/1 var(--stg-font-ui);text-align:center;font-variant-numeric:tabular-nums;color:var(--stg-ink-muted);translate:0 -2px}
.stgw-root .stgw-question-heading h2{margin:0;font:600 18px/1.5 var(--stg-font-display);letter-spacing:-.005em;color:var(--stg-ink-heading)}
.stgw-question-label{display:block;margin-bottom:1px;font:500 12.5px/1.6 var(--stg-font-ui);letter-spacing:0;color:var(--stg-ink-muted);font-variant-numeric:tabular-nums}
/* The question is part of the page, not a box on it; only the answer has a field. */
.stgw-root .stgw-question-prompt-box{margin:0 0 18px;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
.stgw-root .stgw-question-prompt-box .stgw-markdown{font-size:15px;line-height:1.8;color:var(--stg-ink)}
.stgw-root .stgw-question-prompt-box .stgw-markdown>:last-child{margin-bottom:0}
.stgw-root .stgw-answer-label-row{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 12px;margin:0 0 8px}
.stgw-root .stgw-answer-label{margin:0;font-size:12.5px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-answer-saved{font-size:12px;color:var(--stg-ink-faint)}
.stgw-root .stgw-answer-saved[data-changed=true]{color:var(--stg-warn)}
.stgw-root .stgw-answer-label-row .stgw-practice-toggle{margin-left:auto;color:var(--stg-ink-muted);font-size:12px;padding:2px 4px;min-height:24px}
.stgw-root .stgw-practice-toggle:is(:hover,[aria-expanded=true]){color:var(--stg-ink-heading);background:var(--stg-s3)}
.stgw-root .stgw-practice-help{margin-bottom:14px;font-size:13px;line-height:1.65;color:var(--stg-ink-muted)}
.stgw-root .stgw-practice-help ul{padding-left:1.4em;margin:0 0 6px;color:var(--stg-ink)}
.stgw-root .stgw-practice-help li+li{margin-top:4px}
.stgw-root .stgw-answer-well{border-radius:var(--stg-r-card);background:var(--stg-s-elev);box-shadow:var(--stg-composer-ring);overflow:hidden;transition:box-shadow var(--stg-dur-2) var(--stg-ease-standard)}
.stgw-root .stgw-answer-well:hover{box-shadow:var(--stg-composer-ring-hover)}
.stgw-root .stgw-answer-well:focus-within{box-shadow:var(--stg-composer-ring-focus)}
.stgw-root .stgw-answer-well textarea{display:block;width:100%;min-height:132px;padding:14px 16px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;font-size:15px;line-height:1.8;color:var(--stg-ink);caret-color:var(--stg-accent)}
/* The field grows with the answer, so nobody has to drag a corner. */
@supports(field-sizing:content){.stgw-root .stgw-answer-well textarea{field-sizing:content;max-height:min(62vh,560px);resize:none}}
.stgw-answer-well textarea:focus-visible{outline:0!important}
.stgw-root .stgw-answer-well-chin{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 8px;padding:5px 6px 5px 8px;border-top:0;background:transparent;box-shadow:none;font-size:12px;color:var(--stg-ink-faint);font-variant-numeric:tabular-nums}
.stgw-root .stgw-answer-well-chin button{min-height:28px!important;padding:0 8px!important;border:0!important;border-radius:6px!important;color:var(--stg-ink-muted);font-size:12px}
.stgw-root .stgw-answer-well-chin button:hover:not(:disabled){background:var(--stg-s3)!important;color:var(--stg-ink-heading)}
.stgw-root .stgw-answer-well-chin>span{margin-left:auto}
.stgw-root .stgw-answer-well-chin button.stgw-next-question{font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-answer-footer{gap:10px;padding-top:4px}
.stgw-root .stgw-answer-footer:focus{outline:2px solid var(--stg-focus);outline-offset:8px;border-radius:6px}
.stgw-root .stgw-answer-footer>p{font-size:12.5px;line-height:1.6;color:var(--stg-ink-muted)}
.stgw-root[data-mobile=true] .stgw-answer-footer>p{flex-basis:100%}
.stgw-root[data-mobile=true] .stgw-answer-well-chin>span{display:none}
.stgw-root[data-mobile=true] .stgw-answer-well-chin button.stgw-next-question{margin-left:auto}
.stgw-root .stgw-previous{margin:14px 0 0;font-size:12px;color:var(--stg-ink-muted)}
.stgw-root .stgw-previous summary{width:max-content;max-width:100%;padding:2px 0;cursor:pointer;color:var(--stg-ink-muted)}
.stgw-root .stgw-previous summary:hover{color:var(--stg-ink-heading)}
.stgw-root .stgw-previous pre{margin-top:8px;padding:12px 14px;border-radius:var(--stg-r-inner);background:var(--stg-s2);color:var(--stg-ink)}
.stgw-root .stgw-review-intro{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:0 0 24px;padding:0 0 14px;border-radius:0;background:none;box-shadow:inset 0 -1px 0 var(--stg-hair);font-size:13px;color:var(--stg-ink-muted)}
.stgw-root .stgw-review-intro button{margin:0 -10px 0 auto;padding-inline:10px;color:var(--stg-ink-heading);font-weight:600}
.stgw-root .stgw-record{margin:0 0 10px;border:0;border-radius:var(--stg-r-card);background:transparent;box-shadow:inset 0 0 0 1px var(--stg-hair)}
.stgw-root .stgw-record summary{gap:10px;padding:14px 16px;border-radius:var(--stg-r-card);background:transparent;font-size:13.5px;font-weight:600;color:var(--stg-ink-heading);transition:background-color var(--stg-dur-2)}
.stgw-root .stgw-record summary:hover{background:var(--stg-s2)}
.stgw-root .stgw-record summary::before{content:"";display:inline-block;flex-shrink:0;width:6px;height:6px;margin:0 2px;border-right:1.5px solid var(--stg-ink-faint);border-bottom:1.5px solid var(--stg-ink-faint);transform:none;rotate:-45deg;transition:rotate var(--stg-dur-3) var(--stg-ease-out)}
.stgw-root .stgw-record[open]>summary::before{transform:none;rotate:45deg}
.stgw-root .stgw-record[open]>summary{border-radius:var(--stg-r-card) var(--stg-r-card) 0 0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-record summary small{font-size:12px;font-weight:400;color:var(--stg-ink-faint);font-variant-numeric:tabular-nums}
.stgw-root .stgw-record-body{padding:20px 22px}

/* ── 9. Progress: a flight of steps, green underfoot ─────────────────────── */
.stgw-progress-page>h1{margin:0 0 18px!important;font:600 26px/1.35 var(--stg-font-display)!important;letter-spacing:-.018em;color:var(--stg-ink-heading)}
.stgw-progress-card{display:flex;flex-direction:column;gap:18px;margin:0 0 32px;padding:0 0 24px;border:0;border-radius:0;background:none;box-shadow:inset 0 -1px 0 var(--stg-hair);color:var(--stg-ink-heading);font-variant-numeric:tabular-nums}
.stgw-progress-card-head{display:flex;flex-direction:column;gap:2px}
.stgw-progress-card-label{font-size:12.5px;color:var(--stg-ink-muted)}
.stgw-progress-card .stgw-progress-summary{padding:0;border:0;border-radius:0;background:transparent;color:var(--stg-ink-heading)}
.stgw-progress-card-status{margin:0;font-size:17px;font-weight:600;line-height:1.55;color:var(--stg-ink-heading)}
.stgw-progress-card[data-progress-state=unrecorded] .stgw-progress-card-status{font-weight:500;color:var(--stg-ink)}
.stgw-progress-card-note{margin:0;font-size:13px;line-height:1.7;color:var(--stg-ink-muted)}
.stgw-progress-track{display:block;height:8px;overflow:hidden;border-radius:999px;background:var(--stg-s3)}
.stgw-progress-bar{display:block;height:100%;border-radius:inherit;background:var(--stg-ok);animation:stg-fill 900ms var(--stg-ease-out) 120ms backwards}
/* Treads, not bars: every step has the same rise, so height never reads as a value. */
.stgw-progress-track[data-steps]{display:flex;align-items:flex-end;width:min(100%,calc(var(--steps)*92px));height:104px;padding-top:18px;box-sizing:content-box;overflow:visible;border-radius:0;background:none;box-shadow:0 1px 0 var(--stg-hair-strong)}
.stgw-progress-track[data-steps]>i{position:relative;flex:1 1 0;min-width:0;height:calc(100%*(var(--n) + 1)/var(--steps));box-sizing:border-box;border-top:3px solid var(--stg-hair-strong);background:var(--stg-s2);animation:stg-climb var(--stg-dur-5) var(--stg-ease-out) calc(var(--n)*30ms) backwards}
.stgw-progress-track[data-steps]>i[data-step=done]{border-top-color:var(--stg-ok);background:var(--stg-ok-soft)}
.stgw-progress-track[data-steps]>i[data-step=next]{border-top-color:var(--stg-accent-draw);background:var(--stg-accent-soft)}
.stgw-progress-track[data-steps]>i[data-step=next]::before{content:"";position:absolute;left:50%;bottom:calc(100% + 7px);width:9px;height:9px;translate:-50% 0;border-radius:50%;background:var(--stg-accent-draw)}
.stgw-progress-meta{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 14px;font-size:12.5px;color:var(--stg-ink-muted)}
.stgw-progress-chip{padding:0;border-radius:0;background:none;color:var(--stg-ink-heading);font-size:13px;font-weight:600}
.stgw-progress-pending{font-size:12.5px;color:var(--stg-ink-muted)}
.stgw-progress-page>.stgw-muted{color:var(--stg-ink-muted)}

/* ── 10. Teacher panel ─────────────────────────────────────────────────── */
.stgt-frame{font-family:var(--stg-font-ui)}
.stgt-frame[data-teacher-layout=split] .stgt-teacher{border:0;border-radius:0;background:var(--stg-s1);box-shadow:inset 1px 0 0 var(--stg-hair)}
.stgt-frame[data-teacher-layout=float] .stgt-teacher{border:0;border-radius:16px;background:var(--stg-s1);box-shadow:var(--stg-popover-shadow)}
.stgt-frame[data-teacher-narrow=true] .stgt-teacher{border:0;border-radius:16px 16px 0 0;box-shadow:inset 0 1px 0 var(--stg-hair),0 -12px 32px -18px rgba(0,0,0,.18)}
@media(max-width:900px){.stgt-frame[data-teacher-open] .stgt-teacher{border-radius:16px 16px 0 0;box-shadow:inset 0 1px 0 var(--stg-hair),0 -12px 32px -18px rgba(0,0,0,.18)}}
.stgt-teacher{animation:stg-fade var(--stg-dur-3) var(--stg-ease-out) backwards}
.stgt-frame .stgt-header{height:48px;min-height:48px;padding:0 8px 0 10px;background:var(--stg-s1);border-bottom:0!important;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
.stgt-frame[data-teacher-layout=float] .stgt-header{height:46px;min-height:46px;padding:0 8px 0 10px}
.stgt-header button{width:30px;height:30px;border-radius:var(--stg-r-ctl);color:var(--stg-ink-muted);transition:background-color var(--stg-dur-2) var(--stg-ease-standard),color var(--stg-dur-2) var(--stg-ease-standard)}
.stgt-header button:hover{background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgt-header button:active{background:var(--stg-s3)}
.stgt-header button:focus-visible,.stgt-header:focus-visible{outline:2px solid var(--stg-focus);outline-offset:-2px}
.stgt-window-actions{gap:2px}
.stgt-caption{font-size:11px;color:var(--stg-ink-faint)}
.stgt-teacher-mark{display:inline-grid;place-items:center;flex-shrink:0;width:24px;height:24px;border-radius:7px;background:var(--stg-accent);color:var(--stg-accent-on);font:600 10px/1 var(--stg-font-ui);letter-spacing:.03em;box-shadow:none}
.stgt-header button.stgt-session-trigger{gap:8px;min-height:32px;padding:4px 8px 4px 4px;border-radius:var(--stg-r-ctl);color:var(--stg-ink-heading)}
.stgt-header button.stgt-session-trigger:hover,.stgt-header button.stgt-session-trigger[aria-expanded=true]{background:var(--stg-s3);color:var(--stg-ink-heading)}
.stgt-session-trigger strong{font-size:13.5px;font-weight:600;letter-spacing:-.005em}
.stgt-session-caret{color:var(--stg-ink-faint);transition:rotate var(--stg-dur-3) var(--stg-ease-out)}
.stgt-chat{--dsw-specific-input-major:var(--stg-s-elev);--dsw-radius-panel:14px}
.stgt-notice{padding:8px 16px;background:var(--stg-s2);color:var(--stg-ink-muted);font-size:12px}
.stgt-error{color:var(--stg-danger)}
.stgt-footnote{font-size:11px;color:var(--stg-ink-faint)}
.stgt-branch-bar{min-height:34px;padding:4px 10px;gap:6px;border-bottom:0!important;background:var(--stg-s2)!important;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle);font-size:12px;color:var(--stg-ink-muted);animation:stg-drop var(--stg-dur-3) var(--stg-ease-out) backwards}
.stgt-branch-bar[data-kind=retell]{background:var(--stg-warn-soft)!important}
.stgt-branch-back{padding:3px 8px!important;border:0!important;border-radius:6px;background:transparent!important;color:var(--stg-ink-heading)!important;font:500 12px/1.2 var(--stg-font-ui)!important;box-shadow:none!important}
.stgt-branch-back:hover{background:var(--stg-s3)!important}
.stgt-branch-sep{color:var(--stg-ink-faint);opacity:.7;font-size:11px}
.stgt-branch-pill{padding:0!important;border-radius:0!important;background:transparent!important;color:var(--stg-accent-text)!important;font-size:12px!important;font-weight:600}
.stgt-branch-bar[data-kind=retell] .stgt-branch-pill{color:var(--stg-warn)!important}
.stgt-branch-anchor{color:var(--stg-ink-muted)}
.stgt-branch-color{width:24px;height:24px;border:0!important;background:transparent!important}
.stgt-branch-color:hover{background:var(--stg-s3)!important}
.stgt-branch-dot{width:9px;height:9px;border:0!important;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
.stgt-welcome{padding:40px 28px 20px;color:var(--stg-ink-muted);font-size:13.5px;line-height:1.8}
.stgt-welcome>*{animation:stg-rise var(--stg-dur-5) var(--stg-ease-out) backwards}
.stgt-welcome>:nth-child(2){animation-delay:50ms}.stgt-welcome>:nth-child(3){animation-delay:100ms}.stgt-welcome>:nth-child(n+4){animation-delay:150ms}
.stgt-welcome-mark{color:var(--stg-accent-draw)}
.stgt-welcome-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:18px}
.stgt-welcome-actions button{display:inline-flex;gap:6px;align-items:center;border:1px solid var(--stg-hair);border-radius:10px;background:var(--stg-s1);color:var(--stg-ink);padding:7px 11px;font:500 12.5px/1.4 var(--stg-font-ui);cursor:pointer}
.stgt-welcome-actions button:hover{background:var(--stg-s2);border-color:var(--stg-hair-strong)}
.stgt-welcome-actions button:focus-visible{outline:2px solid var(--stg-focus);outline-offset:2px}
@container teacher (max-height:540px){.stgt-welcome-actions{display:none}}
.stgt-welcome h2{margin:0 0 10px;font:600 20px/1.45 var(--stg-font-display);letter-spacing:-.01em;color:var(--stg-ink-heading)}
.stgt-composer{border:0!important;border-radius:14px!important;background:var(--stg-s-elev)!important;box-shadow:var(--stg-composer-ring)!important;transition:box-shadow var(--stg-dur-2) var(--stg-ease-standard)}
.stgt-composer:focus-within{box-shadow:var(--stg-composer-ring-focus)!important}
.stgt-composer-tools{color:var(--stg-ink-faint);font-size:11px}
.stgt-send-preview{background:var(--stg-act)!important;color:var(--stg-act-on)!important;opacity:1!important}
.stgt-send-preview:hover:not(:disabled){background:var(--stg-act-hover)!important}
.stgt-send-preview:disabled{background:var(--stg-s3)!important;color:var(--stg-ink-faint)!important}
.stgt-sample-toggle{color:var(--stg-ink-muted);font-weight:500}
.stgt-example-label{color:var(--stg-ink-faint)}
.stgt-example-user{border:0;background:var(--stg-s2)!important;color:var(--stg-ink-heading)}
.stgt-example blockquote{border-left-color:var(--stg-quote-border);color:var(--stg-ink-muted)}
.stgt-resize-se::after{border-color:var(--stg-ink-faint)}
.stgt-resize-se:hover::after,.stgt-resize-se:focus-visible::after{border-color:var(--stg-ink-heading)}
@media(max-width:900px){.stgt-frame .stgt-header{height:44px;min-height:44px}.stgt-welcome{padding:18px 20px}.stgt-welcome h2{font-size:18px}}
@container teacher (max-height:520px){.stgt-welcome{padding:16px 20px 12px}.stgt-welcome h2{font-size:17px;line-height:1.5;margin-bottom:6px}}

/* ── 11. Popovers: round, course and conversation menus ────────────────── */
:is(.stgw-root .stgw-round-menu,.stgw-root .stgw-course-menu,.stgt-session-menu){border:0!important;border-radius:var(--stg-r-card)!important;background:var(--stg-s-elev)!important;color:var(--stg-ink);box-shadow:var(--stg-popover-shadow)!important;font-family:var(--stg-font-ui);opacity:0;translate:0 -4px;transition:opacity var(--stg-dur-2) var(--stg-ease-out),translate var(--stg-dur-3) var(--stg-ease-out),display var(--stg-dur-2) allow-discrete,overlay var(--stg-dur-2) allow-discrete}
:is(.stgw-root .stgw-round-menu,.stgw-root .stgw-course-menu,.stgt-session-menu):popover-open{opacity:1;translate:0 0;animation:none!important}
@starting-style{:is(.stgw-root .stgw-round-menu,.stgw-root .stgw-course-menu,.stgt-session-menu):popover-open{opacity:0;translate:0 -4px}}
.stgw-root .stgw-round-menu{padding:6px}
.stgw-root .stgw-round-menu-heading{padding:8px 10px 10px;font-size:12px;font-weight:600;letter-spacing:.01em;color:var(--stg-ink-heading)}
.stgw-root .stgw-round-menu-heading small{font-size:11.5px;color:var(--stg-ink-faint)}
.stgw-root .stgw-round-menu button{min-height:36px;padding:7px 10px;border-radius:var(--stg-r-ctl);color:var(--stg-ink);font:13px/1.45 var(--stg-font-ui)}
.stgw-root .stgw-round-menu button:is(:hover,:focus-visible){background:var(--stg-s2);color:var(--stg-ink-heading);box-shadow:none}
.stgw-root .stgw-round-menu button[aria-checked=true]{background:var(--stg-s2);color:var(--stg-ink-heading);font-weight:600}
.stgw-root .stgw-round-mark{color:var(--stg-ink-faint);opacity:1}
.stgw-root .stgw-round-menu button[aria-checked=true] .stgw-round-mark{color:inherit}
.stgw-root .stgw-round-divider{background:var(--stg-hair-subtle);margin:4px 8px}
.stgw-root .stgw-course-menu-heading{padding:14px 16px 10px}
.stgw-root .stgw-course-menu-heading strong{font-size:13px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-course-menu-heading>span{font-size:11px;color:var(--stg-ink-faint)}
.stgw-root .stgw-course-search{min-height:34px;margin:0 8px 6px;border:0;border-radius:var(--stg-r-ctl);background:var(--stg-s2);color:var(--stg-ink-faint);transition:background-color var(--stg-dur-2),box-shadow var(--stg-dur-2)}
.stgw-root .stgw-course-search:focus-within{background:var(--stg-s-elev);box-shadow:var(--stg-composer-ring-focus)}
.stgw-root .stgw-course-results button[role=option]{min-height:40px;padding:9px 10px;border-radius:var(--stg-r-ctl);color:var(--stg-ink);font-size:13px}
.stgw-root .stgw-course-results button[role=option]:is(:hover,:focus-visible){background:var(--stg-s2);color:var(--stg-ink-heading);box-shadow:none}
.stgw-root .stgw-course-results button[aria-selected=true]{background:var(--stg-s2);color:var(--stg-ink-heading);font-weight:600}
.stgw-root .stgw-course-results small{padding:0;border-radius:0;background:none;color:var(--stg-ink-muted);font-size:12px;font-weight:500}
.stgw-root .stgw-course-group-label{padding:10px 10px 4px;font-size:11px;font-weight:500;color:var(--stg-ink-faint)}
.stgw-root .stgw-course-menu-footnote{border-top:0;box-shadow:inset 0 1px 0 var(--stg-hair-subtle);font-size:11px;color:var(--stg-ink-faint)}
.stgt-session-heading span{font-size:12.5px;color:var(--stg-ink-heading)}
.stgt-session-heading small{font-size:11px;color:var(--stg-ink-faint)}
.stgt-session-menu button:hover:not(:disabled),.stgt-session-menu button:focus-visible{background:var(--stg-s2)!important;box-shadow:none!important}
.stgt-session-menu button:focus-visible{outline:2px solid var(--stg-focus)!important;outline-offset:-2px}
.stgt-session-menu button[aria-checked=true]{background:var(--stg-s2)!important;color:var(--stg-ink-heading)}
.stgt-session-check{color:var(--stg-ink-heading)}
.stgt-session-kind{background:var(--stg-s3);color:var(--stg-ink-muted)}
.stgt-session-kind[data-kind=retell]{background:var(--stg-warn-soft);color:var(--stg-warn)}
.stgt-session-labels small,.stgt-session-mark,.stgt-tree-elbow{color:var(--stg-ink-faint)}
.stgt-session-menu button.stgt-session-map-btn{border:0!important;box-shadow:inset 0 0 0 1px var(--stg-hair)!important;color:var(--stg-ink-muted)}
.stgt-session-menu button.stgt-session-map-btn:hover{box-shadow:inset 0 0 0 1px var(--stg-hair-strong)!important;background:var(--stg-s2)!important;color:var(--stg-ink-heading)}
.stgt-session-menu button.stgt-session-remove:hover:not(:disabled),.stgt-session-menu button.stgt-session-remove:focus-visible{background:var(--stg-danger-soft)!important;color:var(--stg-danger)}
.stgt-session-menu button.stgt-session-restore{border:0;box-shadow:inset 0 0 0 1px var(--stg-hair-strong)!important}
.stgt-session-divider{background:var(--stg-hair-subtle)}
.stgt-session-foot{border-top:0;box-shadow:inset 0 1px 0 var(--stg-hair-subtle);color:var(--stg-ink-faint)}

/* ── 12. Selection toolbar: an ink capsule over the paper ──────────────── */
.stgw-selection.stgt-selection{gap:2px;padding:4px;border:0!important;border-radius:11px!important;background:var(--stg-invert-bg)!important;color:var(--stg-invert-ink);box-shadow:0 10px 28px -8px rgba(0,0,0,.4),0 2px 6px rgba(0,0,0,.16)!important}
.stgt-selection[data-placed=true]:not([data-hidden=true]){animation:stg-rise-sm var(--stg-dur-2) var(--stg-ease-out) backwards}
.stgt-selection button{min-height:30px!important;padding:0 10px!important;border:0!important;border-radius:8px!important;background:transparent!important;color:var(--stg-invert-ink)!important;font-size:12.5px!important;font-weight:500}
.stgt-selection button:hover:not(:disabled),.stgt-selection button:active:not(:disabled){background:var(--stg-invert-hover)!important}
.stgt-selection button:nth-child(2){color:var(--stg-invert-accent)!important}
.stgt-selection button.stgt-selection-branch{background:transparent!important;color:var(--stg-invert-ink)!important}
.stgt-selection button.stgt-selection-branch:hover:not(:disabled){background:var(--stg-invert-hover)!important}
.stgt-selection button.stgw-icon{width:30px!important;height:30px!important;padding:0!important;color:var(--stg-invert-muted)!important}
.stgt-selection button.stgw-icon:hover{color:var(--stg-invert-ink)!important}
.stgt-selection :is(.stgt-selection-status,.stgw-selection-status){font-size:11.5px;color:var(--stg-invert-muted)}

/* ── 13. Dialogs ───────────────────────────────────────────────────────── */
.stgw-root .stgw-modal-backdrop{background:var(--stg-scrim);backdrop-filter:blur(6px) saturate(.9);animation:stg-scrim var(--stg-dur-3) var(--stg-ease-out) backwards}
.stgw-root .stgw-dialog{border:0;border-radius:var(--stg-r-xl);background:var(--stg-s1);box-shadow:var(--stg-dialog-shadow);animation:stg-sheet var(--stg-dur-4) var(--stg-ease-out) backwards}
.stgw-root .stgw-dialog-header{padding:16px 20px;border-bottom:0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-dialog-header h2{font-size:15px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-dialog-header p{font-size:11.5px;color:var(--stg-ink-faint)}
.stgw-root .stgw-dialog-footer .stgw-history-hint{font-size:12px;line-height:1.6;flex:1 1 230px;margin-right:auto}
.stgw-root .stgw-dialog-body .stgw-compare pre{font:13px/1.8 var(--stg-font-mono);background:var(--stg-s2);border:1px solid var(--stg-hair);overscroll-behavior:contain}
.stgw-root .stgw-compare h3{font-size:13px;color:var(--stg-ink-heading)}
.stgw-root .stgw-history-preview{overscroll-behavior:contain}
.stgw-root .stgw-history-preview .stgw-markdown{font-size:14px}
.stgw-root .stgw-history-layout[data-empty=true]{display:grid;grid-template-columns:1fr;grid-template-rows:1fr;place-items:center;height:230px}
.stgw-root[data-mobile=true] .stgw-modal-backdrop{padding:10px}
.stgw-root[data-mobile=true] .stgw-dialog-header{padding:12px}
.stgw-root[data-mobile=true] .stgw-dialog-header>div{min-width:0}
.stgw-root[data-mobile=true] .stgw-dialog-header p{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.stgw-root[data-mobile=true] .stgw-dialog-body,.stgw-root[data-mobile=true] .stgw-history-preview{padding:14px}
.stgw-root .stgw-dialog-footer{padding:12px 20px;border-top:0;background:var(--stg-s2);box-shadow:inset 0 1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-compare pre{border:0;border-radius:var(--stg-r-inner);background:var(--stg-s2);box-shadow:inset 0 0 0 1px var(--stg-hair-subtle);font-size:12px}
.stgw-root .stgw-compare h3{font-size:12px;color:var(--stg-ink-muted)}
.stgw-root .stgw-history-list{border-right:0;box-shadow:inset -1px 0 0 var(--stg-hair-subtle)}
.stgw-root .stgw-history-list button{border-radius:var(--stg-r-ctl);font-size:12px}
.stgw-root .stgw-history-list button[data-active=true]{background:var(--stg-s3);color:var(--stg-ink-heading);font-weight:600}
.stgw-root .stgw-history-list button small{font-variant-numeric:tabular-nums;color:var(--stg-ink-faint)}
.stgw-root .stgw-math-dialog{border:0;border-radius:var(--stg-r-xl);background:var(--stg-s1);color:var(--stg-ink);box-shadow:var(--stg-dialog-shadow)}
.stgw-root .stgw-math-dialog[open]{animation:stg-sheet var(--stg-dur-4) var(--stg-ease-out) backwards}
.stgw-root .stgw-math-dialog::backdrop{background:var(--stg-scrim);backdrop-filter:blur(6px);animation:stg-scrim var(--stg-dur-3) var(--stg-ease-out) backwards}
.stgw-root .stgw-math-dialog h2{font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-math-dialog textarea{border:0;border-radius:var(--stg-r-inner);background:var(--stg-s-elev);box-shadow:var(--stg-composer-ring);color:var(--stg-ink);font-family:var(--stg-font-mono)}
.stgw-root .stgw-math-dialog textarea:focus{box-shadow:var(--stg-composer-ring-focus)}
.stgw-root .stgw-math-actions button:not(.stgw-primary){border:0;background:var(--stg-s2);color:var(--stg-ink-heading)}
.stgw-root .stgw-math-actions button:not(.stgw-primary):hover{background:var(--stg-s3)}

/* ── 14. Empty, loading and error states ───────────────────────────────── */
.stgw-root .stgw-empty{color:var(--stg-ink-muted);animation:stg-rise var(--stg-dur-4) var(--stg-ease-out) backwards}
.stgw-root .stgw-empty-icon{width:44px;height:44px;border:0;border-radius:12px;background:var(--stg-s1);box-shadow:var(--stg-card-shadow);color:var(--stg-ink-muted)}
.stgw-root .stgw-empty h2{font-size:17px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-empty p{font-size:13px;line-height:1.8;color:var(--stg-ink-muted)}
.stgw-root .stgw-inline-error{border:0;border-radius:var(--stg-r-inner);background:var(--stg-danger-soft);color:var(--stg-danger)}
.stgw-root .stgw-render-fallback{border-radius:var(--stg-r-inner);background:var(--stg-s2)}
.stgw-reading-skeleton>div,.stgw-root .stgw-skeleton span{border-radius:6px;background:linear-gradient(90deg,var(--stg-s2) 30%,var(--stg-s3) 50%,var(--stg-s2) 70%) 0 0/300% 100%;animation:stg-shimmer 1.6s linear infinite}
.stgw-root .stgw-reading-skeleton{border:0}
.stgw-root .stgw-loading-label,.stgj-root .stgj-loading{color:var(--stg-ink-faint)}

/* Empty lesson canvas */
.stgw-ec>*{animation:stg-rise var(--stg-dur-5) var(--stg-ease-out) backwards}
.stgw-ec>:nth-child(2){animation-delay:50ms}.stgw-ec>:nth-child(3){animation-delay:100ms}.stgw-ec>:nth-child(4){animation-delay:150ms}.stgw-ec>:nth-child(n+5){animation-delay:200ms}
.stgw-ec-hero h1{font-family:var(--stg-font-display);letter-spacing:-.018em}
.stgw-ec-step,.stgw-ec-pair,.stgw-ec-blueprint{border-radius:var(--stg-r-card);background:var(--stg-s2)}
.stgw-ec-eyebrow,.stgw-ec-num,.stgw-ec-doc-icon,.stgw-ec-doc-open{color:var(--stg-ink-muted)}
.stgw-ec-num{font-family:var(--stg-font-ui);font-size:12px}
.stgw-root button.stgw-ec-doc-row{transition:background-color var(--stg-dur-2) var(--stg-ease-standard),box-shadow var(--stg-dur-2)}
.stgw-root button.stgw-ec-doc-row:hover{background:var(--stg-s-elev);box-shadow:var(--stg-composer-ring)}
.stgw-root .stgw-ec-doc-open svg{transition:translate var(--stg-dur-2) var(--stg-ease-out)}
.stgw-root button.stgw-ec-doc-row:hover .stgw-ec-doc-open svg{translate:2px 0}
.stgw-ec-doc-icon{background:var(--stg-s1);box-shadow:inset 0 0 0 1px var(--stg-hair-subtle)}

/* ── 15. Library ───────────────────────────────────────────────────────── */
.stgw-library{background:var(--stg-s0)!important}
.stgw-root .stgw-library-inner{width:min(880px,100%);padding:56px 36px 40px}
.stgw-library{container:stg-library / inline-size}
.stgw-library-brand{gap:8px;color:var(--stg-ink-heading);font-size:14px;font-weight:600;letter-spacing:0}
.stgw-library-brand .stgj-brand-mark{color:var(--stg-accent-draw)}
.stgw-root .stgw-library-inner>h1{margin:clamp(28px,5vh,52px) 0 14px;font:600 clamp(26px,4cqw,34px)/1.3 var(--stg-font-display);letter-spacing:-.02em;color:var(--stg-ink-heading)}
.stgw-root .stgw-library-inner>.stgw-library-intro{max-width:40em;margin:0 0 30px;font-size:14px;line-height:1.8;color:var(--stg-ink-muted)}
.stgw-library-options{gap:14px}
.stgw-root .stgw-library-card{display:block;position:relative;min-width:0;padding:18px 20px;border:1px solid var(--stg-hair);border-radius:14px;background:var(--stg-s1);transition:background-color .15s,border-color .15s}
.stgw-root .stgw-library-card:first-child{background:var(--stg-s1);border-color:var(--stg-hair)}
.stgw-root .stgw-library-card:has(button:enabled:hover),.stgw-root .stgw-library-card:focus-within{background:var(--stg-s-elev);border-color:var(--stg-hair-strong)}
.stgw-root .stgw-library-options .stgw-library-card button{position:static;display:flex;justify-content:flex-start;gap:10px;padding:0;width:100%;margin:0;text-align:left;font-size:15px;font-weight:600;color:var(--stg-ink-heading);background:transparent}
.stgw-root .stgw-library-card button::after{content:"";position:absolute;inset:0;border-radius:14px}
.stgw-root .stgw-library-card button svg:first-child{color:var(--stg-ink-muted)}
.stgw-root .stgw-library-card button svg:last-child{margin-left:auto;color:var(--stg-ink-muted)}
.stgw-root .stgw-library-card p{margin:5px 0 0 28px;font-size:13px;line-height:1.7;color:var(--stg-ink-muted)}
.stgw-root .stgw-space-row[data-recent]{margin-block:22px 14px;position:relative;background:var(--stg-s1);border-radius:var(--stg-r-panel);box-shadow:var(--stg-sheet-shadow);padding:14px}
/* The host palette has no canvas behind the sheet, so its cards need a line. */
html[data-stg-palette=dsh] .stgw-root .stgw-space-row[data-recent]{box-shadow:0 0 0 1px var(--stg-hair)}
.stgw-root .stgw-space-row[data-recent] .stgw-learning-space{padding:14px 10px;gap:12px}
.stgw-root .stgw-space-row[data-recent] .stgw-learning-space>svg:first-child{color:var(--stg-ink-muted)}
.stgw-root .stgw-space-row[data-recent] strong{font:600 19px/1.5 var(--stg-font-display);letter-spacing:-.01em}
.stgw-root .stgw-space-row[data-recent] .stgw-learning-space b{flex:none;padding:7px 14px;background:var(--stg-accent);color:var(--stg-accent-on);border-radius:9px;font-size:13px;font-weight:550}
.stgw-root .stgw-space-row[data-recent] .stgw-learning-space>svg:last-child{display:none}
.stgw-root .stgw-space-row[data-recent] .stgw-learning-space:hover{background:transparent;box-shadow:none}
.stgw-root .stgw-space-row[data-recent] .stgw-learning-space:hover b{background:var(--stg-accent-hover)}
.stgw-root .stgw-library-section-title{flex-wrap:wrap}
.stgw-library-section-title>h2{margin-right:auto}
.stgw-space-search{display:flex;align-items:center;gap:7px;max-width:100%;padding:0 10px;background:var(--stg-s2);border-radius:9px;color:var(--stg-ink-muted)}
.stgw-root .stgw-space-search input{flex:1;width:160px;min-width:0;background:none;border:0;padding:7px 0;font-size:13px;color:var(--stg-ink)}
.stgw-library-recent-list .stgw-space-row+.stgw-space-row{border-top:1px solid var(--stg-hair-subtle)}
@container stg-library (max-width:640px){
  .stgw-library-options{grid-template-columns:1fr;gap:10px}
  .stgw-root .stgw-library-card{padding:12px 14px}
  .stgw-root .stgw-library-card p{margin-top:1px}
  .stgw-root .stgw-library-inner{padding:20px 16px}
  .stgw-library-top{flex-wrap:wrap;gap:8px}
  .stgw-root .stgw-space-row .stgw-space-actions{display:flex;flex-wrap:wrap;gap:2px}
  .stgw-root .stgw-space-row .stgw-space-actions .stgw-learning-space{flex-basis:100%;padding:10px 6px}
  .stgw-space-row .stgw-transfer-toggle{margin-inline-start:auto}
  .stgw-root .stgw-library-recent{margin-top:22px}
}
.stgw-library-notice{border:0;border-radius:var(--stg-r-inner);background:var(--stg-s1);box-shadow:var(--stg-card-shadow)}
.stgw-library-notice[data-error=true]{background:var(--stg-danger-soft);box-shadow:none}
.stgw-library-recent{margin-top:40px}
.stgw-library-section-title h2{font-size:13px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-library-recent-list{margin-top:8px;border-top:0;box-shadow:none}
.stgw-root .stgw-learning-space{gap:14px;padding:13px 12px;border:0;border-radius:var(--stg-r-inner);box-shadow:none;transition:background-color var(--stg-dur-2) var(--stg-ease-standard)}
.stgw-root .stgw-learning-space+.stgw-learning-space{box-shadow:inset 0 1px 0 var(--stg-hair-subtle)}
.stgw-root .stgw-learning-space:hover{background:var(--stg-s1);box-shadow:var(--stg-card-shadow)}
.stgw-root .stgw-learning-space:hover+.stgw-learning-space{box-shadow:none}
.stgw-learning-space strong{font-size:13.5px;font-weight:600;color:var(--stg-ink-heading)}
.stgw-root .stgw-learning-space small{font-family:var(--stg-font-ui);font-size:12px;color:var(--stg-ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stgw-library-footnote{font-size:12px;color:var(--stg-ink-faint)}
.stgw-root .stgw-start-guide{border:0;border-radius:var(--stg-r-card);background:var(--stg-s1);box-shadow:var(--stg-card-shadow)}

/* ── 16. Kickoff (journey welcome) ─────────────────────────────────────── */
.stgj-welcome>*{animation:stg-rise var(--stg-dur-5) var(--stg-ease-out) backwards}
.stgj-welcome>:nth-child(2){animation-delay:50ms}.stgj-welcome>:nth-child(3){animation-delay:100ms}.stgj-welcome>:nth-child(n+4){animation-delay:150ms}
.stgj-welcome h1{font:600 clamp(26px,3vw,34px)/1.3 var(--stg-font-display);letter-spacing:-.022em;color:var(--stg-ink-heading)}
.stgj-welcome-intro{font-size:14px;color:var(--stg-ink-muted)}
.stgj-kickoff label{font-size:13px;font-weight:600;color:var(--stg-ink-heading)}
.stgj-kickoff label small{color:var(--stg-ink-faint)}
.stgj-kickoff textarea{border:0!important;border-radius:var(--stg-r-card);background:var(--stg-s-elev)!important;box-shadow:var(--stg-composer-ring);font-size:14.5px;caret-color:var(--stg-accent);transition:box-shadow var(--stg-dur-2) var(--stg-ease-standard)}
.stgj-kickoff textarea:hover{box-shadow:var(--stg-composer-ring-hover)}
.stgj-kickoff textarea:focus{box-shadow:var(--stg-composer-ring-focus)}
.stgj-kickoff textarea:focus-visible{outline:0}
.stgj-kickoff textarea::placeholder{color:var(--stg-ink-faint)}
.stgj-kickoff button{border:0;border-radius:var(--stg-r-ctl);background:var(--stg-s-elev);color:var(--stg-ink-heading);box-shadow:inset 0 0 0 1px var(--stg-hair-strong);transition:background-color var(--stg-dur-2),box-shadow var(--stg-dur-2),color var(--stg-dur-2),scale var(--stg-dur-1)}
.stgj-kickoff button:hover:not(:disabled){background:var(--stg-s2)}
.stgj-mode-options button{border-radius:999px;font-size:12.5px}
.stgj-mode-options button[aria-pressed=true]{background:var(--stg-act)!important;color:var(--stg-act-on)!important;box-shadow:none;font-weight:600}
.stgj-kickoff .stgj-primary{min-height:40px;padding:0 18px;border:0!important;border-radius:var(--stg-r-inner);background:var(--stg-accent)!important;color:var(--stg-accent-on)!important;font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.stgj-kickoff .stgj-primary:hover:not(:disabled){background:var(--stg-accent-hover)!important}
.stgj-kickoff .stgj-primary:active:not(:disabled){background:var(--stg-accent-press)!important}
.stgj-kickoff .stgj-primary:disabled{background:var(--stg-s3)!important;color:var(--stg-ink-muted)!important;box-shadow:none;opacity:1}
.stgj-kickoff-note,.stgj-kickoff-actions span,.stgj-restart-note{color:var(--stg-ink-faint)}
.stgj-restart{border-top:0;box-shadow:inset 0 1px 0 var(--stg-hair-subtle)}
.stgj-restart>summary{color:var(--stg-ink-muted)}
.stgj-restart>summary::before{transition:rotate var(--stg-dur-3) var(--stg-ease-out)}

/* ── 17. New learning wizard ───────────────────────────────────────────── */
.stgw-onboarding{--stgwo-bg:var(--stg-s0);--stgwo-surface:var(--stg-s1);--stgwo-ink:var(--stg-ink-heading);--stgwo-muted:var(--stg-ink-muted);--stgwo-faint:var(--stg-ink-faint);--stgwo-line:var(--stg-hair);--stgwo-soft:var(--stg-s2);--stgwo-accent:var(--stg-accent);--stgwo-active:var(--stg-accent-soft);--stgwo-danger:var(--stg-danger);background:var(--stg-s0)!important}
.stgw-onboarding-main>*,.stgw-onboarding-aside{animation:stg-rise var(--stg-dur-5) var(--stg-ease-out) backwards}
.stgw-onboarding-main>:nth-child(2){animation-delay:40ms}.stgw-onboarding-main>:nth-child(3){animation-delay:80ms}.stgw-onboarding-main>:nth-child(n+4){animation-delay:120ms}.stgw-onboarding-aside{animation-delay:160ms}
.stgw-onboarding h1{font-family:var(--stg-font-display);font-weight:600;letter-spacing:-.025em;color:var(--stg-ink-heading)}
.stgw-onboarding-brand-mark{border:0;background:var(--stg-accent);color:var(--stg-accent-on)}
.stgw-onboarding .stgw-onboarding-card{border:0!important;border-radius:var(--stg-r-xl)!important;background:var(--stg-s1)!important;box-shadow:var(--stg-sheet-shadow)!important}
html[data-stg-palette=dsh] .stgw-onboarding .stgw-onboarding-card{box-shadow:0 0 0 1px var(--stg-hair)!important}
.stgw-onboarding-field input{border:0;background:var(--stg-s-elev);box-shadow:var(--stg-composer-ring)}
.stgw-onboarding-field input:hover:not(:disabled){box-shadow:var(--stg-composer-ring-hover)}
.stgw-onboarding-field input:focus{box-shadow:var(--stg-composer-ring-focus)}
.stgw-onboarding-field[data-invalid=true] input{box-shadow:0 0 0 1px var(--stg-danger),0 0 0 4px var(--stg-danger-soft)}
.stgw-onboarding-required{border:0;background:var(--stg-s2);color:var(--stg-ink-muted)}
.stgw-onboarding .stgw-onboarding-primary{border:0!important;background:var(--stg-accent)!important;color:var(--stg-accent-on)!important;font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.stgw-onboarding .stgw-onboarding-primary:hover:not(:disabled){background:var(--stg-accent-hover)!important;filter:none!important}
.stgw-onboarding .stgw-onboarding-primary:active:not(:disabled){background:var(--stg-accent-press)!important}
.stgw-onboarding .stgw-onboarding-primary:disabled{background:var(--stg-s3)!important;color:var(--stg-ink-muted)!important;box-shadow:none;opacity:1}
.stgw-onboarding-status,.stgw-onboarding-aside-note{border:0;background:var(--stg-s2)}
.stgw-onboarding-alert{border:0;background:var(--stg-danger-soft);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--stg-danger) 24%,transparent)}
.stgw-onboarding-step-number{font-family:var(--stg-font-ui);color:var(--stg-ink-muted)}
.stgw-onboarding-steps,.stgw-onboarding-steps li,.stgw-onboarding-footer{border-color:var(--stg-hair)}
.stgw-onboarding-settings{display:flex;align-items:center;gap:4px;margin-left:auto}
.stgw-onboarding .stgw-onboarding-top{gap:10px}
.stgw-onboarding .stgw-onboarding-help{display:flex;align-items:baseline;gap:6px;font-size:12.5px;overflow-wrap:anywhere}
.stgw-onboarding .stgw-onboarding-help svg{flex:none;align-self:flex-start;margin-top:4px}
.stgw-onboarding .stgw-onboarding-main{padding-top:0}
html[data-stg-palette=dsh] .stgw-onboarding-card{border:1px solid var(--stg-hair);background:var(--stg-s2)}
.stgw-onboarding{container:stg-setup / inline-size}
@container stg-setup (max-width:570px){
  .stgw-onboarding .stgw-onboarding-shell{padding:16px;gap:24px}
  .stgw-onboarding .stgw-onboarding-top{justify-content:flex-start}
  .stgw-onboarding .stgw-onboarding-back{padding-left:0;order:-1}
  .stgw-onboarding-brand{display:none}
  .stgw-onboarding .stgw-onboarding-card{padding:18px}
  .stgw-onboarding .stgw-onboarding-actions{flex-wrap:wrap}
  .stgw-onboarding .stgw-onboarding-primary{white-space:normal;font-size:13px}
}

/* ── 18. Mental models ─────────────────────────────────────────────────── */
.stgmm-head h1{font-family:var(--stg-font-display)}
.stgmm-filters{border-radius:10px;background:var(--stg-track)}
.stgw-root button.stgmm-retell-btn{background:transparent;box-shadow:inset 0 0 0 1px var(--stg-hair-strong);color:var(--stg-ink-heading)}
.stgw-root button.stgmm-retell-btn:hover{background:var(--stg-s2);box-shadow:inset 0 0 0 1px var(--stg-ink-faint)}
.stgmm-kind,.stgmm-empty-icon{color:var(--stg-ink-muted)}
.stgmm-grid>*{animation:stg-rise var(--stg-dur-5) var(--stg-ease-out) backwards}
.stgmm-grid>:nth-child(2){animation-delay:40ms}.stgmm-grid>:nth-child(3){animation-delay:80ms}.stgmm-grid>:nth-child(4){animation-delay:120ms}.stgmm-grid>:nth-child(n+5){animation-delay:160ms}
.stgmm-card{border-radius:var(--stg-r-card);background:transparent;box-shadow:inset 0 0 0 1px var(--stg-hair);transition:box-shadow var(--stg-dur-3) var(--stg-ease-out)}
.stgmm-card:hover{box-shadow:inset 0 0 0 1px var(--stg-hair-strong)}

/* ── 19. Narrow windows ────────────────────────────────────────────────── */
@media(max-width:700px){
  .stgw-root .stgw-scroll{padding-inline:0}
  .stgw-root .stgw-scroll>:is(.stgw-content,.stgw-progress-page,.stgw-reading-skeleton,.stgw-ec-wrap){max-width:none;margin:0;border-radius:0;box-shadow:none;padding:22px 18px 48px}
  .stgw-root .stgw-main-tools{padding-left:8px;padding-right:8px}
  .stgw-root .stgw-note{margin-left:12px;margin-right:12px}
  .stgj-root .stgj-header{padding:0 8px}
  .stgw-root .stgw-library-inner{padding:30px 20px}
}
.stgw-root[data-mobile=true] .stgw-scroll{padding-inline:0}
.stgw-root[data-mobile=true] .stgw-scroll[data-reading] .stgw-reader-header{grid-template-columns:minmax(0,1fr);margin-bottom:20px}
.stgw-root[data-mobile=true] .stgw-scroll[data-reading] .stgw-lesson-eyebrow{grid-area:2/1}
@media(max-width:570px){.stgw-root .stgw-scroll[data-reading] .stgw-reader-header{grid-template-columns:minmax(0,1fr);margin-bottom:20px}.stgw-root .stgw-scroll[data-reading] .stgw-lesson-eyebrow{grid-area:2/1}}
.stgw-root[data-mobile=true] .stgw-scroll>:is(.stgw-content,.stgw-progress-page,.stgw-reading-skeleton,.stgw-ec-wrap){max-width:none;margin:0;border-radius:0;box-shadow:none;padding:22px 20px 48px}
.stgw-root[data-mobile=true] .stgw-main-tools{padding-left:8px;padding-right:8px}
.stgw-root[data-mobile=true] .stgw-note{margin-left:12px;margin-right:12px}
@media(forced-colors:active){
  .stgw-root .stgw-scroll>:is(.stgw-content,.stgw-progress-page),.stgw-answer-well,.stgt-selection,.stgw-library-card,.stgw-progress-track{border:1px solid CanvasText}
  .stgw-progress-track[data-steps]>i{border:1px solid CanvasText}
  .stgw-progress-track[data-steps]>i[data-step=done]{forced-color-adjust:none;background:Highlight}
}
`;
