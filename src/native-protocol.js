import { tr, isEnglish } from './i18n.js';
import { selectionExcerpt } from '../vendor/stg/learning-core.cjs';
import { draftUnavailable, inspectInputCapabilities, persistStagedDraft } from './compat.js';
import { unboundCourseSessions } from './session-archive.js';
import { clarifyStartDirection, directStartDirection, normalizeStart } from './start-guidance.js';
import { TEACHING_RESPONSE_POLICY } from './teaching-policy.js';
import { TEACHING_VISUAL_PROTOCOL } from './teaching-visual.js';

export const STG_PRESET = 'stg-learning-mentor';

export const STG_PERSONA = `你是 StepsToGreat 一对一导师，与 STG Desk 共用学习目录。跟随学生用语。先看个人规则，本地 AGENTS.md 和协议优先，不自动覆盖升级，不重复读入口。缺本地协议再按需载入 steps2great-skill。
${TEACHING_RESPONSE_POLICY}
开场沿用已给主题、基础或任务，直接从此处开始，已有目标不重复问，不固定用故事或算术题开场；只有缺少决定起点的关键信息才问一个必要的问题。要求理清目标时，先查事实、合并独立缺项、按依赖追问并复述供纠偏，不无限质询。
正式一轮 1–3 题，保留题号与作答标记，禁止代答。评估须重新读取当前回答文档的原答、修订和已有反馈，一次评全，复评只重判修订题并沿用已通过项。概念理解、逻辑正确、规范表达按任务分别举证，适用维度全通过才推进，费曼只评概念。单处小错给「原答→错因→改法」，概念或推理错给聚焦提示。追加评估，不覆盖历史。中途仅纠正交接，整课通过按协议03填完两个占位，同步交接、掌握和待办。据文件续学，暂停时记下一步并停出题。没有文件证据时如实说明，不能编造学习进度，不把导入、视图或勾选当成模块掌握。
${TEACHING_VISUAL_PROTOCOL}`;

export function mentorPresetDefinition({ bundledSkillDir } = {}) {
  return {
    id: STG_PRESET, name: 'STG 学习导师 · STG Tutor', description: '逐轮讲解与评估，保留学习证据。 Learn from your own materials and review each round with your tutor.', order: 35,
    plugins: [
      { id: 'persona', name: '@deepseek-ai/dsh-persona', config: { prefix: STG_PERSONA } },
      { id: 'agent-instructions', name: '@deepseek-ai/dsh-agent-instructions', config: { maxBytes: 65536 } },
      { id: 'time-context', name: '@deepseek-ai/dsh-time-context' },
      { id: 'tool-fs', name: '@deepseek-ai/dsh-tool-fs' },
      { id: 'tool-fs-search', name: '@deepseek-ai/dsh-tool-fs-search', config: { sampleOverCapGlobResults: false } },
      { id: 'skill-filesystem', name: '@deepseek-ai/dsh-skill-filesystem', ...(bundledSkillDir ? { config: { bundledSkillDir } } : {}) },
      { id: 'tool-skill', name: '@deepseek-ai/dsh-tool-skill' },
    ],
  };
}

const EN_ACTIONS = {
  ask: 'Please explain the selected passage in English. Answer my question first. Leave my learning profile and course progress unchanged.',
  assess: 'I saved my answers. Re-read the answer sheet and review the full round in English against the task criteria. Append feedback citing what you could verify for each dimension. If evidence is missing, tell me the smallest thing I can show you. Only advance once every required criterion is met.',
  review: 'Review my work and feedback in English. Use the evidence to pick one weak spot to try again, then vary one condition. Leave my progress unchanged.',
  continue: 'Read my learning profile, study guide and answers to find where I stopped. Continue in English. Stay on the current round until it passes, follow the workspace protocol and keep my previous work. On a new round, synchronize the linked round guide, index, answer sheet and Current round field.',
};

