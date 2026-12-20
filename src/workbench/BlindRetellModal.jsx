import { tr } from '../i18n.js';
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './Navigation.jsx';
import { studioThemeCSS } from './studio-theme.js';

/**
 * Blind-retell focus modal: softly veils the source lesson/answer behind a
 * frosted backdrop so the learner recalls from memory before asking the tutor
 * for a two-diagram refutation contrast ("your model" vs "corrected model").
 * Never auto-sends a message and never alters mastery/progress files.
 */
export function BlindRetellModal({ open, workspaceId, context, defaultTopic = '', peekExcerpt = '', busy = false, onSubmit, onClose }) {
  const draftKey = JSON.stringify([workspaceId, context?.course?.id, context?.round, context?.document?.path]);
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const titleId = useId();
  // Keep unfinished recall in memory, scoped to this lesson and round.
  const drafts = useRef(new Map());
  const [draft, setDraft] = useState({ topic: defaultTopic, retellText: '' });
  const { topic, retellText } = draft;
  const [peeking, setPeeking] = useState(false);
  const [error, setError] = useState('');
  const active = useRef(null);
  useLayoutEffect(() => {
    if (!open) return;
    active.current = draftKey;
    setDraft(drafts.current.get(draftKey) || { topic: defaultTopic, retellText: '' });
    setError('');
    setPeeking(false);
    return () => { active.current = null; };
  }, [open, draftKey, defaultTopic]);

  function edit(patch) {
    const next = { ...draft, ...patch };
    drafts.current.set(draftKey, next);
    setDraft(next);
    setError('');
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      const frame = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
      return () => cancelAnimationFrame(frame);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onDialogClose = () => { if (open && !dialog.open) onClose?.(); };
    dialog.addEventListener('close', onDialogClose);
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = event => {
        const rect = dialog.getBoundingClientRect();
        return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
      };
      const down = event => { pressedOutside = outside(event); };
      const up = event => { if (pressedOutside && outside(event)) dialog.close(); pressedOutside = false; };
      dialog.addEventListener('pointerdown', down);
      dialog.addEventListener('pointerup', up);
      return () => {
        dialog.removeEventListener('close', onDialogClose);
        dialog.removeEventListener('pointerdown', down);
        dialog.removeEventListener('pointerup', up);
      };
    }
    return () => { dialog.removeEventListener('close', onDialogClose); };
  }, [open, onClose]);

  const trimmed = retellText.trim();
  async function handleSubmit(asBranch) {
    if (!trimmed || busy) return;
    const ok = await onSubmit?.({ topic: topic.trim() || defaultTopic || tr('刚学的内容', "What you just studied"), retellText: trimmed, asBranch });
    if (drafts.current.get(draftKey) !== draft) return;
    if (ok === true) {
      drafts.current.delete(draftKey);
      if (active.current === draftKey) onClose?.();
    } else if (active.current === draftKey) {
      setError(tr('未能放入老师输入框，复述还在这里。请稍后重试。', 'Could not prepare the draft. Your text is still here. Try again.'));
    }
  }

  return <dialog ref={dialogRef} className="stgr-dialog" closedby="any" aria-labelledby={titleId}>
    <style>{studioThemeCSS}{blindRetellCSS}</style>
    <div className="stgr-shell">
      <header className="stgr-head">
        <div className="stgr-title-row">
          <span className="stgr-icon"><Icon name="retell" size={18}/></span>
          <div>
            <span className="stgr-eyebrow">{tr("闭卷复述 · 已隐藏原文", "Recall practice · Source hidden")}</span>
            <h1 id={titleId}>{tr("用自己的话讲一遍", "Explain it in your own words")}</h1>
          </div>
        </div>
        <button type="button" className="stgr-close" aria-label={tr("关闭闭卷复述", "Close recall practice")} onClick={() => onClose?.()}>
          <Icon name="close" size={16}/>
        </button>
      </header>
      <div className="stgr-body">
        <label className="stgr-field">
          <span>{tr("复述主题", "Concept or topic")}</span>
          <input
            type="text"
            value={topic}
            maxLength={160}
            placeholder={tr("例如：Python 函数与调用、Java Stream 流水线……", "For example, Python function calls or Java streams")}
            onChange={event => edit({ topic: event.target.value })}
          />
        </label>
        <label className="stgr-field">
          <span>{tr("你会怎么讲给别人听？", "How would you explain it to someone else?")}<small>{retellText.length} / 4000</small></span>
          <textarea
            ref={inputRef}
            rows={6}
            value={retellText}
            maxLength={4000}
            placeholder={tr("先讲你理解的部分，举个例子。想不通的地方也可以写下来。", "What are the main parts? How do they connect? What makes them work? Use your own words and flag anything you’re unsure about.")}
            onChange={event => edit({ retellText: event.target.value })}
          />
        </label>
        {peekExcerpt && <div className="stgr-peek">
          <button type="button" className="stgr-peek-toggle" aria-expanded={peeking} onClick={() => setPeeking(v => !v)}>
            <Icon name="eye" size={14}/>{peeking ? tr('收起原文参考', "Hide source") : tr('看一眼原文', "Need a hint? Peek at the source")}
          </button>
          {peeking && <div className="stgr-peek-box">{peekExcerpt}</div>}
        </div>}
      </div>
      <footer className="stgr-foot">
        <span className="stgr-note" role={error ? 'alert' : undefined}>{error || tr("先放入老师输入框，由你确认发送。关闭后可在本轮接着写。", "Review before sending. Reopen in this round to keep writing.")}</span>
        <div className="stgr-actions">
          <button type="button" className="stgr-secondary" disabled={!trimmed || busy} onClick={() => void handleSubmit(false)}>{tr("在当前对话复述", "Use this session")}</button>
          <button type="button" className="stgr-primary" disabled={!trimmed || busy} onClick={() => void handleSubmit(true)}>
            <Icon name="branch" size={14}/>{busy ? tr('正在准备…', "Preparing…") : tr('开独立复述支线', "Start a recall branch")}
          </button>
        </div>
      </footer>
    </div>
  </dialog>;
}

