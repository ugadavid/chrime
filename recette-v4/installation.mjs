import {launch,until} from './comparer.mjs';
import assert from 'node:assert/strict';
const [exe,id]=process.argv.slice(2);
const app=await launch('hors-ligne',exe,['--essai',id]);
try {
    await app.call('Network.enable');
    await app.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await until(()=>app.js("db.links.some(r=>r.name==='Partagée')"));
    await app.js("document.querySelector('[data-scope=all]').click();$('search').value='Partagée';$('search').dispatchEvent(new Event('input'))");
    await until(()=>app.js("$('content').innerText.includes('Partagée')"));
    assert.equal(await app.js('navigator.onLine'),false);
    console.log('Fiche Partagée retrouvée hors ligne dans la bibliothèque conservée.');
} finally {app.ws.close();app.child.kill();}
