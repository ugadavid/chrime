import {launch,until} from './comparer.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import {writeFile} from 'node:fs/promises';
const [exe,id,mode]=process.argv.slice(2);
assert.match(id,/^[a-f0-9-]{36}$/);
const app=await launch('profil',path.resolve(exe),['--essai',id]);
const js=e=>app.js(e),wait=e=>until(()=>js(e));
try{
    await wait('db.links.length===2 && db.recent.length===2');
    await js("navigate('all');const r=db.links.find(x=>x.url.endsWith('beta.html'));sel=new Set(['r:'+r.id]);focus='r:'+r.id;render()");
    if(mode==='froid'){
        await js("[...$('detail').querySelectorAll('button')].find(b=>b.textContent.startsWith('Choisir le profil')).click()");
        await wait("!!$('chromeChoice')");
        await js("$('chromeChoice').value='Profile 1';$('form').requestSubmit()");
        await wait("$('detail').textContent.includes('· Profile 1')");
    }
    const before=await js('JSON.stringify(db.recent)');
    await js("document.querySelector('#detail [data-action=open]').click()");
    if(mode==='froid'){await wait("$('toast').textContent.includes('1/1 transmis')");console.log('Envoi à froid');}
    else{
        await wait("!!document.querySelector('#dialog select[id^=choice]')");
        assert.equal(await js("document.querySelector('#dialog select').value"),'');
        assert.deepEqual(await js("[...document.querySelector('#dialog select').options].map(o=>o.value)"),['','Default']);
        const shot=await app.call('Page.captureScreenshot',{format:'png'});
        await writeFile(path.join(app.folder,'profil-manquant.png'),Buffer.from(shot.data,'base64'));
        await js("$('dialog').close()");
        assert.equal(await js('JSON.stringify(db.recent)'),before);
        console.log('Profil 1 absent, Default disponible, choix vide, annulation et récents identiques.');
    }
}finally{app.ws.close();app.child.kill();}