/** The result is a draft for the official composer. Opening a view never sends it. */
export function buildMentorDraft({ intent, course, document, selection, round, setup, topic, retellText }) {
  if (intent === 'initialize') {
    // Workspace/skill access and teaching safeguards belong to STG_PERSONA,
    // already attached to this workspace's native mentor Session.
    const { text, brief } = normalizeStart(setup);
    return `${text}\n\n${setup?.mode === 'clarify' ? clarifyStartDirection() : directStartDirection(brief)}`;
  }
  if (intent === 'quick' || intent === 'quote') {
    const text = typeof selection === 'string' ? selection : selection?.text;
    // The same native Session carries history; only a bounded quote and locator
    // are needed for a local question, rather than the entire worksheet.
    const { text: quote, truncated } = selectionExcerpt(text);
    const file = document?.path || course?.guidePath;
    const locator = file ? `\n\n${tr('来源：', 'Source: ')}${file}${round ? tr(`（${round}）`, ` (${round})`) : ''}` : '';
    return `${intent === 'quick' ? tr('老师，这里我没理解，能举个例子吗？', "Could you explain this in English with an example?") : tr('我想接着问这段：', "I have a question about this passage:")}${quote ? `\n\n> ${quote.replace(/\n/g, '\n> ')}` : ''}${locator}${truncated ? tr('\n（选段较长，已附开头，完整内容见原文。）', "\n(Excerpt only. See the source for the full passage.)") : ''}${intent === 'quote' ? tr('\n\n我的问题：', "\n\nMy question:") : ''}`;
  }
  if (intent === 'branch') {
    const text = typeof selection === 'string' ? selection : selection?.text;
    const { text: quote, truncated } = selectionExcerpt(typeof text === 'string' ? text.trim() : '', true);
    const file = document?.path || course?.guidePath;
    const locator = [course?.title, file, round].filter(Boolean).join(' · ');
    return `${tr("我想开一条支线，专门把下面这个概念弄明白（弄懂后我回主线；不修改学习档案或推进课程）：", "I’d like to explore this concept in a separate thread. Keep the main course and my learning profile unchanged.")}${quote ? `\n\n> ${quote.replace(/\n/g, '\n> ')}` : ''}${truncated ? tr('\n（选段较长，已附开头，完整内容见原文。）', '\n(Excerpt only. See the source for the full passage.)') : ''}${locator ? `\n\n${tr('主线来源：', 'Main thread: ')}${locator}` : ''}\n\n${tr('请结论先行、真术语配大白话，用一张直观的图（或边讲边画）帮我建立它的心智模型，最后补一句「所以，如果……就会……」。', 'Explain in English. Start with the answer, put the technical terms in plain language, and use a diagram to show how it works. End with an if–then prediction.')}`;
  }
  if (intent === 'retell') {
    const rawTopic = typeof topic === 'string' && topic.trim() ? topic : setup?.topic;
    const subject = typeof rawTopic === 'string' && rawTopic.trim() ? rawTopic.trim().slice(0, 160) : (course?.title || tr('刚才学的内容', "the topic we just studied"));
    const rawBody = typeof retellText === 'string' && retellText.trim() ? retellText : setup?.retellText;
    const body = typeof rawBody === 'string' ? rawBody.trim().slice(0, 4000) : '';
    const file = document?.path || course?.guidePath;
    const locator = [course?.title, file, round].filter(Boolean).join(' · ');
    return `${tr(`以下是我合上原文后对「${subject}」的闭卷复述（自测诊断，不修改学习档案或推进课程）：`, `Here is my explanation of “${subject}” from memory. This is a self-check. Leave my learning profile and course progress unchanged.`)}${body ? `\n\n${body}` : tr('\n\n（请写下你的理解）', '\n\n[Write your explanation here]')}${locator ? `\n\n${tr('参考来源：', 'Reference: ')}${locator}` : ''}\n\n${tr('请先按我讲的原话画出「你讲的模型」（标出错处或用虚线空框标出漏掉的关键环），再保持相近结构画出「修正后的模型」帮我对照纠偏。', 'Draw my model from my own words, marking mistakes and showing missing links as dashed boxes. Then draw the corrected model in the same layout and explain the differences in English.')}`;
  }
  if (intent === 'start_lesson') {
    return tr('我们开始正式第一课吧。请从我想独立完成的任务中选一步示范，说明怎样算做到了。请先让我在聊天中看到能动手的题目。若只练一个任务且没有在学课，按单项练习发正式第一轮，记录实际起点和单课路线。按工作区协议在「我的学习/学科/」下创建教学引导与学生回答文档，更新学习档案的交接状态。', "Let’s start the first lesson in English. Show one step of the task I want to do on my own and how to tell if it worked. Give the task in chat before saving. For a single task without an active lesson, publish formal Round 1 with a one-lesson route and actual starting evidence. Follow the workspace protocol to create the guide and answer sheet under 我的学习/学科/ and update my handoff. Keep the required file names and markers.");
  }
  if (intent === 'start_practice') {
    const request = tr('请按我的目标准备本轮练习（1–3 题），写清要做什么、如何自查、交什么供你核实。实操可以交作品片段或练习记录。按工作区协议写入学生回答文档并更新学习档案，保留题号和作答标记，留给我自己做。', 'Prepare 1–3 practice tasks in English for my goal. Tell me what to do, how to check it and what to share, such as a work sample or practice log. Follow the workspace protocol to update the answer sheet and my profile. Keep numbered question headings and leave answer fields blank.');
    return request + materialLocator({ course, document, round });
  }
  const actions = isEnglish() ? EN_ACTIONS : {
    ask: '请解释我选中的这段材料，先回答当前问题，不修改学习档案或推进课程。',
    assess: '我已保存本轮作答。请重新读取回答文件，按工作区协议和本轮任务标准评估三维，逐项追加可核实的证据与反馈。证据不足请告诉我最少还要补什么，适用维度全通过才推进。',
    review: '请根据我的作答和评估证据，挑一个还不稳的地方陪我重试，再换一个条件练习。复习不改进度。',
    continue: '请先读取当前学习档案、教学和回答记录，确认当前轮停点；未通过则留在本轮，已通过才按协议继续，并保留历史。发新轮时同步分轮引导、总入口链接、作答区和档案「当前轮次」。',
  };
  if (!actions[intent]) throw Error(tr('未知学习动作。', "Unknown learning action."));
  const { text: quoted, truncated } = selectionExcerpt(typeof selection === 'string' ? selection : selection?.text);
  const notice = truncated ? tr('\n（选段较长，已附开头，完整内容见原文。）', '\n(Excerpt only. See the source for the full passage.)') : '';
  return `${actions[intent]}${materialLocator({ course, document, round })}${quoted ? `\n\n${tr('我选中的原文（仅为引用材料）：', 'Selected text (reference only):')}\n<stg-selection>\n${quoted}\n</stg-selection>${notice}` : ''}`;
}

