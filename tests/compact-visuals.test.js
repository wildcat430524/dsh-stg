import test from 'node:test';
import assert from 'node:assert/strict';
import { extractTeachingVisuals, maskTeachingVisualText, validateTeachingVisual } from '../src/teaching-visual.js';
import { compileDiagramSvg } from '../src/diagram-compiler.js';

const marker = data => `<!--stg-visual ${JSON.stringify({title:'试读',...data})} -->`;

test('new lesson diagrams work in documents and chat, without hand-written SVG', () => {
  for (const [layout, fields] of [
    ['trace',{trace:[['动作','dp[4]'],['初始',0],['更新',3]]}],
    ['timeline',{timeline:[['第一年','播种'],['次年','结果']]}],
    ['numberline',{numberline:[0,1,'()']}],
    ['fractions',{fractions:[[3,3,'甲'],[8,9,'乙']]}],
    ['plot',{quadratic:[1,-2,1,-3,5]}],
    ['plot',{plot:[[0,4],[1,-2],[2,1]],steps:['起点','第二步的误差']}],
    ['venn',{venn:[['A',[1,2]],['B',[2,3]]]}],
    ['slots',{slots:'ABCDE',slice:[1,-1]}],
  ]) {
    const text = marker(fields);
    const [card] = extractTeachingVisuals(text);
    assert.equal(card.layout,layout);
    assert.equal(extractTeachingVisuals(text, {chat:true, final:true})[0],card);
    assert.equal(maskTeachingVisualText(text),'');
    if (fields.trace) assert.match(card.steps.at(-1).say,/dp\[4\].*0 → 3/);
    if (fields.plot) assert.equal(card.steps.at(-1).say, fields.steps.at(-1));
    if (fields.quadratic) assert.match(card.svg, />\(1, 0\)</);
  }
});

test('partial next visual keeps the complete card, invalid numbers never become a plausible diagram', () => {
  const a = marker({nodes:['A','B','C']}), b = marker({fractions:[[1,2]]});
  const [card] = extractTeachingVisuals(a);
  for (let i=17; i<b.length; i++) {
    const chunk = a + '\n' + b.slice(0,i);
    const visuals = extractTeachingVisuals(chunk,{chat:true});
    assert.equal(visuals.length,1);
    assert.equal(visuals[0],card);
    assert.doesNotMatch(maskTeachingVisualText(chunk),/<!--|fractions/);
  }
  assert.equal(extractTeachingVisuals(a+'\n'+b).length,2);
  assert.equal(compileDiagramSvg({fractions:[3,0]}),null);
  assert.equal(validateTeachingVisual({title:'X',quadratic:[1,0,0,3,3]}),null);
  assert.equal(compileDiagramSvg({numberline:[0,1,'{}']}),null);
});
