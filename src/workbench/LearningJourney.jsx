import { language, tr } from '../i18n.js';
import { experienceCSS } from './experience-style.js';
import { PaletteSwitch, studioThemeCSS, useStudioPalette } from './studio-theme.js';
import React, { useEffect, useRef, useState } from 'react';
import { Workbench } from './Workbench.jsx';
import { UpdateButton } from './UpdateButton.jsx';
import { RECENT_SPACE } from './LearningLibrary.jsx';
import { Icon } from './Navigation.jsx';
import { deriveJourney, deriveOpeningPlan, normalizeSetup, readSetup, saveSetup, shouldEnterWorkbench } from './journey-model.js';
import { journeyCSS } from './journey-style.js';

function storage() { try { return globalThis.localStorage; } catch { return null; } }

const paneKey = id => `stg-learning.pane.v1:${id}`;
function readPane(id) { try { return storage()?.getItem(paneKey(id)) === 'documents' ? 'documents' : 'conversation'; } catch { return 'conversation'; } }

/** The guide opens DSH's own main conversation; documents never contain a chat pane. */
export function LearningJourney({ api, workspace, workspaces, modelsRevision = 0, mentor = {}, onOpenLibrary, onBack, onManageSessions, onOpenSession, renderDocumentEditor }) {
  useStudioPalette();
  const [pane, setPane] = useState(() => readPane(workspace.workspaceId)), [openedDocuments, setOpenedDocuments] = useState(() => readPane(workspace.workspaceId) === 'documents');
  const [overview, setOverview] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState('');
  const [loadError, setLoadError] = useState(''), [reload, setReload] = useState(0);
  const [setup, setSetup] = useState(() => readSetup(storage(), workspace.workspaceId));
  const mounted = useRef(true);
  const unsaved = useRef(null);
  const journey = deriveJourney(overview);
  useEffect(() => {
    if (overview && workspace.workspaceId) {
      try { storage()?.setItem(RECENT_SPACE, workspace.workspaceId); } catch { /* Optional sort hint. */ }
    }
  }, [!!overview, workspace.workspaceId]);
  const hasCourse = Boolean(journey.course);
  const startedState = mentor.isStarted ? mentor.isStarted(journey.savedSessionId) : false;
  const checkingStarted = !hasCourse && startedState === null;
  const hasStartedSession = startedState === true;
  const directWorkbench = hasCourse || hasStartedSession;
  const showDocuments = shouldEnterWorkbench({ journey, hasStartedSession, pane });
  const preferredSessionId = !hasCourse && hasStartedSession && mentor.preferredSessionId
    ? mentor.preferredSessionId(journey.savedSessionId)
    : '';
  const teacherStarted = useRef(false);
  useEffect(() => {
    // A workspace can already list past sessions while the course is still
    // loading. Let the course binding win, even if its draft has no sent turn.
    if (loading || !overview || startedState === null) return;
    if (!directWorkbench) { teacherStarted.current = false; return; }
    if (teacherStarted.current || !mentor.onConnect) return;
    teacherStarted.current = true;
    // Opening the native companion creates/reuses a Session, never sends a turn.
    Promise.resolve(mentor.onConnect({
      course: journey.course,
      ...(preferredSessionId ? { sessionId: preferredSessionId } : {}),
    })).catch(failure => { if (mounted.current) setError(failure.message); });
  }, [loading, overview, startedState, directWorkbench, journey.course, preferredSessionId, mentor.onConnect]);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    const abort = new AbortController(); let pending = false;
    const refresh = async () => {
      if (pending || abort.signal.aborted) return;
      pending = true;
      try { const result = await api.workspace({ workspaceId: workspace.workspaceId }, { signal: abort.signal }); if (!abort.signal.aborted) { setOverview(result); setLoadError(''); } }
      catch (failure) { if (!abort.signal.aborted) setLoadError(failure.message); }
      finally { pending = false; if (!abort.signal.aborted) setLoading(false); }
    };
    void refresh(); const timer = setInterval(() => { if (document.visibilityState === 'visible') void refresh(); }, 15000);
    return () => { abort.abort(); clearInterval(timer); };
  }, [api, workspace.workspaceId, reload]);
  function choosePane(next) { if (next === 'documents') setOpenedDocuments(true); setPane(next); try { storage()?.setItem(paneKey(workspace.workspaceId), next); } catch { /* Optional navigation memory. */ } }
  function updateSetup(patch) { const next = normalizeSetup({ ...setup, ...patch }); setSetup(next); saveSetup(storage(), workspace.workspaceId, next); }
  async function ask(request) {
    try { await mentor.onAsk?.(request); } catch (failure) { if (mounted.current) setError(failure.message); }
  }
  async function start() {
    setError('');
    if (journey.phase === 'clarify') await ask({ ...journey.context, intent: 'initialize', setup });
    else { try { await mentor.onConnect?.(journey.context); } catch (failure) { if (mounted.current) setError(failure.message); } }
  }
  /**
   * Reopen the conversation already bound to this course. It stages nothing:
   * the original chat, binding and any hand-written draft are exactly as left.
   */
  async function resumeSaved() {
    setError('');
    try { await mentor.onContinue?.(journey.context, journey.savedSessionId); }
    catch (failure) { if (mounted.current) setError(failure.message); }
  }
  /**
   * Start a new conversation from the edited topic. This is the only action
   * that applies the setup fields while a saved conversation exists; the old
   * Session, its history and its draft are left untouched.
   */
  async function restart() {
    setError('');
    try { await mentor.onRestart?.({ ...journey.context, intent: 'initialize', setup }); }
    catch (failure) { if (mounted.current) setError(failure.message); }
  }
  const savedAvailable = journey.savedSessionId && mentor.isSavedAvailable ? mentor.isSavedAvailable(journey.savedSessionId) : true;
  const plan = deriveOpeningPlan({ savedSessionId: journey.savedSessionId, savedAvailable, brief: setup.brief, mode: setup.mode });
  const opening = journey.phase === 'clarify';
  const openingFields = <>
    <label htmlFor="stgj-start-brief">{tr("想学什么，或想做成什么？", "What would you like to study or do?")} <small>{tr("选填", "Optional")}</small></label>
    <textarea id="stgj-start-brief" value={setup.brief} maxLength={2000} onChange={event => updateSetup({ brief: event.target.value })}
      placeholder={setup.mode === 'clarify'
        ? tr('比如，我想转行做数据分析，每天有半小时，还没想好从哪开始。', 'I have 30 minutes a day and want to switch to data analysis. Where should I start?')
        : tr('比如，下周要用英语做项目汇报。我能读稿，想练习临场回答追问。', 'I have to present a project in English next week. I can read my notes but want to practice answering follow-up questions.')}/>
    <div className="stgj-mode-options" role="group" aria-label={tr("老师怎么帮你", "How can your tutor help?")}>
      <button aria-pressed={setup.mode === 'direct'} onClick={() => updateSetup({ mode: 'direct' })}>{tr("按主题学", "Teach this topic")}</button>
      <button aria-pressed={setup.mode === 'clarify'} onClick={() => updateSetup({ mode: 'clarify' })}>{tr("帮我理清目标", "Help me set a goal")}</button>
    </div>
    <p className="stgj-kickoff-note" aria-live="polite">{plan.startNote}</p>
  </>;
  // The document owns request feedback and retry. Preserve rejection so it
  // cannot clear the selected quote or announce success after a failed handoff.
  const documentsMentor = {
    visible: !!mentor.visible,
    busy: mentor.busy,
    error: mentor.error,
    onAsk: mentor.onAsk,
    onBranch: mentor.onBranch,
    onOpenRetell: mentor.onOpenRetell,
    onContextChange: mentor.onContextChange,
    onToggle: request => {
      const target = !hasCourse && preferredSessionId && !request?.sessionId
        ? { ...request, sessionId: preferredSessionId }
        : request;
      void mentor.onConnect?.(target)?.catch(failure => { if (mounted.current) setError(failure.message); });
    },
  };
  return <section className="stgj-root" lang={language()} aria-label={tr("StepsToGreat 学习旅程", "StepsToGreat learning journey")}>
    <style>{journeyCSS}{experienceCSS}{studioThemeCSS}</style>
    <header className="stgj-header"><button aria-label={tr("返回学习空间", "Back to spaces")} onClick={onOpenLibrary}><Icon name="back" size={15}/><span className="stgj-library-text">{tr("学习空间", "Learning spaces")}</span></button><span className="stgj-divider"/><div className="stgj-brand"><strong title={workspace.path}>{workspace.title}</strong></div>
      {!directWorkbench && !loading && !checkingStarted && journey.phase !== 'clarify' && <nav className="stgj-tabs" role="tablist" aria-label={tr("学习主视图", "Learning view")}><button role="tab" aria-selected={!showDocuments} aria-controls="stgj-conversation" id="stgj-tab-conversation" onClick={() => choosePane('conversation')}><Icon name="chat" size={14}/>{tr("和老师聊聊", "Talk to tutor")}</button><button role="tab" aria-selected={showDocuments} aria-controls="stgj-documents" id="stgj-tab-documents" onClick={() => choosePane('documents')}><Icon name="file" size={14}/>{tr("学习内容", "Study materials")}</button></nav>}
      <div className="stgj-header-actions"><UpdateButton api={api} unsaved={unsaved}/><PaletteSwitch compact/>{onManageSessions && <button aria-label={tr("管理学习会话", "Manage sessions")} title={tr("管理学习会话", "Manage sessions")} onClick={onManageSessions}><Icon name="history" size={15}/></button>}{onBack && <button aria-label={tr("返回 DSH 对话", "Back to DSH")} title={tr("返回 DSH 对话", "Back to DSH")} onClick={onBack}><Icon name="arrow" size={15}/></button>}</div>
    </header>
    {!directWorkbench && !opening && <div className="stgj-statusline"><i className="stgj-status-dot"/><span>{journey.phaseLabel}</span></div>}
    {loadError && <div className="stgj-error" role="alert">{loadError} <button type="button" onClick={() => { setLoadError(''); if (!overview) setLoading(true); setReload(value => value + 1); }}>{tr("重试", "Retry")}</button></div>}
    {(error || mentor.error) && <div className="stgj-error" role="alert">{error || mentor.error}</div>}
    <div className="stgj-body">
      {!showDocuments && <div id="stgj-conversation" role={journey.phase === 'clarify' ? 'region' : 'tabpanel'} aria-label={journey.phase === 'clarify' ? tr('开始学习', "Start learning") : undefined} aria-labelledby={journey.phase === 'clarify' ? undefined : 'stgj-tab-conversation'} className="stgj-conversation">
        {loading || checkingStarted || plan.checking ? <div className="stgj-loading" role="status">{loading ? tr('正在读取学习记录…', "Loading learning history…") : tr('正在查找上次的对话…', "Finding your previous session…")}</div> : overview && <div className="stgj-welcome-scroll"><div className="stgj-welcome">
          {opening && plan.canContinue ? <>
            <h1>{tr("接着上次学", "Pick up where you left off")}</h1>
            <p className="stgj-welcome-intro">{plan.continueHint}</p>
            <div className="stgj-kickoff stgj-resume">
              <button className="stgj-primary" disabled={mentor.busy} onClick={resumeSaved}><Icon name="chat" size={16}/>{mentor.busy ? tr('正在打开…', "Opening…") : tr('继续原对话', "Continue session")}</button>
              <details className="stgj-restart">
                <summary>{tr("用新主题另开对话", "Start with new topic")}</summary>
                <p className="stgj-restart-note">{plan.openingNote}</p>
                {openingFields}
                <div className="stgj-kickoff-actions"><button className="stgj-secondary" disabled={mentor.busy} onClick={restart}>{mentor.busy ? tr('正在打开…', "Opening…") : tr('打开新对话', "New session")}</button><span>{tr("草稿可编辑，由你发送。", "Edit the draft and send it when ready.")}</span></div>
              </details>
            </div>
          </> : opening ? <>
            <h1>{tr("你想学什么？", "What would you like to learn?")}</h1>
            {plan.stale && <p className="stgj-kickoff-note stgj-kickoff-stale" role="status">{plan.staleNote}</p>}
            <div className="stgj-kickoff stgj-new-opening">
              {openingFields}
              <div className="stgj-kickoff-actions"><button className="stgj-primary" disabled={mentor.busy} onClick={plan.stale ? restart : start}><Icon name="chat" size={16}/>{mentor.busy ? tr('正在打开…', "Opening…") : plan.stale ? tr('打开新对话', "New session") : tr('和老师聊聊', "Talk to tutor")}</button><span>{tr("草稿可编辑，由你发送。", "Edit the draft and send it when ready.")}</span></div>
            </div>
          </> : <>
            <h1>{tr("继续你的学习", "Continue learning")}</h1>
            <p className="stgj-welcome-intro">{tr("学习记录已保留。", "Your history is intact.")}</p>
            <div className="stgj-kickoff"><button className="stgj-primary" disabled={mentor.busy} onClick={start}><Icon name="chat" size={16}/>{mentor.busy ? tr('正在打开…', "Opening…") : tr('和老师聊聊', "Talk to tutor")}</button></div>
          </>}
        </div></div>}
      </div>}
      {(directWorkbench || (journey.phase !== 'clarify' && openedDocuments)) && <div className="stgj-documents" id="stgj-documents" role={directWorkbench ? undefined : 'tabpanel'} aria-label={directWorkbench ? (hasCourse ? tr('当前课程', "Current course") : tr('学习工作台', "Learning workbench")) : undefined} aria-labelledby={directWorkbench ? undefined : 'stgj-tab-documents'} hidden={!showDocuments}><Workbench api={api} unsaved={unsaved} workspaceId={workspace.workspaceId} workspaces={workspaces} modelsRevision={modelsRevision} embedded mentor={documentsMentor} onOpenSession={onOpenSession} renderDocumentEditor={renderDocumentEditor}/></div>}
    </div>
  </section>;
}
