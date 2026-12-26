import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import postcss from 'postcss';

// The diagram engine is a file of its own, fetched at the first diagram that
// needs it. DSH serves `client.<name>.js` beside lib/client.js and hands it
// out through `require.async`.
const CHUNK='client.diagrams.js';
// The host serves UTF-8 scripts. Keep bilingual labels as text instead of
// expanding every Han character to a six-byte JavaScript escape.
const engine=await build({entryPoints:['src/diagram/index.js'],bundle:true,write:false,format:'cjs',platform:'browser',target:'chrome130',charset:'utf8',minify:true,legalComments:'none'});
const engineCode=engine.outputFiles[0].text;
const engineApart={name:'diagram-engine-apart',setup(bundle){bundle.onResolve({filter:/\/diagram\/index\.js$/},({kind})=>kind==='dynamic-import'?{path:`./${CHUNK}`,external:true}:undefined);}};
const result = await build({ entryPoints: ['src/client.jsx'], bundle: true, write: false, outfile:'client.js',
  metafile:true, charset:'utf8',
  format: 'cjs', platform: 'browser', target: 'chrome130', jsx: 'automatic',
  loader:{'.woff2':'dataurl','.woff':'dataurl','.ttf':'dataurl'},
  external: ['react', 'react/jsx-runtime'], plugins: [engineApart], legalComments: 'inline' });
await mkdir('lib', { recursive: true });
const js = result.outputFiles.find(f => f.path.endsWith('.js')) || result.outputFiles[0];
let requests=0;
const code=js.text.replace(/\bimport\(\s*"\.\/client\.diagrams\.js"\s*\)/g,()=>{requests++;return `(require.async?require.async("./${CHUNK}"):Promise.reject(new Error("This DSH has no plugin chunks")))`;});
if(requests!==1)throw new Error(`Expected one lazy request for ${CHUNK}, found ${requests}.`);
let css=result.outputFiles.find(f=>f.path.endsWith('.css'))?.text||'';
const sheet=postcss.parse(css);
sheet.walkRules(rule=>{
  if(rule.selector.includes('.katex'))rule.selectors=rule.selectors.map(selector=>`:where([data-stg-workbench], .stgw-rich) ${selector}`);
});
css=sheet.toString().replace(/KaTeX_/g,'STGKaTeX_');
await writeFile('lib/client.js', `window.__ModuleLoader__.load({id:"dsh-stg",factory:(require)=>{const module={exports:{}};const exports=module.exports;\n${code}\nconst __apply=module.exports.apply;const __styledApply=ctx=>{ctx.effect(()=>{const s=document.createElement('style');s.dataset.plugin='stg-editor';s.textContent=${JSON.stringify(css)};document.head.append(s);return()=>s.remove();},'stg-editor: scoped CSS');return __apply(ctx);};\nreturn {...module.exports,apply:__styledApply};}});\n`);
await writeFile(`lib/${CHUNK}`, `window.__ModuleLoader__.load({id:"dsh-stg",chunk:${JSON.stringify(CHUNK)},factory:(require)=>{const module={exports:{}};const exports=module.exports;\n${engineCode}\nreturn module.exports;}});\n`);
console.log(`Built native STG workbench (${Math.round(js.contents.length/1024)} KiB JS, ${Math.round(Buffer.byteLength(css)/1024)} KiB scoped editor CSS) and ${CHUNK} (${Math.round(Buffer.byteLength(engineCode)/1024)} KiB, loaded on demand).`);
await mkdir('artifacts',{recursive:true});
await writeFile('artifacts/build-meta.json',JSON.stringify(result.metafile,null,2));
await import('./collect-notices.mjs');