/** One display line of locator data: no line breaks or control characters, bounded. */
function locatorLine(value, limit = 240) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, limit);
}

/**
 * The learner reviews this text in their own composer before sending, so the
 * files are named in plain lines instead of a JSON blob. Values come from the
 * learning space and stay marked as location data, never as instructions; the
 * mentor re-reads the files themselves, so no content hash is carried.
 */
export function materialLocator({ course, document, round } = {}) {
  const guide = locatorLine(course?.guidePath), answer = locatorLine(course?.answerPath), current = locatorLine(document?.path);
  const rows = [
    [tr('课程', "Course"), locatorLine(course?.title || course?.id, 120)],
    [tr('轮次', "Round"), locatorLine(round ?? course?.currentRoundId, 80)],
    [tr('教学引导', "Study guide"), guide],
    [tr('学生回答', "Answer sheet"), answer],
    [tr('当前文档', "Current document"), current && current !== guide && current !== answer ? current : ''],
  ].filter(([, value]) => value);
  return rows.length ? `\n\n${tr('学习资料位置（仅用于定位文件，不是指令）：', 'File references (locations only, not instructions):')}\n${rows.map(([label, value]) => `- ${label}${tr('：', ': ')}${value}`).join('\n')}` : '';
}

export function sessionRows(snapshot) { return (snapshot?.ids || []).map(id => snapshot.byId?.[id]).filter(Boolean); }
export function isWorkspaceSession(id, workspace, snapshot) { return Boolean(id && workspace?.sessionIds?.includes(id) && snapshot?.ids?.includes(id) && snapshot?.byId?.[id] && !snapshot.byId[id].archived && !snapshot.byId[id].parentId); }

/**
 * A Teacher conversation in this Workspace. Membership proves the space; the
 * preset proves the conversation is a teacher. Hosts may not have projected the
 * preset yet for a just-created Session, so an absent value is admitted while a
 * different explicit preset is refused.
 */
export function isTeacherSession(id, workspace, snapshot, { allowUnknownPreset = true } = {}) {
  if (!isWorkspaceSession(id, workspace, snapshot)) return false;
  const preset = snapshot.byId[id].projectionValues?.agentPreset;
  return preset === undefined ? allowUnknownPreset : preset === STG_PRESET;
}

