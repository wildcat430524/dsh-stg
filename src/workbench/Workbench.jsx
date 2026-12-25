import { roundLabel, workspaceNotice } from './learning-labels.js';
import { tr, isEnglish } from '../i18n.js';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { workbenchCSS } from './style.js';
import { coursePickerCSS } from './CoursePicker.jsx';
import { experienceCSS } from './experience-style.js';
import { studioThemeCSS, useStudioPalette } from './studio-theme.js';
import { SaveState, ReadingSkeleton, useReadingTransition } from './Motion.jsx';
import { SelectionToolbar } from './SelectionToolbar.jsx';
import { readSelection } from './selection-anchor.js';
import { learningLibraryCSS } from './LearningLibrary.jsx';
import { Markdown, SectionBoundary } from './Markdown.jsx';
import { AnswerGuide, SectionPicker } from './StudyFlow.jsx';
import { Question } from './Question.tsx';
import { Icon, Empty } from './Navigation.jsx';
import { LessonAccessBar, LessonLocation, LearningProgressPage, lessonNavigationCSS } from './LessonNavigation.jsx';
import { MentalModelsPage } from './MentalModelsPage.jsx';
import { EmptyWorkbench, emptyWorkbenchCSS } from './EmptyWorkbench.jsx';
import { deriveJourney, extraWorkspaceDocuments } from './journey-model.js';
import { answerRoundMarkdown } from './lesson-navigation.js';
import { ConflictDialog, HistoryDialog } from './Dialogs.jsx';
import { acceptSave, answersToSave, asText, pendingAnswers, basename, courseLocation, createCheckRunner, createRequestGate, currentQuestions, draftKey, draftRecord, hasChanges, initialLocation, newDocumentEntry, normalizeCourses, operationId, readDraft, readableDate, reconcileExternal, recoverEntryDraft, saveDraft, titleOf } from './model.js';
import { roundKey, roundToken } from '../round.js';
import { readingMemory, roundStart } from './reading-position.js';

function storage() { try { return globalThis.localStorage; } catch { return null; } }
function errorMessage(error) { return asText(error?.message) || (typeof error === 'string' ? error : tr('操作未完成，请重试。', "Couldn’t complete the action. Please try again.")); }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function Workbench(props) {
  const items = Array.isArray(props.workspaces) ? props.workspaces : [];
  const [selected, setSelected] = useState(props.workspaceId || items[0]?.workspaceId || '');
  useEffect(() => { if (props.workspaceId) setSelected(props.workspaceId); }, [props.workspaceId]);
  const target = items.some(w => w.workspaceId === selected) ? selected : items[0]?.workspaceId || '';
  const choose = id => { setSelected(id); props.onWorkspaceChange?.(id); };
  return <WorkspaceWorkbench key={target} {...props} workspaceId={target} workspaces={items} onWorkspaceChange={choose}/>;
}

