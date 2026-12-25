import { language, tr, isEnglish } from '../i18n.js';
import { experienceCSS } from './experience-style.js';
import { PaletteSwitch, studioThemeCSS, useStudioPalette } from './studio-theme.js';
import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Navigation.jsx';
import { workbenchCSS } from './style.js';
import { operationId } from './model.js';
import { NewLearningWizard } from './NewLearningWizard.jsx';
import { UpdateButton } from './UpdateButton.jsx';

// Keep this distinct from the host panel selection. Back to spaces clears that
// selection, but should still let the learner resume the same folder.
export const RECENT_SPACE = 'stg-learning.recent.v1';

function SpaceRow({ item, recent, open, busy, onOpen, onTransfer }) {
  return <div className="stgw-space-row" data-recent={recent || undefined}>
    <div className="stgw-space-actions">
      <button className="stgw-learning-space" title={item.path} disabled={busy} onClick={() => onOpen(item.workspaceId)}>
        <Icon name={recent ? 'book' : 'folder'} size={recent ? 22 : 17}/>
        <span><strong>{item.title}</strong>{!open && <small>{item.path}</small>}</span>
        {recent && <b>{tr('继续学习', 'Resume')}</b>}<Icon name="arrow" size={14}/>
      </button>
      {item.path && <button className="stgw-transfer-toggle" aria-expanded={open} aria-label={tr('换工具续学', 'Continue elsewhere') + ' · ' + item.title} onClick={onTransfer}>
        {tr('换工具续学', 'Continue elsewhere')}<Icon name="arrow" size={12}/>
      </button>}
    </div>
    {open && <TransferGuide key={language()} item={item}/>}
  </div>;
}

export const learningLibraryCSS = `
.stgw-library{overflow:auto;display:block!important;height:100%;min-height:0}.stgw-library-inner{width:min(840px,100%);margin:auto;padding:54px 36px 30px}.stgw-library-top{display:flex;align-items:center;justify-content:space-between;gap:16px}.stgw-library-brand{display:flex;align-items:center;gap:9px;color:var(--stgw-accent);font-size:12px;letter-spacing:.08em}.stgw-library h1{font-size:30px;font-weight:550;letter-spacing:-.03em;margin:28px 0 12px}.stgw-library-intro{font-size:13px;line-height:1.9;color:var(--stgw-muted);margin:0 0 30px;max-width:560px}.stgw-library-options{display:grid;grid-template-columns:1fr 1fr;gap:18px}.stgw-library-card{border:1px solid var(--stgw-line);border-radius:14px;padding:26px;display:flex;flex-direction:column;align-items:flex-start;gap:16px;background:var(--stgw-bg)}.stgw-library-card:first-child{border-color:color-mix(in srgb,var(--stgw-accent) 32%,var(--stgw-line));background:linear-gradient(140deg,var(--stgw-active),var(--stgw-bg) 80%)}.stgw-library-symbol{width:42px;height:42px;border:1px solid var(--stgw-line);border-radius:12px;display:grid;place-items:center;color:var(--stgw-accent);background:var(--stgw-bg)}.stgw-library-card h2{font-size:18px;font-weight:550;margin:0}.stgw-library-card p{font-size:12px;color:var(--stgw-muted);line-height:1.85;margin:0;flex:1}.stgw-library-card button{margin-top:3px}.stgw-library-create{margin:20px 0 0;padding:22px;border:1px solid var(--stgw-line);border-radius:12px;background:var(--stgw-soft)}.stgw-library-create label{font-size:12px;display:block;margin-bottom:9px}.stgw-library-create input{width:min(100%,400px);border:1px solid var(--stgw-line);border-radius:7px;padding:10px 12px;background:var(--stgw-bg);color:var(--stgw-ink);font:inherit;font-size:13px}.stgw-library-create p{font-size:12px;color:var(--stgw-muted);line-height:1.8}.stgw-library-form-actions{display:flex;gap:8px;flex-wrap:wrap}.stgw-library-notice{font-size:12px;line-height:1.8;padding:13px 16px;border:1px solid var(--stgw-line);border-radius:9px;margin:20px 0;overflow-wrap:anywhere}.stgw-library-notice[data-error=true]{color:var(--stgw-danger)}.stgw-library-recent{margin-top:35px}.stgw-library-section-title{display:flex;align-items:center;justify-content:space-between;gap:10px}.stgw-library-section-title h2{font-size:13px;font-weight:550}.stgw-library-recent-list{border-top:1px solid var(--stgw-line);margin-top:10px}.stgw-root .stgw-learning-space{display:flex;align-items:center;gap:14px;width:100%;padding:17px 2px;border-bottom:1px solid var(--stgw-line);border-radius:0;text-align:left;white-space:normal}.stgw-learning-space>span{min-width:0;flex:1}.stgw-learning-space strong{display:block;font-size:13px;font-weight:500}.stgw-learning-space small{display:block;overflow-wrap:anywhere;font-size:11px;color:var(--stgw-faint);margin-top:5px}.stgw-library-footnote{font-size:11px;color:var(--stgw-faint);line-height:1.9;margin-top:28px}.stgw-space-title{font-size:12px;min-width:0;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.stgw-start-guide{margin:15px 28px 0;padding:17px 20px;border:1px solid var(--stgw-line);border-radius:10px;background:var(--stgw-active);font-size:12px;line-height:1.85}.stgw-start-guide strong{display:block;margin-bottom:5px;font-weight:550}.stgw-start-guide p{margin:0 0 10px;color:var(--stgw-muted)}.stgw-start-guide button{border:1px solid var(--stgw-line)}
@media(max-width:650px){.stgw-library-inner{padding:28px 20px}.stgw-library h1{font-size:25px}.stgw-library-options{grid-template-columns:1fr}.stgw-library-card{padding:21px;gap:12px}.stgw-space-title{max-width:120px}.stgw-start-guide{margin:12px 14px 0;padding:14px}.stgw-library-top{flex-wrap:wrap}}
`;

