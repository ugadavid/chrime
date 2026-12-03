import {launch,root,children,until,pause} from './comparer.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const exe=path.resolve(process.argv[2]||'dist/atelier005-final/Chrime.Atelier.exe');
const fixture=name=>path.join(path.dirname(exe),'fixtures',name);
const equivalent=JSON.parse(await readFile(fixture('univers-reference.json'),'utf8'));
const gestures=JSON.parse(await readFile(fixture('univers-gestes.json'),'utf8'));
const id=randomUUID(),dir=path.join(tmpdir(),process.env.CHRIME_ATELIER_ESSAI||'Chrime-Atelier-004',id);
const open=label=>launch(label,exe,['--essai',id],path.join(dir,'WebView2'));
let app;
const js=s=>app.js(s);
async function wait(s){try{await until(()=>js(s));}catch{throw Error(s+' · '+await js("document.body.innerText.slice(-1500)"));}}
async function mouse(selector,button='left'){
    const point=await js(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Absent '+${JSON.stringify(selector)});e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    for(const type of ['mousePressed','mouseReleased'])await app.call('Input.dispatchMouseEvent',{type,...point,button,clickCount:1});
}
async function field(selector,value){
    await mouse(selector);await js(`document.querySelector(${JSON.stringify(selector)}).select()`);
    if(value)await app.call('Input.insertText',{text:value});else await js(`document.querySelector(${JSON.stringify(selector)}).value=''`);
}
async function chooseValue(selector,value){
    await js(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}))})()`);
}
async function menu(button){
    const index=await js(`[...document.querySelectorAll('.menubar details')].indexOf(document.getElementById('${button}').closest('details'))+1`);
    await mouse('.menubar details:nth-child('+index+') summary');await mouse('#'+button);
}
async function accept(){
    await mouse('#form button[type=submit],#form button:not([type])');await wait("!$('dialog').open");
}
async function folder(f){
    await menu('newFolder');await field('#en',f.name);await field('#note',f.note);await field('#ei',f.icon);
    await chooseValue('#ec',f.color);await chooseValue('#fd',f.date);await chooseValue('#ep',f.parent);await accept();
}
async function link(r){
    await menu('newLink');await field('#en',r.name);await field('#eu',r.url);await field('#note',r.note);
    assert.equal(await js("$('ep').value"),'');
    await field('#et',r.tags.join(', '));await chooseValue('#ed',r.date);await accept();
}
async function attach(rid,folder){
    await mouse('#content [data-item="r:'+rid+'"] .grow, #content [data-item="r:'+rid+'"] strong','right');
    await mouse('#menu [data-action=attach]');await chooseValue('#dest',folder);await accept();
}
async function snap(p,name){
    await p.call('Input.dispatchMouseEvent',{type:'mouseMoved',x:3,y:3});
    await until(()=>p.js("$('toast').classList.contains('hidden') || !getComputedStyle($('toast')).opacity || !$('toast').getClientRects().length"));await pause(500);
    const png=await p.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    await writeFile(path.join(p.folder,name+'.png'),Buffer.from(png.data,'base64'));
}
function sql(query){
    const prog="import sqlite3,json,sys;from pathlib import Path;db=sqlite3.connect(Path(sys.argv[1]).as_uri()+'?mode=ro',uri=True);print(json.dumps(db.execute(sys.argv[2]).fetchall()))";
    const proc=spawnSync('python',['-c',prog,path.join(dir,'bibliotheque.sqlite'),query],{encoding:'utf8'});
    assert.equal(proc.status,0,proc.stderr);return JSON.parse(proc.stdout);
}
async function nativeImport(file,valid){
    await menu('import');
    const proc=spawnSync('python',['recette-v4/dialogue.py',String(app.child.pid),'Importer des favoris Netscape','1',fixture(file)],{encoding:'utf8',timeout:20000});
    assert.equal(proc.status,0,proc.stderr);
    if(valid){await wait("!!$('importName') && $('dialog').open");await field('#importName','Essai HTML');await accept();}
    else await wait("$('toast').textContent.includes('Netscape/Chrome')");
}
async function closeApp(){
    app.ws.close();
    const r=spawnSync('pwsh',['-NoProfile','-Command',`(Get-Process -Id ${app.child.pid}).CloseMainWindow()`],{encoding:'utf8'});
    assert.equal(r.status,0);await until(()=>app.child.exitCode!==null);
}
try{
    const ref=await launch('reference','recette-v4/reference/bin/Release/net10.0-windows/win-x64/ReferenceV4.exe');
    app=await open('paquet');await wait("$('status').textContent.includes('Bibliothèque locale')");
    assert.deepEqual(sql('select count(*) from resource'),[[0]]);await snap(app,'vide');
    for(const f of equivalent.folders)await folder(f);
    await link(equivalent.links[0]);
    await js("navigate('inbox');$('viewSelect').value='list';$('viewSelect').dispatchEvent(new Event('change'))");
    await attach(1,'1');
    await js("navigate('mine','1')");await attach(1,'2');await attach(1,'2');
    assert.deepEqual(sql('select folder,resource,position from association order by folder'),[[1,1,0],[2,1,0]]);
    await ref.js('db='+JSON.stringify(equivalent)+';render()');
    const metrics={};
    for(const mode of ['tiles','tree','list','graph']){
        for(const p of [ref,app]){
            await p.js(`expanded=new Set(['root','1','2']);navigate('mine','${mode==='tiles'?'1':'root'}');$('viewSelect').value='${mode}';$('viewSelect').dispatchEvent(new Event('change'));document.activeElement.blur();window.scrollTo(0,0)`);
            await snap(p,mode);
            const m=await p.js("[innerWidth,innerHeight,devicePixelRatio,visualViewport.scale,$('size').value,document.body.className,...['leftPanel','rightPanel','heading','content'].map(id=>{const r=$(id).getBoundingClientRect();return [r.x,r.y,r.width,r.height]})]");
            (metrics[mode]??={})[p.label]=m;
        }
        assert.deepEqual(metrics[mode].reference,metrics[mode].paquet);
        if(mode==='graph'){
            assert.equal(await js("document.querySelectorAll('[data-node=\"r:1\"]').length"),1);
            assert.equal(await js("$('graphLayer').querySelectorAll('path').length"),4);
            const boxes=await js("[...$('graphLayer').querySelectorAll('rect')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.right,r.bottom]})");
            for(const [i,a] of boxes.entries())for(const b of boxes.slice(i+1))assert.ok(a[2]<=b[0]||b[2]<=a[0]||a[3]<=b[1]||b[3]<=a[1]);
            await mouse('[data-node="r:1"] rect');
        }else await mouse('#content [data-item="r:1"] strong');
        assert.equal(await js('focus'),'r:1');
        assert.ok(await js("$('detail').textContent.includes('Carnet partagé')"));
    }
    for(const p of [ref,app]){
        await p.js("navigate('mine','1');$('viewSelect').value='tiles';$('viewSelect').dispatchEvent(new Event('change'));$('leftToggle').click();$('rightToggle').click();$('theme').click();$('size').value=20;$('size').dispatchEvent(new Event('input'));document.activeElement.blur();window.scrollTo(0,0)");
        await snap(p,'rails');
        await p.js("$('leftToggle').click();$('rightToggle').click();$('theme').click();$('size').value=17;$('size').dispatchEvent(new Event('input'))");
    }
    await writeFile(path.join(root,'mesures.json'),JSON.stringify(metrics,null,2));
    await js("navigate('mine');$('viewSelect').value='tiles';$('viewSelect').dispatchEvent(new Event('change'))");
    const common={note:'Dossier fictif',icon:'📁',color:'#2ba98d',date:'2025-02-01'};
    await folder({...common,parent:'root',name:gestures.folder});
    await folder({...common,parent:'3',name:gestures.child});
    await mouse('#detail [data-edit]');await field('#en',gestures.renamed);await accept();
    await link({name:gestures.name,note:gestures.note,tags:[],url:gestures.url,date:''});
    await mouse('#detail [data-edit]');await field('#en',gestures.edited);await field('#et',gestures.tags);await accept();
    await js("navigate('inbox');$('viewSelect').value='list';$('viewSelect').dispatchEvent(new Event('change'))");
    await attach(2,'3');await js("navigate('mine','3')");await attach(2,'4');
    await mouse('#detail [data-edit]');await field('#note','Commentaire après double association');await accept();
    assert.deepEqual(sql('select folder,position from association where resource=2 order by folder'),[[3,0],[4,0]]);
    const expected=sql('select * from personal order by resource');
    const assocs=sql('select * from association order by folder,position');
    const folders=sql('select * from folder order by id');
    assert.equal(expected[1][1],gestures.edited);assert.equal(expected[1][4],null);assert.equal(folders[3][2],gestures.renamed);
    assert.equal(assocs.length,4);await snap(app,'rempli');
    await nativeImport('atelier-003.html',true);
    assert.deepEqual(sql('select count(*) from occurrence'),[[7]]);
    await nativeImport('glossaire.html',false);
    assert.deepEqual(sql('select count(*) from occurrence'),[[7]]);
    assert.deepEqual(sql('select * from personal order by resource'),expected);
    assert.ok(!(await js("JSON.stringify(localStorage)")).includes(gestures.edited));
    await closeApp();app=await open('relance');await wait('db.links.length===4 && db.folders.length===4');
    assert.deepEqual(sql('select * from association order by folder,position'),assocs);
    assert.deepEqual(sql('select * from personal order by resource'),expected);
    assert.deepEqual(sql('select * from folder order by id'),folders);
    await js("navigate('mine','4')");assert.ok(await js("$('content').textContent.includes('Note révisée')"));
    await js("navigate('mine')");
    const importedUrl='https://example.org/a%20b?x=1&y=2#fin';
    await link({name:'Titre personnel distinct',url:importedUrl,note:'',tags:[],date:''});
    assert.deepEqual(sql('select count(*) from resource'),[[4]]);
    assert.deepEqual(sql("select count(*) from occurrence where title='Été 🌿'"),[[1]]);
    assert.deepEqual(sql("select count(*) from personal where name='Titre personnel distinct'"),[[1]]);
    // Exercise the database invariant even though the V4 excludes descendants from the parent selector.
    const cycle=spawnSync('python',['-c',"import sqlite3,sys;db=sqlite3.connect(sys.argv[1]);db.execute('PRAGMA foreign_keys=ON');db.execute('UPDATE folder SET parent=2 WHERE id=1')",path.join(dir,'bibliotheque.sqlite')],{encoding:'utf8'});
    assert.notEqual(cycle.status,0);assert.match(cycle.stderr,/IntegrityError/);
    assert.deepEqual(sql('select * from folder order by id'),folders);
    console.log('OK SQLite, création, édition, associations et quatre vues, import et relance',dir);
    ref.ws.close();app.ws.close();
}finally{for(const c of children)if(c.exitCode===null)c.kill();}