function WorkspaceWorkbench({ embedded = false, api, workspaces, workspaceId, modelsRevision = 0, onWorkspaceChange, onOpenLibrary, onBack, mentor = {}, onOpenSession, onManageSessions, renderDocumentEditor, unsaved }) {
  useStudioPalette();
  const root = useRef(null), reader = useRef(null), scroll = useRef(null), editorApi = useRef(null);
  const [data, setData] = useState(null), [loading, setLoading] = useState(!!workspaceId), [workspaceError, setWorkspaceError] = useState('');
  const [courseId, setCourseId] = useState(''), [path, setPath] = useState(''), [view, setView] = useState('read'), [selectedRoundId, setSelectedRoundId] = useState('');
  const [documentLoading, setDocumentLoading] = useState(false), [documentError, setDocumentError] = useState(''), [notice, setNotice] = useState('');
  const [selection, setSelection] = useState(null), [editorReady, setEditorReady] = useState(false);
  const [progressPage, setProgressPage] = useState(null);
  const [models, setModels] = useState([]), [modelsLoading, setModelsLoading] = useState(false), [modelsError, setModelsError] = useState('');
  const [width, setWidth] = useState(1400), [conflict, setConflict] = useState(null), [externalUpdate, setExternalUpdate] = useState(null), [history, setHistory] = useState(null), [asking, setAsking] = useState(false), [refreshing, setRefreshing] = useState(false);
  const [, repaint] = useState(0);
  const entries = useRef(new Map()), mounted = useRef(true), gate = useRef(createRequestGate()), workspaceGate = useRef(createRequestGate()), historyGate = useRef(createRequestGate());
  const active = useRef({ path: '', courseId: '', view: 'read' }), stateWrites = useRef(Promise.resolve()), scrollPositions = useRef(readingMemory(workspaceId)), storageWarning = useRef(false), startup = useRef(false);
  // Latest check bodies; the runners keep one request in flight and never drop
  // an explicit click that arrives during a background check.
  const checkDocumentNow = useRef(null), refreshWorkspaceNow = useRef(null);
  const documentRunner = useRef(null), workspaceRunner = useRef(null);
  if (!documentRunner.current) documentRunner.current = createCheckRunner(options => checkDocumentNow.current?.(options));
  if (!workspaceRunner.current) workspaceRunner.current = createCheckRunner(options => refreshWorkspaceNow.current?.(options));
  const askPending = useRef(false);
  useEffect(() => {
    if (!unsaved) return;
    unsaved.current = () => Array.from(entries.current.values()).some(item => item.saving || hasChanges(item));
    return () => { unsaved.current = null; };
  }, [unsaved]);
  const compact = width < 1120, narrow = width < 800, mobile = width < 570;
  const courses = useMemo(() => normalizeCourses(data?.courses), [data]);
  const extraDocs = useMemo(() => courses.length ? [] : extraWorkspaceDocuments(data?.tree), [courses.length, data?.tree]);
  const emptyPhase = useMemo(() => courses.length ? 'learning' : deriveJourney(data).phase, [courses.length, data]);
  const course = courses.find(c => c.id === courseId) || null, entry = entries.current.get(path), snapshot = entry?.snapshot;
  const showEmptyCanvas = !progressPage && !courses.length && (view !== 'read' || !path);
  const selectedRound = course?.rounds.find(item => item.id === selectedRoundId);
  const round = course ? selectedRound?.title || asText(snapshot?.questions?.round) || course.rounds.find(r => r.path === path)?.title || '' : '';
  const selectedRoundKey = roundKey(selectedRound?.title);
  const answerView = view !== 'read' && !!course;
  const answerMissing = answerView && !course.answerPath;
  const scopedAnswer = answerView && path === course.answerPath && !!selectedRoundKey;
  const questionRoundKey = roundKey(snapshot?.questions?.round);
  const recordedRoundId = course?.currentRoundId;
  // The host appends answers only to the current question set. A legacy answer
  // document with no round markers can still belong to the recorded current round.
  const worksheetMatches = questionRoundKey ? questionRoundKey === selectedRoundKey
    : !snapshot?.records?.hasRounds && selectedRoundId === recordedRoundId;
  const roundArchive = scopedAnswer && (!worksheetMatches || (!!recordedRoundId && selectedRoundId !== recordedRoundId));
  const readOnlyAnswer = answerMissing || roundArchive;
  const roundAnswer = useMemo(() => scopedAnswer ? answerRoundMarkdown(snapshot, selectedRoundKey) : '', [scopedAnswer, snapshot, selectedRoundKey]);
  const english = isEnglish();
  const questions = useMemo(() => currentQuestions(snapshot), [snapshot, english]);
  // Assessment needs something to assess: a saved attempt or answers typed now.
  const canAssess = questions.some(q => q.answer.value.trim()) || pendingAnswers(entry?.answers, snapshot).length > 0;
  const scrollKey = JSON.stringify([path, view, selectedRoundId]);
  useReadingTransition(scroll, `${path}|${view}|${progressPage || ''}|${selectedRoundId}`, !!(!loading && (progressPage || (!documentLoading && snapshot))));
  const context = { course, document: snapshot || null, round };
  active.current = { path, courseId, view, roundId: selectedRoundId };
  const contextNotifyRef = useRef(mentor.onContextChange);
  contextNotifyRef.current = mentor.onContextChange;
  useEffect(() => {
    contextNotifyRef.current?.({ course, document: snapshot || null, round });
  }, [course?.id, snapshot?.path, snapshot?.version, round]);

  useEffect(() => { mounted.current = true; return () => { mounted.current = false; gate.current.cancel(); workspaceGate.current.cancel(); historyGate.current.cancel(); }; }, []);
  useEffect(() => {
    const element = root.current;
    const measure = () => { const next = element?.getBoundingClientRect().width; if (next) setWidth(next); };
    measure();
    if (typeof ResizeObserver !== 'undefined') { const observer = new ResizeObserver(measure); observer.observe(element); return () => observer.disconnect(); }
    window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure);
  }, []);
  useEffect(() => {
    if (!workspaceId) return;
    const token = workspaceGate.current.next();
    setLoading(true); setWorkspaceError('');
    Promise.resolve().then(() => api.workspace({ workspaceId })).then(result => {
      if (!mounted.current || !workspaceGate.current.current(token)) return;
      setData(result); const initial = initialLocation(result); setCourseId(initial.courseId); setPath(initial.path); setView(initial.view); setSelectedRoundId(initial.roundId || ''); startup.current = true;
    }).catch(error => { if (mounted.current && workspaceGate.current.current(token)) setWorkspaceError(errorMessage(error)); }).finally(() => { if (mounted.current && workspaceGate.current.current(token)) setLoading(false); });
  }, [api, workspaceId]);

  useEffect(() => {
    if (!workspaceId || !api.models) return;
    let cancelled = false;
    setModelsLoading(prev => prev || !models.length);
    setModelsError('');
    Promise.resolve().then(() => api.models({ workspaceId })).then(result => {
      if (!cancelled && mounted.current) setModels(Array.isArray(result?.items) ? result.items : []);
    }).catch(error => {
      if (!cancelled && mounted.current) setModelsError(errorMessage(error));
    }).finally(() => {
      if (!cancelled && mounted.current) setModelsLoading(false);
    });
    return () => { cancelled = true; };
  }, [api, workspaceId, modelsRevision, progressPage === 'models']);

  async function bookmarkDocumentVisual(item, existingId = '') {
    if (!api?.saveModel || !workspaceId || !item) return { saved: false, id: '' };
    if (existingId && api.deleteModel) {
      await api.deleteModel({ workspaceId, id: existingId });
      if (mounted.current) setModels(prev => prev.filter(x => x.id !== existingId));
      return { saved: false, id: '' };
    }
    const result = await api.saveModel({
      workspaceId,
      model: { ...item, courseId: course?.id || '', courseTitle: course?.title || '', sourcePath: item.sourcePath || path },
    });
    if (mounted.current && result?.item) {
      setModels(prev => [result.item, ...prev.filter(x => x.id !== result.item.id)]);
    }
    return { saved: true, id: result?.item?.id || 'saved' };
  }

  async function deleteModel(id) {
    if (!api.deleteModel || !workspaceId || !id) return;
    try {
      await api.deleteModel({ workspaceId, id });
      if (mounted.current) setModels(prev => prev.filter(item => item.id !== id));
    } catch (error) {
      if (mounted.current) setModelsError(errorMessage(error));
    }
  }

  const mutate = useCallback((targetPath, change, persist = false, previousVersion) => {
    const previous = entries.current.get(targetPath);
    const next = typeof change === 'function' ? change(previous) : change;
    if (!next) return;
    entries.current.set(targetPath, next);
    if (persist && !saveDraft(storage(), workspaceId, targetPath, next, previousVersion) && !storageWarning.current) {
      storageWarning.current = true; if (mounted.current) setNotice(tr('浏览器草稿存储不可用。当前内容仍保留在本页，请及时保存到工作区。', "Browser draft storage is unavailable. Your work is still here. Save it to the workspace soon."));
    }
    if (mounted.current) repaint(value => value + 1);
    return next;
  }, [workspaceId]);

  useEffect(() => {
    setSelection(''); setDocumentError('');
    if (!path) { setDocumentLoading(false); return; }
    const token = gate.current.next();
    const cached = entries.current.get(path);
    setDocumentLoading(!cached);
    Promise.resolve().then(() => api.read({ workspaceId, path })).then(result => {
      if (!mounted.current || !gate.current.current(token)) return;
      const latest = entries.current.get(path);
      if (latest) {
        if (latest.saving || latest.snapshot.version !== cached?.snapshot.version || latest.snapshot.version === result.version) return;
        if (hasChanges(latest)) setConflict({ id: operationId(), path, server: result, error: '' });
        else mutate(path, { ...newDocumentEntry(result), recovery: latest.recovery });
        return;
      }
      const next = newDocumentEntry(result);
      next.recovery = readDraft(storage(), workspaceId, path, result.version);
      if (next.recovery && next.recovery.content === result.content && !pendingAnswers(next.recovery.answers, result).length && !next.recovery.orphanAnswers?.length) next.recovery = null;
      mutate(path, next);
    }).catch(error => { if (mounted.current && gate.current.current(token)) { if (cached) setNotice((isEnglish() ? `File not updated: ${errorMessage(error)}` : `磁盘文档暂未更新：${errorMessage(error)}`)); else setDocumentError(errorMessage(error)); } }).finally(() => { if (mounted.current && gate.current.current(token)) setDocumentLoading(false); });
    return () => gate.current.cancel();
  }, [api, workspaceId, path, mutate]);

  useEffect(() => {
    const element = scroll.current;
    if (!element) return;
    if (progressPage) { element.scrollTop = 0; return; }
    if (!path || !snapshot) return;
    const target = scrollPositions.current.get(scrollKey) || 0;
    element.scrollTop = target;
    if (!target) return;
    // The visual editor mounts after this commit, so the remembered place may
    // not exist yet. Keep restoring for a moment, and stop as soon as the
    // learner scrolls on their own.
    let frame = 0, stopped = false;
    const deadline = performance.now() + 3000;
    const stop = () => { stopped = true; cancelAnimationFrame(frame); };
    const settle = () => {
      if (stopped || performance.now() > deadline) return;
      if (element.scrollHeight - element.clientHeight >= target - 1) { element.scrollTop = target; return; }
      frame = requestAnimationFrame(settle);
    };
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    for (const name of events) element.addEventListener(name, stop, { passive: true });
    frame = requestAnimationFrame(settle);
    return () => { stop(); for (const name of events) element.removeEventListener(name, stop); };
  }, [scrollKey, !!snapshot, progressPage]);
  useEffect(() => {
    // Remember where the learner actually is, so switching 阅读/作答/复习,
    // opening a progress page or leaving for the full conversation and coming
    // back returns to the same place instead of a computed anchor.
    const element = scroll.current;
    if (!element || progressPage || !path || !snapshot) return;
    const key = scrollKey, memory = scrollPositions.current;
    let frame = 0;
    const record = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => memory.set(key, element.scrollTop)); };
    element.addEventListener('scroll', record, { passive: true });
    return () => { cancelAnimationFrame(frame); element.removeEventListener('scroll', record); };
  }, [scrollKey, !!snapshot, progressPage]);
  useEffect(() => {
    if (progressPage || !selectedRoundId || !snapshot || view !== 'read') return;
    if (selectedRound?.path !== path) return;
    // A place the learner already read to wins over the round anchor.
    if (scrollPositions.current.has(scrollKey)) return;
    // An independent file can have both "# 第2轮教学" and "## 第2轮".
    // Use the round itself as the anchor while respecting any teaching sections above it.
    const title = (path !== course.guidePath && roundToken(selectedRound.title)) || selectedRound.title.trim();
    const deadline = performance.now() + 10000;
    let frame = 0, attempts = 0;
    const locate = () => {
      // The teaching body is the same Tiptap surface as STG Desk, so the round
      // heading is a live editor node, not a `.stgw-markdown` child. The visual
      // editor mounts in its own effect, so retry for the first frames instead
      // of concluding "no heading" before it exists.
      const root = reader.current;
      const headings = [...(root?.querySelectorAll('.stgw-rich .visual-document :is(h1,h2,h3,h4,h5,h6),.stgw-rich .visual-preserved,.stgw-markdown :is(h1,h2,h3,h4,h5,h6)') || [])];
      const start = roundStart(headings.map(node => ({ text: node.textContent, section: /^H[1-6]$/.test(node.tagName) })), title);
      // When teaching sections sit above the first round's heading (the round
      // template's 「本轮练习 / 第 N 轮」), reading starts at the top instead of
      // skipping to the practice.
      if (start.kind === 'top') { if (scroll.current) scroll.current.scrollTop = 0; return; }
      if (start.kind === 'heading') { headings[start.index].scrollIntoView({ block: 'start', behavior: 'auto' }); return; }
      if (++attempts < 300 && performance.now() < deadline) frame = requestAnimationFrame(locate);
    };
    frame = requestAnimationFrame(locate);
    return () => cancelAnimationFrame(frame);
  }, [selectedRoundId, selectedRound?.path, selectedRound?.title, course?.guidePath, path, view, !!snapshot, progressPage]);

  const rememberState = useCallback(patch => {
    if (!startup.current || !api.updateState) return;
    stateWrites.current = stateWrites.current.catch(() => {}).then(() => api.updateState({ workspaceId, patch })).catch(error => {
      if (mounted.current) setNotice((isEnglish() ? `Reading position not saved: ${errorMessage(error)}` : `阅读位置暂未写入工作区：${errorMessage(error)}`));
    });
  }, [api, workspaceId]);
  const navigate = useCallback((nextPath, nextCourseId, nextView, nextRoundId) => {
    if (!nextPath) return;
    if (scroll.current && !progressPage) scrollPositions.current.set(scrollKey, scroll.current.scrollTop);
    const belongs = courses.find(c => [c.guidePath, c.answerPath, ...c.rounds.map(r => r.path)].includes(nextPath));
    const id = nextCourseId ?? belongs?.id ?? courseId, mode = nextView || 'read';
    if (nextRoundId == null && belongs?.id === id) {
      if (nextPath === belongs.answerPath) nextRoundId = id === courseId ? selectedRoundId : belongs.currentRoundId;
      else if (id === courseId && nextPath === selectedRound?.path) nextRoundId = selectedRoundId;
      else if (nextPath !== belongs.guidePath) {
        const owners = belongs.rounds.filter(item => item.path === nextPath);
        if (owners.length === 1) nextRoundId = owners[0].id;
      }
    }
    setProgressPage(null); setCourseId(id); setPath(nextPath); setView(mode); setSelectedRoundId(nextRoundId || ''); setSelection(null); setNotice(''); setConflict(null); setExternalUpdate(null); setHistory(null); historyGate.current.cancel();
    if (courses.length || id) rememberState({ ...(id ? { lastCourseId: id } : {}), lastDocumentPath: nextPath, lastView: mode });
  }, [courses, courseId, progressPage, rememberState, scrollKey, selectedRound?.path, selectedRoundId]);
  // Switching course follows the same rule as entering learning: the recorded
  // current round, then its teaching entry. Historical rounds stay reachable
  // through the round menu, they are just not the default.
  function selectCourse(next) { const target = courseLocation(next); navigate(target.path || next.guidePath || next.rounds[0]?.path || next.answerPath, next.id, 'read', target.roundId); }
  function openProgress(kind) {
    if (scroll.current && !progressPage) scrollPositions.current.set(scrollKey, scroll.current.scrollTop);
    setSelection(null);
    setProgressPage(kind);
  }
  function openGuide() {
    const target = selectedRound?.path || course?.guidePath || path;
    if (target) navigate(target, courseId, 'read', selectedRoundId);
    else { setProgressPage(null); setView('read'); setSelection(null); }
  }
  function returnToEmptyCanvas() {
    if (scroll.current && !progressPage) scrollPositions.current.set(scrollKey, scroll.current.scrollTop);
    setProgressPage(null); setPath(''); setView('read'); setSelection(null); setNotice(''); setConflict(null); setExternalUpdate(null); setHistory(null); historyGate.current.cancel();
    rememberState({ lastDocumentPath: null });
  }
  function changeView(next) {
    if (next === view && !progressPage && !(next === 'read' && path && path !== (selectedRound?.path || course?.guidePath))) return;
    if (next === 'read') { openGuide(); return; }
    if (!course) { setProgressPage(null); setView(next); setSelection(null); return; }
    const target = course?.answerPath || path;
    if (target) navigate(target, courseId, next, selectedRoundId);
    else { setProgressPage(null); setView(next); setSelection(null); }
  }
  function selectRound(item) {
    const mode = progressPage ? 'read' : view;
    const guide = item?.path || course.guidePath || course.answerPath;
    navigate(mode === 'read' ? guide : course.answerPath || guide, courseId, mode, item?.id || '');
  }
  function changeContent(content) { if (selection) setSelection(null); mutate(path, previous => previous && ({ ...previous, content, error: '' }), true); }
  const changeAnswer = useCallback((id, text) => {
    mutate(path, previous => previous && ({ ...previous, answers: { ...previous.answers, [id]: text }, error: '' }), true);
  }, [mutate, path]);

  const jumpToQuestion = useCallback(index => {
    const area = reader.current;
    const fields = area?.querySelectorAll('.stgw-question');
    if (!fields) return;
    const target = fields[index] || area.querySelector('.stgw-answer-footer');
    if (!target) return;
    const focus = target.querySelector('textarea') || target;
    focus.focus({ preventScroll: true });
    const port = scroll.current;
    if (!port) return;
    const offset = port.getBoundingClientRect().top;
    const start = target.getBoundingClientRect().top - offset - 16;
    const fieldStart = focus.getBoundingClientRect().top - offset;
    // A long question can exceed the viewport. Keep its answer field visible.
    port.scrollTop += Math.max(start, fieldStart - Math.max(0, port.clientHeight - 140));
  }, []);

  async function obtainConflict(targetPath, error) {
    if (!mounted.current || active.current.path !== targetPath) return;
    const id = operationId();
    setConflict({ id, path: targetPath, server: null, error: error?.code === 'VERSION_CONFLICT' ? '' : errorMessage(error) });
    try {
      const server = await api.read({ workspaceId, path: targetPath });
      if (mounted.current) setConflict(previous => previous?.id === id ? { ...previous, server } : previous);
    } catch (readError) { if (mounted.current) setConflict(previous => previous?.id === id ? { ...previous, error: errorMessage(readError) } : previous); }
  }
  async function mutateDocument(kind, targetPath, payload, submittedContent, submittedAnswers = []) {
    const original = entries.current.get(targetPath);
    if (!original || original.saving) return null;
    const retry = original.retry;
    const request = { workspaceId, path: targetPath, expectedVersion: original.snapshot.version, ...payload };
    const id = retry?.kind === kind && same(retry.request, request) ? retry.operationId : operationId();
    mutate(targetPath, previous => ({ ...previous, saving: true, error: '', retry: { kind, request, operationId: id } }));
    try {
      const result = await api[kind]({ ...request, operationId: id });
      if (!mounted.current) return result;
      mutate(targetPath, previous => ({ ...acceptSave(previous, { content: submittedContent, answers: submittedAnswers }, result), retry: null, recovery: null }), true, original.snapshot.version);
      setExternalUpdate(previous => previous?.path === targetPath ? null : previous);
      if (active.current.path === targetPath && hasChanges(entries.current.get(targetPath))) {
        setNotice(tr('本次内容已保存，保存期间的新改动仍保留为草稿。', "Saved. New edits made during the save remain in your draft."));
      }
      return result;
    } catch (error) {
      if (mounted.current) {
        mutate(targetPath, previous => ({ ...previous, saving: false, error: errorMessage(error) }));
        if (error?.code === 'VERSION_CONFLICT' || error?.status === 409) await obtainConflict(targetPath, error);
      }
      return null;
    }
  }
  async function saveSource(targetPath = path) {
    const current = entries.current.get(targetPath);
    if (!current || current.saving) return null;
    if (current.content === current.snapshot.content) return current.snapshot;
    return mutateDocument('save', targetPath, { content: current.content }, current.content);
  }
  async function saveAll(targetPath = path) {
    if (readOnlyAnswer) return null;
    let current = entries.current.get(targetPath);
    if (!current || current.saving) return null;
    if (current.content !== current.snapshot.content && !(await saveSource(targetPath))) return null;
    current = entries.current.get(targetPath);
    if (!pendingAnswers(current.answers, current.snapshot).length) return current.snapshot;
    try {
      const answers = answersToSave(current.answers, current.snapshot);
      return mutateDocument('answer', targetPath, { answers }, current.content, answers);
    } catch (error) { mutate(targetPath, previous => ({ ...previous, error: errorMessage(error) })); return null; }
  }
  async function ask(intent, selectedText = '') {
    const allowWithoutDocument = intent === 'start_lesson' || intent === 'start_practice';
    if (!mentor.onAsk || askPending.current || mentor.busy || (!snapshot && !allowWithoutDocument)) return;
    askPending.current = true;
    const quoted = asText(selectedText);
    setAsking(true); setNotice('');
    const targetPath = path, targetCourse = course, targetRound = round, targetRoundId = selectedRoundId;
    try {
      let document = snapshot || null;
      if (intent === 'assess') {
        document = await saveAll(targetPath);
        if (!document) return;
        const latest = entries.current.get(targetPath);
        if (hasChanges(latest)) { setNotice(tr('保存期间还有新改动。请先保存这些改动，再准备导师评估。', "You made more changes while saving. Save them before requesting a review.")); return; }
      }
      if (!mounted.current || active.current.path !== targetPath || active.current.roundId !== targetRoundId) return;
      if (intent === 'branch' && mentor.onBranch) {
        await mentor.onBranch({ course: targetCourse, document, round: targetRound, ...(quoted ? { selection: quoted } : {}) });
        if (mounted.current) {
          setSelection(null);
          setNotice(tr('已新开支线深挖会话，请在老师窗口检查后发送。', "New branch opened. Review your request in the tutor panel before sending."));
        }
        return;
      }
      await mentor.onAsk({ intent, course: targetCourse, document, round: targetRound, ...(quoted ? { selection: quoted } : {}) });
      if (mounted.current) {
        setSelection(null);
        setNotice(intent === 'assess' ? tr('作答已保存，评估请求已放入老师输入框，检查后再发送。', "Answers saved. Check the review request in the tutor panel before sending.") : allowWithoutDocument ? tr('请求已放入老师输入框，检查后再发送。', "Check your request in the tutor panel before sending.") : tr('问题已放入老师窗口，检查后再发送。', "Check your question in the tutor panel before sending."));
      }
    } catch (error) { if (mounted.current) setNotice(errorMessage(error)); }
    finally { askPending.current = false; if (mounted.current) setAsking(false); }
  }
  function reloadFromConflict() {
    if (!conflict?.server) return;
    const old = entries.current.get(conflict.path);
    if (old && hasChanges(old)) saveDraft(storage(), workspaceId, conflict.path, old);
    mutate(conflict.path, { ...newDocumentEntry(conflict.server), recovery: old && hasChanges(old) ? { ...draftRecord(old), outdated: true } : null });
    setConflict(null); setExternalUpdate(null); setNotice(tr('已读取磁盘版本。原草稿仍可从上方提示恢复。', "Loaded from disk. You can still recover your draft above."));
  }
  function recoverDraft() {
    const recovery = entry?.recovery;
    if (!recovery) return;
    mutate(path, recoverEntryDraft, true);
    setNotice(recovery.outdated ? tr('已恢复旧版本草稿。请与最新文档核对后保存；原始文件尚未修改。', "Earlier draft recovered. Compare it with the current document before saving. The file is unchanged.") : tr('草稿已恢复，保存后会写入工作区。', "Draft restored. Save to write it to the workspace."));
  }
  function dismissDraft() {
    try { if (entry?.recovery) storage()?.removeItem(entry.recovery.key || draftKey(workspaceId, path, entry.recovery.version)); } catch { /* The draft stays recoverable if storage fails. */ }
    mutate(path, previous => ({ ...previous, recovery: null }));
  }
  function checkDocument(options) { return documentRunner.current(options); }
  async function checkDocumentBody({ quiet = false } = {}) {
    const targetPath = active.current.path, previous = entries.current.get(targetPath);
    if (!targetPath || !previous || previous.saving) return;
    try {
      const result = await api.read({ workspaceId, path: targetPath });
      if (!mounted.current || active.current.path !== targetPath) return;
      const latest = entries.current.get(targetPath);
      if (latest.saving || latest.snapshot.version !== previous.snapshot.version) return;
      const update = reconcileExternal(latest, result);
      if (update.action === 'same') { setExternalUpdate(previous => previous?.path === targetPath ? null : previous); if (!quiet) setNotice(tr('当前文档已是磁盘上的最新版本。', "You have the latest version on disk.")); return; }
      if (update.action === 'retain') {
        if (quiet) setExternalUpdate(previous => previous?.path === targetPath && previous.server?.version === result.version ? previous : { path: targetPath, server: result });
        else setConflict({ id: operationId(), path: targetPath, server: result, error: '' });
      } else if (update.action === 'replace') { mutate(targetPath, update.entry); setExternalUpdate(previous => previous?.path === targetPath ? null : previous); if (!quiet) setNotice(tr('已读取导师或其他窗口的最新修改。', "Loaded the latest edits from your tutor or another window.")); }
    } catch (error) { if (!quiet && mounted.current) setNotice(errorMessage(error)); }
  }
  checkDocumentNow.current = checkDocumentBody;
  const checkDocumentRef = useRef(checkDocument); checkDocumentRef.current = checkDocument;

  function refreshWorkspace(options) {
    // Show progress at once, even while a background check finishes first.
    if (!options?.quiet && workspaceId) setRefreshing(true);
    return workspaceRunner.current(options);
  }
  async function refreshWorkspaceBody({ quiet = false } = {}) {
    if (!workspaceId) return;
    if (!quiet) setRefreshing(true); const token = workspaceGate.current.next();
    try {
      const result = await api.workspace({ workspaceId });
      if (!mounted.current || !workspaceGate.current.current(token)) return;
      setData(previous => same(previous, result) ? previous : result); setWorkspaceError('');
      const arrivedCourses = normalizeCourses(result?.courses);
      const needsCourseSwitch = !active.current.courseId && arrivedCourses.length > 0;
      if (!active.current.path && arrivedCourses.length > 0) {
        const initial = initialLocation(result);
        setCourseId(initial.courseId); setPath(initial.path); setView(initial.view); setSelectedRoundId(initial.roundId || ''); startup.current = true;
      } else if (needsCourseSwitch) {
        if (!hasChanges(entries.current.get(active.current.path))) {
          const initial = initialLocation(result);
          setCourseId(initial.courseId); setPath(initial.path); setView(initial.view); setSelectedRoundId(initial.roundId || '');
        } else {
          setNotice(tr('已检测到新课程，保存当前文档后可从顶部切换查看。', "New course found. Save the current document, then switch courses at the top."));
        }
      } else if (!quiet && active.current.path) await checkDocument();
    } catch (error) { if (!quiet && mounted.current) { if (!data) setWorkspaceError(errorMessage(error)); else setNotice(errorMessage(error)); } }
    finally { if (mounted.current) { if (!quiet) setRefreshing(false); setLoading(false); } }
  }
  refreshWorkspaceNow.current = refreshWorkspaceBody;
  const refreshWorkspaceRef = useRef(refreshWorkspace); refreshWorkspaceRef.current = refreshWorkspace;
  useEffect(() => {
    if (!workspaceId) return;
    const foreground = () => document.visibilityState !== 'hidden' && mounted.current && startup.current;
    const inspectDocument = () => { if (foreground()) void checkDocumentRef.current({ quiet: true }); };
    const inspectWorkspace = () => { if (foreground()) void refreshWorkspaceRef.current({ quiet: true }); };
    const resume = () => { inspectDocument(); inspectWorkspace(); };
    const documentTimer = window.setInterval(inspectDocument, 5000), workspaceTimer = window.setInterval(inspectWorkspace, courses.length ? 15000 : 5000);
    window.addEventListener('focus', resume); document.addEventListener('visibilitychange', resume);
    return () => { clearInterval(documentTimer); clearInterval(workspaceTimer); window.removeEventListener('focus', resume); document.removeEventListener('visibilitychange', resume); };
  }, [workspaceId, courses.length > 0]);
  async function openHistory() {
    if (!snapshot) return;
    const targetPath = path, token = historyGate.current.next();
    setHistory({ path: targetPath, items: [], loading: true, preview: null });
    try {
      const result = await api.history({ workspaceId, path: targetPath });
      if (!mounted.current || !historyGate.current.current(token)) return;
      const items = Array.isArray(result.items) ? result.items : [];
      setHistory(previous => ({ ...previous, items, loading: false }));
      if (items.length) void selectHistory(items[0].id, targetPath);
    } catch (error) { if (mounted.current && historyGate.current.current(token)) setHistory(previous => ({ ...previous, loading: false, error: errorMessage(error) })); }
  }
  function closeHistory() { historyGate.current.cancel(); setHistory(null); }
  async function selectHistory(id, targetPath = history?.path) {
    const token = historyGate.current.next();
    setHistory(previous => ({ ...previous, selectedId: id, preview: null, previewLoading: true, error: '' }));
    try {
      const result = await api.historyRead({ workspaceId, path: targetPath, id });
      if (mounted.current && historyGate.current.current(token)) setHistory(previous => ({ ...previous, preview: result.content, previewLoading: false }));
    } catch (error) { if (mounted.current && historyGate.current.current(token)) setHistory(previous => ({ ...previous, previewLoading: false, error: errorMessage(error) })); }
  }
  async function restoreHistory() {
    if (!history?.selectedId || history.preview == null || history.restoring) return;
    const targetPath = history.path, old = entries.current.get(targetPath), id = history.selectedId, token = historyGate.current.next();
    if (!old || old.saving) return;
    setHistory(previous => ({ ...previous, restoring: true, error: '' }));
    if (hasChanges(old)) saveDraft(storage(), workspaceId, targetPath, old);
    mutate(targetPath, previous => ({ ...previous, saving: true }));
    try {
      const result = await api.restore({ workspaceId, path: targetPath, id, expectedVersion: old.snapshot.version, operationId: operationId() });
      if (!mounted.current) return;
      const latest = entries.current.get(targetPath), editedDuringRestore = latest.content !== old.content || !same(latest.answers, old.answers);
      if (editedDuringRestore) mutate(targetPath, { ...latest, snapshot: result, saving: false, error: '' }, true);
      else mutate(targetPath, { ...newDocumentEntry(result), recovery: hasChanges(old) ? { ...draftRecord(old), outdated: true } : null });
      if (historyGate.current.current(token)) closeHistory();
      if (active.current.path === targetPath) setNotice(editedDuringRestore ? tr('历史版本已恢复到磁盘，恢复期间的改动仍保留为草稿。', "Version restored to disk. Edits made during recovery remain in your draft.") : tr('历史版本已恢复，恢复前的文件已备份。', "Version restored. The previous file was backed up."));
    } catch (error) {
      if (!mounted.current) return;
      mutate(targetPath, previous => ({ ...previous, saving: false }));
      if (historyGate.current.current(token)) setHistory(previous => previous && ({ ...previous, restoring: false, error: errorMessage(error) }));
      if (error?.code === 'VERSION_CONFLICT' || error?.status === 409) { if (historyGate.current.current(token)) closeHistory(); await obtainConflict(targetPath, error); }
    }
  }

  function captureSelection() {
    const next = readSelection(window.getSelection?.(), reader.current);
    if (!next) { setSelection(null); return; }
    // A new range replaces the previous anchor outright: the toolbar's
    // sequence token discards any pending placement for the old selection.
    setSelection(next);
  }
  const clearSelection = useCallback(() => setSelection(null), []);
  const selectionError = useCallback(message => { setSelection(null); setNotice(message); }, []);
  useEffect(clearSelection, [path, view, progressPage, clearSelection]);
  useEffect(() => {
    // A toolbar anchored to a Range must not outlive the nodes it measured.
    if (!selection) return;
    const drop = event => {
      const target = event.target;
      if (target?.closest?.('.stgt-selection')) return;
      if (target?.closest?.('.stgw-rich,.visual-document')) return;
      clearSelection();
    };
    const onSelectionChange = () => {
      if (document.activeElement?.closest?.('.stgt-selection')) return;
      const live = window.getSelection?.();
      if (!live || live.isCollapsed || !reader.current?.contains(live.anchorNode) || !reader.current.contains(live.focusNode)) clearSelection();
    };
    document.addEventListener('pointerdown', drop, true);
    document.addEventListener('selectionchange', onSelectionChange);
    return () => { document.removeEventListener('pointerdown', drop, true); document.removeEventListener('selectionchange', onSelectionChange); };
  }, [!!selection, clearSelection]);
  const workspace = data?.workspace || workspaces.find(w => w.workspaceId === workspaceId);
  const profilePath = asText(data?.profile?.path), dirty = hasChanges(entry);
  const mentorVisible = !!mentor.visible;
  const recordBlocks = snapshot?.records?.blocks;
  const onGuidePage = !!course && (path === course.guidePath || course.rounds.some(r => r.path === path));
  const editable = !progressPage && !showEmptyCanvas && !!snapshot && !readOnlyAnswer;
  const courseTitle = path === profilePath ? tr('学习档案', "Learning profile") : course?.title || titleOf(path) || tr('学习工作台', "Learning workbench");

  return <section className="stgw-root" ref={root} aria-label={tr("STG 学习工作台", "STG learning workbench")} data-stg-workbench="" data-testid="stg-workbench" data-compact={compact} data-narrow={narrow} data-mobile={mobile} onKeyDown={event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's' && !event.isComposing && !event.nativeEvent?.isComposing) { event.preventDefault(); event.stopPropagation(); if (!progressPage && !history && !conflict) saveAll(); }
    else if (event.key === 'Escape' && !history && !conflict) { if (selection) { event.stopPropagation(); setSelection(null); } }
  }}>
    <style>{workbenchCSS}{learningLibraryCSS}{lessonNavigationCSS}{emptyWorkbenchCSS}{experienceCSS}{coursePickerCSS}{studioThemeCSS}</style>
    <header className="stgw-header">{onOpenLibrary ? <button title={tr("返回 StepsToGreat 学习空间", "Back to StepsToGreat learning spaces")} onClick={onOpenLibrary}><Icon name="book" size={15}/>{tr("学习空间", "Learning spaces")}</button> : <span className="stgw-header-label">{tr("学习", "Learn")}</span>}<span className="stgw-header-divider"/><span className="stgw-space-title" title={workspace?.path}>{workspace?.title || basename(workspace?.path)}</span><span className="stgw-spacer"/>{onManageSessions && <button className="stgw-session-link" title={tr("管理课程关联的 DSH 会话", "Manage DSH sessions for this course")} onClick={onManageSessions}><Icon name="history" size={14}/><span className="stgw-action-label">{tr("学习会话", "Sessions")}</span></button>}{onBack && <button className="stgw-icon stgw-header-back" title={tr("返回 DSH 对话", "Back to DSH")} aria-label={tr("返回 DSH 对话", "Back to DSH")} onClick={onBack}><Icon name="back"/></button>}</header>
    {!workspaceId ? <Empty title={tr("选择你的学习工作区", "Choose a learning space")}>{tr("在 DSH 中添加 StepsToGreat 或已有课程文件夹。教学、作答和学习记录会直接保存在这个文件夹中。", "Add a StepsToGreat or existing course folder in DSH. Study guides, answers and progress are saved there.")}</Empty> : loading ? <div className="stgw-skeleton" role="status" aria-label={tr("正在读取学习工作区", "Loading learning space")}><span/><span/><span/><span/><div className="stgw-loading-label">{tr("正在恢复课程与文档记录…", "Restoring courses and documents…")}</div></div> : workspaceError && !data ? <Empty title={tr("工作区暂时无法读取", "Can’t read this space right now")} actions={<button className="stgw-outline-button" onClick={refreshWorkspace}>{tr("重新读取", "Reload")}</button>}>{workspaceError}</Empty> : <div className="stgw-layout">
      <main className="stgw-main">
        {/* One toolbar answers three questions in order: where am I, which view, what can I do here. */}
        <div className="stgw-main-tools" data-page={progressPage || 'doc'}>
          <LessonLocation courses={courses} course={course} currentCourseId={data?.current?.courseId} path={path} roundId={selectedRoundId} onRound={selectRound} onCourse={selectCourse}/>
          <LessonAccessBar view={view} progressPage={progressPage} modelCount={models.length} onView={changeView} onProgress={openProgress}/>
          <div className="stgw-doc-actions">
            {progressPage && <button type="button" className="stgw-return-view" onClick={() => setProgressPage(null)}>
              <Icon name="back" size={14}/>{view === 'answer' ? tr('回到作答', 'Back to answers') : view === 'review' ? tr('回到复习', 'Back to review') : tr('回到阅读', 'Back to reading')}
            </button>}
            {!progressPage && view === 'read' && !showEmptyCanvas && snapshot && <SectionPicker reader={reader} scroll={scroll} path={path}/>}
            {editable && view === 'read' && editorReady && editorApi.current && <button className="stgw-icon" title={tr("在光标处插入公式", "Insert equation at cursor")} aria-label={tr("插入公式", "Insert equation")} onClick={() => editorApi.current?.insertFormula?.()}><Icon name="formula" size={15}/></button>}
            {editable && <button className="stgw-icon" title={tr("文档历史", "Version history")} aria-label={tr("查看文档历史", "View version history")} onClick={openHistory}><Icon name="history" size={15}/></button>}
            <button className="stgw-icon" title={tr("刷新课程与磁盘文档", "Refresh courses and files")} aria-label={tr("刷新课程与磁盘文档", "Refresh courses and files")} aria-busy={refreshing} disabled={refreshing} onClick={refreshWorkspace}><Icon name="refresh" className={refreshing ? "stgw-spinning" : undefined} size={14}/></button>
            {/* One place answers "is it saved?": the state at rest, the button once there is something to save. */}
            {editable && <span className="stgw-save" data-state={entry.saving ? 'saving' : dirty ? 'dirty' : 'saved'}>
              <SaveState saving={entry.saving} dirty={dirty}/>
              <button className="stgw-save-action" data-dirty={dirty} title={tr("保存所有改动（Ctrl+S）", "Save all changes (Ctrl+S)")} aria-label={tr("保存所有改动", "Save all changes")} aria-busy={!!entry.saving} disabled={entry.saving || !dirty} onClick={() => saveAll()}><Icon name="save" size={14}/><span className="stgw-save-text" aria-hidden="true">{tr("保存改动", "Save changes")}</span></button>
            </span>}
            {!progressPage && !showEmptyCanvas && snapshot && !mentorVisible && mentor.onOpenRetell && <button className="stgw-retell-action" aria-label={tr("闭卷复述", "Recall")} title={tr("合上原文，用自己的话闭卷复述检验理解", "Hide the text and explain it in your own words")} onClick={() => mentor.onOpenRetell(context)}><Icon name="retell" size={14}/><span className="stgw-save-label">{tr("闭卷复述", "Recall")}</span></button>}{mentor.onToggle && !mentorVisible && <button className={mentorVisible ? 'stgw-selected stgw-teacher-launch' : 'stgw-teacher-launch'} aria-expanded={mentorVisible} aria-label={tr("老师", "Tutor")} title={tr("打开身边的老师", "Open tutor")} onClick={() => mentor.onToggle(context)}><Icon name="chat" size={15}/><span className="stgw-save-label">{tr("老师", "Tutor")}</span></button>}</div></div>
        {notice && <div className="stgw-note" role="status"><div>{notice}</div><button className="stgw-icon" aria-label={tr("关闭提示", "Dismiss")} onClick={() => setNotice('')}><Icon name="close" size={13}/></button></div>}
        {!readOnlyAnswer && entry?.error && <div className="stgw-note" data-tone="error" role="alert"><div>{entry.error}</div></div>}
        {!readOnlyAnswer && externalUpdate?.path === path && <div className="stgw-note" data-tone="warning" role="status"><div><p>{tr("导师或其他窗口更新了这份文档。你的草稿与作答已保留。", "Your tutor or another window updated this document. Your draft and answers are safe.")}</p><div className="stgw-note-actions"><button className="stgw-outline-button" onClick={() => setConflict({ ...externalUpdate, id: operationId(), error: '' })}>{tr("对照最新内容", "Compare versions")}</button></div></div></div>}
        {!readOnlyAnswer && !!entry?.orphanAnswers?.length && <div className="stgw-note" data-tone="warning" role="status"><div><p>{tr("题目在保存时发生变化，以下作答仍然保留。请复制到对应的新题目或完整文档后，再关闭提示。", "The questions changed during the save. Copy the answers below to the new questions or the full document before dismissing this notice.")}</p>{entry.orphanAnswers.map((answer, index) => <details className="stgw-previous" key={index}><summary>{asText(answer.round)} · {asText(answer.title) || tr('待归属作答', "Unmatched answers")}</summary><textarea readOnly aria-label={(isEnglish() ? `Recovered answer ${index + 1}` : `保留的作答 ${index + 1}`)} value={answer.text} style={{ width: '100%', minHeight: 100 }}/></details>)}<button className="stgw-outline-button" onClick={() => mutate(path, previous => ({ ...previous, orphanAnswers: [] }), true)}>{tr("已取回这些作答，关闭提示", "I’ve copied my answers. Dismiss")}</button></div></div>}
        {!readOnlyAnswer && !showEmptyCanvas && entry?.recovery && <div className="stgw-note" data-tone="warning" role="status"><div><p>{entry.recovery.outdated ? tr('发现来自旧版本的未保存草稿。恢复前请留意导师的最新修改。', "An unsaved draft is based on an older version. Check your tutor’s latest edits before restoring it.") : tr('上次离开时有未保存的草稿。', "You left an unsaved draft.")}<span className="stgw-muted"> {readableDate(entry.recovery.updatedAt)}</span></p><div className="stgw-note-actions"><button className="stgw-outline-button" onClick={recoverDraft}>{tr("恢复草稿", "Restore draft")}</button><button onClick={dismissDraft}>{tr("忽略此草稿", "Ignore draft")}</button></div></div></div>}
        <div className="stgw-scroll" data-reading={!progressPage && !showEmptyCanvas && view === 'read'} ref={scroll} id="stgw-view-panel" role="tabpanel" aria-labelledby={`stgw-view-${progressPage || view}`} tabIndex={0} onMouseUp={captureSelection} onKeyUp={event => { if (event.key === 'Shift' || event.key === 'Escape') captureSelection(); }}>
          {progressPage === 'models' ? <MentalModelsPage items={models} loading={modelsLoading} error={modelsError} course={course} onDelete={deleteModel} onOpenSource={sourcePath => navigate(sourcePath, undefined, 'read')} onStartRetell={mentor.onOpenRetell ? () => mentor.onOpenRetell(context) : null}/> : progressPage ? <LearningProgressPage kind={progressPage} data={data} course={course} workspaceId={workspaceId} onOpenProfile={() => navigate(profilePath, courseId, 'read')} onNavigate={navigate}/> : showEmptyCanvas ? <EmptyWorkbench view={view} phase={emptyPhase} extraDocs={extraDocs} profilePath={profilePath} mentorVisible={mentorVisible} busy={asking || mentor.busy} refreshing={refreshing} onOpenDocument={docPath => navigate(docPath, '', 'read', '')} onStagePrompt={mentor.onAsk ? intent => void ask(intent) : null} onOpenTeacher={mentor.onToggle ? () => mentor.onToggle(context) : null} onRefresh={() => void refreshWorkspace()} onSwitchView={next => changeView(next)}/> : documentLoading ? <ReadingSkeleton/> : documentError ? <Empty title={tr("这份文档暂时无法打开", "Can’t open this document right now")} actions={<button className="stgw-outline-button" onClick={() => { const currentPath = path; setPath(''); requestAnimationFrame(() => { if (mounted.current) setPath(currentPath); }); }}>{tr("重新读取文档", "Reload document")}</button>}>{documentError}</Empty> : !snapshot ? <Empty title={tr("选择一份课程文档", "Choose a course document")} actions={<>{mentor.onAsk && <button className="stgw-outline-button" onClick={() => mentor.onToggle?.(context)}><Icon name="chat" size={14}/>{tr("打开学习导师", "Open tutor")}</button>}<button onClick={refreshWorkspace}>{tr("重新扫描课程", "Rescan courses")}</button></>}>{tr("从上方选择课程和轮次，再打开阅读或作答。", "Choose a course and round above, then open Read or Answers.")}</Empty> : <div className="stgw-content" ref={reader} data-view={view}>
            <header className="stgw-reader-header" data-guide={onGuidePage || (!!course && view !== 'read')}>
              <div className="stgw-lesson-eyebrow"><span>{course?.subject || (path === profilePath ? tr('个人学习档案', "Learning profile") : tr('学习资料', "Study materials"))}</span>{round && <><span> / </span><span className="stgw-round-tag">{roundLabel(round)}</span></>}{course && data?.current?.courseId === courseId && <span>{tr("· 当前课程", "· Current course")}</span>}{!courses.length && <button type="button" className="stgw-return-empty" onClick={returnToEmptyCanvas}>{tr("← 返回工作台引导", "← Back to getting started")}</button>}</div>
              <div className="stgw-lesson-heading"><h1 className="stgw-lesson-title">{courseTitle}</h1></div>
              {!embedded && <p className="stgw-lesson-context">{readOnlyAnswer ? tr('查看这一轮留存的作答。', "Read your saved answers for this round.") : view === 'answer' ? tr('写下你的答案或练习记录，再请导师点评。', "Share your answer or practice notes, then ask your tutor for feedback.") : view === 'review' ? tr('沿着原始作答与导师反馈，回看理解是怎样改变的。', "Revisit your original answers and the tutor’s feedback to see what changed.") : asText(data?.current?.nextAction) || tr('沿着教学内容继续，把不确定的地方交给导师。', "Keep reading and ask your tutor about anything unclear.")}</p>}
            </header>
            {readOnlyAnswer ? roundAnswer ? <>
              <div className="stgw-review-intro">{tr("本轮作答记录 · 只读", "Answers for this round · Read only")}</div>
              <Markdown content={roundAnswer} path={path} workspaceId={workspaceId} onOpenDocument={navigate}/>
              {view === 'review' && mentor.onAsk && <div className="stgw-review-actions"><button className="stgw-outline-button" disabled={asking || mentor.busy} onClick={() => ask('review')}>{tr("请导师带我复习", "Review with tutor")}</button></div>}
            </> : <Empty title={tr("本轮暂无作答记录", "No answers yet for this round")}>{answerMissing ? tr('这门课还没有学生回答文档。', "This course has no answer sheet yet.") : tr('学生回答文档中没有识别到这一轮的题目或作答。', "No questions or answers found for this round in the answer sheet.")}</Empty>
            : view === 'read' ? renderDocumentEditor ? <SectionBoundary resetKey={path} label={tr("编辑器暂时无法显示，已保留下方完整 Markdown 源文。", "Editor unavailable. The full Markdown source is preserved below.")} fallback={<SourceEditor content={entry.content} path={path} onChange={changeContent}/>}>{renderDocumentEditor({ content: entry.content, path, workspaceId, onChange: changeContent, onOpenDocument: navigate, savedModels: models, onBookmarkVisual: api?.saveModel ? bookmarkDocumentVisual : null, onEditorReady: api => { editorApi.current = api; if (mounted.current) setEditorReady(!!api); }, readOnly: false })}</SectionBoundary> : <SectionBoundary resetKey={`${path}:${snapshot.version}`} fallback={<pre>{entry.content}</pre>}><Markdown content={entry.content} path={path} workspaceId={workspaceId} onOpenDocument={navigate}/></SectionBoundary> : view === 'answer' ? <>{questions.length ? <AnswerGuide round={roundLabel(round)} questions={questions} answers={entry.answers} onJump={jumpToQuestion}/> :
                <div className="stgw-review-intro">{tr('没有找到本轮题目。可以回到讲义，或请老师准备练习。', 'No questions found for this round. Revisit the lesson or ask your tutor for practice.')}</div>}
              {questions.length ? questions.map((question, index) => <SectionBoundary key={question.id} resetKey={`${path}:${snapshot.version}`} label={tr("这道题暂时无法排版，请在完整文档中作答。", "Couldn’t format this question. Answer in the full document.")}><Question question={question} index={index} total={questions.length} onJump={jumpToQuestion} text={Object.hasOwn(entry.answers, question.id) ? asText(entry.answers[question.id]) : question.answer.value} onAnswer={changeAnswer} path={path} workspaceId={workspaceId} onNavigate={navigate}/></SectionBoundary>) : <Markdown content={roundAnswer || entry.content} path={path} workspaceId={workspaceId} onOpenDocument={navigate}/>}
              {!!questions.length && <div className="stgw-answer-footer" tabIndex={-1} role="group" aria-label={tr('保存与评估', 'Save and review')}><p>{canAssess ? tr('评估请求会放进老师输入框。检查后，由你发送。', "Save to add your draft to the answer sheet. Review requests open in the tutor panel for you to check and send.") : tr('先写下至少一道题的回答，再请导师评估。', "Answer at least one question before requesting a review.")}</p><button className="stgw-outline-button" aria-busy={!!entry.saving} disabled={entry.saving || !dirty} onClick={() => saveAll()}>{entry.saving ? <><span className="stgw-spinner" aria-hidden="true"/>{tr("正在保存…", "Saving…")}</> : dirty ? tr('保存作答', "Save answers") : canAssess ? tr('已保存', 'Saved') : tr('保存作答', 'Save answers')}</button>{mentor.onAsk && <button className="stgw-primary" disabled={entry.saving || asking || mentor.busy || !canAssess} title={canAssess ? (dirty ? tr('先保存作答，再把评估请求放进老师输入框', "Save answers and prepare a review request") : tr('把评估请求放进老师输入框', "Prepare a review request")) : tr('先写下至少一道题的回答', "Answer at least one question first")} onClick={() => ask('assess')}><Icon name="send" size={13}/>{asking ? tr('正在准备…', "Preparing…") : dirty ? tr('保存并请导师评估', "Save and request review") : tr('请导师评估', "Ask tutor to review")}</button>}</div>}
              {!questions.length && mentor.onAsk && <button className="stgw-outline-button" disabled={asking || mentor.busy} onClick={() => ask('start_practice')}>{tr('请老师准备练习', 'Ask for practice')}</button>}
              <details className="stgw-record" style={{ marginTop: 28 }}><summary>{tr("完整原文与导师栏目", "Full document and tutor notes")}<small>{tr("包含所有轮次", "All rounds")}</small></summary><div className="stgw-record-body"><Markdown content={entry.content} path={path} workspaceId={workspaceId} onOpenDocument={navigate}/></div></details></> : view === 'review' ? <><div className="stgw-review-intro">
                {dirty ? tr('这里显示已保存的记录。作答页还有未保存的改动。', 'This view shows saved records. You have unsaved answers.') : tr('按轮次回看原答和老师的反馈。', 'Revisit your answers and feedback by round.')}
                <button onClick={() => changeView('answer')}>{tr('回到作答', 'Back to answers')}</button>
              </div>{roundAnswer ? <Markdown content={roundAnswer} path={path} workspaceId={workspaceId} onOpenDocument={navigate}/> : Array.isArray(recordBlocks) && recordBlocks.some(block => block.kind !== 'preamble') && entry.content === snapshot.content ? recordBlocks.filter(block => typeof block.content === 'string' && block.content.trim()).map((block, index) => <details className="stgw-record" key={`${block.start}:${index}`} open={block.kind === 'final' || index === recordBlocks.length - 1}><summary>{asText(block.title) || (block.kind === 'preamble' ? tr('文档说明', "Document notes") : tr('作答记录', "Answer history"))}<small>{block.kind === 'final' ? tr('导师复评与解析', "Tutor review and explanation") : block.kind === 'round' ? tr('原始作答 · 导师反馈', "Original answers · Tutor feedback") : tr('原文', "Source")}</small></summary><div className="stgw-record-body"><Markdown content={block.content} path={path} workspaceId={workspaceId} onOpenDocument={navigate}/></div></details>) : <Markdown content={entry.content} path={path} workspaceId={workspaceId} onOpenDocument={navigate}/>}{mentor.onAsk && <div className="stgw-review-actions"><button className="stgw-outline-button" disabled={asking || mentor.busy} onClick={() => ask('review')}>{tr("请导师带我复习", "Review with tutor")}</button><button className="stgw-primary" disabled={asking || mentor.busy} onClick={() => ask('continue')}>{tr("准备下一步学习", "Prepare next step")}</button></div>}</> : <SectionBoundary resetKey={`${path}:${snapshot.version}`} fallback={<pre>{entry.content}</pre>}><Markdown content={entry.content} path={path} workspaceId={workspaceId} onOpenDocument={navigate}/></SectionBoundary>}
            {course && <div className="stgw-study-actions">
              {view === 'read' && !onGuidePage && <button className="stgw-outline-button" onClick={openGuide}><Icon name="back" size={14}/>{tr('回到讲义', 'Back to lesson')}</button>}
              {view === 'read' && onGuidePage && (course.answerPath
                ? <button className="stgw-primary" onClick={() => changeView('answer')}>{tr('查看本轮题目', 'Open questions')}<Icon name="arrow" size={14}/></button>
                : mentor.onAsk && <button className="stgw-outline-button" disabled={asking || mentor.busy} onClick={() => ask('start_practice')}>{tr('请老师准备练习', 'Ask for practice')}</button>)}
              {view !== 'read' && <button onClick={openGuide}><Icon name="back" size={14}/>{tr('回到讲义', 'Back to lesson')}</button>}
              {view === 'answer' && !readOnlyAnswer && <button onClick={() => changeView('review')}>{tr('查看已保存的反馈', 'View saved feedback')}<Icon name="arrow" size={14}/></button>}
              {readOnlyAnswer && !!recordedRoundId && selectedRoundId !== recordedRoundId && <button className="stgw-outline-button" onClick={() => selectRound(course.rounds.find(r => r.id === recordedRoundId))}>{tr('回到当前轮', 'Current round')}</button>}
            </div>}
            {!answerMissing && <div className="stgw-file-label">
              <Icon name="file" size={12}/><span title={path} dir="auto">{path}</span>
              <button onClick={() => checkDocument()} title={tr("检查外部修改", "Check for external edits")}>{tr("检查更新", "Check for updates")}</button>
            </div>}
            <div className="stgw-bottom-hint" data-dirty={dirty && !readOnlyAnswer}><Icon name={dirty && !readOnlyAnswer ? 'edit' : 'check'} size={12}/><span>{dirty && !readOnlyAnswer ? tr('仍有草稿未写入文件', "Draft changes pending") : tr('内容来自工作区文件', "From workspace files")} {tr("· 学习状态以导师记录为准", "· Progress comes from tutor records")}</span>{mentor.onAsk && <button disabled={asking || mentor.busy} onClick={() => ask('ask')}><Icon name="chat" size={13}/>{tr("问导师", "Ask tutor")}</button>}</div>
            {Array.isArray(data?.warnings) && !!data.warnings.length && <details className="stgw-previous"><summary>{tr("工作区读取提示（", "Workspace notices (")}{data.warnings.length}{tr("）", ")")}</summary><ul>{data.warnings.map((warning, index) => <li key={index}>{workspaceNotice(asText(warning?.message) || asText(warning))}</li>)}</ul></details>}
          </div>}
        </div>
        {selection && mentor.onAsk && <SelectionToolbar anchor={selection} viewport={scroll} busy={mentor.busy} asking={asking} onAsk={intent => ask(intent, selection.text)} onDismiss={clearSelection} onError={selectionError}/>}
      </main>
    </div>}
    {conflict && <ConflictDialog conflict={conflict} entry={entries.current.get(conflict.path)} onClose={() => setConflict(null)} onReload={reloadFromConflict} onRetry={() => obtainConflict(conflict.path, {})}/>}
    {history && <HistoryDialog history={history} entry={entries.current.get(history.path)} workspaceId={workspaceId} onClose={closeHistory} onSelect={selectHistory} onRestore={restoreHistory}/>}
  </section>;
}

function SourceEditor({ content, path, onChange }) { return <textarea className="stgw-source" aria-label={(isEnglish() ? `Full Markdown document: ${basename(path)}` : `Markdown 完整文档：${basename(path)}`)} value={content} spellCheck={false} onChange={event => onChange(event.target.value)}/>; }
