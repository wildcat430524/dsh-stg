import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMentorDraft, STG_PERSONA } from '../src/native-protocol.js';
import { setLanguage } from '../src/i18n.js';

test('local teacher questions send only a bounded quote and source locator', () => {
  const draft = buildMentorDraft({ intent: 'quick', course: { title: 'Java' }, document: { path: '课程/第三轮.md', content: 'DO_NOT_COPY_THE_ENTIRE_DOCUMENT'.repeat(10000) }, round: '第三轮', selection: '为什么没有执行？' });
  assert.match(draft, /为什么没有执行/); assert.match(draft, /课程\/第三轮.md/);
  assert.match(STG_PERSONA, /普通追问沿用本会话/); assert.doesNotMatch(draft, /DO_NOT_COPY/);
  assert.ok(draft.length < 300);
  const long = buildMentorDraft({ intent: 'quick', selection: '字'.repeat(10000) });
  assert.ok(long.length < 2700); assert.match(long, /选段较长/);
});
test('adding a quote leaves room for a natural follow-up without homework instructions', () => {
  const draft = buildMentorDraft({ intent: 'quote', selection: '第一行\n第二行' });
  assert.match(draft, /> 第一行\n> 第二行/); assert.match(draft, /我的问题：$/);
  assert.doesNotMatch(draft, /三维|掌握|全轮|重新读取回答文件/);
});
test('persona encodes crisp output separation and single-slip three-part fix without bloating context', () => {
  assert.match(STG_PERSONA, /零寒暄/);
  assert.match(STG_PERSONA, /完整细节留文档/);
  assert.match(STG_PERSONA, /原答→错因→改法/);
  assert.ok(STG_PERSONA.length < 1300, `STG_PERSONA grew too large: ${STG_PERSONA.length}`);
});

test('a saved single task has a first round, a casual learner can start without attachments', () => {
  assert.match(STG_PERSONA, /常用语法直接示范.*无需先交教材/);
  assert.match(STG_PERSONA, /指定原文.*须查证/);
  assert.match(STG_PERSONA, /纯文字.*不强求上传/);
  assert.match(STG_PERSONA, /随堂练习.*不贴正式评分/);
  assert.match(buildMentorDraft({ intent: 'start_lesson' }), /先让我在聊天中看到.*单项练习.*正式第一轮/);
  assert.match(buildMentorDraft({ intent: 'continue' }), /分轮引导.*作答区.*当前轮次/);
});

test('the tutor chooses criteria by task and keeps unobservable performance pending', () => {
  assert.match(STG_PERSONA, /独立完成的任务.*学科包.*跨科选主包/);
  assert.match(STG_PERSONA, /开放题接受有依据的不同做法/);
  assert.match(STG_PERSONA, /文字稿不能证明发音.*⚠️ 待核实.*留在本轮/);
  const brief = '我能写出英文报告，想用英语应对临场追问，只有文字聊天。';
  const opening = buildMentorDraft({ intent: 'initialize', setup: { brief } });
  assert.ok(opening.startsWith(brief));
  assert.match(opening, /第一步和自查方法/);
  assert.match(buildMentorDraft({ intent: 'start_lesson' }), /任务.*示范.*怎样算做到了/);
  assert.match(buildMentorDraft({ intent: 'assess' }), /三维.*可核实.*证据不足.*全通过才推进/);
  assert.match(buildMentorDraft({ intent: 'review' }), /重试.*换一个条件.*不改进度/);
  assert.doesNotMatch(buildMentorDraft({ intent: 'quick', selection: '拍子不稳怎么办？' }), /实操|补什么|证据|更新学习档案/);
});

test('practice drafts retain the selected lesson and round in both languages without copying the work', t => {
  t.after(() => setLanguage('auto'));
  const course = { title: '摄影 · 光线', guidePath: '学科/摄影/02-侧光/02_教学引导.md' };
  const context = { course, round: '第二轮', document: { path: course.guidePath, content: 'PRIVATE_LOG' } };
  for (const locale of ['zh', 'en']) {
    setLanguage(locale);
    const practice = buildMentorDraft({ intent: 'start_practice', ...context });
    assert.match(practice, locale === 'zh' ? /如何自查.*作品片段或练习记录.*保留题号/ : /how to check.*work sample or practice log.*numbered question headings/);
    assert.ok(practice.includes(course.title));
    assert.ok(practice.includes(context.round));
    assert.equal(practice.split(course.guidePath).length, 2);
    assert.doesNotMatch(practice, /PRIVATE_LOG/);
    assert.doesNotMatch(buildMentorDraft({ intent: 'start_practice' }), /学习资料位置|File references|undefined/);
  }
  assert.match(buildMentorDraft({ intent: 'assess' }), /task criteria.*verify.*evidence is missing.*Only advance/);
  assert.match(buildMentorDraft({ intent: 'review' }), /vary one condition.*unchanged/);
});