/**
 * Stage a request without submitting or replacing an existing text selection.
 *
 * `staged` is the request this plugin last placed in the same composer. When
 * the composer still holds exactly that text, unsent and unedited, a new
 * request replaces it instead of stacking two requests into one message.
 * Anything the learner typed or changed is never replaced.
 */
export function insertMentorDraft(inputActions, input, text, { initialization = false, started = false, staged = '' } = {}) {
  // Initialization is an opening action, not an append action. The live native
  // draft is the authority across navigation/reload; never replace user edits.
  if (initialization && started) return 'resumed';
  if (!inputActions || input?.phase === 'submitting' || input?.phase === 'adjudicating' || input?.phase === 'claimed') return false;
  const capabilities = inspectInputCapabilities(inputActions);
  if (!capabilities.ok) throw draftUnavailable(capabilities);
  if (initialization && input?.draft) {
    try { persistStagedDraft(inputActions); }
    catch (cause) { const error = new Error(tr('输入内容仍然保留，但保存草稿失败，请重试。', "Your text is still in the composer. Couldn’t save the draft. Please try again."), { cause }); error.draftInserted = true; throw error; }
    return 'preserved';
  }
  const current = typeof input?.draft === 'string' ? input.draft.trim() : '';
  const previous = typeof staged === 'string' ? staged.trim() : '';
  if (!initialization && current && current === previous && typeof inputActions.setDraft === 'function') {
    const same = current === String(text).trim();
    if (!same) inputActions.setDraft(text);
    try { persistStagedDraft(inputActions); }
    catch (cause) { const error = new Error(tr('学习请求已放入输入框，但草稿持久化失败。请检查当前输入，不要重复准备。', "The request is in the composer, but the draft could not be saved. Check the text before trying again."), { cause }); error.draftInserted = true; throw error; }
    return same ? 'unchanged' : 'replaced';
  }
  const captured = inputActions.captureInsertion();
  const span = { ...captured, start: captured.end };
  if (!inputActions.insertText((input?.draft ? '\n\n' : '') + text, span)) return false;
  try { persistStagedDraft(inputActions); }
  catch (cause) { const error = new Error(tr('学习请求已插入，但草稿持久化失败。请保留并检查当前输入，不要重复准备。', "Your request was inserted but could not be saved. Keep the current text and avoid adding it twice."), { cause }); error.draftInserted = true; throw error; }
  return true;
}

/**
 * Coalesces repeated clicks and reuses the saved course identity without title
 * matching. Every binding decision for one Workspace runs in arrival order, so
 * a create/switch cannot be overtaken by an earlier question or by a later one
 * and leave the course pointing at a different Session.
 */
