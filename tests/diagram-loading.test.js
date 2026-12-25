import test from 'node:test';
import assert from 'node:assert/strict';
import { extractTeachingVisuals } from '../src/teaching-visual.js';

const read = text => extractTeachingVisuals(text, {chat:true});

test('a single lazy import repaints pending diagrams and preserves ordinary JSON', async () => {
  const engine = await import('../src/diagram-engine.js');
  const { resolveFenceVisual } = await import('../src/teaching-visual.js');
  assert.equal(engine.diagramEngine(), null);
  engine.repaintWithDiagramEngine();
  let arrivals = 0;
  const off = engine.onDiagramEngine(() => arrivals++);
  const tree = () => read('Before\n<!--stg-visual {"title":"Tree","bst":[5,3,8]} -->\nAfter');
  const pie = () => resolveFenceVisual('mermaid', 'pie\n "A": 2\n "B": 5', { tutor:true });
  assert.equal(tree()[0].type, 'pending');
  assert.equal(pie().type, 'pending');
  const pending = engine.loadDiagramEngine();
  assert.equal(engine.loadDiagramEngine(), pending);
  assert.ok(await pending);
  assert.equal(arrivals, 1);
  off();
  assert.deepEqual(tree().map(c => c.layout), ['bst']);
  assert.equal(tree()[0].steps.length, 3);
  assert.equal(pie().layout, 'pie');
  assert.equal(resolveFenceVisual('json','{"title":"Dune","pages":412}', { tutor:true }), null);
  engine.redrawDiagrams();
  assert.equal(arrivals, 1);
});

test('long strings keep every character and half-open slice indices', async () => {
  const { validateTeachingVisual } = await import('../src/teaching-visual.js');
  await (await import('../src/diagram-engine.js')).loadDiagramEngine();
  const slots = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const draw = opts => validateTeachingVisual({ title:'Alphabet', slots, ...opts });
  for (const opts of [{}, {slice:[-4,null]}, {slice:[4,1]}]) {
    const {svg} = draw(opts);
    assert.deepEqual([...svg.matchAll(/>([A-Z])</g)].map(m => m[1]), [...slots]);
    assert.ok(Buffer.byteLength(svg) <= 20 * 1024);
    assert.doesNotMatch(svg, /…/);
  }
  assert.match(draw({slice:[-4,null]}).svg, /len = 26 − 22 = 4/);
  assert.match(draw({slice:[4,1]}).svg, /len = 0/);
  assert.equal(draw({slots:slots+'!',slice:[0,2]}), null);
  assert.equal(draw({slots:'a'.repeat(500)}), null);
});
