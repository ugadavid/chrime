import {launch,verifyPage,root,children,summary,until,pause} from './comparer.mjs';
import {spawnSync} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const exe=path.resolve(process.argv[2]||'dist/atelier004-extrait/Chrime.Atelier.exe');
const classement=process.argv.includes('--classement');
const trial=randomUUID(), db=path.join(tmpdir(),classement?(process.env.CHRIME_ATELIER_ESSAI||'Chrime-Atelier-005'):'Chrime-Atelier-003',trial,'bibliotheque.sqlite');
console.log('Base jetable',db);
let app;
function snapshot(){
    const script="import json,sqlite3,sys; from pathlib import Path; db=sqlite3.connect(Path(sys.argv[1]).as_uri()+'?mode=ro',uri=True);print(json.dumps({t:db.execute('select * from '+t+' order by rowid').fetchall() for t in ['source','occurrence','resource','provenance']}))";
    const proc=spawnSync('python',['-c',script,db],{encoding:'utf8'});assert.equal(proc.status,0,proc.stderr);return JSON.parse(proc.stdout);
}
function native(title,button,file){
    const args=[path.resolve('recette-v4/dialogue.py'),String(app.child.pid),title,button];
    if(file)args.push(file);
    const proc=spawnSync('python',args,{encoding:'utf8',timeout:18000});assert.equal(proc.status,0,proc.stderr);
}
const js=expr=>app.js(expr);
const click=s=>js('document.querySelector('+JSON.stringify(s)+').click()');
const wait=expr=>until(()=>js(expr));
async function choose(file,ok=true){
    await js("$('toast').classList.add('hidden');document.querySelector('.menubar summary').click();$('import').click()");
    native('Importer des favoris Netscape','1',path.isAbsolute(file)?file:path.join(path.dirname(exe),'fixtures',file));
    if(ok)await wait("$('dialog').open && !!$('importSource')");
    else await wait("!$('dialog').open && !$('toast').classList.contains('hidden')");
}
async function submit(name,existing=false,answer=null){
    await js(existing?"$('importSource').value=[...$('importSource').options].find(o=>o.textContent==="+JSON.stringify(name)+").value;$('importSource').dispatchEvent(new Event('change'))":"$('importName').value="+JSON.stringify(name)+";$('importProfile').value='Essai'");
    await js("$('form').requestSubmit()");
    if(answer)native('Confirmer le remplacement',answer);
    if(!answer || answer==='6')await wait("!$('dialog').open");
}
async function capture(p,name){
    await pause(400);
    const png=await p.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    await writeFile(path.join(p.folder,name+'.png'),Buffer.from(png.data,'base64'));
}
async function checkGraph(label,expected) {
    await js("$('viewSelect').value='graph';$('viewSelect').dispatchEvent(new Event('change'));");
    for(const scale of [1,0.8333]){
        await click(scale===1?'[data-zoom=reset]':'[data-zoom="0.8333"]');
        await js("$('graph').scrollIntoView({block:'center'})");
        await pause(100);
        const geometry=await js(`[...document.querySelectorAll('#graph [data-node]')].map(g=>{
            const rect=g.querySelector('rect'),r=rect.getBoundingClientRect();
            return {id:g.dataset.node,x:r.x,y:r.y,w:r.width,h:r.height,width:rect.getAttribute('width'),height:rect.getAttribute('height')};
        })`);
        assert.equal(geometry.length,expected);
        for(const [i,a] of geometry.entries()){
            assert.equal(a.width,'132');assert.equal(a.height,'38');
            for(const b of geometry.slice(i+1))
                assert.ok(a.x+a.w<=b.x || b.x+b.w<=a.x || a.y+a.h<=b.y || b.y+b.h<=a.y,a.id+' / '+b.id);
        }
        await capture(app,label+'-'+scale);
        for(const n of geometry.filter(n=>n.id!=='center')){
            const selector=JSON.stringify('[data-node="'+n.id+'"]');
            const point=await js(`(()=>{const g=document.querySelector(${selector});g.scrollIntoView({block:'center'});const r=g.querySelector('rect').getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,id:document.elementFromPoint(x,y)?.closest('[data-node]')?.dataset.node,title:g.querySelector('title').textContent}})()`);
            assert.equal(point.id,n.id);
            for(const type of ['mousePressed','mouseReleased'])await app.call('Input.dispatchMouseEvent',{type,x:point.x,y:point.y,button:'left',clickCount:1});
            await wait("$('detail').querySelector('h2')?.textContent.endsWith("+JSON.stringify(point.title)+")");
        }
        console.log(label,scale,geometry.length,'cadres, zéro intersection, toutes les fiches sélectionnées');
    }
}
try{
    const ref=await launch('reference','recette-v4/reference/bin/Release/net10.0-windows/win-x64/ReferenceV4.exe');
    app=await launch('paquet',exe,['--essai',trial]);
    if(!classement){
    await verifyPage(ref,true);await verifyPage(app,true);
    for(const [name,pair] of Object.entries(summary)) assert.deepEqual(pair.paquet,pair.reference,name);
    await writeFile(path.join(root,'mesures.json'),JSON.stringify(summary,null,2));
    await ref.js("$('import').click()");await capture(ref,'apercu');
    }
    await choose('atelier-003.html');await capture(app,'apercu');await click('#cancel');
    assert.equal(snapshot().source.length,0);
    await choose('atelier-003.html');await submit('Atelier');await choose('atelier-003.html');await submit('Témoin');
    const initial=snapshot();assert.equal(initial.resource.length,2);assert.equal(initial.occurrence.length,14);
    assert.equal(initial.provenance.length,4);
    await choose('atelier-003.html');await submit('Atelier',true);assert.deepEqual(snapshot(),initial);
    await pause(3600);
    for(const mode of ['tiles','tree','list','graph']){
        await js("$('viewSelect').value="+JSON.stringify(mode)+";$('viewSelect').dispatchEvent(new Event('change'))");
        if(mode==='graph'){
            await js("document.querySelector('#graph').scrollIntoView({block:'center'})");
        }
        await capture(app,'import-'+mode);
        if(mode==='list'){
            assert.equal(await js("$('content').querySelectorAll('[data-import-id]').length"),7);
            await click('[data-import-id="s1n7"]');
            assert.ok(await js("$('detail').textContent.includes('Autre occurrence')"));
            assert.ok(await js("!$('detail').querySelector('img')"));
        }
        if(mode==='graph')assert.ok(await js("!!document.querySelector('[data-node=\"r:s1n7\"]')"));
    }
    await js("window.scrollTo(0,0)");
    await click('#scopes [data-scope=split]');await capture(app,'import-split');
    await click('#scopes [data-scope=sources]');
    // Reveal the containing branches before navigating to the empty folder.
    const emptyFolder = '.chr-tree[data-context="source-side"] [data-import-nav="s1n3"]';
    for (const id of ['root','s1','s1n1']) {
        const fold = '.chr-tree[data-context="source-side"] [data-key="'+id+'"][aria-expanded="false"] .tree-fold';
        if(await js('!!document.querySelector('+JSON.stringify(fold)+')')) await click(fold);
    }
    await click(emptyFolder);assert.ok(await js("$('heading').textContent.includes('Dossier vide')"));
    // Verify that even with an imported selection, V4 backs up only the original demo data.
    if(!classement){
    await app.call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:app.folder});
    await click('.menubar summary');await click('#backup');
    const {readFile}=await import('node:fs/promises');
    const backup=await until(async()=>{try{return JSON.parse(await readFile(path.join(app.folder,'chrime-demo.json'),'utf8'));}catch{return false;}});
    assert.ok(backup.links.length>0);assert.ok(!JSON.stringify(backup).includes('example.org/a%20b'));
    }
    assert.ok(!(await js("JSON.stringify(localStorage)")).includes('example.org/a%20b'));
    for(const file of ['glossaire.html','incomplet.html']){
        await choose(file,false);assert.deepEqual(snapshot(),initial);
    }
    await choose('atelier-variante.html');await submit('Atelier',true);
    const changed=snapshot();
    assert.equal(changed.occurrence.filter(r=>r[0]===1).length,3);
    assert.deepEqual(changed.occurrence.filter(r=>r[0]===2),initial.occurrence.filter(r=>r[0]===2));
    assert.equal(changed.resource.length,3);assert.equal(changed.provenance.length,5);
    for(const [file,button] of [['vide.html','7'],['vide.html','Escape'],['exclus.html','2']]){
        await choose(file);await submit('Atelier',true,button);await click('#cancel');assert.deepEqual(snapshot(),changed);
    }
    await choose('vide.html');await submit('Atelier',true,'6');
    const empty=snapshot();
    assert.deepEqual(empty.resource,changed.resource);assert.deepEqual(empty.provenance,changed.provenance);
    assert.deepEqual(empty.occurrence,changed.occurrence.filter(r=>r[0]===2));
    assert.deepEqual(empty.source[1],initial.source[1]);
    await choose('vide.html');await submit('Atelier',true);assert.deepEqual(snapshot(),empty);
    await writeFile(path.join(root,'etats-sqlite.json'),JSON.stringify({initial,changed,empty},null,2));
    // WM_CLOSE closes this particular test window and flushes its local profile.
    app.ws.close();
    const closed=spawnSync('pwsh',['-NoProfile','-Command',`(Get-Process -Id ${app.child.pid}).CloseMainWindow()`],{encoding:'utf8'});
    assert.equal(closed.status,0);await until(()=>app.child.exitCode!==null);
    app=await launch('redemarrage',exe,['--essai',trial]);
    await click('#scopes [data-scope=sources]');await wait("$('tree').textContent.includes('Témoin')");
    assert.deepEqual(snapshot(),empty);
    await choose('atelier-003.html');await submit('Atelier',true);await checkGraph('graphe-atelier',8);
    await choose('graphe-dense.html');await submit('Dense');await checkGraph('graphe-dense',31);
    if(process.argv[3] && !classement){
        await choose(path.resolve(process.argv[3]));await submit('Comparaison');await checkGraph('graphe-comparaison',9);
    }
    console.log('OK comparaisons, import natif, annulations, identique, remplacement et redémarrage.');
    ref.ws.close();app.ws.close();
}finally{for(const c of children)if(c.exitCode===null)c.kill();}
