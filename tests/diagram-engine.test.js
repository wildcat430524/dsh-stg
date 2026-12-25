import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  TEACHING_VISUAL_PROTOCOL, extractTeachingVisuals, resolveFenceVisual, splitTeachingVisuals, validateTeachingVisual,
} from '../src/teaching-visual.js';
import { diagramEngine, loadDiagramEngine, setDiagramEngineTranslator } from '../src/diagram-engine.js';
import { validateSafeSvg } from '../src/svg-sanitize.js';
import { unfoldSpec } from '../src/named-spec.js';
import { columnTones, compareFit, headingPictures, pairColumns } from '../src/visual-card-look.js';

const samples = JSON.parse(readFileSync(new URL('./diagram-samples.json', import.meta.url), 'utf8'));
const draw = spec => validateTeachingVisual({ title: 'T', ...spec });
const isPicture = card => card?.type === 'draw' || card?.type === 'walkthrough';
/** What a picture says, one text after the other. */
const said = card => [...card.svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map(m => m[1].replace(/<[^>]+>/g, '')).join(' ');
const drawable = json => {
  const card = validateTeachingVisual(JSON.parse(json));
  return card && card.type !== 'fallback' && card.type !== 'pending';
};

before(loadDiagramEngine);

test('every kind of the engine draws its sample as a safe picture of bounded size', () => {
  const { DIAGRAM_KINDS } = diagramEngine();
  assert.deepEqual(DIAGRAM_KINDS.filter(kind => !samples[kind]), [], 'a new kind needs a sample');
  assert.ok(DIAGRAM_KINDS.length >= 320);
  for (const [kind, spec] of Object.entries(samples)) {
    const card = draw(spec);
    assert.ok(isPicture(card), `${kind} is not drawn`);
    assert.equal(card.layout, kind);
    assert.ok(card.svg.length <= 20_000, `${kind} is too large`);
    assert.doesNotMatch(card.svg, /NaN|Infinity|\bundefined\b/, kind);
    assert.equal(validateSafeSvg(card.svg).ok, true, `${kind} is not a safe SVG`);
    const [, , width, height] = /viewBox="([^"]+)"/.exec(card.svg)[1].split(/[\s,]+/).map(Number);
    assert.ok(width > 0 && width <= 2400 && height > 0 && height <= 2400, kind);
    assert.equal(card.type === 'walkthrough', card.steps?.length > 1, kind);
  }
});

test('the engine speaks the language of the page', () => {
  const han = /[\u4e00-\u9fff]/;
  setDiagramEngineTranslator((zh, en) => en);
  try {
    for (const spec of Object.values(samples)) {
      if (han.test(JSON.stringify(spec))) continue;
      assert.doesNotMatch(said(draw(spec)).replace(/日|月|人|明/g, ''), han, JSON.stringify(spec));
    }
    assert.match(said(draw({ gcd: [252, 105] })), /Greatest common divisor|GCD/i);
  } finally { setDiagramEngineTranslator(zh => zh); }
});

test('results are worked out, not asked from the tutor', () => {
  for (const [spec, ...facts] of [
    [{ subnet: '192.168.10.77/26' }, '192.168.10.64', '192.168.10.127', '255.255.255.192', '62'],
    [{ balance: 'Fe+O2->Fe2O3' }, '4Fe', '3O₂', '2Fe₂O₃'],
    [{ bayes: { prior: '1%', sens: '90%', fpr: '9%' } }, '9.2%'],
    [{ gcd: [252, 105] }, '21', '1260', '252 = 2 × 105 + 42'],
    [{ circuit: '9V-(2||3)' }, '1.2 Ω', '7.5 A', '4.5A', '3A'],
    [{ lens: { f: 10, u: 30 } }, 'v = 15', '0.5', '倒立、缩小、实像'],
    [{ inequality: 'x^2-x-6>0' }, 'x &lt; −2 或 x &gt; 3', '(−∞, −2) ∪ (3, +∞)'],
    [{ bits: 156 }, '128 + 16 + 8 + 4 = 156', '0x9C'],
    [{ det: [[1, 2, 3], [0, 1, 4], [5, 6, 0]] }, '= 1'],
    [{ lcs: ['ABCBDAB', 'BDCABA'] }, 'BCBA'],
    [{ fraction: '1/2+1/3' }, '= 3/6', '= 2/6', '= 5/6'],
    [{ triangle: [3, 4, 5] }, '直角三角形', '36.9°', '53.1°'],
    [{ normal: 'N(170,6^2)' }, '164', '170', '176'],
    [{ molecule: 'CCO' }, 'C₂H₆O', '46.07'],
    [{ punnett: 'Aa x Aa' }, '3 : 1', '1 : 2 : 1'],
    [{ '等差数列': { a1: 2, d: 3, n: 6 } }, '3n − 1', '= 57'],
    [{ rsa: { p: 5, q: 11, e: 3, m: 9 } }, '(27, 55)', '= 14', '= 9'],
    [{ compound: [10000, '5%', 30] }, '43,219', '14.2'],
    [{ dijkstra: ['A-B:4', 'A-C:1', 'C-B:2', 'B-D:5', 'C-D:8', 'D-E:3', 'C-E:10'], from: 'A' }, '3', '8', '11'],
  ]) for (const fact of facts) assert.ok(said(draw(spec)).includes(fact), `${JSON.stringify(spec)} should say ${fact}`);
  // A value beside a limit must not look as if it had arrived.
  assert.match(said(draw({ limit: ['sin(x)/x', 0] })), /0\.999983/);
});

