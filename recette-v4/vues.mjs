import {launch,until,pause} from './comparer.mjs';
import {randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const id=randomUUID(), exe=path.resolve(process.argv[2]);
const app=await launch('vues',exe,['--essai',id],path.join(tmpdir(),process.env.CHRIME_ATELIER_ESSAI||'Chrime-Atelier-009',id,'WebView2'));
const {js,call}=app;
async function click(selector,count=1){
    const p=await js(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});el.scrollIntoView({block:'nearest'});const r=el.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    for(let n=1;n<=count;n++)for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,...p,button:'left',clickCount:n});
}
async function command(data){
    await js(`new Promise((ok,fail)=>{const handler=({data:m})=>{if(m.kind==='error'||m.kind==='saved'){chrome.webview.removeEventListener('message',handler);m.kind==='saved'?ok(true):fail(Error(m.value))}};chrome.webview.addEventListener('message',handler);chrome.webview.postMessage(${JSON.stringify(data)});})`);
}
async function screenshot(name){
    await pause(150);
    const png=await call('Page.captureScreenshot',{format:'png'});
    await writeFile(path.join(app.folder,name+'.png'),Buffer.from(png.data,'base64'));
}
const count=selector=>js('document.querySelectorAll('+JSON.stringify(selector)+').length');
const view=v=>js(`$('viewSelect').value='${v}';$('viewSelect').dispatchEvent(new Event('change'))`);
try{
    await call('Emulation.setDeviceMetricsOverride',{width:1500,height:1000,deviceScaleFactor:1,mobile:false});
    await until(()=>js("$('status').textContent.includes('Bibliothèque locale')"));
    for(const [name,folder] of [['SecondOne',null],['SousSecond',1],['Archives',1],['FirstDossiers',null],['Hors champ',4]])
        await command({cmd:'folder',id:null,name,folder,color:'#448877',icon:'📁',note:'',date:''});
    for(const [name,folder] of [['LienDeTest',2],['Paramétrouilles',2],['GitHub | Plugins Chrome et documentation des paramètres avancés',3]])
        await command({cmd:'resource',id:null,name,folder,url:'https://example.org/'+folder+'/'+encodeURIComponent(name),tags:'Lecture',note:'',date:''});
    for(const folder of [3,4])await command({cmd:'associate',id:2,folder});
    await click('#tree [data-nav="1"]');
    for(const theme of ['clair','sombre']){
        if(theme==='sombre')await click('#theme');
        await view('tree');
        for(const k of ['2','3']){const selector='#content [data-key="f:'+k+'"]';if(await js('document.querySelector('+JSON.stringify(selector)+').ariaExpanded')==='false')await click(selector+' .tree-fold');}
        assert.equal(await count('#content .chr-tree [data-item="r:2"]'),2);
        await click('#content [data-key="f:2"] .tree-fold');assert.equal(await count('#content [data-item="r:2"]'),1);
        await click('#content [data-key="f:2"] .tree-fold');await screenshot('arbre-'+theme);
        await view('list');assert.equal(await count('#content .list-record [data-item="r:2"]'),1);
        assert.equal(await count('#content .list-record [data-item^="f:"]'),2);
        await screenshot('liste-'+theme);
        await click('#content [data-item="f:2"] strong',2);assert.equal(await js('loc'),'2');
        await click('#tree [data-nav="1"]');await view('graph');
        await click('[data-node="r:2"] rect');
        assert.equal(await count('#graph [data-node]'),6);
        assert.equal(await count('#graph [data-relation=parent]'),2);
        assert.equal(await count('#graph [data-relation=association]'),4);
        await screenshot('branche-'+theme);
        await click('#outsideGraph');assert.equal(await count('#graph [data-node]'),7);
        assert.equal(await count('#graph [data-node="f:4"]'),1);assert.equal(await count('#graph [data-node="f:5"]'),0);
        assert.equal(await count('#graph [data-relation=parent]'),2);
        assert.equal(await count('#graph [data-relation=association]'),5);
        await screenshot('exterieur-'+theme);
        await click('[data-zoom="1.2"]');assert.ok(await js('zoom>1'));
        const start=await js("(()=>{const r=$('graph').getBoundingClientRect();return {x:r.left+9,y:r.top+9}})()");
        await call('Input.dispatchMouseEvent',{type:'mousePressed',...start,button:'left',buttons:1,clickCount:1});
        await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:start.x+22,y:start.y+16,buttons:1});
        await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:start.x+22,y:start.y+16,button:'left',clickCount:1});
        assert.ok(await js('pan.x!==0 && pan.y!==0'));
        await click('[data-zoom="reset"]');assert.equal(await js('zoom'),1);
        await click('#outsideGraph');await js("[...$('detail').querySelectorAll('button')].find(b=>b.textContent.includes('hors du sous-arbre')).dataset.testOutside='1'");await click('[data-test-outside]');assert.equal(await js('loc'),'4');
        await click('#tree [data-nav="1"]');
    }
    console.log('OK vues, associations, navigation, thèmes et zoom',id,app.folder);
}finally{app.ws.close();app.child.kill();}
