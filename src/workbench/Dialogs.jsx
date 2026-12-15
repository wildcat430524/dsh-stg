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
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); }
    if (event.key !== 'Tab') return;
    const controls = [...ref.current.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href],[tabindex="0"]')].filter(node => !node.hidden && node.getClientRects().length);
    if (!controls.length) { event.preventDefault(); return; }
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || document.activeElement === ref.current)) { event.preventDefault(); first.focus(); }
  }}><header className="stgw-dialog-header"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><span className="stgw-spacer"/><button className="stgw-icon" aria-label={tr("关闭窗口", "Close")} onClick={onClose}><Icon name="close"/></button></header>{children}{footer && <footer className="stgw-dialog-footer">{footer}</footer>}</section></div>;
}

export function ConflictDialog({ conflict, entry, onClose, onReload, onRetry }) {
  return <Dialog title={tr("文档已有新版本", "Newer version available")} subtitle={conflict.path} onClose={onClose} footer={<><button onClick={onClose}>{tr("保留草稿继续编辑", "Keep editing draft")}</button>{conflict.server ? <button className="stgw-outline-button" onClick={onReload}>{tr("采用磁盘版本", "Use disk version")}</button> : <button className="stgw-outline-button" onClick={onRetry}>{tr("重新读取磁盘版本", "Reload from disk")}</button>}</>}>
    <div className="stgw-dialog-body"><p>{tr("导师或其他窗口修改了这份文档。当前草稿和作答仍然保留，请对照后选择。采用磁盘版本后，原草稿仍可从恢复提示找回。", "Your tutor or another window edited this document. Compare versions before choosing. Your draft and answers are safe. You can recover your draft later if you use the disk version.")}</p>
      {conflict.error && <p role="alert">{conflict.error}</p>}
      <div className="stgw-compare"><div><h3>{tr("磁盘上的最新内容", "Latest on disk")}</h3><pre>{conflict.server ? conflict.server.content : tr('正在读取最新内容…', "Loading latest version…")}</pre></div><div><h3>{tr("你的完整草稿", "Your full draft")}</h3><pre>{entry?.content || ''}{Object.values(entry?.answers || {}).some(Boolean) ? `\n\n${tr('—— 尚未提交的本轮作答 ——', '—— Unsubmitted answers for this round ——')}\n${Object.entries(entry.answers).filter(([, text]) => text?.trim()).map(([id, text]) => (isEnglish() ? `Question ${id}
${text}` : `问题 ${id}\n${text}`)).join('\n\n')}` : ''}</pre></div></div>
    </div>
  </Dialog>;
}

export function HistoryDialog({ history, entry, workspaceId, onClose, onSelect, onRestore }) {
  const selected = history.items?.find(item => item.id === history.selectedId);
  return <Dialog title={tr("文档历史", "Version history")} subtitle={history.path} onClose={onClose} footer={<><span className="stgw-muted" style={{ marginRight: 'auto', fontSize: 10 }}>{tr("恢复前会备份当前文件；未保存的内容保留为草稿。", "Your current file will be backed up first. Unsaved edits stay in drafts.")}</span><button onClick={onClose}>{tr("关闭", "Close")}</button><button className="stgw-primary" disabled={!selected || history.preview == null || history.restoring || entry?.saving} onClick={onRestore}>{history.restoring ? tr('正在恢复…', "Restoring…") : tr('恢复此版本', "Restore this version")}</button></>}>
    {history.error && <div className="stgw-note" data-tone="error" role="alert">{history.error}</div>}
    <div className="stgw-history-layout"><div className="stgw-history-list" aria-label={tr("历史版本列表", "Versions")}>{history.loading ? <p className="stgw-muted" style={{ padding: 10, fontSize: 11 }}>{tr("正在读取历史…", "Loading history…")}</p> : !history.items?.length ? <p className="stgw-muted" style={{ padding: 10, fontSize: 11 }}>{tr("尚无历史版本", "No previous versions")}</p> : history.items.map(item => <button key={item.id} data-active={item.id === history.selectedId} aria-pressed={item.id === history.selectedId} onClick={() => onSelect(item.id)}><span>{readableDate(item.date)}</span><small>{Number.isFinite(item.bytes) ? `${(item.bytes / 1024).toFixed(1)} KB` : item.id}</small></button>)}</div><div className="stgw-history-preview">{history.previewLoading ? <p className="stgw-muted">{tr("正在读取所选版本…", "Loading selected version…")}</p> : history.preview != null ? <Markdown content={history.preview} path={history.path} workspaceId={workspaceId}/> : <Empty title={tr("预览历史版本", "Version preview")} icon="history">{tr("选择左侧版本，核对内容后再恢复。", "Choose a version on the left and review it before restoring.")}</Empty>}</div></div>
  </Dialog>;
}