const transferCSS = `
.stgw-space-row+.stgw-space-row{border-top:1px solid var(--stg-hair-subtle)}
.stgw-space-actions{display:flex;align-items:center;gap:8px}
.stgw-root .stgw-space-actions .stgw-learning-space{min-width:0;flex:1;overflow-wrap:anywhere;white-space:normal}
.stgw-root .stgw-library-card button{min-width:0;max-width:100%;white-space:normal}
.stgw-space-actions .stgw-learning-space small{color:var(--stg-ink-muted)}
.stgw-root .stgw-space-actions .stgw-transfer-toggle{font-size:12px;color:var(--stg-accent-text)}
.stgw-transfer-toggle[aria-expanded=true] svg{transform:rotate(90deg)}
.stgw-transfer{margin:0 12px 18px 20px;padding:3px 0 0 22px;border-left:2px solid var(--stg-hair);font-size:13px;line-height:1.65;overflow-wrap:anywhere;color:var(--stg-ink)}
.stgw-transfer p{margin:0 0 10px;max-width:72ch}
.stgw-transfer-row{display:flex;align-items:center;gap:14px;justify-content:space-between;margin:0 0 14px}
.stgw-transfer-text{flex:1;min-width:0;white-space:pre-wrap;user-select:text}
.stgw-transfer-row code{font:12px/1.65 var(--stg-font-mono);color:var(--stg-ink)}
.stgw-transfer-row:last-of-type{padding:12px 14px;background:var(--stg-s1);border-radius:var(--stg-r-inner)}
.stgw-transfer .stgw-outline-button{flex:none;font-size:12px}
.stgw-transfer .stgw-transfer-note{color:var(--stg-ink-muted);font-size:12px}
.stgw-transfer [role=status]:not(:empty){color:var(--stg-accent-text);font-size:12px}
@media(max-width:580px){
  .stgw-space-actions{align-items:stretch;flex-direction:column;gap:0}
  .stgw-space-actions .stgw-transfer-toggle{align-self:flex-start;margin:-6px 0 8px 34px}
  .stgw-transfer{padding-left:14px;margin-right:0}
  .stgw-transfer-row{flex-direction:column;align-items:flex-start;gap:8px}
}
`;

