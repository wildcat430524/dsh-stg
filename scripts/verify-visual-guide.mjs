// Run with node scripts/verify-visual-guide.mjs from the plugin root.
// Exercise both card renderers with the template and the editor's surrounding CSS.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { connectCdp, launchChrome } from './chrome-cdp.mjs';

const { outputFiles } = await build({
  stdin: { loader: 'jsx', resolveDir: process.cwd(), contents: `
    import { createRoot } from 'react-dom/client';
    import { TeachingVisualCard } from './src/workbench/TeachingVisuals.jsx';
    import { mountDocumentVisuals } from './src/workbench/visual-dom.js';
    import { validateTeachingVisual } from './src/teaching-visual.js';
    import { VISUAL_SHOWCASE_CASES } from './scripts/visual-showcase-cases.mjs';
    import { workbenchCSS } from './src/workbench/style.js';
    import editor from './src/editor/editor.css';
    const style = document.createElement('style');
    style.textContent = workbenchCSS + editor + 'body{margin:0;font:14px/1.6 "Microsoft YaHei UI",sans-serif}';
    document.head.append(style);
    const values = VISUAL_SHOWCASE_CASES.map(c => validateTeachingVisual(c.data));
    if (values.some(v => !v)) throw Error('Invalid showcase case');
    values.push(validateTeachingVisual({type:'walkthrough', title:'讲解', svg:'<svg viewBox="0 0 500 220"><text x="20" y="50" data-say="1">原句</text></svg>',
      steps: Array.from({length:12},(_,i)=>({label:'步骤'.repeat(20)+i,say:i?'下一条':'原句',detail:'推导过程'}))}));
    for (const id of ['react','editor']) {
      const root = document.createElement('main');
      root.className = 'stgw-root stgw-rich';
      const host = document.createElement('div');
      host.id = id;
      host.className = id === 'react' ? 'stgw-markdown' : 'visual-document';
      root.append(host);
      document.body.append(root);
      if(id === 'editor') mountDocumentVisuals(host, values);
      else createRoot(host).render(values.map((v,i)=><TeachingVisualCard key={i} data={v} identity={String(i)}/>));
    }
    window.count = values.length;
    window.card = (host,id) => document.querySelectorAll('#'+host+' figure')[VISUAL_SHOWCASE_CASES.findIndex(c=>c.id===id)];
  ` },
  bundle: true, write: false, jsx: 'automatic', loader: { '.css': 'text' },
  define: { 'process.env.NODE_ENV': '"production"' },
});
const browser = await launchChrome();
let cdp;
try {
  cdp = await connectCdp(browser.target.webSocketDebuggerUrl);
  const { evaluate: js, waitFor, viewport, send } = cdp;
  await send('Emulation.setEmulatedMedia', { features: [{name:'prefers-reduced-motion',value:'reduce'}] });
  await js(`document.head.innerHTML='<meta name="viewport" content="width=device-width,initial-scale=1">'`);
  await js(outputFiles[0].text);
  await waitFor("document.querySelectorAll('figure').length===2*window.count");
  for (const width of [320, 390, 680, 960]) {
    await viewport(width, 960, {dark: width === 390 || width === 960});
    await js(`document.documentElement.dataset.stgPalette=${width===320||width===960?'"classic"':'"warm"'}`);
    await js('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
    assert.equal(await js('window.innerWidth'),width);
    assert.deepEqual(await js(`[...document.querySelectorAll('figure,.stgv-guide,.stgv-stepper,.stgv-compare-wrap')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className+' '+e.textContent.slice(0,20))`), [], 'overflow at '+width);
    assert.equal(await js("document.querySelectorAll('.stgv-stage svg:not([data-stgv-vb-guarded])').length"),0);
    for (const host of ['react', 'editor']) {
      await js(`window.seq=card('${host}','decl-tcp-sequence'); window.table=card('${host}','decl-value-ref-compare');void 0`);
      assert.equal(await js("seq.querySelector('.stgv-stage').dataset.stacked"), String(width < 500));
      assert.equal(await js("!!table.querySelector('.stgv-cmp-inline').offsetWidth"),width < 500);
      if (width === 390) {
        await js("seq.querySelector('.stgv-step-next').click()");
        await waitFor("seq.querySelector('.stgv-current-note')?.textContent.includes('算出同一把')");
        assert.equal(await js("seq.querySelectorAll('.stgv-sequence-notes div:not([hidden])').length"),2);
        assert.match(await js("seq.querySelector('.stgv-walk-body').textContent"), /共享密钥/);
        await js("window.wide=card('"+host+"','transformer-wide-draw').querySelector('.stgv-stage');wide.querySelector('.stgv-fit').click()");
        assert.ok(await js("wide.scrollWidth<=wide.clientWidth+1"));
        await js("wide.querySelector('.stgv-fit').click()");
        assert.ok(await js("wide.scrollWidth>wide.clientWidth"));
      }
    }
  }
  for (const host of ['react', 'editor']) {
    await js(`window.flow=card('${host}','decl-java-stream-flow'); window.seq=card('${host}','decl-tcp-sequence');
      window.dense=document.querySelectorAll('#${host} figure')[count-1];
      window.bars=card('${host}','algo-latency-bars');void 0`);
    assert.equal(await js("dense.querySelector('.stgv-walk-body').textContent"),'推导过程');
    assert.equal(await js("flow.querySelectorAll('[data-vn][role=button]').length"),0);
    await js("flow.querySelector('.stgv-step-next').click()");
    await waitFor("flow.querySelectorAll('[data-vn][role=button]').length===3");
    await js(`flow.querySelector('[data-vn="1"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`);
    assert.match(await js("flow.querySelector('.stgv-relations').textContent"),/数据源.*filter.*map/);
    assert.doesNotMatch(await js("flow.querySelector('.stgv-relations').textContent"),/collect/);
    assert.equal(await js("flow.querySelectorAll('g.stgv-linked>path').length"),2);
    await js("flow.querySelector('.stgv-dot[aria-current=step]').dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true}))");
    await waitFor("flow.querySelector('.stgv-step-replay') && !flow.querySelector('.stgv-linked')");
    await js("flow.querySelector('.stgv-step-replay').click()");
    await waitFor("flow.querySelector('.stgv-stage').dataset.page==='1'");
    await js("seq.querySelector('.stgv-action-btn').click()");
    await waitFor("document.querySelector('dialog[open] .stgv-stage')?.dataset.page==='2'");
    await js("document.querySelector('dialog[open] .stgv-step-next').click()");
    await waitFor("seq.querySelector('.stgv-step-replay') && document.querySelector('dialog[open] .stgv-step-replay')");
    await js("document.querySelector('dialog[open] .stgv-lightbox-close').click()");
    await waitFor("!document.querySelector('dialog[open]')");
    await js("bars.querySelectorAll('.stgt-diagram-items button')[2].click()");
    await waitFor("bars.querySelectorAll('.stgv-relative')[3].textContent==='16 倍'");
    for (const id of ['decl-closure-concept-groups','decl-http-cache-concept-hub']) {
      await js(`window.net=card('${host}','${id}');net.querySelector('[data-vn][role=button]').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
      assert.ok(await js("net.querySelectorAll('g.stgv-linked>path').length>0"));
      await js("net.querySelector('.stgv-relations button').click()");
      assert.equal(await js("net.querySelectorAll('.stgv-linked,.stgv-faint').length"),0);
    }
  }
  console.log('Passed', await js('count'), 'visuals per renderer at 4 widths, both palettes, both themes, step navigation, path selection, captions, zoom and comparison.');
} finally {
  cdp?.close();
  await browser.close();
}
