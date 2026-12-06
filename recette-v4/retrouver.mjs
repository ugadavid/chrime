import {launch,root,children,until,pause} from './comparer.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const exe=path.resolve(process.argv[2]||'dist/atelier010-final/Chrime.Atelier.exe');
const fixture=name=>path.join(path.dirname(exe),'fixtures',name);
const id=randomUUID(),dir=path.join(tmpdir(),process.env.CHRIME_ATELIER_ESSAI||'Chrime-Atelier-006',id);
const open=label=>launch(label,exe,['--essai',id],path.join(dir,'WebView2'));
let app;
const js=s=>app.js(s);
async function wait(s){try{await until(()=>js(s));}catch{throw Error(s+' · '+await js("document.body.innerText.slice(-1500)"));}}
async function mouse(selector,button='left',modifiers=0){
    const point=await js(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Absent '+${JSON.stringify(selector)});e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    const key=modifiers===8?'Shift':modifiers===2?'Control':null;
    if(key)await app.call('Input.dispatchKeyEvent',{type:'keyDown',key,modifiers});
    for(const type of ['mousePressed','mouseReleased'])await app.call('Input.dispatchMouseEvent',{type,...point,button,modifiers,clickCount:1});
    if(key)await app.call('Input.dispatchKeyEvent',{type:'keyUp',key});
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
function sql(query){
    const prog="import sqlite3,json,sys;from pathlib import Path;db=sqlite3.connect(Path(sys.argv[1]).as_uri()+'?mode=ro',uri=True);print(json.dumps(db.execute(sys.argv[2]).fetchall()))";
    const proc=spawnSync('python',['-c',prog,path.join(dir,'bibliotheque.sqlite'),query],{encoding:'utf8'});
    assert.equal(proc.status,0,proc.stderr);return JSON.parse(proc.stdout);
}
async function nativeImport(file,valid,name='Palette'){
    await menu('import');
    const proc=spawnSync('python',['recette-v4/dialogue.py',String(app.child.pid),'Importer des favoris Netscape','1',fixture(file)],{encoding:'utf8',timeout:20000});
    assert.equal(proc.status,0,proc.stderr);
    if(valid){await wait("!!$('importName') && $('dialog').open");const old=await js(`[...$('importSource').options].find(o=>o.textContent===${JSON.stringify(name)})?.value`);if(old)await chooseValue('#importSource',old);else {await field('#importName',name);await field('#importProfile','Palette test');}await accept();}
    else await wait("$('toast').textContent.includes('Netscape/Chrome')");
}
async function closeApp(){
    app.ws.close();
    const r=spawnSync('pwsh',['-NoProfile','-Command',`(Get-Process -Id ${app.child.pid}).CloseMainWindow()`],{encoding:'utf8'});
    assert.equal(r.status,0);await until(()=>app.child.exitCode!==null);
}
async function shortcut(k){
    await js('document.activeElement.blur()');
    await app.call('Input.dispatchKeyEvent',{type:'keyDown',key:k,modifiers:2});
    await app.call('Input.dispatchKeyEvent',{type:'keyUp',key:k});
    await pause(150);
}
async function shot(name){
    const png=await app.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    await writeFile(path.join(app.folder,name+'.png'),Buffer.from(png.data,'base64'));
}
const nav=async(s,id='root')=>js('navigate('+JSON.stringify(s)+','+JSON.stringify(id)+')');
async function trash(key){
    await mouse('#content [data-item="'+key+'"] strong','right');
    await mouse('#menu [data-action=delete]');await shot('confirmation-corbeille');await accept();
}
async function restore(id){await nav('trash');await mouse('[data-recover="'+id+'"]');await wait('!db.trash.some(t=>t.id==="'+id+'")');}
try{
    app=await open('retrouver');await wait("$('status').textContent.includes('Bibliothèque locale')");
    const f={note:'Commentaire fictif',icon:'📁',color:'#558877',date:'2024-01-03',parent:'root'};
    await folder({...f,name:'Parent'});await folder({...f,name:'Enfant',parent:'1'});
    await shortcut('z');await wait('!F("2")');await shortcut('y');await wait('!!F("2")');
    await mouse('#tree [data-nav="2"]','right');await mouse('#menu [data-edit]');await field('#en','Archives');await accept();
    await menu('undo');await wait("F('2').name==='Enfant'");
    await mouse('#tree [data-nav="2"]','right');await mouse('#menu [data-edit]');await field('#en','Notes');await accept();
    assert.equal(await js("$('redo').disabled"),true);
    await nativeImport('ranger.html',true);
    const source=()=>sql('select * from occurrence order by source,id');
    await nav('all');await chooseValue('#viewSelect','list');
    await mouse('#content [data-item="r:1"] strong');await mouse('#content [data-item="r:2"] strong','left',2);
    await mouse('.menubar details:has(#editCommands) summary');await mouse('#editCommands [data-action=attach]');await chooseValue('#dest','1');await accept();
    await nativeImport('atelier-003.html',true,'Témoin');const imported=source();
    await shortcut('z');assert.deepEqual(sql('select * from association'),[]);assert.deepEqual(source(),imported);
    await shortcut('y');assert.deepEqual(sql('select resource from association order by resource'),[[1],[2]]);
    await nav('mine','1');await mouse('#content [data-item="r:1"] strong','right');await mouse('#menu [data-action=attach]');await chooseValue('#dest','2');await accept();
    await mouse('#content [data-item="r:1"] [data-star]');await wait("db.pins.includes('r:1')");
    await nav('mine');await mouse('#content [data-item="f:1"] [data-star]');await wait("db.pins.includes('f:1')");
    await field('#search','Ambre');
    for(const view of ['tiles','tree','list','graph']){
        await chooseValue('#viewSelect',view);await chooseValue('#profileFilter','Palette test');
        assert.equal(await js(`document.querySelectorAll('#content [data-item="r:1"],#content [data-node="r:1"]').length`),1);
        await mouse('#content [data-import-id="s1n1"] '+(view==='graph'?'rect':'strong'));
        await wait("$('detail').textContent.includes('Palette')");await shot('recherche-'+view);
    }
    await js("$('search').value='';$('search').dispatchEvent(new Event('input'));$('profileFilter').value='';$('profileFilter').dispatchEvent(new Event('change'))");
    await chooseValue('#viewSelect','list');await nav('all');await trash('r:1');await wait("!R('1')");
    await nativeImport('retrouver-variante.html',true);assert.equal(await js("!!R('1')"),false);
    const revision=source();assert.ok(revision.some(row=>row.includes('Ambre révisé')));
    await chooseValue('#sort','new');await field('#search','révis');await chooseValue('#viewSelect','list');
    const titles=()=>js("[...document.querySelectorAll('#content [data-import-id] strong')].map(e=>e.textContent)");
    assert.deepEqual(await titles(),['Brume révisée','Ambre révisé']);await chooseValue('#sort','modified');
    assert.deepEqual(await titles(),['Ambre révisé','Brume révisée']);await chooseValue('#sort','manual');
    await nav('mine','1');await trash('f:2');await nav('mine');await trash('f:1');
    await closeApp();app=await open('relance');await wait('db.trash.length===3');
    assert.equal(await js("$('undo').disabled"),true);
    await restore(2);assert.equal(await js("F('2').parent"),'root');
    await restore(1);assert.deepEqual(await js("R('1').folders"),['2']);
    await restore(3);assert.deepEqual((await js('db.pins')).sort(),['f:1','r:1']);
    await nav('mine','2');await mouse('#content [data-item="r:1"] [data-star]');await wait("!db.pins.includes('r:1')");
    await nav('mine');await mouse('#content [data-item="f:1"] [data-star]');await wait("!db.pins.includes('f:1')");
    await trash('f:2');await nav('trash');await mouse('#content .danger');await mouse('#cancel');
    assert.equal(await js('db.trash.length'),1);await mouse('#content .danger');await shot('confirmation-purge');await accept();
    await wait("db.trash.length===0");assert.ok(await js("R('1') && !R('1').folders.length"));assert.deepEqual(source(),revision);
    await nav('mine');await menu('newLink');await field('#en','Titre personnel distinct');await field('#eu','https://example.org/nouveau');await field('#et','ocre');await field('#note','Carnet unique');await accept();
    for(const term of ['personnel distinct','example.org/nouveau','ocre','Carnet unique','Commentaire fictif']){
        await field('#search',term);
        assert.ok(await js("!!document.querySelector('#content [data-item]')"),term);
    }
    await nativeImport('atelier-variante.html',true,'Dernière');const last=source();
    await shortcut('z');assert.deepEqual(source(),last);assert.deepEqual(sql("select count(*) from personal where name='Titre personnel distinct'"),[[0]]);
    assert.deepEqual(sql("select count(*) from resource where url='https://example.org/nouveau'"),[[1]]);
    await shortcut('y');assert.deepEqual(source(),last);assert.deepEqual(sql("select count(*) from personal where name='Titre personnel distinct'"),[[1]]);
    await nav('mine');await chooseValue('#profileFilter','Palette test');
    await mouse('#content [data-import-id="s1n1"] strong');await wait("$('detail').textContent.includes('Ambre révisé')");
    await nav('mine');await chooseValue('#profileFilter','');await folder({...f,name:'Deuxième dossier'});
    const second=await js("db.folders.find(f=>f.name==='Deuxième dossier').id");
    for(const target of ['1',second]){
        await nav('all');await mouse('#content [data-item="r:1"] strong','right');await mouse('#menu [data-action=attach]');await chooseValue('#dest',target);await accept();
    }
    await nav('mine');await trash('f:'+second);await wait("R('1').folders.length===1");assert.deepEqual(await js("R('1').folders"),['1']);
    await nav('trash');await mouse('#content .danger');await accept();assert.deepEqual(await js("R('1').folders"),['1']);assert.deepEqual(source(),last);
    console.log('OK recherche, profils, favoris, historique personnel, corbeille, purge et relance',dir);
}finally{for(const child of children)if(child.exitCode===null)child.kill();}
