// Run from the checkout root. Only the two explicitly launched test processes use inspection.
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = await mkdtemp(path.join(tmpdir(), 'Chrime-V4-comparaison-'));
console.log(root);
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const children = [];
async function until(fn) {
  for (let i=0; i<160; i++) {
    const value = await fn();
    if (value) return value;
    await pause(125);
  }
  throw Error('Délai de recette dépassé');
}
async function launch(label, executable, args=[], profile=null) {
  const folder = path.join(root,label);
  await mkdir(folder,{recursive:true});
  const child = spawn(path.resolve(executable),args,{env:{...process.env,
    WEBVIEW2_USER_DATA_FOLDER:profile||path.join(folder,'profil'),
    WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:'--remote-debugging-port=0 --remote-debugging-address=127.0.0.1'}});
  children.push(child);
  const portFile = path.join(profile||path.join(folder,'profil'),'EBWebView','DevToolsActivePort');
  const target = await until(async () => {
    try {
      const port = (await readFile(portFile,'utf8')).split(/\r?\n/)[0];
      const list = await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
      return list.find(p => p.type==='page' && p.url.endsWith('chrime-v4.html'));
    } catch { return false; }
  });
  console.log(label,target.url);
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
  let sequence=0;
  const pending=new Map();
  const events=[];
  ws.onmessage=({data})=>{
    const reply=JSON.parse(data);
    if(reply.method==='Network.requestWillBeSent')events.push({requestUrl:reply.params.request.url});
    if(reply.method==='Input.dragIntercepted')events.push(reply.params.data);
    if(reply.method==='Page.fileChooserOpened') events.push(reply.method);
    if(pending.has(reply.id)){
      const {resolve,reject}=pending.get(reply.id);pending.delete(reply.id);
      reply.error ? reject(Error(reply.error.message)) : resolve(reply.result);
    }
  };
  const call=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++sequence; pending.set(id,{resolve,reject}); ws.send(JSON.stringify({id,method,params}));
  });
  const js=async expression=>{
    const r=await call('Runtime.evaluate',{expression,returnByValue:true,userGesture:true,awaitPromise:true});
    if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await until(()=>js("!!document.querySelector('#heading')?.textContent"));
  return {label,folder,call,js,ws,child,events};
}
const measurement = `(()=>{
  const rect=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e); return [r.x,r.y,r.width,r.height,s.fontFamily,s.fontSize,s.fontWeight,s.lineHeight,s.color,s.backgroundColor]};
  return {width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scale:visualViewport.scale,
    theme:document.body.className,size:$('size').value,view,scope,leftFold,rightFold,
    rects:Object.fromEntries(['.menubar','header','#favoritesBar','#leftPanel','main','#rightPanel','#heading','#graph'].filter(s=>document.querySelector(s)).map(s=>[s,rect(document.querySelector(s))]))};
})()`;
const summary={};
async function verifyPage(p, workshop=false) {
  const {js,call}=p;
  async function state(name) {
    await pause(450);
    const metrics=await js(measurement);
    const png=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    await writeFile(path.join(p.folder,name+'.png'),Buffer.from(png.data,'base64'));
    (summary[name]??={})[p.label]=metrics;
  }
  const click=selector=>js('document.querySelector('+JSON.stringify(selector)+').click()');
  const value=(id,v,event='change')=>js("$('"+id+"').value="+JSON.stringify(v)+";$('"+id+"').dispatchEvent(new Event('"+event+"',{bubbles:true}))");
  await state('initial');
  for (let i=1;i<=4;i++) {
    await click('.menubar details:nth-child('+i+') summary');
    assert.equal(await js("document.querySelectorAll('.menubar details[open]').length"),1);
  }
  await click('#help');assert.equal(await js("$('dialog').open"),true);await click('#cancel');
  await click('#leftToggle');await click('#rightToggle');await click('#theme');await value('size','20','input');
  await state('rails');
  await click('#leftRail [data-scope=all]');assert.equal(await js('scope'),'all');
  await click('#rightRail [data-detail-part=infos]');assert.equal(await js('rightFold'),false);
  await click('#leftToggle');
  await value('profileFilter','Travail');await value('search','SQLite','input');
  assert.ok(await js("$('content').innerText.includes('SQLite')"));
  await click('[data-item="r:f"]');assert.equal(await js('focus'),'r:f');
  await value('search','','input');await value('profileFilter','');
  await click('#scopes [data-scope=mine]');
  for(const mode of ['tree','list','tiles','graph']){
    await value('viewSelect',mode);assert.equal(await js('view'),mode);
    await state(mode);
  }
  const node=await js("document.querySelector('#graph [data-node^=\u0022f:\u0022]').dataset.node");
  await js("document.querySelector('[data-node='+CSS.escape("+JSON.stringify(node)+")+']').dispatchEvent(new MouseEvent('click',{bubbles:true}))");
  assert.equal(await js('focus'),node);
  await click('[data-zoom]:not([data-zoom=reset])');assert.notEqual(await js('zoom'),1);
  await click('[data-zoom=reset]');assert.equal(await js('zoom'),1);
  const point=await js(`(()=>{
    const box=$('graph').getBoundingClientRect();
    for(let y=box.top+12;y<Math.min(innerHeight,box.bottom)-20;y+=10){
      for(let x=box.left+12;x<Math.min(innerWidth,box.right)-20;x+=10){
        const hit=document.elementFromPoint(x,y);
        if(hit?.closest('#graph') && !hit.closest('[data-node]'))return {x,y};
      }
    }
  })()`);
  await call('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});
  await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x+16,y:point.y+12,buttons:1});
  await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x+16,y:point.y+12,button:'left',clickCount:1});
  assert.ok(await js('pan.x!==0 && pan.y!==0'));
  await call('Input.dispatchMouseEvent',{type:'mouseWheel',...point,deltaX:0,deltaY:-80});
  await until(()=>js('zoom>1'));
  await click('[data-zoom=reset]');
  await js("document.querySelector('[data-node='+CSS.escape("+JSON.stringify(node)+")+']').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))");
  assert.ok(await js("!$('menu').classList.contains('hidden')"));
  await js("document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))");
  assert.ok(await js("$('menu').classList.contains('hidden')"));
  if(workshop)return;
  await click('.menubar summary');await click('#import');assert.equal(await js("$('dialog').open"),true);
  await js("$('form').requestSubmit()");
  assert.ok(await js("db.links.some(r=>r.url==='https://example.org/reference')"));
  await call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:p.folder});
  await click('.menubar summary');await click('#backup');
  const backup=path.join(p.folder,'chrime-demo.json');
  await until(async()=>{try{return JSON.parse(await readFile(backup,'utf8')).links.some(r=>r.url==='https://example.org/reference')}catch{return false}});
  await click('#undo');assert.ok(await js("!db.links.some(r=>r.url==='https://example.org/reference')"));
  await call('Page.enable');await call('Page.setInterceptFileChooserDialog',{enabled:true});
  await click('.menubar summary');await click('#restore');
  await until(()=>p.events.includes('Page.fileChooserOpened'));
  const {root:doc}=await call('DOM.getDocument');
  const {nodeId}=await call('DOM.querySelector',{nodeId:doc.nodeId,selector:'#restoreFile'});
  await call('DOM.setFileInputFiles',{nodeId,files:[backup]});
  await until(()=>js("$('dialog').open"));await js("$('form').requestSubmit()");
  assert.ok(await js("db.links.some(r=>r.url==='https://example.org/reference')"));
  await call('Page.reload');await until(()=>js("document.querySelector('#size')?.value==='20' && document.body.classList.contains('dark') && db.links.some(r=>r.url==='https://example.org/reference')"));
}
export {launch, verifyPage, root, children, summary, until, pause};
if(import.meta.filename===path.resolve(process.argv[1]))
try{
  const ref=await launch('reference','recette-v4/reference/bin/Release/net10.0-windows/win-x64/ReferenceV4.exe');
  const app=await launch('paquet',process.argv[2] || 'dist/demo-v4-extraite/Chrime.DemoV4.exe');
  await verifyPage(ref);await verifyPage(app);
  for(const [name,pair] of Object.entries(summary))assert.deepEqual(pair.reference,pair.paquet,name);
  await writeFile(path.join(root,'mesures.json'),JSON.stringify(summary,null,2));
  console.log('Gestes et mesures concordants',Object.keys(summary));
  for(const p of [ref,app])p.ws.close();
}finally{
  for(const child of children)child.kill();
}
