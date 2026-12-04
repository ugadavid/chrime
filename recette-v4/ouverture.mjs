import {launch,until} from './comparer.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';
const [executable,id]=process.argv.slice(2);
assert.match(id,/^[a-f0-9-]{36}$/);
const app=await launch('ouverture',path.resolve(executable),['--essai',id]);
try{
    await app.js("document.querySelector('#newLink').click()");
    await app.js("$('en').value='Marqueur alpha';$('eu').value='http://127.0.0.1:18743/alpha.html';$('form').requestSubmit()");
    await until(()=>app.js("!$('dialog').open && !!document.querySelector('#detail [data-action=open]')"));
    await app.js("document.querySelector('#detail [data-action=open]').click()");
    await until(()=>app.js("$('toast').textContent.includes('1/1 transmis')"));
    console.log(await app.js("$('toast').textContent"));
    assert.ok(await app.js("db.recent.some(x=>R(x.id)?.url.endsWith('/alpha.html'))"));
}finally{app.ws.close();app.child.kill();}