test('a wrong picture is worse than none: what cannot be drawn faithfully is declined', () => {
  for (const spec of [
    { factoring: 'x^2+x+1' }, { triangle: [1, 2, 9] }, { balance: 'Fe -> Au' }, { pie: { a: -3, b: 4 } },
    { pythagoras: [3,4,9] }, { normal: [0,-1] }, { contourmap: 1e99 }, { contourmap: true, step: -1 },
    { fn: 'a*sin(b*x)', a: 2, b: 1e9 }, { functions: ['sin(x)','cos(x)'], domain: [0,1e9] },
    { heartbeat3000: [1, 2] }, { fraction: '1/0' }, { matmul: [[[1, 2]], [[3, 4]]] }, { subnet: '300.1.1.1/40' },
  ]) assert.equal(isPicture(draw(spec)), false, JSON.stringify(spec));
});

test('hostile and oversized data end quickly without a picture that lies', () => {
  const big = Array.from({ length: 5000 }, (_, i) => i), deep = {};
  let at = deep;
  for (let i = 0; i < 400; i++) at = at.child = {};
  const started = performance.now();
  for (const spec of [
    { bst: big }, { tree: deep }, { sieve: 1e9 }, { hanoi: 60 }, { fractal: 'koch', n: 40 }, { recursion: 'fib(90)' },
    { fn: '('.repeat(3000) }, { sort: big }, { graph: big.map(i => `${i}->${i + 1}`) }, { regex: 'a'.repeat(3000) },
    { molecule: 'C'.repeat(900) }, { chess: 'x'.repeat(900) }, { fn: '<script>alert(1)</script>' },
  ]) {
    const card = draw(spec);
    if (isPicture(card)) assert.ok(card.svg.length <= 20_000 && !/<script/i.test(card.svg));
  }
  assert.ok(performance.now() - started < 8000);
});