function TransferGuide({ item }) {
  const [message, setMessage] = useState('');
  const [copying, setCopying] = useState(false);
  const standalone = item.mode === 'standalone';
  // Use a fixed prompt. Neither the absolute path nor learner content should
  // be pasted into an AI conversation when copying the handoff instructions.
  const prompt = (standalone
    ? tr('请先读本目录的 AGENTS.md。', 'Read AGENTS.en.md or AGENTS.md in this folder first. ')
    : tr('请用 steps2great-skill 继续学习，沿用当前目录。', 'Use steps2great-skill in this existing folder. '))
    + tr('根据「我的学习/00-学习档案.md」的交接状态，核对当前轮的题目和已保存的作答。告诉我上次停在哪里、下一步做什么。先别批改或改动文件。', 'Check the handoff in 我的学习/00-学习档案.md against the current questions and saved answers. Tell me where I left off and what to do next. Please wait before grading or editing files.');
  async function copy(text, success) {
    setCopying(true);
    setMessage('');
    try {
      await navigator.clipboard.writeText(text);
      setMessage(success);
    } catch {
      setMessage(tr('无法使用剪贴板，请选中上方文字手动复制。', 'Clipboard unavailable. Select the text above and copy it manually.'));
    } finally { setCopying(false); }
  }
  return <div className="stgw-transfer">
    <p>{tr('先保存作答，再用 STG Desk 或其他 AI 客户端打开这个文件夹。', 'Save your answers, then open this folder in STG Desk or another AI client.')}</p>
    <div className="stgw-transfer-row">
      <code className="stgw-transfer-text">{item.path}</code>
      <button className="stgw-outline-button" disabled={copying} onClick={() => copy(item.path, tr('已复制文件夹路径。', 'Folder path copied.'))}>{tr('复制路径', 'Copy path')}</button>
    </div>
    <p>{standalone
      ? tr('独立项目自带导师协议。在能读写本地文件的 AI 客户端里发送下面这段话。', 'This standalone project includes tutor instructions. Send this message in an AI client with local file access.')
      : tr('这是轻量目录。换 AI 客户端时，先确认已安装 Steps2Great-skill，再发送下面这段话。', 'This is a lightweight folder. Make sure Steps2Great-skill is installed in the new AI client before sending this message.')}</p>
    <div className="stgw-transfer-row">
      <span className="stgw-transfer-text">{prompt}</span>
      <button className="stgw-outline-button" disabled={copying} onClick={() => copy(prompt, tr('已复制续学提示。', 'Resume prompt copied.'))}>{tr('复制续学提示', 'Copy prompt')}</button>
    </div>
    <p className="stgw-transfer-note">{tr('其他工具只能读取已保存的文件。聊天记录和未保存的草稿不会同步。', 'Only saved files carry over. Chats and unsaved drafts stay in the original app.')}</p>
    <span role="status">{message}</span>
  </div>;
}

