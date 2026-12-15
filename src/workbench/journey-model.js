import { tr } from '../i18n.js';
import { flattenFiles, initialLocation, normalizeCourses } from './model.js';
import { CLARIFY_START_NOTE, DIRECT_START_NOTE, EMPTY_DIRECT_NOTE, SAVED_CONTINUE_HINT, SAVED_OPENING_NOTE, SAVED_OPENING_STALE, SAVED_RESTART_EMPTY, SAVED_RESTART_HINT } from '../start-guidance.js';

export const SETUP_MODES = ['clarify', 'direct'];
export const SETUP_STEPS = [
  { id: 'clarify', get title() { return tr('聊清目标', "Set your goal"); }, get detail() { return tr('已有信息不重问，关键选择由你确认。', "Skip what you’ve already covered. You make the key decisions."); } },
  { id: 'explore', get title() { return tr('先试一个小问题', "Try one small problem"); }, get detail() { return tr('从具体场景开始，不急着读长课件。', "Start with a real example and build from there."); } },
  { id: 'placement', get title() { return tr('找到真实起点', "Find your starting point"); }, get detail() { return tr('只补必要的摸底，够定起点就停。', "Answer just enough questions to choose where to begin."); } },
  { id: 'plan', get title() { return tr('一起确定路线', "Make a plan together"); }, get detail() { return tr('依据实际回答安排前几课。', "Shape the first lessons around your answers."); } },
];

/** Setup preferences are not a second progress record or assessment source. */
export function normalizeSetup(value) {
  return { mode: SETUP_MODES.includes(value?.mode) ? value.mode : 'direct', brief: typeof value?.brief === 'string' ? value.brief.slice(0, 2000) : '' };
}
export const setupKey = workspaceId => `stg-learning.setup.v1:${workspaceId}`;
export function readSetup(storage, workspaceId) {
  try { return normalizeSetup(JSON.parse(storage?.getItem(setupKey(workspaceId)) || 'null')); }
  catch { return normalizeSetup(null); }
}
export function saveSetup(storage, workspaceId, value) {
  try { storage?.setItem(setupKey(workspaceId), JSON.stringify(normalizeSetup(value))); } catch { /* Optional UI draft only. */ }
}

const SCAFFOLD_FILES = new Set([
  '我的学习/00-学习档案.md',
  '00-学习档案.md',
  '我的学习/README.md',
  '我的学习/我的规则.md',
  '我的学习/我的规则.en.md',
  '资料/README.md',
]);

/** Boilerplate template files created by workspace initialization, never real lessons. */
export function isScaffoldDocument(relativePath) {
  if (typeof relativePath !== 'string') return false;
  const normalized = relativePath.replace(/\\/g, '/').replace(/^\.\//, '');
  return SCAFFOLD_FILES.has(normalized);
}

/** Non-scaffold readable documents (e.g. tutor handouts, placement, route notes). */
export function extraWorkspaceDocuments(tree) {
  return flattenFiles(tree).filter(file => !isScaffoldDocument(file.path));
}

/**
 * Decide whether the learning space should enter the dual-pane Workbench
 * directly (document canvas + side teacher) instead of the kickoff welcome.
 *
 * Once the learner has sent at least their first message (`hasStartedSession`)
 * or a course already exists, entering learning (or clicking "学习内容") goes
 * straight into the Workbench — showing a designed empty canvas until the
 * teacher publishes Lesson 1. Unsent drafts (`hasStartedSession === false`)
 * stay on the kickoff/resume screen so the learner can edit or switch topics.
 */
export function shouldEnterWorkbench({ journey, hasStartedSession = false, pane = 'conversation' } = {}) {
  if (journey?.course) return true;
  if (hasStartedSession === true) return true;
  return Boolean(journey?.phase && journey.phase !== 'clarify' && pane === 'documents');
}

/** File existence describes available evidence, never successful completion. */
export function deriveJourney(overview) {
  const courses = normalizeCourses(overview?.courses);
  const location = overview ? initialLocation(overview) : {};
  const course = courses.find(row => row.id === location.courseId) || null;
  const files = flattenFiles(overview?.tree);
  const placement = files.find(file => /(?:^|\/)00[-_]摸底测试\.(?:md|markdown)$/i.test(file.path));
  const route = files.find(file => /(?:^|\/)00[-_]课程路线\.(?:md|markdown)$/i.test(file.path));
  const phase = course ? 'learning' : route ? 'plan' : placement ? 'placement' : 'clarify';
  const phaseLabel = { learning: tr('已有课程', "Course available"), plan: tr('已有路线记录', "Plan on file"), placement: tr('已有摸底记录', "Placement on file"), clarify: tr('还没有课程', "No courses yet") }[phase];
  const courseKey = course?.id || '_workspace';
  return {
    phase, phaseLabel, course,
    context: { course, round: course?.rounds?.find(round => round.id === course.currentRoundId)?.title || '' },
    savedSessionId: overview?.state?.courseSessions?.[courseKey] || overview?.state?.courseSessions?._workspace || null,
    nextAction: phase !== 'clarify' && typeof overview?.current?.status === 'string' ? overview.current.status : '',
    placementPath: placement?.path || null, routePath: route?.path || null,
  };
}

/**
 * The opening page's explicit choice when a saved conversation already exists.
 *
 * A saved conversation is only "continue"-able while the host still lists it in
 * this Workspace; a stale binding (archived or deleted elsewhere) must not look
 * like a conversation the buttons can reopen. Restart is always available and
 * only applies the edited topic when the learner actually presses it.
 */
export function deriveOpeningPlan({ savedSessionId, savedAvailable = true, brief = '', mode = 'direct' } = {}) {
  const saved = typeof savedSessionId === 'string' && savedSessionId ? savedSessionId : '';
  const checking = Boolean(saved && savedAvailable === null);
  const usable = Boolean(saved && savedAvailable);
  const hasBrief = typeof brief === 'string' && brief.trim() !== '';
  return {
    savedSessionId: saved,
    canContinue: usable,
    checking,
    // A stale or archived binding is reported, not silently offered.
    stale: Boolean(saved && savedAvailable === false),
    canRestart: true,
    continueHint: tr(SAVED_CONTINUE_HINT, "Your previous messages and unsent draft stay in the original session."),
    restartHint: mode === 'clarify' ? tr(CLARIFY_START_NOTE, "One question at a time. Your tutor suggests, you decide.") : hasBrief ? tr(SAVED_RESTART_HINT, "Start a new session and keep the previous conversation and drafts.") : tr(SAVED_RESTART_EMPTY, "No topic needed. Your tutor will ask one question to help you choose a starting point."),
    openingNote: tr(SAVED_OPENING_NOTE, "Find your previous conversation and drafts under Sessions."),
    staleNote: tr(SAVED_OPENING_STALE, "The previous session is no longer in this space. Check Archived under Sessions to restore it."),
    startNote: mode === 'clarify' ? tr(CLARIFY_START_NOTE, "One question at a time. Your tutor suggests, you decide.") : hasBrief ? tr(DIRECT_START_NOTE, "Start with your question or the first step of your task.") : tr(EMPTY_DIRECT_NOTE, "No topic yet? Your tutor will ask one question to get you started."),
  };
}
