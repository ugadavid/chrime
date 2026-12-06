import {launch,until,pause,root} from './comparer.mjs';
import {spawnSync,spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {mkdir,copyFile,writeFile,stat,readdir} from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const [exe,fixture]=process.argv.slice(2);
const origin=randomUUID(),destination=randomUUID();
const folder=id=>path.join(tmpdir(),'Chrime-Atelier-012',id);
await mkdir(folder(origin),{recursive:true});
await copyFile(fixture,path.join(folder(origin),'bibliotheque.sqlite'));
const backup=path.join(root,'bibliotheque.chrime');
let app;
async function open(id,name){app=await launch(name,path.resolve(exe),['--essai',id]);await pause(250);}
async function close(){app.ws.close();app.child.kill();await pause(450);}
const js=s=>app.js(s);
const wait=s=>until(()=>js(s));
function native(title,button,file){
    const r=spawnSync('python',['recette-v4/dialogue.py',String(app.child.pid),title,button,...(file?[file]:[])],{encoding:'utf8',timeout:20000});
    assert.equal(r.status,0,r.stderr);
}
async function menu(id){await js("document.getElementById('"+id+"').closest('details').open=true;document.getElementById('"+id+"').click()");}
async function restore(answer){
    await menu('restore');native('Restaurer une bibliothèque','1',backup);
    native('Confirmer la restauration',answer);
}
async function visible(){
    await js("navigate('mine','1');view='list';render()");
    return js("[$('heading').textContent,$('crumb').textContent,$('content').innerText]");
}
async function capture(name){
    // The full-height content pane can overlap the transient restore notification.
    await wait("$('toast').classList.contains('hidden')");
    const clip=await js("(()=>{const r=$('content').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1}})()");
    const shot=await app.call('Page.captureScreenshot',{format:'png',clip});
    const bytes=Buffer.from(shot.data,'base64');
    await writeFile(path.join(root,name+'.png'),bytes);
    return bytes;
}
try{
    await open(origin,'avant');
    const before=await visible();
    const beforeImage=await capture('contenu-avant');
    const rival=spawn(path.resolve(exe),['--essai',origin]);
    const refused=spawnSync('python',['recette-v4/dialogue.py',String(rival.pid),'Ouverture de Chrime','Escape'],{encoding:'utf8',timeout:18000});
    if(refused.status!==0)rival.kill();
    assert.equal(refused.status,0,refused.stderr);
    await until(()=>rival.exitCode!==null);
    console.log('Deuxième instance refusée sur le même GUID');
    assert.match(before.join(' '),/Partagée/);
    await menu('backup');
    native('Sauvegarder la bibliothèque — contient vos URL et votre classement','1',backup);
    await wait("$('toast').textContent.includes('Bibliothèque sauvegardée')");
    await until(()=>stat(backup).catch(()=>false));
    await close();
    await open(destination,'apres');
    await js("$('newLink').click();$('en').value='Témoin';$('eu').value='https://example.org/temoin';$('form').requestSubmit()");
    await wait("db.links.some(r=>r.name==='Témoin')");
    await restore('2');
    assert.equal(await js("db.links[0].name"),'Témoin');
    await restore('6');
    await wait("db.links.some(r=>r.name==='Partagée')");
    assert.deepEqual(await visible(),before);
    assert.deepEqual(await capture('contenu-apres'),beforeImage);
    console.log('Capture centrale avant/après identique');
    await js("$('search').value='Partagée';$('search').dispatchEvent(new Event('input',{bubbles:true}))");
    await wait("$('content').innerText.includes('Partagée')");
    assert.ok((await readdir(folder(destination))).some(s=>s.endsWith('.chrime')));
    await close();await open(destination,'redemarrage');
    assert.deepEqual(await visible(),before);
    const image=await app.call('Page.captureScreenshot',{format:'png'});
    await writeFile(path.join(root,'restauree.png'),Buffer.from(image.data,'base64'));
    await js("navigate('trash');document.querySelector('[data-recover]').click()");
    await wait("db.trash.length===0");
    await menu('import');native('Importer des favoris Netscape','1',path.join(path.dirname(exe),'fixtures','atelier.html'));
    await wait("!!$('importName') && $('dialog').open");
    await js("$('importName').value='Après restauration';$('form').requestSubmit()");
    await wait("$('toast').textContent.includes('enregistrée')");
    console.log('OK dialogues Windows, annulation, secours, contenu visible, recherche, redémarrage, récupération et import.');
}finally{if(app)await close();}
