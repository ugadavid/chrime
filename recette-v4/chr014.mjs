import {launch,until,pause} from './comparer.mjs';
import {spawnSync} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const [exe,id,phase]=process.argv.slice(2);
const dir=path.join(tmpdir(),'Chrime-Atelier-012',id);
const app=await launch(phase,exe,['--essai',id],path.join(dir,'WebView2'));
const js=app.js;
const wait=s=>until(()=>js(s));
const click=s=>js('document.querySelector('+JSON.stringify(s)+').click()');
const db=(sql)=>{
    const code="import sqlite3,sys,json;from pathlib import Path;print(json.dumps(sqlite3.connect(Path(sys.argv[1]).as_uri()+'?mode=ro',uri=True).execute(sys.argv[2]).fetchall()))";
    const run=spawnSync('python',['-c',code,path.join(dir,'bibliotheque.sqlite'),sql],{encoding:'utf8'});
    assert.equal(run.status,0,run.stderr);return JSON.parse(run.stdout);
};
const bindings=()=>db('select resource,id from resource_chrome order by resource');
async function snapshot(name){
    await mkdir(process.env.CHRIME_CAPTURE_DIR||'reports/CHR-014',{recursive:true});
    const {data}=await app.call('Page.captureScreenshot',{format:'png'});
    await writeFile((process.env.CHRIME_CAPTURE_DIR||'reports/CHR-014')+'/'+name+'.png',Buffer.from(data,'base64'));
}
async function run(){
    if(phase==='avant'){
        await js("if(!document.body.classList.contains('dark'))$('theme').click();$('size').value=19;$('size').oninput();view='list';save()");
        return;
    }
    await wait('db.links.length===350');
    if(phase==='relance'){
        assert.equal(db("select count(*) from resource_chrome where resource>=346 and id='Profile 1'")[0][0],5);
        assert.equal(db("select count(*) from folder where name='Enfant CHR014' and parent=(select id from folder where name='Racine CHR014')")[0][0],1);
        return;
    }
    if(phase==='validation'){
        const request=async(fields)=>js("new Promise(resolve=>{const done=({data})=>{if(data.kind==='error'||data.kind==='personal'){chrome.webview.removeEventListener('message',done);resolve(data.kind)}};chrome.webview.addEventListener('message',done);chrome.webview.postMessage("+JSON.stringify({cmd:'bindChrome',source:false,...fields})+")})");
        const before=bindings();
        assert.equal(await request({ids:[347,348],profileId:'Absent'}),'error');
        assert.equal(await request({ids:[347,999999],profileId:'Default'}),'error');
        assert.deepEqual(bindings(),before);
        assert.equal(await request({ids:[347,347],profileId:'Default'}),'personal');
        assert.deepEqual(db('select id from resource_chrome where resource=347'),[['Default']]);
        await js("navigate('mine','1');view='list';render();$('content').scrollTop=999999");
        for(const target of [349,350]){
            await click('#content [data-item="r:'+target+'"]');
            const pos=await js("$('content').scrollTop");
            await js("[...$('detail').querySelectorAll('button')].find(b=>b.textContent.includes('Choisir le profil')).click()");
            await wait("$('dialog').open && !!$('chromeChoice')");
            await js("$('chromeChoice').value='Default';$('form').requestSubmit()");
            await wait("$('detail').textContent.includes('Profil d’ouverture : Default')");
            assert.equal(await js("$('content').scrollTop"),pos);
        }
        console.log('Profil absent, rollback de lot partiellement invalide, doublon et deux modifications individuelles en bas de liste vérifiés.');
        return;
    }
    assert.ok(await js("document.body.classList.contains('dark') && $('size').value==='19' && view==='list'"));
    await js("navigate('mine','1');view='list';render()");
    const before=bindings(), sourceBefore=db('select * from occurrence'),assocBefore=db('select * from association order by folder,position');
    // Build the selection with the same click event handler as the list.
    for(let i=346;i<=350;i++) await js("document.querySelector('#content [data-item=\"r:"+i+"\"]').dispatchEvent(new MouseEvent('click',{bubbles:true,ctrlKey:"+ (i!==346)+"}))");
    assert.equal(await js('sel.size'),5);
    await js("$('content').scrollTop=999999;$('leftFull').scrollTop=350;$('rightFull').scrollTop=50");
    const offsets=()=>js("['leftFull','content','rightFull'].map(id=>$(id).scrollTop)");
    const positions=await offsets();
    assert.ok(positions[1]>1000);
    async function choose(panel,commit){
        await js("[...$('"+panel+"').querySelectorAll('button')].find(b=>b.textContent.includes('profil d’ouverture')||b.textContent.includes('Profil d’ouverture')).click()");
        await wait("!!$('chromeChoice') && $('dialog').open");
        await js(commit?"$('chromeChoice').value='Profile 1';$('form').requestSubmit()":"$('cancel').click()");
        await pause(180);
    }
    await choose('detail',false);assert.deepEqual(bindings(),before);
    await choose('detail',true);
    const after=bindings();
    assert.deepEqual(after,[[345,'Default'],...[346,347,348,349,350].map(i=>[i,'Profile 1'])]);
    assert.deepEqual(await offsets(),positions);
    for(const [key,expected] of [['z',before],['y',after],['z',before]]){
        await js("new Promise(resolve=>{const done=({data})=>{if(data.kind==='recovered'||data.kind==='error'){chrome.webview.removeEventListener('message',done);resolve(data.value)}};chrome.webview.addEventListener('message',done);document.body.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,ctrlKey:true,key:'"+key+"'}))})");
        try { await until(()=>JSON.stringify(bindings())===JSON.stringify(expected)); }
        catch { throw Error(key+' '+JSON.stringify(bindings())+' '+await js("[$('toast').textContent,$('dialog').open,$('undo').disabled,$('redo').disabled]")); }
    }
    await js("sel.add('f:1');render()");
    await choose('editCommands',true);
    assert.deepEqual(bindings(),after);
    assert.deepEqual(db('select * from occurrence'),sourceBefore);
    assert.deepEqual(db('select * from association order by folder,position'),assocBefore);
    assert.equal(db('select count(*) from opened')[0][0],0);
    assert.equal(await js('sel.size'),6);
    await snapshot('profils-lot');
    await js("sel=new Set(['f:1']);focus='f:1';render()");
    assert.ok(await js("$('editCommands').querySelector('[data-action=profile]').disabled"));
    await js("navigate('split')");
    const right='.split section:nth-child(2)';
    async function create(sel,name,cancel=false) {
        await js("document.querySelector("+JSON.stringify(sel)+").dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:500,clientY:320}))");
        await wait("!!$('menu').querySelector('[data-create=f]')");await click('#menu [data-create=f]');
        await js("$('en').value="+JSON.stringify(name)+(cancel?";$('cancel').click()":";$('form').requestSubmit()"));
        await wait("!$('dialog').open");
        assert.ok(await js("scope==='split'"));
    }
    await create(right,'Annulé',true);
    await create(right,'Racine CHR014');
    const folder=db("select id,parent from folder where name='Racine CHR014'")[0];
    assert.equal(folder[1],null);
    await create(right+' [data-item="f:'+folder[0]+'"]','Enfant CHR014');
    const child=db("select id,parent from folder where name='Enfant CHR014'")[0];
    assert.equal(child[1],folder[0]);assert.equal(db("select count(*) from folder where name='Annulé'")[0][0],0);
    assert.ok(await js("$('tree').innerText.includes('Enfant CHR014')"));
    await js("document.querySelector('.split section:first-child .tree-fold')?.click()");
    const target=right+' [data-drop="'+child[0]+'"]';
    await js("(()=>{const a=document.querySelector('.split [data-import-id][data-folder=\"0\"]'),b=document.querySelector("+JSON.stringify(target)+");const dt=new DataTransfer();a.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt}));b.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}));})()");
    await until(()=>db('select count(*) from association where folder='+child[0])[0][0]===1);
    assert.deepEqual(db('select * from occurrence'),sourceBefore);
    await js("document.querySelector('.split section').scrollTop=380;$('leftFull').scrollTop=120;");
    const rangerOffsets=()=>js("[...document.querySelectorAll('.split section')].map(e=>e.scrollTop)");
    const ro=await rangerOffsets();assert.ok(ro.every(n=>n>0));await js('render()');assert.deepEqual(await rangerOffsets(),ro);
    assert.ok(await js("document.scrollingElement.scrollHeight<=innerHeight+1"));
    await snapshot('ranger');
    await js("$('theme').click();$('size').value=15;$('size').oninput();$('leftToggle').click();$('rightToggle').click()");
    await app.call('Emulation.setDeviceMetricsOverride',{width:950,height:700,deviceScaleFactor:1,mobile:false});
    assert.ok(await js("document.documentElement.scrollWidth<=innerWidth && document.querySelector('footer').getBoundingClientRect().bottom<=innerHeight"));
    await js("$('leftToggle').click();$('rightToggle').click();navigate('mine','1');view='graph';render()");
    assert.ok(await js("!!$('graph')"));
    console.log('Lot, annulation/rétablissement, classement, réglages et défilements contrôlés.',positions,ro);
}
try {await run();} finally {app.ws.close();app.child.kill();await pause(400);}
