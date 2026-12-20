import { tr, isEnglish } from '../i18n.js';
import React, { useEffect, useRef } from 'react';
import { Markdown } from './Markdown.jsx';
import { Icon, Empty } from './Navigation.jsx';
import { readableDate } from './model.js';

export function Dialog({ title, subtitle, onClose, children, footer, wide = true }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const frame = requestAnimationFrame(() => ref.current?.focus());
    return () => { cancelAnimationFrame(frame); if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  return <div className="stgw-modal-backdrop" onPointerDown={event => { if (event.target === event.currentTarget) onClose(); }}><section ref={ref} className="stgw-dialog" style={!wide ? { width: 650 } : undefined} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} onKeyDown={event => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); }
    if (event.key !== 'Tab') return;
    const controls = [...ref.current.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href],[tabindex="0"]')].filter(node => !node.hidden && node.getClientRects().length);
    if (!controls.length) { event.preventDefault(); return; }
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || document.activeElement === ref.current)) { event.preventDefault(); first.focus(); }
  }}><header className="stgw-dialog-header"><div><h2>{title}</h2>{subtitle && <p title={subtitle}>{subtitle}</p>}</div><span className="stgw-spacer"/><button className="stgw-icon" aria-label={tr("关闭窗口", "Close")} onClick={onClose}><Icon name="close"/></button></header>{children}{footer && <footer className="stgw-dialog-footer">{footer}</footer>}</section></div>;
}

export function ConflictDialog({ conflict, entry, onClose, onReload, onRetry }) {
  return <Dialog title={tr("文档已有新版本", "Newer version available")} subtitle={conflict.path} onClose={onClose} footer={<><button onClick={onClose}>{tr("保留草稿继续编辑", "Keep editing draft")}</button>{conflict.server ? <button className="stgw-outline-button" onClick={onReload}>{tr("采用磁盘版本", "Use disk version")}</button> : <button className="stgw-outline-button" onClick={onRetry}>{tr("重新读取磁盘版本", "Reload from disk")}</button>}</>}>
    <div className="stgw-dialog-body"><p>{tr("这份文档在别处改过。你可以继续编辑草稿，或先看磁盘上的新版。切换到新版后，点「恢复草稿」就能接着写。", "Your tutor or another window edited this document. Compare versions before choosing. Your draft and answers are safe. You can recover your draft later if you use the disk version.")}</p>
      {conflict.error && <p role="alert">{conflict.error}</p>}
      <div className="stgw-compare"><div><h3>{tr("磁盘上的最新内容", "Latest on disk")}</h3><pre>{conflict.server ? conflict.server.content : tr('正在读取最新内容…', "Loading latest version…")}</pre></div><div><h3>{tr("你的完整草稿", "Your full draft")}</h3><pre>{entry?.content || ''}{Object.values(entry?.answers || {}).some(Boolean) ? `\n\n${tr('—— 尚未提交的本轮作答 ——', '—— Unsubmitted answers for this round ——')}\n${Object.entries(entry.answers).filter(([, text]) => text?.trim()).map(([id, text]) => (isEnglish() ? `Question ${id}
${text}` : `问题 ${id}\n${text}`)).join('\n\n')}` : ''}</pre></div></div>
    </div>
  </Dialog>;
}

export function HistoryDialog({ history, entry, workspaceId, onClose, onSelect, onRestore }) {
  const selected = history.items?.find(item => item.id === history.selectedId);
  const empty = !history.loading && !history.items?.length;
  return <Dialog title={tr("文档历史", "Version history")} subtitle={history.path} onClose={onClose} footer={<>{!empty && <span className="stgw-muted stgw-history-hint">{tr("恢复前会自动备份当前文件，未保存的改动留在草稿里。", "Restoring backs up the current file first and keeps unsaved edits as a draft.")}</span>}<button onClick={onClose}>{tr("关闭", "Close")}</button><button className="stgw-primary" disabled={!selected || history.preview == null || history.restoring || entry?.saving} onClick={onRestore}>{history.restoring ? tr('正在恢复…', "Restoring…") : tr('恢复此版本', "Restore this version")}</button></>}>
    {history.error && <div className="stgw-note" data-tone="error" role="alert">{history.error}</div>}
    <div className="stgw-history-layout" data-empty={empty || history.loading}>
      {history.loading ? <p className="stgw-muted" role="status">{tr("正在读取历史…", "Loading history…")}</p>
      : empty ? <Empty title={tr("尚无历史版本", "No previous versions")} icon="history">{tr("保存修改后，可以在这里查看和恢复旧版本。", "After an edit is saved, you can review and restore older versions here.")}</Empty>
      : <>
        <div className="stgw-history-list" role="group" aria-label={tr("历史版本列表", "Versions")}>
          {history.items.map(item => <button key={item.id} data-active={item.id === history.selectedId} aria-pressed={item.id === history.selectedId} disabled={history.restoring} onClick={() => onSelect(item.id)}>
            <span>{readableDate(item.date)}</span><small>{Number.isFinite(item.bytes) ? `${(item.bytes / 1024).toFixed(1)} KB` : item.id}</small>
          </button>)}
        </div>
        <div className="stgw-history-preview" key={history.selectedId} aria-busy={history.previewLoading} tabIndex={0} role="region" aria-label={tr("预览历史版本", "Version preview")}>
          {history.previewLoading ? <p className="stgw-muted" role="status">{tr("正在读取所选版本…", "Loading selected version…")}</p>
          : history.preview != null && <Markdown content={history.preview} path={history.path} workspaceId={workspaceId}/>}
        </div>
      </>}
    </div>
  </Dialog>;
}