export const blindRetellCSS = `
.stgr-dialog{
  padding:0;border:0;border-radius:var(--stg-r-xl,18px);
  width:min(640px,calc(100vw - 32px));max-height:calc(100vh - 48px);
  background:var(--stg-s1,#faf9f5);color:var(--stg-ink,#353531);
  box-shadow:var(--stg-dialog-shadow,0 24px 64px #18283f2b);overflow:hidden;
  font-family:var(--stg-font-ui,"Segoe UI Variable Text","Microsoft YaHei UI",system-ui,sans-serif)
}
.stgr-dialog[open]{animation:stg-sheet var(--stg-dur-4,320ms) var(--stg-ease-out,ease-out) backwards}
.stgr-dialog:modal{overscroll-behavior:contain}
.stgr-dialog::backdrop{
  background:color-mix(in srgb,var(--stg-s0,#f0eee6) 82%,transparent);
  backdrop-filter:blur(12px) saturate(.9);overflow:hidden;overscroll-behavior:contain;
  animation:stg-scrim var(--stg-dur-4,320ms) var(--stg-ease-out,ease-out) backwards
}
:is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme]) .stgr-dialog::backdrop{
  background:color-mix(in srgb,#0b0b0a 82%,transparent)
}
.stgr-shell{display:flex;flex-direction:column;max-height:calc(100vh - 48px)}
.stgr-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:20px 18px 16px 24px;border-bottom:0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle,rgba(26,25,22,.065))}
.stgr-title-row{display:flex;align-items:center;gap:12px}
.stgr-icon{display:grid;place-items:center;width:38px;height:38px;border-radius:11px;background:var(--stg-accent-soft,rgba(217,119,87,.1));color:var(--stg-accent-text,#984b33);flex-shrink:0}
.stgr-eyebrow{display:block;font-size:11.5px;color:var(--stg-ink-faint,#716f68);margin-bottom:2px}
.stgr-head h1{margin:0;font:600 17px/1.35 var(--stg-font-display,inherit);letter-spacing:-.01em;color:var(--stg-ink-heading,#1a1916)}
.stgr-close{display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:var(--stg-ink-muted,#66655f);cursor:pointer;transition:background-color 150ms,color 150ms}
.stgr-close:hover{background:var(--stg-s3,#ebe9e1);color:var(--stg-ink-heading,#1a1916)}
.stgr-close:focus-visible,.stgr-peek-toggle:focus-visible,.stgr-primary:focus-visible,.stgr-secondary:focus-visible{outline:2px solid var(--stg-focus,#bd5f42);outline-offset:2px}
.stgr-body{padding:20px 24px;display:flex;flex-direction:column;gap:16px;overflow-y:auto}
.stgr-field{display:flex;flex-direction:column;gap:6px}
.stgr-field>span{font-size:12.5px;font-weight:600;color:var(--stg-ink-heading,#1a1916)}
.stgr-field input,.stgr-field textarea{
  width:100%;box-sizing:border-box;padding:11px 14px;border:0;
  border-radius:10px;background:var(--stg-s-elev,#fff);color:var(--stg-ink,#353531);
  box-shadow:var(--stg-composer-ring,0 0 0 1px rgba(26,25,22,.1));caret-color:var(--stg-accent,#d97757);
  font-family:inherit;font-size:14.5px;line-height:1.75;resize:vertical;transition:box-shadow 150ms
}
.stgr-field input:focus,.stgr-field textarea:focus{outline:0;box-shadow:var(--stg-composer-ring-focus,0 0 0 3px rgba(217,119,87,.14))}
.stgr-peek{display:flex;flex-direction:column;gap:8px}
.stgr-peek-toggle{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border:0;border-radius:7px;background:transparent;color:var(--stg-ink-muted,#656259);font-family:inherit;font-size:12px;cursor:pointer}
.stgr-peek-toggle:hover{background:var(--stg-s3,#eae8e0);color:var(--stg-ink-heading,#191816)}
.stgr-peek-box{max-height:140px;overflow-y:auto;padding:10px 12px;border-radius:10px;background:var(--stg-s2,#f5f4ef);color:var(--stg-ink-muted,#66655f);font-size:12.5px;line-height:1.65;white-space:pre-wrap;animation:stg-rise-sm var(--stg-dur-3,220ms) var(--stg-ease-out,ease-out) backwards}
.stgr-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 24px 16px;box-shadow:inset 0 1px 0 var(--stg-hair-subtle,rgba(25,24,22,.06));background:var(--stg-s2,#f5f4ee)}
.stgr-note{font-size:11.5px;color:var(--stg-ink-muted,#656259);flex:1 1 220px;line-height:1.5;text-wrap:pretty}
.stgr-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.stgr-secondary,.stgr-primary{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 15px;border:0;border-radius:8px;font-family:inherit;font-weight:500;font-size:12.5px;line-height:1.2;cursor:pointer;transition:background-color 150ms,box-shadow 150ms,scale 90ms}
.stgr-secondary{background:var(--stg-s-elev,#fff);color:var(--stg-ink-heading,#1a1916);box-shadow:inset 0 0 0 1px var(--stg-hair-strong,#d3d1c8)}
.stgr-secondary:hover:not(:disabled){background:var(--stg-s2,#f5f4ef)}
.stgr-primary{background:var(--stg-accent,#d97757);color:var(--stg-accent-on,#fff);font-weight:600;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 1px 2px rgba(0,0,0,.14)}
.stgr-primary:not(:disabled){text-shadow:var(--stg-action-shadow,none)}
.stgr-primary:hover:not(:disabled){background:var(--stg-accent-hover,#c66547)}
.stgr-secondary:disabled,.stgr-primary:disabled{background:var(--stg-s3,#eae8e0);color:var(--stg-ink-faint,#8a867c);opacity:1;box-shadow:none;cursor:default}
.stgr-field>span{display:flex;gap:8px;justify-content:space-between;align-items:center}
.stgr-field small{white-space:nowrap;font-size:12px;font-variant-numeric:tabular-nums;font-weight:400;color:var(--stg-ink-muted)}
.stgr-note[role=alert]{color:var(--stgw-warn)}
@media(max-width:540px){.stgr-head,.stgr-body,.stgr-foot{padding:14px 16px}.stgr-actions{width:100%}.stgr-actions button{flex:1 1 100px;padding:6px;justify-content:center}.stgr-icon{display:none}}
@media(max-height:500px){.stgr-shell{overflow-y:auto}.stgr-body{overflow:visible}}
@media(prefers-reduced-motion:reduce){.stgr-dialog[open],.stgr-dialog::backdrop,.stgr-peek-box{animation:none}.stgr-secondary,.stgr-primary,.stgr-close,.stgr-field :is(input,textarea){transition:none}}
@media(forced-colors:active){.stgr-dialog{border:1px solid CanvasText}}
`;
