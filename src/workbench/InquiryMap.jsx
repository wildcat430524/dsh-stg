import { tr } from '../i18n.js';
import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Icon } from './Navigation.jsx';
import { layoutInquiryMap, TREE_COLORS } from '../session-tree.js';
import { studioThemeCSS } from './studio-theme.js';

const KIND_LABEL = { get root() { return tr('主线', "Main"); }, get branch() { return tr('支线', "Branch"); }, get retell() { return tr('复述', "Recall"); } };

/**
 * Horizontal tree map of all native teacher sessions in the current workspace.
 * Uses native `<dialog>` with `showModal()` and `closedby="any"` (with pointer
 * coordinate fallback for engines without `closedBy`).
 */
export function InquiryMap({ open, sessions = [], sessionTree = {}, currentId = '', onSelect, onColor, onClose }) {
  const dialogRef = useRef(null);
  const scrollerRef = useRef(null);
  const titleId = useId();
  const [colorFor, setColorFor] = useState('');
  const layout = useMemo(() => layoutInquiryMap(sessions, sessionTree), [sessions, sessionTree]);
  const pan = useRef(null);

  function locateCurrent() {
    const card = scrollerRef.current?.querySelector('.stgm-card[data-current=true]');
    if (!card) return;
    card.scrollIntoView({ block: 'center', inline: 'center' });
    card.querySelector('button')?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      const frame = requestAnimationFrame(locateCurrent);
      return () => cancelAnimationFrame(frame);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onDialogClose = () => { setColorFor(''); onClose?.(); };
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
  }, [onClose]);

  function startPan(event) {
    if (event.pointerType === 'touch' || event.target.closest('.stgm-card')) return;
    if (event.button !== 2 && event.button !== 0) return;
    event.preventDefault();
    pan.current = { x: event.clientX, y: event.clientY, left: scrollerRef.current.scrollLeft, top: scrollerRef.current.scrollTop };
    scrollerRef.current.setPointerCapture?.(event.pointerId);
  }
  function movePan(event) {
    if (!pan.current) return;
    scrollerRef.current.scrollLeft = pan.current.left - (event.clientX - pan.current.x);
    scrollerRef.current.scrollTop = pan.current.top - (event.clientY - pan.current.y);
  }
  function endPan() { pan.current = null; }

  const branchCount = layout.cards.filter(card => card.kind === 'branch').length;
  const retellCount = layout.cards.filter(card => card.kind === 'retell').length;

  return <dialog ref={dialogRef} className="stgm-dialog" closedby="any" aria-labelledby={titleId}>
    <style>{studioThemeCSS}{inquiryMapCSS}</style>
    <div className="stgm-shell">
      <header className="stgm-head">
        <div>
          <span className="stgm-eyebrow">{tr("当前学习空间", "Current learning space")}</span>
          <h1 id={titleId}>{tr("理解地图", "Conversation map")}</h1>
        </div>
        <div className="stgm-meta">
          <span>
            {layout.cards.length} {tr("段对话", layout.cards.length === 1 ? "session" : "sessions")}
            {branchCount ? ` · ${branchCount} ${tr('条支线', branchCount === 1 ? 'branch' : 'branches')}` : ''}
            {retellCount ? ` · ${retellCount} ${tr('次复述', retellCount === 1 ? 'recall check' : 'recall checks')}` : ''}
          </span>
          {layout.cards.some(card => card.id === currentId) && <button type="button" className="stgm-locate" onClick={locateCurrent}>
            <Icon name="map" size={14}/>{tr('定位当前对话', 'Find current')}
          </button>}
          <button type="button" className="stgm-close" aria-label={tr("关闭理解地图", "Close map")} onClick={() => dialogRef.current?.close()}>
            <Icon name="close" size={16}/>
          </button>
        </div>
      </header>
      <div
        ref={scrollerRef}
        className="stgm-canvas"
        onContextMenu={event => event.preventDefault()}
        onPointerDown={startPan}
        onPointerMove={movePan}
        onPointerUp={endPan}
        onPointerCancel={endPan}
      >
        {layout.cards.length ? <div className="stgm-stage" style={{ width: layout.width, height: layout.height }}>
          <svg className="stgm-edges" width={layout.width} height={layout.height} aria-hidden="true">
            {layout.paths.map(edge => <path key={edge.id} d={edge.d} data-kind={edge.kind}/>)}
          </svg>
          {layout.cards.map(card => {
            const active = card.id === currentId;
            const title = card.meta?.anchorText ? `「${card.meta.anchorText}」` : (card.row.label || card.row.title || tr('老师对话', "Tutor session"));
            const sub = card.meta?.anchorText ? (card.row.label || card.row.hint || '') : (card.row.hint || '');
            return <article
              key={card.id}
              className="stgm-card"
              data-current={active || undefined}
              data-kind={card.kind}
              data-color={card.color || undefined}
              style={{ left: card.x, top: card.y, width: card.width, minHeight: card.height }}
            >
              <button type="button" className="stgm-card-main" onClick={() => { dialogRef.current?.close(); onSelect?.(card.id); }}>
                <span className="stgm-card-top">
                  <span className="stgm-badge" data-kind={card.kind}>{KIND_LABEL[card.kind] || tr('对话', "Session")}</span>
                  {active && <span className="stgm-now-dot">{tr("当前", "Current")}</span>}
                </span>
                <strong title={title}>{title}</strong>
                {sub && <small title={sub}>{sub}</small>}
              </button>
              {onColor && <div className="stgm-card-color">
                <button
                  type="button"
                  className="stgm-dot-btn"
                  data-color={card.color || undefined}
                  aria-label={tr("标记重点颜色", "Highlight color")}
                  aria-expanded={colorFor === card.id}
                  title={tr("标记重点颜色", "Highlight color")}
                  onClick={() => setColorFor(prev => prev === card.id ? '' : card.id)}
                />
                {colorFor === card.id && <div className="stgm-swatches" role="group" aria-label={tr("选择标记颜色", "Choose a color")}>
                  {TREE_COLORS.map(swatch => <button
                    key={swatch.id}
                    type="button"
                    className="stgm-swatch"
                    data-color={swatch.id}
                    aria-pressed={card.color === swatch.id}
                    title={swatch.label}
                    aria-label={swatch.label}
                    onClick={() => { onColor(card.id, card.color === swatch.id ? '' : swatch.id); setColorFor(''); }}
                  />)}
                </div>}
              </div>}
            </article>;
          })}
        </div> : <p className="stgm-empty">{tr("当前学习空间还没有对话节点。", "No sessions in this learning space yet.")}</p>}
      </div>
      <footer className="stgm-foot">
        <span>{tr("选中正文或老师回复中的一段话，点「分支深挖」就能开一条支线。", "Select a concept in a lesson or tutor reply and choose Explore branch to add a new thread here.")}</span>
        <span>{tr("拖动空白处移动地图，点击卡片打开对话", "Drag the background to pan. Select a card to open its session.")}</span>
      </footer>
    </div>
  </dialog>;
}

