import test from 'node:test';
import assert from 'node:assert/strict';
import { bindLanguage, language, languagePreference, setLanguage, subscribeLanguage, tr, uiLocale } from '../src/i18n.js';
import { createWorkbenchApi, WorkbenchApiError } from '../src/api.js';
import { teacherSessionLabel } from '../src/teacher-sessions.js';
import { buildMentorDraft } from '../src/native-protocol.js';
import { validateLearningName } from '../src/learning-name.js';
import { roundLabel, progressLabel } from '../src/workbench/learning-labels.js';
import { deriveOpeningPlan, SETUP_STEPS } from '../src/workbench/journey-model.js';

test('follows the host, respects an explicit choice, and releases the subscription', t => {
  let active = 'en-US', notify;
  const received = [];
  const stop = subscribeLanguage(() => received.push(language()));
  const dispose = bindLanguage({ getSnapshot: () => ({ active }), subscribe(fn) { notify = fn; return () => { notify = null; }; } });
  t.after(() => { stop(); dispose(); setLanguage('auto'); });
  assert.equal(uiLocale(), 'en-US');
  assert.equal(SETUP_STEPS[0].title, 'Set your goal');
  assert.equal(teacherSessionLabel({ blank: true }), 'New session');
  assert.equal(teacherSessionLabel({ title: '新对话' }), '新对话');
  assert.match(deriveOpeningPlan({ brief: 'Calculus' }).startNote, /question/);
  assert.match(validateLearningName('NUL'), /Windows reserves/);
  setLanguage('en');
  active = 'zh-CN';
  notify();
  assert.equal(languagePreference(), 'en');
  assert.equal(tr('学习', 'Learn'), 'Learn');
  setLanguage('auto');
  assert.equal(tr('学习', 'Learn'), '学习');
  assert.equal(SETUP_STEPS[0].title, '聊清目标');
  assert.deepEqual(received, ['en', 'en', 'zh']);
  dispose();
  assert.equal(notify, null);
});

test('English drafts preserve quotes, locators, learner input and evidence rules', t => {
  setLanguage('en');
  t.after(() => setLanguage('auto'));
  const draft = (intent, options = {}) => buildMentorDraft({ intent, ...options });
  assert.match(draft('initialize'), /one question in English/);
  assert.match(draft('initialize', { setup: { mode: 'clarify', brief: 'Calculus' } }), /^Calculus\n\nHelp me clarify/);
  assert.match(draft('initialize', { setup: { brief: 'Why?' } }), /^Why\?\n\nStart in English/);
  assert.match(draft('quote', { selection: '第一行\nSecond line' }), /> 第一行\n> Second line\n\nMy question:$/);
  assert.match(draft('quick', { selection: 'x'.repeat(5000) }), /> x{2400}\n\(Excerpt only/);
  assert.match(draft('branch'), /unchanged/);
  assert.match(draft('retell', { topic: 'Recursion', retellText: 'My idea' }), /Recursion.*unchanged.\n\nMy idea/);
  assert.match(draft('ask', { selection: '课程' }), /<stg-selection>\n课程\n<\/stg-selection>/);
  const assess = draft('assess', { course: { title: '中文标题', answerPath: '我的学习/a.md' } });
  assert.match(assess, /Re-read the answer sheet.*Only advance/);
  assert.match(assess, /Course: 中文标题\n- Answer sheet: 我的学习\/a.md/);
  assert.match(draft('start_lesson'), /我的学习\/学科\//);
  assert.match(draft('start_practice'), /1–3/);
  assert.match(draft('review'), /evidence/);
  assert.match(draft('continue'), /until it passes/);
});

test('localizes structured progress without translating user content', t => {
  setLanguage('en');
  t.after(() => setLanguage('auto'));
  assert.equal(roundLabel('第十二轮教学'), 'Round 12');
  assert.equal(roundLabel('我的第一轮复习'), '我的第一轮复习');
  assert.equal(progressLabel('第二轮 · 待作答'), 'Round 2 · Awaiting answers');
  assert.equal(progressLabel('学习档案 · 1 / 2 项已掌握（1 项待记录）', { complete: 1, total: 2, pending: 1 }), 'Learning profile · 1 of 2 mastered (1 pending)');
  assert.equal(progressLabel('尚未记录'), 'No record yet');
});

test('English is sent only on create and API failures retain recovery details', async t => {
  setLanguage('en');
  t.after(() => setLanguage('auto'));
  const sent = [];
  const api = createWorkbenchApi({ fetch: async (_, init) => {
    sent.push(JSON.parse(init.body));
    return { ok: true, json: async () => ({ ok: true, data: {} }) };
  } });
  const request = { operationId: 'test', name: 'Algebra' };
  await api.createLearning(request);
  await api.importLearning({ operationId: 'import' });
  await api.save({ path: '我的学习/a.md', content: '作答' });
  const error = new WorkbenchApiError({ code: 'VERSION_CONFLICT', message: '冲突', details: { version: 2 } }, 409);
  assert.equal(error.status, 409);
  assert.equal(error.code, 'VERSION_CONFLICT');
  assert.equal(error.details.version, 2);
  assert.match(error.message, /Compare versions/);
  setLanguage('zh');
  await api.createLearning(request);
  assert.deepEqual(sent, [{ ...request, language: 'en' }, { operationId: 'import' }, { path: '我的学习/a.md', content: '作答' }, { operationId: 'test', name: 'Algebra' }]);
});
