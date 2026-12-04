import {launch,until,root,pause} from './comparer.mjs';
import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const exe=path.resolve(process.argv[2]), files=path.join(path.dirname(exe),'fixtures','favicons');
const app=await launch('icones',exe,['--essai',randomUUID()]);
const js=app.js, wait=s=>until(()=>js(s));
function choose(title,file){
    const result=spawnSync('python',['recette-v4/dialogue.py',String(app.child.pid),title,'1',path.join(files,file)],{encoding:'utf8',timeout:20000});
    assert.equal(result.status,0,result.stderr);
}
try{
    await app.call('Network.enable');
    await js("$('import').closest('details').open=true;$('import').click()");
    choose('Importer des favoris Netscape','origine.html');
    await wait("!!$('importName') && $('dialog').open");
    await js("$('importName').value='A';$('form').requestSubmit()");
    await wait("db.links.length===6");
    await js("document.querySelector('[data-scope=all]').click();document.querySelector('[data-item=\"r:1\"]').click()");
    await wait("document.querySelector('#detail img')?.naturalWidth===24");
    for(const dark of [false,true]){
        await js("document.body.classList.toggle('dark',"+dark+");render()");
    await wait("document.querySelector('#detail img')?.naturalWidth===24");
        const shot=await app.call('Page.captureScreenshot',{format:'png'});
        await writeFile(path.join(root,dark?'sombre.png':'clair.png'),Buffer.from(shot.data,'base64'));
    }
    assert.equal(await js("db.links.filter(r=>r.siteIcon).length"),1);
    await js("[...$('detail').querySelectorAll('button')].find(b=>b.textContent.includes('Choisir une icône')).click()");
    choose('Choisir une icône PNG locale','rose.png');
    await wait("db.links.some(r=>r.manualIcon)");
    await js("[...$('detail').querySelectorAll('button')].find(b=>b.textContent==='Retirer mon icône').click()");
    await wait("!db.links.some(r=>r.manualIcon)");
    await js("$('search').value='bleu';$('search').dispatchEvent(new Event('input'))");
    await pause(300);
    const origin=await js("location.origin");
    const urls=app.events.filter(e=>e.requestUrl).map(e=>e.requestUrl);
    assert.ok(urls.some(u=>u.startsWith(origin+'/icons/')));
    assert.deepEqual(urls.filter(u=>/^https?:/.test(u)&&new URL(u).origin!==origin),[]);
    console.log('PNG 24 px, cinq replis, choix/retrait, clair/sombre et requêtes WebView locales',new Set(urls));
}finally{app.ws.close();app.child.kill();}