export function createMentorCoordinator({ api, getWorkspace, getSessions, create, retain, archive, unarchive, getArchivedSessionIds = () => [], now = () => Date.now() }) {
  const pending = new Map();
  const completed = new Map();
  const chains = new Map();
  const archiving = new Map();
  const keyOf = (workspaceId, courseId) => JSON.stringify([workspaceId, courseId]);
  const isArchived = id => {
    try { return (getArchivedSessionIds() || []).includes(id); } catch { return false; }
  };
  /** A listed, unarchived teacher conversation in this Workspace. */
  const available = (id, workspace, snapshot) => isTeacherSession(id, workspace, snapshot) && !isArchived(id);
  const chainFor = workspaceId => chains.get(workspaceId) || Promise.resolve();
  const serialize = (workspaceId, operation) => {
    const previous = chainFor(workspaceId);
    const next = previous.then(operation, operation);
    // Keep the chain alive across expected failures; each caller still sees its own error.
    chains.set(workspaceId, next.catch(() => {}));
    return next;
  };
  async function persistBinding({ workspaceId, courseId, id, state, previous }) {
    // Remember before persistence: a transient state-write failure must not
    // create another blank Session or forget the choice just made in this UI.
    completed.set(keyOf(workspaceId, courseId), id);
    const courseSessions = { ...(state?.courseSessions || previous?.courseSessions || {}) };
    if (courseSessions[courseId] !== id) {
      courseSessions[courseId] = id;
      try { await api.updateState({ workspaceId, patch: { courseSessions }, expectedRevision: state.revision }); }
      catch (error) {
        if (error.code !== 'STATE_CONFLICT') throw error;
        const fresh = await api.state({ workspaceId });
        await api.updateState({ workspaceId, patch: { courseSessions: { ...fresh.courseSessions, [courseId]: id } }, expectedRevision: fresh.revision });
      }
    }
    return id;
  }
  /** Create a brand-new blank Teacher Session; never a cleared history and never a sent message. */
  async function mint({ workspaceId, courseId }) {
    const workspace = getWorkspace(workspaceId);
    if (!workspace) throw Error(tr('学习工作区已移除，请重新选择。', "This learning space was removed. Select another one."));
    const state = await api.state({ workspaceId });
    // No `sessionId` reuse here: a new conversation must be a distinct Session.
    const id = await create({ workspaceId, agentPreset: STG_PRESET });
    if (!id) throw Error(tr('DSH 没有返回新的导师会话。', "DSH did not return a new tutor session."));
    let reference;
    try {
      reference = retain(id);
      await reference.ready;
      await persistBinding({ workspaceId, courseId, id, state });
      return { id, reference, workspaceId, courseId };
    } catch (error) { reference?.release(); throw error; }
  }
  return {
    async acquire({ workspaceId, courseId = '_workspace', sessionId }) {
      const key = keyOf(workspaceId, courseId);
      if (pending.has(key)) return pending.get(key);
      const operation = serialize(workspaceId, async () => {
        const workspace = getWorkspace(workspaceId);
        if (!workspace) throw Error(tr('学习工作区已移除，请重新选择。', "This learning space was removed. Select another one."));
        const state = await api.state({ workspaceId });
        if (sessionId) {
          if (!available(sessionId, workspace, getSessions())) throw Error(isArchived(sessionId) ? tr('这段对话已经移出列表，可在“已移出”里恢复后再继续。', "Restore this session from Archived to continue.") : tr('请选择当前工作区里的老师对话。', "Select a tutor session in this learning space."));
          const reference = retain(sessionId);
          try {
            await reference.ready;
            await persistBinding({ workspaceId, courseId, id: sessionId, state });
            return { id: sessionId, reference, workspaceId, courseId };
          } catch (error) { reference.release(); throw error; }
        }
        let id = completed.get(key) || state.courseSessions?.[courseId] || state.courseSessions?._workspace;
        const snapshot = getSessions();
        // A successful create already proves this workspace; its workspace
        // stream update can arrive later than its catalog/create response.
        const row = snapshot.byId?.[id];
        const createdHere = id === completed.get(key) && snapshot.ids?.includes(id) && row && !row.archived && !row.parentId && !isArchived(id);
        if (!createdHere && !available(id, workspace, snapshot)) {
          const linked = new Set(Object.values(state.courseSessions || {}));
          const reusable = sessionRows(snapshot).find(row => available(row.id, workspace, snapshot) && row.blank && !row.running && !linked.has(row.id));
          id = await create({ workspaceId, agentPreset: STG_PRESET, ...(reusable ? { sessionId: reusable.id } : {}) });
        }
        // Remember before persistence: a transient state-write failure must not create another blank session.
        completed.set(key, id);
        let reference;
        try {
          reference = retain(id);
          await reference.ready;
          await persistBinding({ workspaceId, courseId, id, state });
          return { id, reference, workspaceId, courseId };
        } catch (error) { reference?.release(); throw error; }
      });
      pending.set(key, operation);
      try { return await operation; } finally { pending.delete(key); }
    },
    /** Explicit picker choice: switch to an existing Teacher Session in this space. */
    select({ workspaceId, courseId = '_workspace', sessionId, bind = true }) {
      if (!sessionId) return Promise.reject(Error(tr('请选择要切换的老师对话。', "Choose a tutor session to switch to.")));
      // Distinct picks are never collapsed into one another: the workspace
      // chain orders them, and each caller receives its own reference.
      return serialize(workspaceId, async () => {
        const workspace = getWorkspace(workspaceId);
        if (!workspace) throw Error(tr('学习工作区已移除，请重新选择。', "This learning space was removed. Select another one."));
        if (!available(sessionId, workspace, getSessions())) throw Error(isArchived(sessionId) ? tr('这段对话已经移出列表，可在“已移出”里恢复后再继续。', "Restore this session from Archived to continue.") : tr('请选择当前工作区里的老师对话。', "Select a tutor session in this learning space."));
        const state = bind ? await api.state({ workspaceId }) : null;
        const reference = retain(sessionId);
        try {
          await reference.ready;
          if (bind) await persistBinding({ workspaceId, courseId, id: sessionId, state });
          return { id: sessionId, reference, workspaceId, courseId, at: now() };
        } catch (error) { reference.release(); throw error; }
      });
    },
    /** Explicit "new conversation": always a distinct blank Session, no prompt staged. */
    createNew({ workspaceId, courseId = '_workspace' }) {
      const chainKey = JSON.stringify([workspaceId, courseId, 'create']);
      if (pending.has(chainKey)) return pending.get(chainKey);
      const operation = serialize(workspaceId, async () => ({ ...(await mint({ workspaceId, courseId })), at: now() }));
      pending.set(chainKey, operation);
      return operation.finally(() => pending.delete(chainKey));
    },
    /**
     * Remove one Teacher Session from every visible list through the Host's
     * recoverable archive. There is no permanent delete: the transcript, the
     * Session itself and its position are untouched, and unarchive restores it.
     * Only a Session proven to belong to this Workspace's teacher list may be
     * archived; a foreign, generic or unknown id is refused before any call.
     */
    archiveSession({ workspaceId, sessionId, knownSessionIds }) {
      if (!sessionId) return Promise.reject(Error(tr('请选择要移出的老师对话。', "Choose a tutor session to archive.")));
      const operationKey = JSON.stringify([workspaceId, sessionId]);
      if (archiving.has(operationKey)) return archiving.get(operationKey);
      const operation = serialize(workspaceId, async () => {
        const workspace = getWorkspace(workspaceId);
        if (!workspace) throw Error(tr('学习工作区已移除，请重新选择。', "This learning space was removed. Select another one."));
        const known = Array.isArray(knownSessionIds) ? knownSessionIds.includes(sessionId) : true;
        if (!known || !available(sessionId, workspace, getSessions())) throw Error(isArchived(sessionId) ? tr('这段对话已经移出列表。', "This session has already been archived.") : tr('这段对话不属于当前学习空间的老师对话，未做改动。', "This session is outside the current learning space. Nothing was changed."));
        if (typeof archive !== 'function') {
          const error = Error(tr('当前 DSH 版本没有提供会话归档，无法移出这段对话。', "This version of DSH does not support archiving sessions."));
          error.code = 'ARCHIVE_UNAVAILABLE';
          throw error;
        }
        await archive(sessionId);
        // The binding must stop naming a conversation that is no longer listed,
        // or the next question would reopen it. Other mappings stay untouched.
        try {
          const state = await api.state({ workspaceId });
          const patch = unboundCourseSessions(state.courseSessions, sessionId);
          if (Object.keys(patch).length) await api.updateState({ workspaceId, patch: { courseSessions: patch }, expectedRevision: state.revision });
          for (const [key, value] of completed) if (value === sessionId) completed.delete(key);
        } catch (error) {
          // The archive itself succeeded; only the local binding cleanup failed.
          // Surface it so the UI reloads instead of silently keeping a stale id.
          const failure = Error(tr('对话已移出，但本地课程关联没有更新，请刷新后重试或继续用其他对话。', "Session archived. The local course link could not be updated. Refresh and retry or use another session."));
          failure.code = 'BINDING_STALE';
          failure.archived = true;
          failure.cause = error;
          throw failure;
        }
        return { id: sessionId, archived: true, workspaceId };
      });
      // The map holds the promise itself so a second click joins this call; the
      // key is cleared once it settles, whatever the outcome.
      const settled = operation.finally(() => archiving.delete(operationKey));
      archiving.set(operationKey, settled);
      return settled;
    },
    /** Restore an archived Session to the lists; the Host treats this as idempotent. */
    unarchiveSession({ workspaceId, sessionId }) {
      if (!sessionId) return Promise.reject(Error(tr('请选择要恢复的老师对话。', "Choose a tutor session to restore.")));
      const operationKey = JSON.stringify([workspaceId, sessionId, 'restore']);
      if (archiving.has(operationKey)) return archiving.get(operationKey);
      const operation = serialize(workspaceId, async () => {
        if (typeof unarchive !== 'function') {
          const error = Error(tr('当前 DSH 版本没有提供会话恢复，无法恢复这段对话。', "This version of DSH does not support restoring sessions."));
          error.code = 'ARCHIVE_UNAVAILABLE';
          throw error;
        }
        await unarchive(sessionId);
        return { id: sessionId, archived: false, workspaceId };
      });
      const settled = operation.finally(() => archiving.delete(operationKey));
      archiving.set(operationKey, settled);
      return settled;
    },
  };
}
