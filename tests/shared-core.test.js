import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, utimes, stat, rename } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { createWorkbenchService } from '../src/host/service.js';
import { pendingAnswers } from '../src/workbench/model.js';
import { roundKey } from '../src/round.js';
import { buildMentorDraft } from '../src/native-protocol.js';

test('only the selected excerpt and location enter a question or branch draft', () => {
  const selection = 'a'.repeat(1199) + '🎓' + 'b'.repeat(1600) + 'PRIVATE-END';
  for (const intent of ['ask', 'branch', 'quick']) {
    const prompt = buildMentorDraft({intent, selection, document:{path:guide,content:'PRIVATE-CONTENT'}});
    assert.ok(prompt.includes(guide));
    assert.match(prompt, /选段较长|Excerpt only/);
    assert.doesNotMatch(prompt, /PRIVATE-/);
    assert.equal(prompt.isWellFormed(),true);
    if (intent === 'branch') assert.ok(!prompt.includes('🎓'));
  }
});

const guide = '我的学习/学科/Python/01-Test/01_教学引导.md';
const sheet = guide.replace('教学引导','学生回答');
const workspaceId = 'shared';
async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'stg-typed-core-'));
  t.after(() => rm(root, { recursive:true, force:true }));
  const write = (file, body) => writeFile(path.join(root,file), body);
  await mkdir(path.dirname(path.join(root,guide)), { recursive:true });
  await write('我的学习/00-学习档案.md', [
    '## Current handoff', '| Field | Value |', '| --- | --- |',
    '| Current subject | Python |', '| Current round | 第 二 轮 |',
    '| Study guide | [Guide](./学科/Python/01-Test/01_教学引导.md) |',
    '| Answer sheet | [Answers](./学科/Python/01-Test/01_学生回答.md) |',
  ].join('\n'));
  await write(guide, '## Round 1\n\n## Round 2\n');
  await write(sheet, '## Round 2\n\n### Question 1\nExplain.\n\n**My answer**\n');
  const api = createWorkbenchService({ resolveWorkspace: () => ({workspaceId, path:root}) });
  const submit = (doc,text) => api.answer({workspaceId, path:sheet, operationId:randomUUID(),
    expectedVersion:doc.version, answers:[{id:doc.questions.current[0].id,text}]});
  return { root, api, write, submit };
}

test('refresh invalidates changed and removed guides even when file size and date match', async t => {
  const { root, api, write } = await fixture(t);
  const load = () => api.workspace({workspaceId});
  const initial = await load();
  assert.equal(roundKey(initial.courses[0].rounds[1].title), '第2轮');
  assert.equal(initial.current.roundId, initial.courses[0].rounds[1].id);
  assert.deepEqual((await load()).courses, initial.courses);
  const file = path.join(root,guide);
  const before = await stat(file);
  await write(guide, '## Round 1\n\n## Round 3\n');
  await utimes(file, before.atime, before.mtime);
  assert.equal((await stat(file)).size, before.size);
  const changed = await load();
  assert.equal(changed.courses[0].rounds[1].title, 'Round 3');
  assert.equal(changed.current.roundId, null);
  await rename(file, file + '.bak');
  const removed = await load();
  assert.equal(removed.courses[0].guidePath, null);
  assert.equal(removed.courses[0].rounds[0].path, sheet);
});

test('saving an unfinished code block leaves the draft and source intact', async t => {
  const { root, api, write, submit } = await fixture(t);
  await write(sheet, '## 第二轮\n### 问题 1：解析数据\n**我的回答**\n~~~python\nprint(1)');
  const doc = await api.read({workspaceId, path:sheet});
  assert.equal(doc.questions.current[0].incompleteFence, true);
  const draft = { [doc.questions.current[0].id]:'keep me' };
  await assert.rejects(submit(doc,'keep me'),{ code:'INVALID_ANSWERS' });
  assert.equal(await readFile(path.join(root,sheet),'utf8'),doc.content);
  assert.equal(pendingAnswers(draft,doc).length, 1);
});

test('line endings and duplicate saves do not create a new attempt or extra backup', async t => {
  const { api, submit } = await fixture(t);
  const first = await submit(await api.read({workspaceId, path:sheet}), 'x\n~~~\n## Round 7');
  const repeated = 'x\r\n~~~\r\n## Round 7';
  assert.deepEqual(pendingAnswers({[first.questions.current[0].id]:repeated},first),[]);
  assert.equal((await submit(first,repeated)).version, first.version);
  assert.equal((await api.history({workspaceId, path:sheet})).items.length,1);
  assert.equal(first.questions.round,'Round 2');
});