export const inquiryMapCSS = `
.stgm-dialog{
  padding:0;border:0;border-radius:var(--stg-r-xl,18px);
  width:min(1040px,calc(100vw - 32px));height:min(680px,calc(100vh - 48px));
  max-width:none;max-height:none;background:var(--stg-s1,#faf9f5);color:var(--stg-ink,#353531);
  box-shadow:var(--stg-dialog-shadow,0 24px 64px #18283f26);overflow:hidden;
  font-family:var(--stg-font-ui,"Segoe UI Variable Text","Microsoft YaHei UI",system-ui,sans-serif)
}
.stgm-dialog[open]{animation:stg-sheet var(--stg-dur-4,320ms) var(--stg-ease-out,ease-out) backwards}
.stgm-dialog:modal{overscroll-behavior:contain}
.stgm-dialog::backdrop{background:var(--stg-scrim,rgba(21,24,29,.42));backdrop-filter:blur(6px);overflow:hidden;overscroll-behavior:contain;animation:stg-scrim var(--stg-dur-3,220ms) var(--stg-ease-out,ease-out) backwards}
.stgm-shell{display:flex;flex-direction:column;height:100%;min-height:0}
.stgm-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 16px 14px 22px;border-bottom:0;box-shadow:inset 0 -1px 0 var(--stg-hair-subtle,rgba(26,25,22,.065));background:var(--stg-s1,#faf9f5)}
.stgm-eyebrow{display:block;font-size:11.5px;color:var(--stg-ink-faint,#716f68);margin-bottom:2px}
.stgm-head h1{margin:0;font:600 18px/1.35 var(--stg-font-display,inherit);letter-spacing:-.01em;color:var(--stg-ink-heading,#1a1916)}
.stgm-meta{display:flex;align-items:center;gap:12px;font-size:12px;color:var(--stgw-muted,#706e65)}
.stgm-locate{display:flex;align-items:center;gap:5px;height:32px;padding:0 10px;white-space:nowrap;background:var(--stg-s2);border:0;border-radius:8px;color:var(--stg-ink);font:inherit;cursor:pointer}
.stgm-locate:hover{background:var(--stg-s3)}
.stgm-canvas{cursor:grab;overscroll-behavior:contain}
.stgm-canvas:active{cursor:grabbing}
.stgm-stage .stgm-card-main :is(strong,small){max-width:100%}
@media(max-width:620px){.stgm-head{gap:6px;padding:12px}.stgm-eyebrow,.stgm-meta>span,.stgm-foot>span:first-child{display:none}.stgm-meta{gap:4px}.stgm-head h1{font-size:15px}.stgm-foot{padding:12px}}
.stgm-close{display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:var(--stgw-muted,#706e65);cursor:pointer}
.stgm-close:hover{background:var(--stg-s3,#ebe9e1);color:var(--stg-ink-heading,#1a1916)}
.stgm-close:focus-visible{outline:2px solid var(--stg-focus,#bd5f42);outline-offset:-2px}
.stgm-canvas{
  flex:1;min-height:0;overflow:auto;position:relative;
  background:radial-gradient(circle,var(--stg-hair-strong,#d3d1c8) 1px,transparent 1.2px);
  background-size:22px 22px;background-color:var(--stg-s0,#f0eee6)
}
.stgm-stage{position:relative;min-width:100%;min-height:100%}
.stgm-edges{position:absolute;inset:0;pointer-events:none}
.stgm-edges path{fill:none;stroke:color-mix(in srgb,var(--stgw-muted,#706e65) 45%,transparent);stroke-width:1.75;stroke-linecap:round}
.stgm-edges path[data-kind=retell]{stroke-dasharray:5 4;stroke:color-mix(in srgb,var(--stgw-warn,#a06921) 65%,transparent)}
.stgm-card{
  position:absolute;display:flex;align-items:stretch;border:1px solid var(--stgw-line,#dedcd4);
  border-radius:12px;background:var(--stg-s1,#fcfbf7);box-shadow:0 1px 2px rgba(26,25,22,.05);
  box-sizing:border-box;transition:border-color 150ms,box-shadow 220ms cubic-bezier(.16,1,.3,1),translate 220ms cubic-bezier(.16,1,.3,1)
}
.stgm-card:hover{border-color:var(--stg-accent-border,rgba(217,119,87,.28));box-shadow:var(--stg-raise-shadow,0 6px 18px #18283f12);translate:0 -1px}
.stgm-card[data-current=true]{border-color:var(--stg-accent,#d97757);box-shadow:0 0 0 3px var(--stg-accent-soft,rgba(217,119,87,.12))}
.stgm-card[data-color=sage]{background:color-mix(in srgb,#4d6655 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#4d6655 38%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=blue]{background:color-mix(in srgb,#3b6cb7 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#3b6cb7 38%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=amber]{background:color-mix(in srgb,#a86b1d 9%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#a86b1d 40%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=rose]{background:color-mix(in srgb,#b64952 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#b64952 38%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=violet]{background:color-mix(in srgb,#6d54a8 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#6d54a8 38%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=teal]{background:color-mix(in srgb,#27777d 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#27777d 38%,var(--stgw-line,#dedcd4))}
.stgm-card[data-color=slate]{background:color-mix(in srgb,#596370 8%,var(--stgw-reader-paper,#fcfbf7));border-color:color-mix(in srgb,#596370 38%,var(--stgw-line,#dedcd4))}
.stgm-card-main{flex:1;min-width:0;border:0;background:transparent;text-align:left;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;gap:4px;color:inherit;font:inherit}
.stgm-card-main:focus-visible{outline:2px solid var(--stg-focus,#bd5f42);outline-offset:-2px;border-radius:11px}
.stgm-card-top{display:flex;align-items:center;justify-content:space-between;gap:6px}
.stgm-badge{font-size:10.5px;font-weight:600;padding:1px 7px;border-radius:999px;background:var(--stgw-soft,#eeede7);color:var(--stgw-muted,#706e65)}
.stgm-badge[data-kind=root]{background:var(--stg-accent-soft,rgba(217,119,87,.1));color:var(--stg-accent-text,#984b33)}
.stgm-badge[data-kind=retell]{background:color-mix(in srgb,var(--stgw-warn,#a06921) 15%,transparent);color:var(--stgw-warn,#a06921)}
.stgm-now-dot{font-size:10.5px;font-weight:600;color:var(--stg-accent-text,#984b33)}
.stgm-card-main strong{font-size:13px;font-weight:600;line-height:1.4;color:var(--stgw-heading,#24231f);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stgm-card-main small{font-size:11px;color:var(--stgw-muted,#706e65);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stgm-card-color{position:relative;display:flex;align-items:flex-start;padding:9px 8px 0 0}
.stgm-dot-btn{width:14px;height:14px;padding:0;border-radius:50%;border:1.5px solid var(--stgw-line,#dedcd4);background:var(--stgw-soft,#eeede7);cursor:pointer}
.stgm-dot-btn[data-color=sage],.stgm-swatch[data-color=sage]{background:#4d6655;border-color:#4d6655}
.stgm-dot-btn[data-color=blue],.stgm-swatch[data-color=blue]{background:#3b6cb7;border-color:#3b6cb7}
.stgm-dot-btn[data-color=amber],.stgm-swatch[data-color=amber]{background:#a86b1d;border-color:#a86b1d}
.stgm-dot-btn[data-color=rose],.stgm-swatch[data-color=rose]{background:#b64952;border-color:#b64952}
.stgm-dot-btn[data-color=violet],.stgm-swatch[data-color=violet]{background:#6d54a8;border-color:#6d54a8}
.stgm-dot-btn[data-color=teal],.stgm-swatch[data-color=teal]{background:#27777d;border-color:#27777d}
.stgm-dot-btn[data-color=slate],.stgm-swatch[data-color=slate]{background:#596370;border-color:#596370}
.stgm-swatches{position:absolute;right:6px;top:28px;z-index:5;display:flex;gap:6px;padding:7px 9px;border:0;border-radius:999px;background:var(--stg-s-elev,#fff);box-shadow:var(--stg-popover-shadow,0 6px 20px #18283f1c);animation:stg-rise-sm var(--stg-dur-2,150ms) var(--stg-ease-out,ease-out) backwards}
.stgm-swatch{width:14px;height:14px;padding:0;border-radius:50%;border:1.5px solid transparent;cursor:pointer;transition:scale 150ms cubic-bezier(.16,1,.3,1)}
.stgm-swatch:hover{scale:1.15}
.stgm-swatch[aria-pressed=true]{outline:2px solid var(--stg-ink-heading,#1a1916);outline-offset:1.5px}
.stgm-empty{padding:48px 24px;text-align:center;color:var(--stgw-muted,#706e65);font-size:13px}
.stgm-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:10px 22px;border-top:0;box-shadow:inset 0 1px 0 var(--stg-hair-subtle,rgba(26,25,22,.065));background:var(--stg-s1,#faf9f5);font-size:12px;color:var(--stg-ink-faint,#716f68)}
@media(prefers-reduced-motion:reduce){.stgm-card,.stgm-swatch{transition:none}.stgm-dialog[open],.stgm-dialog::backdrop,.stgm-swatches{animation:none}}
@media(forced-colors:active){.stgm-dialog,.stgm-card{border-color:CanvasText}}
`;