/** Only server-recognized learning roots appear here. No generic workspace picker. */
export function LearningLibrary({ api, items = [], loading, error, onReload, onOpen, onReady, onBack }) {
  useStudioPalette();
  const [transferId, setTransferId] = useState(null);
  const [lastId] = useState(() => { try { return localStorage.getItem(RECENT_SPACE); } catch { return null; } });
  const [query, setQuery] = useState('');
  const term = query.trim().toLocaleLowerCase();
  const recent = items.find(item => item.workspaceId === lastId);
  const searchable = items.length > 3 || !!query;
  const others = items.filter(item => item !== recent && (!term || [item.title, item.path].some(value => value?.toLocaleLowerCase().includes(term))));
  const newButton = useRef(null);
  const row = item => <SpaceRow key={item.workspaceId} item={item} recent={item === recent} open={transferId === item.workspaceId}
    busy={!!busy} onOpen={onOpen} onTransfer={() => setTransferId(prev => prev === item.workspaceId ? null : item.workspaceId)}/>;
  const [creating, setCreating] = useState(false), [busy, setBusy] = useState(''), [notice, setNotice] = useState(''), [failure, setFailure] = useState('');
  const pending = useRef(false), mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  async function run(kind) {
    if (pending.current) return;
    pending.current = true; setBusy(kind); setNotice(''); setFailure('');
    try {
      const result = await api.importLearning({ operationId: operationId() });
      if (!mounted.current) return;
      if (result.cancelled) setNotice(tr('已取消，未创建或导入任何学习文件夹。', "Cancelled. No folder was created or imported."));
      else onReady(result.workspace);
    } catch (error) {
      // Hosts without an OS folder dialog (DSH in a browser) still register
      // folders through the sidebar's own browse dialog; say how, not just "retry".
      const route = error?.code === 'PICKER_UNAVAILABLE' ? tr('也可以用左侧边栏的「添加工作区」（英文界面为 Add workspace）选中这个学习文件夹，再点下方「刷新」。', "You can also use Add workspace in the sidebar to select the folder, then click Refresh below.") : '';
      if (mounted.current) setFailure(`${error.message || tr('操作未完成，请重试。', "Couldn’t complete the action. Please try again.")}${route}${error.details?.createdPath ? (isEnglish() ? ` Kept: ${error.details.createdPath}` : ` 已保留：${error.details.createdPath}`) : ''}`);
    } finally { pending.current = false; if (mounted.current) setBusy(''); }
  }
  if (creating) return <NewLearningWizard api={api} onCancel={() => { setCreating(false); requestAnimationFrame(() => newButton.current?.focus()); }} onReady={onReady}/>;
  return <section className="stgw-root stgw-library" lang={language()} aria-label={tr("StepsToGreat 学习空间", "StepsToGreat learning spaces")} aria-busy={!!busy}>
    <style>{workbenchCSS}{learningLibraryCSS}{experienceCSS}{studioThemeCSS}{transferCSS}</style>
    <div className="stgw-library-inner" data-returning={!!recent}>
      <div className="stgw-library-top"><div className="stgw-library-brand"><span className="stgj-brand-mark" aria-hidden="true"><Icon name="book" size={16}/></span> StepsToGreat</div><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><UpdateButton api={api}/><PaletteSwitch compact/>{onBack && <button onClick={onBack}>{tr("返回 DSH 对话", "Back to DSH")} <Icon name="back" size={14}/></button>}</div></div>
      <h1>{recent ? tr('接着上次学', 'Pick up where you left off') : tr("今天想学什么？", "What would you like to learn?")}</h1>
      {recent ? row(recent) : <p className="stgw-library-intro">{tr('每个学习空间都是一个本地文件夹，讲义、作答和反馈都放在一起。', 'A learning space keeps your lessons, answers and feedback in one local folder.')}</p>}
      <div className="stgw-library-options" aria-label={tr("开始学习的两种方式", "Ways to start")}>
        <article className="stgw-library-card">
          <button ref={newButton} disabled={!!busy} onClick={() => { setCreating(true); setFailure(''); setNotice(''); }}>
            <Icon name="edit" size={18}/>{tr("新学习", "New learning space")}<Icon name="arrow" size={14}/>
          </button>
          <p>{tr('新建文件夹，和导师商量从哪里开始。', 'Create a folder and choose a starting point with your tutor.')}</p>
        </article>
        <article className="stgw-library-card">
          <button aria-label={tr('导入已有 StepsToGreat 文件夹', 'Import a StepsToGreat folder')} disabled={!!busy} onClick={() => run('import')}>
            <Icon name="folder" size={18}/>{busy === 'import' ? tr('等待选择文件夹…', 'Choosing folder…') : tr('导入已有', 'Import existing')}<Icon name="arrow" size={14}/>
          </button>
          <p>{tr('选中包含「我的学习」的文件夹，原文件留在原处。', 'Open the folder containing 我的学习. Your files stay in place.')}</p>
        </article>
      </div>
      {(busy || notice || failure || error) && <div className="stgw-library-notice" data-error={!!(failure || error)} role={failure || error ? 'alert' : 'status'}>{failure || error || notice || (busy === 'create' ? tr('请在系统窗口选择父文件夹，随后将初始化完整学习框架。', "Choose the parent folder in the system dialog. Your learning space will be created there.") : tr('请在系统窗口选择已有学习文件夹的根目录。', "Select the root of your existing learning folder."))}</div>}
      <section className="stgw-library-recent" aria-label={tr("我的学习空间", "My learning spaces")}>
        <div className="stgw-library-section-title">
          <h2>{recent ? tr('其他学习空间', 'Other spaces') : tr("我的学习空间", "My learning spaces")}</h2>
          {searchable && <label className="stgw-space-search">
            <Icon name="search" size={15}/>
            <input type="search" aria-label={tr('搜索下方学习空间', 'Search spaces below')} value={query}
              onChange={event => setQuery(event.target.value)} placeholder={tr('名称或路径', 'Name or path')}/>
          </label>}
          <button disabled={loading || !!busy} onClick={onReload}><Icon name="refresh" size={13}/>{tr("刷新", "Refresh")}</button>
        </div>
        {loading && <p className="stgw-library-footnote" role="status">{tr("正在识别学习空间…", "Finding learning spaces…")}</p>}
        {!!others.length && <div className="stgw-library-recent-list">{others.map(row)}</div>}
        {!loading && !others.length && <p className="stgw-library-footnote" role="status">{term
          ? tr('没有匹配的文件夹。', 'No matching folders.')
          : recent ? tr('这里会列出你新建或导入的其他文件夹。', 'Other folders you create or import will appear here.')
          : tr('还没有学习空间。先新建一个，或打开已有的文件夹。', 'Create a learning space or open an existing folder to begin.')}
          {term && <button onClick={() => setQuery('')}>{tr('清空搜索', 'Clear search')}</button>}
        </p>}
      </section>
    </div>
  </section>;
}
