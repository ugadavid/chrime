import {launch,root,children,until,pause} from './comparer.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const exe=path.resolve(process.argv[2]||'dist/atelier008-final/Chrime.Atelier.exe');
const fixture=name=>path.join(path.dirname(exe),'fixtures',name);
const id=randomUUID(),dir=path.join(tmpdir(),process.env.CHRIME_ATELIER_ESSAI||'Chrime-Atelier-005',id);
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
async function expand(selector){
    if(await js('document.querySelector('+JSON.stringify(selector)+')?.getAttribute("aria-expanded")==="false"'))
        await mouse(selector+' .tree-fold');
}
async function capture(name){
    await wait("$('toast').classList.contains('hidden')");
    const png=await app.call('Page.captureScreenshot',{format:'png'});
    await writeFile(path.join(app.folder,name+'.png'),Buffer.from(png.data,'base64'));
}
async function field(selector,value){
    await wait('!!document.querySelector('+JSON.stringify(selector)+')');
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
    if(valid){await wait("!!$('importName') && $('dialog').open");const old=await js(`[...$('importSource').options].find(o=>o.textContent===${JSON.stringify(name)})?.value`);if(old)await chooseValue('#importSource',old);else await field('#importName',name);await accept();}
    else await wait("$('toast').textContent.includes('Netscape/Chrome')");
}
async function closeApp(){
    app.ws.close();
    const r=spawnSync('pwsh',['-NoProfile','-Command',`(Get-Process -Id ${app.child.pid}).CloseMainWindow()`],{encoding:'utf8'});
    assert.equal(r.status,0);await until(()=>app.child.exitCode!==null);
}
async function dragItem(start,end,modifiers=0,height=.5){
    const point=async (s,fraction=.5)=>js(`(()=>{const e=document.querySelector(${JSON.stringify(s)});e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height*${fraction}}})()`);
    const a=await point(start),b=await point(end,height);
    await app.call('Input.setInterceptDrags',{enabled:true});
    await app.call('Input.dispatchMouseEvent',{type:'mouseMoved',...a});
    await app.call('Input.dispatchMouseEvent',{type:'mousePressed',...a,button:'left',buttons:1,clickCount:1,modifiers});
    for(const t of [.04,.12,.4])await app.call('Input.dispatchMouseEvent',{type:'mouseMoved',x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,button:'left',buttons:1,modifiers});
    const data=await until(()=>app.events.find(e=>typeof e==='object'));
    app.events.splice(app.events.indexOf(data),1);
    for(const type of ['dragEnter','dragOver','drop']){
        await app.call('Input.dispatchDragEvent',{type,...b,data,modifiers});
        if(start.includes('data-import-id') && type==='dragOver'){
            const png=await app.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
            await writeFile(path.join(app.folder,'depot-'+(await js("document.body.classList.contains('dark')?'sombre':'clair'"))+'.png'),Buffer.from(png.data,'base64'));
        }
    }
    await app.call('Input.dispatchMouseEvent',{type:'mouseReleased',...b,button:'left',clickCount:1,modifiers});
    await app.call('Input.setInterceptDrags',{enabled:false});
    await pause(150);
}
try{
    app=await open('ranger');await wait("$('status').textContent.includes('Bibliothèque locale')");
    for(const name of ['A','B','C'])await folder({name,parent:'root',icon:'📁',color:'#448877',note:'',date:''});
    if(process.argv.includes('--arbre')){
        await nativeImport('arbre-dense.html',true);
        await mouse('#scopes [data-scope=split]');
        await expand('.split [data-import-id="s1"]');
        await dragItem('.split [data-import-id="s1n1"] .tree-label','.split [data-drop="1"]');
        await wait('db.folders.length===412');
        assert.deepEqual(sql('select count(*) from association'),[[818]]);
        await closeApp();app=await open('premiere-ouverture');await wait('db.folders.length===412');
        assert.equal(await js("document.querySelectorAll('#tree .tree-line').length"),4);
        await capture('premier-lancement');
        const ids=sql("select id from folder where name='Parent'");
        const samples={};
        for(const source of [false,true]){
            const name=source?'source':'personnel';
            await mouse('#scopes [data-scope='+(source?'sources':'mine')+']');
            await chooseValue('#viewSelect','tree');
            const firstSide=source?'#tree [data-import-nav="s1"]':'#tree [data-nav="1"]';
            assert.equal(await js("document.querySelectorAll('#tree [aria-level=\"3\"]').length"),0);
            await capture('racine-'+name);
            // Navigate from the central tree. The lateral ancestor must be revealed automatically.
            const top=source?'#content [data-import-id="s1"]':'#content [data-item="f:1"]';
            await expand(top);
            const parent=source?'#content [data-import-id="s1n1"]':'#content [data-item="f:'+ids[0][0]+'"]';
            await mouse(parent+' .tree-label');
            for(const type of ['keyDown','keyUp'])await app.call('Input.dispatchKeyEvent',{type,key:'Enter',windowsVirtualKeyCode:13});
            assert.equal(await js('document.querySelector('+JSON.stringify(firstSide)+').getAttribute("aria-expanded")'),'true');
            const side=source?'#tree [data-import-nav="s1n1"]':'#tree [data-nav="'+ids[0][0]+'"]';
            const t=performance.now();await mouse(side);
            await wait("document.querySelectorAll('#content .tree-line').length===26");
            const navigation=Math.round(performance.now()-t);
            await capture('niveau-courant-'+name);
            for(const level of [1,2,3])await expand('#content .tree-line[data-folder="1"][aria-level="'+level+'"]');
            const metrics=await js(`(()=>{
                const rows=[...document.querySelectorAll('#content .tree-line')], coords={};
                for(const row of rows){
                    const level=Number(row.getAttribute('aria-level'));
                    const group=coords[level]??={folder:[],link:[]};
                    group[row.dataset.folder==='1'?'folder':'link'].push(row.querySelector('.tree-icon').getBoundingClientRect().x);
                }
                return Object.fromEntries(Object.entries(coords).map(([level,g])=>[level,[...new Set([...g.folder,...g.link])]]));
            })()`);
            const axes=Object.values(metrics);for(const xs of axes)assert.equal(xs.length,1);
            for(let i=1;i<axes.length;i++)assert.equal(axes[i][0]-axes[i-1][0],16);
            const first='#content .tree-line[data-folder="1"]';
            const times=[];
            for(let i=0;i<4;i++){
                const a=performance.now();await mouse(first+' .tree-fold');await js("document.querySelector('#content').getBoundingClientRect()");times.push(Math.round(performance.now()-a));
            }
            await mouse(first+' .tree-fold');
            const key=await js("document.querySelector("+JSON.stringify(first)+").dataset.key");
            const target='#content [data-key="'+key+'"]';
            const box=()=>js("document.querySelector("+JSON.stringify(target)+").getBoundingClientRect().y");
            const y=await box();await mouse(target+' .tree-label');assert.equal(await box(),y);
            await app.call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowDown',modifiers:8,windowsVirtualKeyCode:40});
            await app.call('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowDown',modifiers:8,windowsVirtualKeyCode:40});
            assert.ok(await js("(()=>{const n=document.querySelector("+JSON.stringify(target)+");return n.classList.contains('selected')&&n.nextElementSibling?.classList.contains('selected')})()"));
            await mouse(target+' .tree-fold');const expandedY=await box();await mouse(target+' .tree-label');
            assert.equal(await box(),expandedY);
            await wait("$('toast').classList.contains('hidden')");await pause(600);
            const png=await app.call('Page.captureScreenshot',{format:'png'});
            await writeFile(path.join(app.folder,'arbre-'+name+'.png'),Buffer.from(png.data,'base64'));
            // A descendant selected in this branch must not remain an invisible action target.
            const childKey=await js("document.querySelector("+JSON.stringify(target)+").nextElementSibling.dataset.key");
            await mouse('#content [data-key="'+childKey+'"] .tree-label');
            await mouse(target+' .tree-fold');
            assert.equal(await js('document.activeElement.dataset.key'),key);
            assert.equal(await js('document.querySelector('+JSON.stringify(target)+').getAttribute("aria-selected")'),'true');
            assert.equal(await js("document.querySelectorAll('#content [aria-selected=true]').length"),1);
            assert.equal(await js("document.querySelectorAll('#content .tree-line').length"),26);
            await mouse('#theme');await mouse('#theme');
            assert.equal(await js("document.querySelectorAll('#content .tree-line').length"),26);
            samples[name]={navigation,foldAndExpand:times,axes};
        }
        console.log('OK 409 dossiers et 818 liens par contexte',JSON.stringify(samples),app.folder);
    }else if(process.argv.includes('--gestes')){
        await nativeImport('atelier-003.html',true);
        const snapshot=()=>['source','occurrence','provenance','resource'].map(t=>sql('select * from '+t+' order by rowid'));
        const imported=snapshot();
        await mouse('#scopes [data-scope=split]');
        await mouse('[data-import-id="s1"]');assert.equal(await js('scope'),'split');
        await expand('.split [data-import-id="s1"]');
        await mouse('[data-import-id="s1"] .tree-fold');assert.equal(await js("!!document.querySelector('[data-import-id=s1n1]')"),false);
        await mouse('[data-import-id="s1"] .tree-fold');await mouse('#selectAll');await wait("$('selectAll').textContent==='Tout désélectionner'");await mouse('#selectAll');
        assert.ok(await js("['viewSelect','sort','profileFilter','notes'].every(id=>$(id).disabled)"));
        assert.equal(await js("document.querySelectorAll('.split [data-import-id].selected').length"),0);
        await expand('.split [data-import-id="s1n1"]');
        await dragItem('[data-import-id="s1n2"] .grow','.split [data-drop="3"]');
        assert.deepEqual(sql('select folder,resource from association'),[[3,1]]);
        assert.deepEqual(snapshot(),imported);
        await menu('undo');await wait('db.links.every(r=>!r.folders.includes("3"))');
        assert.deepEqual(sql('select * from association'),[]);
        await dragItem('[data-import-id="s1n1"]','.split [data-drop="1"]');
        assert.deepEqual(sql('select name from folder where id>3 order by id'),[['Atelier'],['Dossier vide'],['Notes']]);
        assert.deepEqual(sql('select resource from association order by resource'),[[1],[2]]);assert.deepEqual(snapshot(),imported);
        await menu('undo');await wait('db.folders.length===3');assert.deepEqual(sql('select * from association'),[]);await menu('redo');await wait('db.folders.length===6');
        await closeApp();app=await open('reprise');await wait('db.folders.length===6');assert.deepEqual(snapshot(),imported);
        for(const view of ['tiles','tree','list','graph']){
            await mouse('#tree [data-nav=root]');await chooseValue('#viewSelect',view);
            const item=view==='tree'?'#content [data-item="f:1"] .tree-label':view==='graph'?'[data-node="f:1"] rect':'#content [data-item="f:1"] strong';
            await mouse(item);await mouse('#theme');
            assert.equal(await js('loc'),'root');
            await mouse('#theme');
            await mouse(item);await app.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',windowsVirtualKeyCode:13});await app.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',windowsVirtualKeyCode:13});await wait("loc==='1'");
            if(view==='graph')assert.equal(await js("document.querySelectorAll('[data-node=\"f:1\"]').length"),1);
            await mouse('#tree [data-nav=root]');
            const point=await js(`(()=>{const r=document.querySelector(${JSON.stringify(item)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
            for(const clickCount of [1,2])for(const type of ['mousePressed','mouseReleased'])await app.call('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount});
            await wait("loc==='1'");
        }
        await chooseValue('#viewSelect','list');
        await mouse('#content [data-item="f:4"] strong','right');
        await wait("!!document.querySelector('#menu [data-create=r]')");await mouse('#menu [data-create=r]');await wait("$('dialog').open && !!$('eu')");await mouse('#cancel');await mouse('#tree [data-nav="1"]');
        await mouse('#content [data-item="f:4"] strong','right');await mouse('#menu [data-edit]');
        await field('#en','Branche renommée');await mouse('.icon-palette [title="Atelier"]');await chooseValue('#ec','#448899');await accept();
        assert.deepEqual(sql('select name,icon,color from folder where id=4'),[['Branche renommée','🧰','#448899']]);
        await mouse('#scopes [data-scope=split]');
        const right=id=>'.split section:nth-child(2) [data-nav="'+id+'"]';
        await expand(right(1));
        await mouse(right(2));await dragItem(right(2),right(3),0,.9);
        assert.deepEqual(sql('select id from folder where parent is null order by position'),[[1],[3],[2]]);
        await dragItem(right(4),right(2));assert.deepEqual(sql('select parent from folder where id=4'),[[2]]);
        assert.deepEqual(sql('select count(*) from folder where parent=4'),[[2]]);
        await mouse('#scopes [data-scope=mine]');await mouse('#tree [data-nav="3"]');
        for(const theme of ['clair','sombre']){
            if(theme==='sombre')await mouse('#theme');
            await mouse('#content .empty','right');await wait("!$('menu').classList.contains('hidden') && $('menu').children.length===2 && !!document.querySelector('#menu [data-create=f]')");
            await mouse('#menu [data-create=f]');await wait("$('dialog').open && !!$('fd')");
            assert.equal(await js("$('ep').value"),'3');
            const png=await app.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
            await writeFile(path.join(app.folder,'formulaire-'+theme+'.png'),Buffer.from(png.data,'base64'));
            if(theme==='clair')await mouse('#cancel');
            else {await field('#en','Date test');await chooseValue('#fd','2026-12-04');await accept();}
        }
        assert.deepEqual(sql("select parent,date from folder where name='Date test'"),[[3,'2026-12-04']]);
        console.log('OK copie de branche, undo/redo, relance, sélection, navigation et palette',dir);
    }else{
    await nativeImport('ranger.html',true);
    const sourceSnapshot=()=>['source','occurrence','provenance'].map(table=>sql('select * from '+table+' order by rowid'));

    await mouse('#scopes [data-scope=split]');
    await expand('.split [data-import-id="s1"]');
    const row=i=>'[data-import-id="s1n'+i+'"] .grow';
    const dst=i=>'.split section:nth-child(2) [data-drop="'+i+'"]';
    await mouse(row(1));assert.equal(await js("document.querySelectorAll('[data-import-id].selected').length"),1);await mouse(row(1));await mouse(row(3),'left',8);assert.equal(await js("document.querySelectorAll('[data-import-id].selected').length"),3);
    await mouse(row(3),'left',2);assert.equal(await js("document.querySelectorAll('[data-import-id].selected').length"),2);
    const ref=await launch('reference','recette-v4/reference/bin/Release/net10.0-windows/win-x64/ReferenceV4.exe');
    const data=await js('db');
    data.sources=data.links.map(r=>({profile:'Palette',path:[],link:r.id,date:null}));
    await ref.js(`db=${JSON.stringify(data)};navigate('split');sel=new Set(['r:1','r:2']);focus='r:3';render()`);
    for(const mode of ['clair','sombre']){
        if(mode==='sombre')for(const p of [app,ref])await p.js("$('theme').click()");
        await wait("$('toast').classList.contains('hidden')");
        assert.equal(await js("document.querySelectorAll('.split [data-import-id][aria-selected=true]').length"),2);
        const metrics=[];
        for(const p of [app,ref]){
            const pt=await p.js("(()=>{const r=document.querySelector('.split section:nth-child(2) [data-drop]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
            await p.call('Input.dispatchMouseEvent',{type:'mouseMoved',...pt});await pause(600);
            const png=await p.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
            await writeFile(path.join(p.folder,'ranger-'+mode+'.png'),Buffer.from(png.data,'base64'));
            metrics.push(await p.js("[innerWidth,innerHeight,devicePixelRatio,visualViewport.scale,$('size').value,...[...document.querySelectorAll('.split section')].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width]})]"));
        }
        console.log(mode,JSON.stringify(metrics));assert.deepEqual(metrics[0],metrics[1]);
    }
    ref.ws.close();
    await nativeImport('atelier-003.html',true,'Témoin');
    const imported=sourceSnapshot();await mouse('#scopes [data-scope=split]');
    await mouse(row(1));await mouse(row(2),'left',2);
    for(const destination of [1,2,2]){await dragItem(row(1),dst(destination));if(destination===1)await mouse('#theme');}
    assert.deepEqual(sourceSnapshot(),imported);
    const associations=()=>sql('select folder,resource from association order by folder,position');
    assert.deepEqual(associations(),[[1,1],[1,2],[2,1],[2,2]]);
    await mouse('#scopes [data-scope=mine]');await mouse('#tree [data-nav="1"]');await chooseValue('#viewSelect','list');
    const linkRow=i=>'#content [data-item="r:'+i+'"] .grow';
    await dragItem(linkRow(2),linkRow(1),1);assert.deepEqual(associations().slice(0,2),[[1,2],[1,1]]);
    await chooseValue('#sort','alpha');assert.deepEqual(associations().slice(0,2),[[1,2],[1,1]]);await chooseValue('#sort','manual');
    await dragItem(linkRow(1),'#tree [data-nav="3"]');assert.deepEqual(associations(),[[1,2],[2,1],[2,2],[3,1]]);
    await mouse('#tree [data-nav="2"]');await mouse(linkRow(1),'right');await mouse('#menu [data-action=unlink]');
    await wait("!R('1').folders.includes('2')");
    await mouse(linkRow(2),'right');await wait("!$('menu').classList.contains('hidden') && focus==='r:2' && !!$('menu').querySelector('[data-create]')");await mouse('#menu [data-action=tag]');await field('#tag','couleur');await accept();
    await mouse('#tree [data-nav="1"]');await dragItem(linkRow(2),'#tree [data-nav="3"]',2);
    await mouse('#tree [data-nav="3"]');await mouse(linkRow(1));await mouse(linkRow(2),'left',2);
    await mouse('#bulk [data-action=tag]');await field('#tag','partagé');await accept();
    assert.deepEqual(sql('select resource,tags from personal order by resource').map(([id,t])=>[id,JSON.parse(t)]),[[1,['partagé']],[2,['couleur','partagé']]]);
    const personal=()=>sql('select * from personal order by resource');
    const before=personal(),links=associations();assert.ok(before.length);
    const witness=()=>sql('select * from occurrence where source=2 order by id');
    const original=witness();
    await nativeImport('atelier-variante.html',true);await nativeImport('glossaire.html',false);
    assert.deepEqual(witness(),original);assert.deepEqual(personal(),before);assert.deepEqual(associations(),links);
    await menu('import');
    const picker=spawnSync('python',['recette-v4/dialogue.py',String(app.child.pid),'Importer des favoris Netscape','1',fixture('vide.html')],{encoding:'utf8',timeout:18000});assert.equal(picker.status,0,picker.stderr);
    await wait("!!$('importSource') && $('dialog').open");await chooseValue('#importSource','1');
    await mouse('#form button[type=submit],#form button:not([type])');
    const confirm=spawnSync('python',['recette-v4/dialogue.py',String(app.child.pid),'Confirmer le remplacement','6'],{encoding:'utf8',timeout:18000});assert.equal(confirm.status,0,confirm.stderr);
    await wait("!$('dialog').open");assert.deepEqual(sql('select count(*) from occurrence where source=1'),[[0]]);
    assert.deepEqual(personal(),before);assert.deepEqual(associations(),links);assert.deepEqual(witness(),original);
    await mouse('#scopes [data-scope=mine]');
    await dragItem('#tree [data-nav="2"]','#tree [data-nav="1"]');
    assert.deepEqual(sql('select parent from folder where id=2'),[[1]]);
    if(!await js("document.querySelector('#tree [data-nav=\"2\"]')!==null"))await expand('#tree [data-nav="1"]');
    await dragItem('#tree [data-nav="1"]','#tree [data-nav="2"]');
    assert.deepEqual(sql('select parent from folder where id=1'),[[null]]);
    await dragItem('#tree [data-nav="3"]','#tree [data-nav="1"]',1);assert.deepEqual(sql('select id from folder where parent is null order by position'),[[3],[1]]);
    await mouse('#scopes [data-scope=mine]');await mouse('#tree [data-nav="1"]');await chooseValue('#viewSelect','list');
    await mouse(linkRow(2));await mouse('#content [data-item="f:2"] .grow','left',2);
    await mouse('#bulk [data-action=tag]');await field('#tag','incompatible');await mouse('#form button[type=submit],#form button:not([type])');
    await wait("$('toast').textContent.includes('incompatible')");await mouse('#cancel');
    assert.deepEqual(personal(),before);assert.deepEqual(associations(),links);
    await closeApp();app=await open('relance');await wait('db.folders.length===3');assert.deepEqual(associations(),links);
    console.log('OK lot, gestes, réimport et relance',dir);
    }
}finally{for(const c of children)if(c.exitCode===null)c.kill();}