test('every example in the tutor prompt and in the course protocol draws', () => {
  for (const [, json] of TEACHING_VISUAL_PROTOCOL.matchAll(/<!--stg-visual (\{.*\}) -->/g)) assert.ok(drawable(json), json);
  for (const spec of [
    { fn: 'x^2-2x' }, { bst: [5, 3, 8] }, { molecule: 'CCO' }, { circuit: '9V-(2||3)' }, { picture: 'heart' },
    { nodes: ['甲', '乙', '丙'], edges: [[0, 1, '条件'], [0, 2]] }, { messages: [['甲', '乙', '动作', '原因']] },
    { slots: 'ABCDE', slice: [1, 4] }, { timeline: [['时间', '事件'], ['时间', '事件']] },
  ]) assert.ok(isPicture(draw(spec)), JSON.stringify(spec));

  for (const file of ['00_导师协议.md', '00_导师协议.en.md']) {
    const text = readFileSync(new URL(`../skills/stg-mentor/assets/project/协议/${file}`, import.meta.url), 'utf8');
    const compact = text.slice(text.indexOf('#### STG compact')).split('\n#### ')[0];
    const forms = [...compact.matchAll(/`("[^`]+)`/g)].map(m => m[1]).filter(form => !/[…]|:值|:value|\bstart\b|起,止|均值|mean,sd/.test(form));
    assert.ok(forms.length > 25, `${file} should show how the data of the common kinds is written`);
    for (const form of forms) {
      const more = form.startsWith('"edges"') ? '"nodes":["a","b","c"],' : form.startsWith('"hide"') ? '"picture":"heart",'
        : form.startsWith('"scatter"') ? '"plot":[[0,1],[2,3],[3,1]],' : '';
      assert.ok(drawable(`{"title":"T",${more}${form}}`), `${file}: ${form}`);
    }
    for (const [, json] of text.matchAll(/<!--stg-visual[ \t]*\n([\s\S]*?)\n-->/g)) assert.ok(drawable(json), json);
  }
});

test('the native cards are written as name and data too', () => {
  const card = validateTeachingVisual({ title: 'T', compare: { 列表: { 写入: '可以' }, 元组: { 写入: '不可以' } } });
  assert.equal(card.type, 'compare');
  assert.deepEqual(card.columns.map(c => c.label), ['列表', '元组']);
  assert.deepEqual(card.rows, [{ aspect: '写入', values: ['可以', '不可以'] }]);
  assert.equal(validateTeachingVisual({ title: 'T', layers: { 应用层: 'HTTP', 传输层: 'TCP' } }).layout, 'layers');
  assert.equal(validateTeachingVisual({ title: 'T', 流程: '甲->乙->丙' }).layout, 'flowgraph');
  const retell = validateTeachingVisual({ title: 'T', summary: 'S', retell: { verdict: 'misconception', yours: ['a', 'b'], corrected: ['a', 'c'] } });
  assert.equal(retell.type, 'retell');
  assert.ok(retell.yours.svg && retell.corrected.svg);
  // Specs in the older format pass through untouched.
  for (const spec of [{ title: 'T', nodes: ['a', 'b'] }, { type: 'compare', columns: ['a', 'b'], rows: [['x', 1, 2]] }, { layout: 'slots', items: ['a'] }])
    assert.equal(unfoldSpec(spec), spec);
});

test('ordinary JSON listings stay code even when a key is the name of a kind', () => {
  for (const value of [
    { title: 'Song', chord: 'C' }, { title: 'T', wave: 3 }, { title: 'T', ratio: '16:9' }, { name: 'x', tree: { a: 1 } }, { title: 'T', state: 'open' },
    { title: 'T', compare: { a: 1, b: 2 } }, { id: 1, title: 'Post', body: 'text', tags: ['a', 'b'] }, { title: 'T', layers: 3 },
  ]) assert.equal(resolveFenceVisual('json', JSON.stringify(value), { tutor: true }), null, JSON.stringify(value));
  assert.ok(isPicture(resolveFenceVisual('json', '{"title":"树","bst":[5,3,8]}', { tutor: true })));
});

test('one word serves several kinds and the data decide', () => {
  assert.equal(draw({ graph: ['A-B', 'B-C'] }).layout, 'graph');
  assert.equal(draw({ venn: [['A', [1, 2]], ['B', [2, 3]], ['C', [3, 4]]] }).layout, 'venn3');
  for (const [name, layout] of [['quicksort', 'sort'], ['快速排序', 'sort'], ['二叉搜索树', 'bst'], ['binary search tree', 'bst'], ['二叉树', 'binarytree'], ['中序遍历', 'binarytree']])
    assert.equal(draw({ [name]: [5, 3, 8] })?.layout, layout, name);
  assert.equal(draw({ type: 'bst', data: [5, 3, 8] }).layout, 'bst');
  assert.equal(draw({ type: 'diagram', layout: 'bst', data: [5, 3, 8] }).layout, 'bst');
});

test('a described process is told step by step, a structure stands there whole', () => {
  assert.equal(draw({ bst: [5, 3, 8] }).steps.length, 3);
  assert.equal(draw({ nodes: ['甲', '乙', '丙'] }).type, 'draw');
  const told = draw({ nodes: ['甲', '乙', '丙'], steps: ['先甲', '再乙', '最后丙'] });
  assert.deepEqual(told.steps.map(s => s.say), ['先甲', '再乙', '最后丙']);
});

test('a lesson with computed pictures keeps its text and yields each card once', () => {
  const text = '讲解。\n<!--stg-visual {"title":"树","bst":[5,3,8]} -->\n接着。\n<!--stg-visual {"title":"电路","circuit":"9V-(2||3)"} -->\n完。';
  assert.deepEqual(extractTeachingVisuals(text).map(v => v.layout), ['bst', 'circuit']);
  assert.deepEqual(splitTeachingVisuals(text).map(part => part.kind), ['markdown', 'visual', 'markdown', 'visual', 'markdown']);
});

test('comparisons colour their columns, draw known headings and choose the width at which they fold', () => {
  const columns = [{ label: '猫' }, { label: '狗' }];
  assert.equal(new Set(columnTones(columns)).size, 2);
  assert.deepEqual(columnTones([{ label: 'a', tone: 'ok' }, { label: 'b' }]), ['ok', '']);
  assert.ok(headingPictures(columns).every(Boolean));
  assert.equal(headingPictures([{ label: '丙申' }, { label: '壬戌' }]), null);
  const short = compareFit({ columns, rows: [{ aspect: '腿', values: ['4', '4'] }] });
  const long = compareFit({ columns, rows: [{ aspect: '腿', values: ['四条腿，落地很轻而且几乎听不到声音'.repeat(2), '四条腿'] }] });
  assert.ok(short < long);
  const panel = width => ({ svg: `<svg viewBox="0 0 ${width} 100"></svg>` });
  assert.match(pairColumns({ yours: panel(200), corrected: panel(200) }), /270px/);
  assert.match(pairColumns({ yours: panel(200), corrected: panel(700) }), /634px/);
});
