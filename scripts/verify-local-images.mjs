// Isolated check using real Tiptap and Markdown renderers, with no live DSH data.
// Run from the plugin root: node scripts/verify-local-images.mjs [screenshotDir]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
import { launchChrome, connectCdp } from './chrome-cdp.mjs';

const fixture = {
  path: '课程/讲义.md', workspaceId: 'fixture',
  content: '一段可以编辑的文字。\n\n![半径和直径](./示意图.svg)\n\n![进度](./bar.svg)\n\n[![下一课](./示意图.svg)](./下节.md)',
};
const { outputFiles } = await build({
  stdin: { loader: 'jsx', resolveDir: process.cwd(), contents: `
    import { createRoot } from 'react-dom/client';
    import { Markdown } from './src/workbench/Markdown.jsx';
    import { RichEditor } from './src/editor/RichEditor.jsx';
    import { workbenchCSS } from './src/workbench/style.js';
    window.changes = [];
    const props = { ...${JSON.stringify(fixture)}, onOpenDocument: path => window.link = path };
    const root = createRoot(document.querySelector('main'));
    window.render = readOnly => root.render(<>
      <style>{workbenchCSS}</style>
      <div className="stgw-root">
        <RichEditor {...props} content={changes.at(-1) ?? props.content} readOnly={readOnly} onChange={s=>changes.push(s)}/>
        <Markdown {...props}/>
      </div>
    </>);
    render(false);
  ` },
  outfile: 'fixture.js', bundle: true, write: false, jsx: 'automatic',
  loader: { '.woff2': 'dataurl', '.woff': 'dataurl', '.ttf': 'dataurl' },
});
const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/') {
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.end('<!doctype html><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="fixture.css"><main></main><script src="fixture.js"></script>');
  } else if (url.pathname === '/api/stg-learning/asset' && url.searchParams.get('workspaceId') === fixture.workspaceId) {
    response.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    response.end(url.searchParams.get('path') === '课程/示意图.svg'
      ? '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="240" viewBox="0 0 600 240"><circle cx="300" cy="120" r="96" stroke="#14767c" stroke-width="3" fill="#ecfafa"/><path d="M204 120 H396" stroke="#276882" stroke-width="3"/><path d="M300 120 V24" stroke="#c45d3b" stroke-width="3"/><text x="308" y="79" fill="#9e4122">半径 r</text><text x="265" y="145">直径 2r</text></svg>'
      : '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="16"/>');
  } else {
    const file = outputFiles.find(f => path.basename(f.path) === url.pathname.slice(1));
    if (!file) return response.writeHead(404).end();
    response.setHeader('Content-Type', file.path.endsWith('.css') ? 'text/css' : 'application/javascript');
    response.end(file.contents);
  }
});

let chrome, cdp;
try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  chrome = await launchChrome({ width: 1060, height: 960 });
  cdp = await connectCdp(chrome.target.webSocketDebuggerUrl);
  const { send, evaluate, waitFor, viewport } = cdp;
  const key = async (key, code) => {
    for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key, windowsVirtualKeyCode: code });
  };
  const dialogOpen = '!!document.querySelector(".stgv-lightbox[open] .stgv-asset-stage img")?.naturalWidth';
  const shot = async name => {
    if (!process.argv[2]) return;
    await mkdir(process.argv[2], { recursive: true });
    await evaluate('Promise.all(document.getAnimations().map(a=>a.finished))');
    await cdp.screenshot(path.join(process.argv[2], name + '.png'));
  };
  await send('Page.navigate', { url: 'http://127.0.0.1:' + server.address().port });
  await waitFor('document.querySelectorAll("img[data-stgv-asset]").length===2');
  const initial = await evaluate('window.changes');
  assert.ok(initial.every(value => value === fixture.content));
  await evaluate(`window.editor = document.querySelector('.visual-document');
    window.img = editor.querySelector('img'); window.md = document.querySelector('.stgw-markdown'); undefined`);
  assert.equal(await evaluate("md.querySelector('a img').hasAttribute('data-stgv-asset')"), false);
  await evaluate("md.querySelector('a img').click()");
  assert.equal(await evaluate('window.link'), '课程/下节.md');
  await evaluate("md.querySelector('img[alt=进度]').click()");
  const click = async (target, clickCount) => {
    const {x, y} = await evaluate("(()=>{const r=" + target + ".getBoundingClientRect();return {x:r.left+2,y:r.top+r.height/2}})()");
    for (const type of ['mousePressed','mouseReleased']) {
      await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount });
    }
  };
  await click('img', 1);
  assert.equal(await evaluate(dialogOpen), false);
  assert.equal(await evaluate("img.matches('.ProseMirror-selectednode')"), true);
  await click('img', 2);
  await waitFor(dialogOpen);
  await shot('editor-lightbox');
  await key('+', 187);
  await waitFor("document.querySelector('.stgv-zoom-readout')?.textContent==='125%'");
  await key('0', 48);
  await waitFor("document.querySelector('.stgv-zoom-readout')?.textContent==='100%'");
  await key('Escape', 27);
  await waitFor('!document.querySelector(".stgv-lightbox")');
  await evaluate('editor.focus()');
  await key('Tab', 9);
  assert.equal(await evaluate('document.activeElement===img'), true);
  await key('Enter', 13);
  await waitFor(dialogOpen);
  await evaluate("document.querySelector('.stgv-lightbox-close').click()");
  await waitFor('!' + dialogOpen);
  assert.equal(await evaluate('document.activeElement===img'), true);
  await click("editor.querySelector('p')", 1);
  await key('Home', 36);
  await send('Input.insertText', {text:'未保存草稿'});
  await waitFor("changes.at(-1)?.includes('未保存草稿')");
  const changes = await evaluate('window.changes');
  assert.deepEqual(changes, [...initial, '未保存草稿' + fixture.content]);
  await viewport(360, 720, { dark: true });
  await evaluate("md.querySelector('img').click()");
  await waitFor(dialogOpen);
  await shot('review-narrow-dark');
  assert.equal(await evaluate("document.querySelector('.stgv-asset-stage').scrollWidth<=document.querySelector('.stgv-asset-stage').clientWidth"), true);
  await evaluate("document.querySelector('[aria-label=放大图解]').click()");
  await waitFor("document.querySelector('.stgv-asset-stage').scrollWidth>document.querySelector('.stgv-asset-stage').clientWidth");
  const { x, y } = await evaluate("(()=>{const r=document.querySelector('.stgv-asset-stage').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()");
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x - 30, y, buttons: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x - 30, y, button: 'left', clickCount: 1 });
  assert.ok(await evaluate("document.querySelector('.stgv-asset-stage').scrollLeft>0"));
  await key('Escape', 27);
  await waitFor('!document.querySelector(".stgv-lightbox")');
  assert.equal(await evaluate("editor===document.querySelector('.visual-document')"), true);
  assert.deepEqual(await evaluate('window.changes'), changes);
  await evaluate('render(true)');
  await waitFor('!editor.isContentEditable');
  await evaluate('img.click()');
  await waitFor(dialogOpen);
  assert.equal(await evaluate("editor===document.querySelector('.visual-document')"), true);
  assert.equal(await evaluate('changes.at(-1)'), '未保存草稿' + fixture.content);
  console.log('Local image checks passed: editor, review, linked image, small image, keyboard, zoom, draft and narrow dark mode.');
} finally {
  cdp?.close();
  await chrome?.close();
  server.close();
}
