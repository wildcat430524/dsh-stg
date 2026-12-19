import { tr, isEnglish, uiLocale, bindLanguage } from './i18n.js';
import { useLanguage } from './use-language.js';
import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { normalizeMetadata, learningSessions, currentSessionId } from './model.js';
import { css } from './style.js';
import { applyNative } from './native.js';
import { RichEditor } from './editor/RichEditor.jsx';
import { createWorkbenchApi } from './api.js';
import { createTeacherArchiveController } from './teacher-sessions.js';
import { STG_PRESET } from './native-protocol.js';
import { ArchiveConfirm, archiveConfirmCSS } from './workbench/ArchiveConfirm.jsx';
import { Icon } from './workbench/Navigation.jsx';
import { motionCSS, tokensCSS } from './workbench/design-tokens.js';
import { archiveFailureMessage, archiveTitle } from './session-archive.js';
import 'katex/dist/katex.css';

const KEY = 'dsh-stg.v1';
const LEGACY_KEY = 'dsh-stg-learning.v1';
const APP_KEY = 'dsh-stg.app.v1';
const LEGACY_APP_KEY = 'dsh-stg-learning.app.v1';
const WORKSPACE_KEY = 'stg-learning.space.v2';
const STG_PROJECT = 'https://github.com/wildcat430524/STG-Desk';
const STEPS_PROJECT = 'https://github.com/wildcat430524/StepsToGreat';
const SKILL_PROJECT = 'https://github.com/wildcat430524/Steps2Great-skill';
const PLUGIN_PROJECT = 'https://github.com/wildcat430524/dsh-stg';
function ProjectLink({ href, children, ...props }) {
  // Keep host click handlers from treating an external link as an internal route.
  // The browser/Electron still performs the anchor's normal new-window action.
  return <a {...props} href={href} target="_blank" rel="noopener noreferrer" onClick={event => event.stopPropagation()}>{children}</a>;
}
function ProjectCard({ icon, name, role, description, href, children }) {
  return <article className="stgl-resource">
    <div className="stgl-resource-heading"><Icon name={icon}/><h2>{name}</h2><span>{role}</span></div>
    <p>{description}</p>
    <div className="stgl-resource-links">
      {children}
      <ProjectLink href={href} aria-label={name + tr(' 项目主页', ' project home')}>{tr('项目主页 ↗', 'Project home ↗')}</ProjectLink>
    </div>
  </article>;
}
function LearningProjects() {
  return <details className="stgl-projects">
    <summary>
      <Icon name="arrow" size={14}/>
      <strong>{tr('StepsToGreat 项目与下载', 'StepsToGreat projects and downloads')}</strong>
      <span>{tr('当前插件已内置导师 Skill', 'Tutoring Skill included with this plugin')}</span>
    </summary>
    <div className="stgl-resources">
      <ProjectCard icon="book" name="StepsToGreat" role={tr('学习文件夹', 'Study folder')} href={STEPS_PROJECT}
        description={tr('解压后用能读写文件的 AI 打开整个目录，按自己的目标开始学习。', 'Unzip the folder and open it in an AI client that can read and write local files.')}>
        <ProjectLink href={`${STEPS_PROJECT}/archive/refs/heads/main.zip`}>{tr('下载 StepsToGreat ZIP ↓', 'Download StepsToGreat ZIP ↓')}</ProjectLink>
      </ProjectCard>
      <ProjectCard icon="branch" name="Steps2Great-skill" role={tr('其他 AI 客户端', 'Other AI clients')} href={SKILL_PROJECT}
        description={tr('想在其他支持 Agent Skills 的客户端使用导师时，再单独安装。', 'Install separately to use the tutor in another client that supports Agent Skills.')}>
        <ProjectLink href={SKILL_PROJECT + tr('/blob/main/README.md#一行命令安装', '/blob/main/README.en.md#one-command-install')}>{tr('查看安装说明 ↗', 'Installation guide ↗')}</ProjectLink>
      </ProjectCard>
      <ProjectCard icon="chat" name="dsh-stg" role={tr('当前插件', 'This plugin')} href={PLUGIN_PROJECT}
        description={tr('在 DSH 里选中原文提问，逐题保存作答。请导师评估时，先核对请求再发送。', 'Ask about a passage in DSH and save each answer. Check the review request before sending it.')}>
        <ProjectLink href={`${PLUGIN_PROJECT}/releases/latest`}>{tr('查看插件版本 ↗', 'Latest release ↗')}</ProjectLink>
      </ProjectCard>
      <ProjectCard icon="panel" name="STG Desk" role={tr('Windows 工作台', 'Windows app')} href={STG_PROJECT}
        description={tr('保存后用桌面版打开同一文件夹。离线也能读课、答题、回看反馈。', 'Open the same folder on Windows to read lessons, answer questions and review saved feedback offline.')}>
        <ProjectLink href={`${STG_PROJECT}/releases/latest`}>{tr('下载 Windows 便携版 ↗', 'Download for Windows ↗')}</ProjectLink>
      </ProjectCard>
    </div>
  </details>;
}
function readMetadata() { try { return normalizeMetadata(JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY))); } catch { return normalizeMetadata(null); } }
function useSource(source) {
  const store = useMemo(() => ({ subscribe: f => source.subscribe(f), get: () => source.getSnapshot() }), [source]);
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
function BookIcon({ size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1m0-14c3-2 6-2 9-1v14c-3-1-6-1-9 1V6Z"/></svg>;
}
function SessionCard({ row, update, open, showPath, onArchive, archiving = false }) {
  const [course, setCourse] = useState(row.course);
  const d = new Date(row.updatedAt);
  const when = Number.isNaN(d.getTime()) || d.getTime() <= 0 ? '' : d.toLocaleDateString(uiLocale(), { month: 'short', day: 'numeric' });
  const title = archiveTitle({ ...row, label: row.title });
  return <article className={'stgl-card' + (row.current ? ' stgl-current' : '')}>
    <div className="stgl-card-top"><span className="stgl-card-meta">{row.current ? <span className="stgl-badge">{tr("当前对话", "Current session")}</span> : <time>{when || tr('尚未开始', "Not started")}</time>}</span><div className="stgl-card-actions"><button className={'stgl-pin ' + (row.pinned ? 'stgl-pinned' : '')} title={row.pinned?tr('取消置顶', "Unpin"):tr('置顶会话', "Pin session")} aria-label={`${row.pinned?tr('取消置顶', "Unpin"):tr('置顶', "Pin")}：${row.title}`} aria-pressed={row.pinned} onClick={() => update(row.id, { pinned: !row.pinned })}><svg width="15" height="15" viewBox="0 0 24 24" fill={row.pinned?'currentColor':'none'} stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/></svg></button><button className="stgl-archive" disabled={archiving} title={(isEnglish() ? `Archive “${title}” (recoverable)` : `移出“${title}”（可恢复）`)} aria-label={(isEnglish() ? `Archive session: ${title}` : `移出对话：${title}`)} onClick={() => onArchive?.(row)}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13"/></svg></button></div></div>
    <h2 title={row.title}>{row.title}</h2>{showPath&&<div className="stgl-path" title={row.cwd}>{row.cwd}</div>}
    <div className="stgl-fields"><label><span>{tr("关联课程", "Course")}</span><input aria-label={(isEnglish() ? `Course for ${row.title}` : `${row.title}的课程`)} placeholder={tr("填写课程名称", "Enter a course name")} value={course} maxLength={200} onChange={e => {setCourse(e.target.value);update(row.id,{course:e.target.value});}}/></label><label><span>{tr("学习标记", "Status")}</span><select aria-label={(isEnglish() ? `Status for ${row.title}` : `${row.title}的学习标记`)} value={row.stage} onChange={e => update(row.id, {stage: e.target.value})}><option value="learning">{tr("学习中", "Learning")}</option><option value="review">{tr("待复习", "To review")}</option><option value="done">{tr("已结束", "Completed")}</option></select></label></div>
    <div className="stgl-card-bottom"><span className="stgl-stage"><i aria-hidden="true"/>{({learning:tr('学习中', "Learning"),review:tr('待复习', "To review"),done:tr('已结束', "Completed")})[row.stage]}</span><button onClick={() => open(row.id)}>{tr("继续对话", "Continue")} <span aria-hidden="true">↗</span></button></div>
  </article>;
}
export function LearningPanel({ services }) {
  useLanguage();
  const sessions = useSource(services.sessions.list), workspaces = useSource(services.workspaces.list);
  const [learningIds, setLearningIds] = useState([]);
  useEffect(() => {
    const abort = new AbortController();
    services.api.library({}, { signal: abort.signal }).then(result => { if (!abort.signal.aborted) setLearningIds((result.items || []).map(w => w.workspaceId)); }).catch(error => { if (!abort.signal.aborted) { setLearningIds([]); setNotice(error.message); } });
    return () => abort.abort();
  }, [services, workspaces.items]);
  const [metadata, setMetadata] = useState(readMetadata), [selected, setSelected] = useState(() => { try { return localStorage.getItem(WORKSPACE_KEY) || ''; } catch { return ''; } }), [query, setQuery] = useState('');
  const [notice, setNotice] = useState(''), [busy, setBusy] = useState(false), [app, setApp] = useState(() => { try { return localStorage.getItem(APP_KEY) ?? localStorage.getItem(LEGACY_APP_KEY) ?? ''; } catch { return ''; } });
  const [stageFilter,setStageFilter]=useState('all'),[pinnedOnly,setPinnedOnly]=useState(false),[showCollab,setShowCollab]=useState(false);
  const metadataRef = useRef(metadata);
  metadataRef.current = metadata;
  const items = (workspaces.items || []).filter(w => learningIds.includes(w.workspaceId)), enabled = items;
  const currentWorkspace = items.find(w => w.sessionIds?.includes(currentSessionId(sessions)));
  const targetId = items.some(w => w.workspaceId === selected) ? selected : '';
  function selectWorkspace(id) { setSelected(id); try { localStorage.setItem(WORKSPACE_KEY,id); } catch { setNotice(tr('工作区选择未保存。', "Couldn’t save your space selection.")); } }
  const workspace = items.find(w => w.workspaceId === targetId);
  const visible = targetId === '*' ? enabled : workspace ? [workspace] : [];
  const allRows = [...new Map(visible.flatMap(w => learningSessions({sessions,workspaces,workspaceId:w.workspaceId,metadata,query})).map(r=>[r.id,r])).values()].sort((a,b)=>Number(b.pinned)-Number(a.pinned)||(b.updatedAt??-Infinity)-(a.updatedAt??-Infinity));
  const rows=allRows.filter(r=>(stageFilter==='all'||r.stage===stageFilter)&&(!pinnedOnly||r.pinned));
  // The manager lists the same teacher conversations as the switcher and uses
  // the same recoverable archive; it never deletes a transcript permanently.
  // Each row is archived against the space that actually owns it, so the "all
  // spaces" filter cannot hand a row to the wrong workspace's coordinator.
  const ownerOf = useMemo(() => {
    const map = new Map();
    for (const space of visible) for (const row of learningSessions({ sessions, workspaces, workspaceId: space.workspaceId, metadata })) if (!map.has(row.id)) map.set(row.id, space.workspaceId);
    return map;
  }, [sessions, workspaces, visible, metadata]);
  const archivedRows = [...new Map(visible.flatMap(w => learningSessions({sessions,workspaces,workspaceId:w.workspaceId,metadata,query,archivedOnly:true})).map(r=>[r.id,r])).values()].sort((a,b)=>(b.updatedAt??-Infinity)-(a.updatedAt??-Infinity));
  const [archiveState, setArchiveState] = useState({ request: null, busy: false, error: '', status: '' });
  const [showArchived, setShowArchived] = useState(false);
  const rowsRef = useRef(allRows); rowsRef.current = allRows;
  // The controller outlives renders, so the row→space lookup must be a ref that
  // always holds this render's answer instead of the map captured on mount.
  const ownerRef = useRef(ownerOf); ownerRef.current = ownerOf;
  const archive = useRef(null);
  if (!archive.current) archive.current = createTeacherArchiveController({
    archiveSession: request => services.archive({ ...request, knownSessionIds: rowsRef.current.map(row => row.id) }),
    restoreSession: request => services.restore(request),
    getWorkspaceId: row => ownerRef.current.get(row?.id) || '',
    onChange: patch => setArchiveState(current => ({ ...current, ...patch })),
  });
  function commit(next) {
    const value = normalizeMetadata(next);
    try { localStorage.setItem(KEY, JSON.stringify(value)); metadataRef.current=value;setMetadata(value); setNotice(''); }
    catch { setNotice(tr('学习标记未保存：本地存储不可用。原会话和学习文档未受影响。', "Storage unavailable. Status was not saved. Your session and documents are unchanged.")); }
  }
  function update(id, patch) { const previous=metadataRef.current;commit({...previous,sessions:{...previous.sessions,[id]:{...previous.sessions[id],...patch}}}); }
  async function action(fn) { if (busy) return; setBusy(true); setNotice(''); try { await fn(); } catch (e) { setNotice(e?.message || tr('操作未完成，请重试。', "Couldn’t complete the action. Please try again.")); } finally { setBusy(false); } }
  function open(id) { action(() => services.uiWorkspace.openSession(id)); }
  async function create() {
    if (!workspace) return;
    await action(async () => {
      const result = await services.sessions.create({workspaceId:workspace.workspaceId,agentPreset:'stg-learning-mentor'});
      if(result?.ok===false)throw Error(result.error?.message||tr('无法创建会话。', "Couldn’t create a session."));
      const id = typeof result==='string'?result:result?.value?.sessionId||result?.sessionId;
      if(!id)throw Error(tr('宿主没有返回有效的会话。', "DSH did not return a valid session."));
      update(id,{course:'',stage:'learning',pinned:false});
      services.uiWorkspace.openSession(id);
    });
  }
  async function launch() {
    await action(async () => {
      const file = app.trim();
      if (!file || !/\.exe$/i.test(file)) throw Error(tr('请先填写 STG Desk 的完整 exe 路径。', "Enter the full path to STG Desk.exe first."));
      const result = await services.remote.session.openWorkspacePath({path:file});
      if (!result.ok) throw Error(result.error.message);
    });
  }
  useEffect(() => {
    const listener = e => { if(e.key === KEY || e.key === LEGACY_KEY) setMetadata(readMetadata()); };
    window.addEventListener('storage',listener); return () => window.removeEventListener('storage',listener);
  }, []);
  if (sessions.phase !== 'ready' || workspaces.phase !== 'ready') return <div className="stgl-page"><div className="stgl-loading">{tr("正在读取 DSH 工作区与会话…", "Loading spaces and sessions…")}</div><button onClick={()=>services.layout.selectPanel(null)}>{tr("返回对话", "Back to chat")}</button></div>;
  return <section className="stgl-page" aria-label={tr("STG 学习管理", "STG learning manager")}><div className="stgl-inner">
    <header className="stgl-heading"><div><div className="stgl-eyebrow"><BookIcon size={15}/> STG LEARNING</div><h1>{tr("学习会话", "Sessions")}</h1><p className="stgl-subtitle">{tr("整理课程与对话，从上次的进度继续。", "Organize your courses and pick up where you left off.")}</p></div><div className="stgl-heading-actions"><ProjectLink className="stgl-download" href={STG_PROJECT} title={tr("打开 STG Desk 项目主页，查看介绍和下载", "View STG Desk and downloads")}>{tr("STG Desk 项目 ↗", "STG Desk ↗")}</ProjectLink><button aria-expanded={showCollab} aria-controls="stgl-collab" onClick={()=>setShowCollab(!showCollab)}>{tr("STG 协作 ↗", "STG tools ↗")}</button><button onClick={()=>services.layout.selectPanel(null)}>{tr("返回对话", "Back to chat")}</button></div></header>
    {notice && <div role="status" className="stgl-notice">{notice}</div>}
    <LearningProjects/>
    {showCollab&&<section id="stgl-collab" className="stgl-config"><h2>{tr("与 STG Desk 一起学习", "Learn with STG Desk")}</h2><p>{tr("在 STG 中导入相同文件夹并选择同一个 DSH 会话，即可继续同步对话。", "Import the same folder and select the same DSH session in STG Desk to continue your conversation.")}</p><label className="stgl-time" htmlFor="stgl-app">{tr("STG Desk 应用路径（可选）", "STG Desk path (optional)")}</label><div className="stgl-toolbar"><input id="stgl-app" placeholder={tr("STG Desk.exe 的完整路径", "Full path to STG Desk.exe")} value={app} onChange={e=>setApp(e.target.value)} onBlur={()=>{try{localStorage.setItem(APP_KEY,app.trim());}catch{setNotice(tr('应用路径未保存。', "Couldn’t save the app path."));}}}/><button disabled={busy||!app.trim()} onClick={launch}>{tr("打开 STG Desk ↗", "Open STG Desk ↗")}</button></div></section>}
    <section className="stgl-controls" aria-label={tr("会话筛选", "Session filters")}><div className="stgl-toolbar"><span className="stgl-workspace-label">{workspace?.title || tr('请先打开一个学习空间', "Open a learning space first")}</span><button onClick={()=>services.layout.selectPanel('stg-learning')}>{tr("返回学习工作台", "Back to Learn")}</button><input className="stgl-search" aria-label={tr("搜索学习会话", "Search sessions")} placeholder={tr("搜索会话或课程…", "Search sessions or courses…")} value={query} onChange={e=>setQuery(e.target.value)}/><button className="stgl-primary" disabled={busy||!workspace} onClick={create}>{tr("＋ 新会话", "＋ New session")}</button></div>
    {workspace&&<div className="stgl-workspace-meta"><span className="stgl-time" title={workspace.path}>{workspace.path}</span><span>{tr("StepsToGreat 学习空间", "StepsToGreat learning spaces")}</span></div>}</section>
    <div className="stgl-filterbar"><div className="stgl-tabs" role="group" aria-label={tr("学习标记筛选", "Filter by status")}>{[['all',tr('全部', "All")],['learning',tr('学习中', "Learning")],['review',tr('待复习', "To review")],['done',tr('已结束', "Completed")]].map(([id,label])=><button key={id} aria-pressed={stageFilter===id} className={stageFilter===id?'active':''} onClick={()=>setStageFilter(id)}>{label}<span>{allRows.filter(r=>id==='all'||r.stage===id).length}</span></button>)}</div><button className={'stgl-only-pin'+(pinnedOnly?' active':'')} aria-pressed={pinnedOnly} onClick={()=>setPinnedOnly(!pinnedOnly)}>{tr("只看置顶", "Pinned only")}</button></div>
    <div className="stgl-count" aria-live="polite">{rows.length} {tr("个会话", rows.length === 1 ? "session" : "sessions")}{query?tr(' · 搜索结果', " · Search results"):''}<span>{tr("置顶优先 · 最近活跃", "Pinned first · Recent activity")}</span></div>
    {archiveState.error && <div role="alert" className="stgl-notice stgl-notice-error">{archiveState.error}</div>}
    {archiveState.status && !archiveState.error && <div role="status" className="stgl-notice">{archiveState.status}</div>}
    {rows.length?<div className="stgl-grid">{rows.map(row=><SessionCard key={row.id} row={row} update={update} open={open} showPath={targetId==='*'} onArchive={()=>archive.current.ask({id:row.id,label:row.title,workspaceId:ownerOf.get(row.id)})} archiving={archiveState.busy}/>)}</div>:<div className="stgl-empty"><BookIcon size={28}/><h2>{query||stageFilter!=='all'||pinnedOnly?tr('没有符合条件的会话', "No matching sessions"):items.length?tr('开始一段新的学习', "Start learning"):tr('先添加学习工作区', "Add a learning space")}</h2><p>{query||stageFilter!=='all'||pinnedOnly?tr('试试其他关键词，或调整上方筛选。', "Try another search or change the filters."):items.length?tr('在这个工作区新建会话，记录课程中的问题和想法。', "Start a session here to keep your course questions and ideas together."):tr('在 DSH 左侧添加你的学习文件夹，再回到这里。', "Add your learning folder in the DSH sidebar, then come back here.")}</p>{workspace&&!query&&stageFilter==='all'&&!pinnedOnly&&<button disabled={busy} onClick={create}>{tr("＋ 新学习会话", "＋ New session")}</button>}</div>}
    <section className="stgl-archived" aria-label={tr("已移出的会话", "Archived sessions")}>
      <button className="stgl-archived-toggle" aria-expanded={showArchived} onClick={()=>setShowArchived(!showArchived)}>{tr("已移出", "Archived")}{archivedRows.length?`（${archivedRows.length}）`:''}<span>{tr("移出的对话仍保留，可在这里恢复；本机 DSH 没有永久删除接口。", "Restore archived sessions here. This DSH version keeps the original conversations.")}</span></button>
      {showArchived&&(!archivedRows.length?<p className="stgl-archived-empty" role="status">{tr("没有已移出的对话。移出后可在这里恢复。", "No archived sessions. You can restore them here after archiving.")}</p>:<ul className="stgl-archived-list">{archivedRows.map(row=><li key={row.id}><span title={row.title}>{row.title}</span><button disabled={archiveState.busy} onClick={()=>{void archive.current.restore({id:row.id,label:row.title,workspaceId:ownerOf.get(row.id)});}}>{tr("恢复", "Restore")}</button></li>)}</ul>)}
    </section>
    <p className="stgl-note">{tr("课程和阶段仅用于个人整理，不修改学习档案。", "Course and status labels are for organization only. They leave your learning profile unchanged.")}</p>
  </div>
  {archiveState.request && <ArchiveConfirm request={archiveState.request} busy={archiveState.busy} error={archiveState.error} onCancel={()=>archive.current.cancel()} onConfirm={()=>{void archive.current.confirm();}}/>}
  </section>;
}
export const inject = ['locale','slots','sessions','workspaces','uiWorkspace','layout','remote','uiSession','conversation'];
export function apply(ctx) {
  ctx.effect(() => bindLanguage(ctx.locale), 'stg-learning: language');
  const handoff = applyNative(ctx,{renderDocumentEditor:props=><RichEditor {...props}/>,onManageSessions:()=>ctx.layout.selectPanel('stg-learning-sessions')});
  ctx.effect(() => { const style=document.createElement('style');style.dataset.plugin='dsh-stg';style.textContent=tokensCSS+motionCSS+css+archiveConfirmCSS;document.head.append(style);return()=>style.remove(); },'stg-learning: scoped styles');
  const services={api:createWorkbenchApi(),sessions:ctx.sessions,workspaces:ctx.workspaces,uiWorkspace:ctx.uiWorkspace,layout:ctx.layout,remote:ctx.remote,archive:handoff.archive,restore:handoff.restore};
  ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key:'stg-learning-sessions',inject:()=>({services})},LearningPanel));
}
