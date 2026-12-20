import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compileDiagramSvg } from '../src/diagram-compiler.js';
import { sanitizeVisualSvg, validateSafeSvg } from '../src/svg-sanitize.js';
import { VISUAL_SHOWCASE_CASES } from '../scripts/visual-showcase-cases.mjs';
import { barSeries, relativeValue } from '../src/workbench/visual-guide.js';

test('decimal bars use one proportional scale and a zero selection never divides by zero', () => {
  const widths = barSeries([0, 0.001, 0.02, 0.1].map(value => ({ value })));
  assert.deepEqual(widths.map(n => Number(n.toFixed(4))), [0, 1, 20, 100]);
  assert.deepEqual(barSeries([{value:0}, {value:0}]), [0, 0]);
  assert.equal(relativeValue(5, 0), '');
  assert.equal(relativeValue(0, 5), '0 倍');
  assert.equal(relativeValue(1, 3), '≈ 0.333 倍');
  assert.equal(relativeValue(1, 1e6), '< 0.001 倍');
});

test('relationship marks stay local to the rendered nodes and never copy input IDs into SVG', () => {
  const id = 'first" onclick="unexpected';
  const svg = render({layout:'flow', nodes:[{id,label:'起点'}, {id:'b',label:'中间'}, {id:'c',label:'终点'}],
    edges:[{from:id, to:'b', label:'进入'}, {from:'c', to:'b'}]});
  assert.doesNotMatch(svg, /unexpected/);
  assert.equal(svg.match(/data-vn=/g).length, 3);
  assert.equal(svg.match(/data-ve="0-1"/g).length, 2); // path and label
  assert.equal(svg.match(/data-ve="2-1"/g).length, 1);
  const spokes = render({ layout:'concept', nodes:['主题','甲','乙'] });
  assert.doesNotMatch(spokes, /data-ve=/);
});

function render(spec) {
  const svg = compileDiagramSvg(spec);
  const result = validateSafeSvg(svg, { maxSteps: spec.steps?.length });
  assert.ok(result.ok, result.reason);
  const clean = sanitizeVisualSvg(svg, 'sample-');
  assert.ok(clean);
  return clean;
}

test('slice focus rings leave gap numbers visible and center on the cut, not a cell', () => {
  const svg = render(VISUAL_SHOWCASE_CASES.find(c => c.id === 'decl-python-slice-slots').data);
  const rings = [...svg.matchAll(/<circle data-step="2-2" cx="([^"]+)" cy="([^"]+)"[^>]+>/g)];
  assert.equal(rings.length, 2);
  for (const [i, [ring, x, y]] of rings.entries()) {
    assert.match(ring, /fill="none"/);
    assert.ok(svg.includes(`<text x="${x}" y="${y}">${[1, 4][i]}</text>`));
  }
  assert.match(svg, /长度 4 - 1 = 3/);
});

test('slot labels reserve separate rows when adjacent or at the same position', () => {
  const svg = render({
    layout: 'slots', items: ['a', 'b', 'c', 'd'], indexMode: 'gap',
    cuts: [{ at: 1, label: '左边界包含当前元素' }, { at: 2, label: '右边界排除当前元素' }],
    pointers: [{ at: 1, label: '当前位置' }, { at: 1, label: '另一指针' }],
  });
  const y = [...svg.matchAll(/<text x="[^"]+" y="([^"]+)"[^>]*>(?:左边界包含当前元素|右边界排除当前元素|当前位置|另一指针)<\/text>/g)].map(m => Number(m[1]));
  assert.equal(y.length, 4);
  for (let i = 1; i < y.length; i++) assert.ok(y[i] - y[i - 1] >= 16);
  assert.match(svg, /marker-end="url\(#sample-m-info\)"/);
});

test('an empty range at either end does not highlight a cell or extend beyond the array', () => {
  const svg = render({
    layout: 'slots', items: ['a', 'b', 'c'], indexMode: 'gap',
    ranges: [[0, 0, '左端为空'], [3, 3, '右端为空']],
  });
  assert.doesNotMatch(svg, /<rect [^>]*rx="12"/);
  assert.match(svg, /左端为空/);
  assert.match(svg, /右端为空/);
});

test('each message and its note share a row, with one ordinal even for numbered input', () => {
  const svg = render(VISUAL_SHOWCASE_CASES.find(c => c.id === 'decl-tcp-sequence').data);
  const bands = [...svg.matchAll(/<rect data-step="(\d+)-\1" x="[^"]+" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g)];
  assert.equal(bands.length, 3);
  for (const [, index, y, width, height] of bands) {
    const order = [...svg.matchAll(new RegExp(`<text [^>]*?>${index}</text>`, 'g'))];
    assert.equal(order.length, 1);
    const noteY = Number(svg.match(new RegExp(`<g data-say="${index}" data-vr="${index}"><text x="[^"]+" y="([^"]+)"`))[1]);
    assert.ok(Number(y) < noteY && noteY < Number(y) + Number(height));
    assert.ok(Number(width) > Number(svg.match(/<svg viewBox="0 0 (\d+)/)[1]) * 0.9);
    assert.ok(svg.includes(`cy="${noteY}" r="10"`));
  }
});

test('a dense sequence preserves actor badges and numbers messages separately from teaching steps', () => {
  const svg = render({
    layout: 'sequence', actors: ['浏览器', '网关', '认证服务', '数据库', '缓存'],
    steps: ['发送', '响应'],
    messages: Array.from({ length: 12 }, (_, i) => ({
      from: i % 2 ? '网关' : '浏览器', to: i % 2 ? '浏览器' : '网关',
      label: '检查客户端提交的请求', note: '协商系统共享的资源以及任务并且检查运行状态',
      badge: { text: '已确认', actor: '网关' },
    })),
  });
  assert.equal(svg.match(/>已确认<\/text>/g)?.length, 12);
  for (let i = 1; i <= 12; i++) assert.ok(svg.includes(`>${i}</text>`));
  assert.doesNotMatch(svg, /data-step="[3-9]/);
});
