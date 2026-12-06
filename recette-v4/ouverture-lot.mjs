import {launch,until} from './comparer.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
const [executable,id]=process.argv.slice(2);
assert.match(id,/^[a-f0-9-]{36}$/);
const app=await launch('lot',path.resolve(executable),['--essai',id]);
const js=e=>app.js(e), wait=e=>until(()=>js(e));
try{
    await wait("db.recent.length===1");
    await js("$('newLink').click();$('en').value='Marqueur beta';$('eu').value='http://127.0.0.1:18743/beta.html';$('form').requestSubmit()");
    await wait("!$('dialog').open && db.links.length===2");
    await js("document.querySelector('#detail [data-action=open]').click()");
    await wait("!!document.querySelector('#dialog select[id^=choice]')");
    const labels=await js("[...document.querySelector('#dialog select').options].map(x=>x.textContent)");
    console.log(labels);
    assert.ok(labels.includes('Atelier fictif (Default)')&&labels.includes('Atelier fictif (Profile 1)'));
    await js("$('dialog').close()");
    assert.equal(await js('db.recent.length'),1);
    await js("navigate('all');sel=new Set(db.links.map(r=>'r:'+r.id));render();document.querySelector('#editCommands [data-action=open]').click()");
    await wait("document.querySelectorAll('#dialog select[id^=choice]').length===2");
    await js("for(const r of db.links)document.getElementById('choice'+r.id).value=r.url.endsWith('alpha.html')?'Default':'Profile 1';$('form').requestSubmit()");
    await wait("db.recent.length===2 && $('toast').textContent.includes('2/2 transmis')");
    console.log(await js("$('toast').textContent"));
}finally{app.ws.close();app.child.kill();}
