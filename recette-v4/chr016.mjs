import {launch,until,pause} from './comparer.mjs';
import {spawnSync} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const [exe,id,phase]=process.argv.slice(2);
const app=await launch(phase,exe,['--essai',id],path.join(tmpdir(),'Chrime-Atelier-012',id,'WebView2'));
const {js,call}=app;
async function snapshot(name){
    await pause(120);
    const {data}=await call('Page.captureScreenshot',{format:'png'});
    await writeFile('reports/CHR-016/'+name+'.png',Buffer.from(data,'base64'));
}
async function importFile(name){
    await js("$('import').click()");
    const p=spawnSync('python',['recette-v4/dialogue.py',String(app.child.pid),'Importer des favoris Netscape','1',path.resolve('fixtures/dates/'+name+'.html')],{timeout:20000,encoding:'utf8'});
    assert.equal(p.status,0,p.stderr);
    await until(()=>js("!!$('importName') && $('dialog').open"));
    await js("$('importName').value='Dates "+name+"';$('form').requestSubmit()");
    await until(()=>js("!$('dialog').open"));
}
async function prepare(){
    await importFile('a');await importFile('b');
    for(const [id,date] of [[1,'2026-01-01'],[2,'1995-03-16'],[4,'2024-12-01']]){
        await js("edit('r','"+id+"');$('ed').value='"+date+"';$('form').requestSubmit()");
        await until(()=>js("R('"+id+"').date==='"+date+"'"));
    }
    await js("edit('f','1');$('ei').value='🧶';$('form').requestSubmit()");
    await until(()=>js("F('1').icon==='🧶'"));
    await js("view='list';save()");
}
try{
    await until(()=>js('db.links.length>=350'));
    if(phase==='avant')await prepare();
    else await verify();
}finally{app.ws.close();app.child.kill();}
async function pointer(selector){
    const p=await js("(()=>{const e=document.querySelector("+JSON.stringify(selector)+");e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
    for(const type of ['mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,...p,button:'left',clickCount:1});
}
async function verify(){
    const colors='.favorite-colors',swatch='.color-swatches button';
    if(phase==='relance'){
        await js("edit('f','2')");
        assert.equal(await js("$('ei').value"),'🚀');
        assert.equal(await js("$('ec').value"),'#5974c1');
        assert.equal(await js("document.querySelectorAll('.color-swatches button').length"),1);
        await pointer(colors+'>button');
        assert.equal(await js("document.querySelectorAll('.color-swatches button').length"),0);
        await js("$('cancel').click()");
        assert.equal(await js("F('2').color"),'#5974c1');
        return;
    }
    await call('Emulation.setDeviceMetricsOverride',{width:1450,height:1000,deviceScaleFactor:1,mobile:false});
    if(phase==='lecture')assert.ok(await js("document.body.classList.contains('dark') && $('size').value==='19' && view==='list'"));
    await js("navigate('all');focus='r:1';sel=new Set([focus]);view='list';render()");
    for(const [id,date] of [[1,'01/01/2000'],[2,'01/12/2025'],[5,'04/12/2026']]){
        assert.ok(await js("document.querySelector('#content [data-item=\"r:"+id+"\"]').innerText.includes('Favori depuis le "+date+"')"));
    }
    assert.ok(await js("$('detail').innerText.includes('Date personnelle : 01/01/2026')"));
    assert.ok(await js("itemDate(R('4')).includes('inconnue') && !itemDate(R('4')).includes('2024')"));
    for(const [key,expected] of [['old',['1','2','5','3','4']],['new',['5','2','1','3','4']]]){
        assert.deepEqual(await js("sort='"+key+"';ordered(db.links.slice(0,5)).map(r=>r.id)"),expected);
    }
    await js("sort='manual';render()");await snapshot('dates');
    await js("edit('r','5')");assert.equal(await js("$('ed').value"),'');await js("$('cancel').click()");
    if(phase==='lecture')return;
    for(const mode of ['tiles','list','tree','graph']){
        await js("navigate('mine','root');view='"+mode+"';render()");
        const selector=mode==='graph'?'#graph [data-node="f:1"]':'#content [data-item="f:1"]';
        assert.ok(await js("document.querySelector("+JSON.stringify(selector)+").textContent.includes('🧶')"),mode);
        assert.equal(await js("document.querySelector('#tree [data-key=\"f:1\"] .tree-icon').textContent"),'🧶');
    }
    await js("navigate('split')");
    assert.ok(await js("document.querySelector('.split section:nth-child(2) [data-item=\"f:1\"]').textContent.includes('🧶')"));
    await js("navigate('mine');view='tree';focus='f:1';sel=new Set([focus]);render()");
    if(!await js("db.pins.includes('f:1')"))await js("$('detail').querySelector('[data-star]').click()");
    await until(()=>js("document.querySelector('#favoritesBar [data-pin=\"f:1\"]')?.textContent.includes('🧶')"));
    assert.ok(await js("$('detail').querySelector('h2').textContent.includes('🧶')"));await snapshot('arbre');
    await js("edit('f','2')");
    const category='select[aria-label="Catégorie d’icônes"]';
    const count=await js("(()=>{const s=document.querySelector("+JSON.stringify(category)+"),icons=new Set();for(const o of s.options){s.value=o.value;s.onchange();for(const b of document.querySelectorAll('.icon-palette button'))icons.add(b.textContent)}return icons.size})()");
    assert.equal(count,96);
    await js("const cat=document.querySelector("+JSON.stringify(category)+");cat.value='Voyages';cat.onchange();document.querySelector('.icon-palette [title=Fusée]').focus()");
    assert.equal(await js("document.activeElement.title"),'Fusée');
    await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
    await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
    assert.equal(await js("$('ei').value"),'🚀');
    await js("$('ec').value='#5974c1';$('ec').dispatchEvent(new Event('input'))");
    await pointer(colors+'>button');
    assert.equal(await js("document.querySelectorAll('.color-swatches button').length"),1);
    await snapshot('palette-sombre');await js("$('cancel').click()");
    assert.equal(await js("F('2').icon"),'📁');
    await js("$('theme').click();edit('f',null)");
    await pointer(swatch);
    assert.equal(await js("$('ec').value"),'#5974c1');
    await pointer('.icon-palette [title=Atelier]');assert.equal(await js("$('ei').value"),'🧰');
    await snapshot('palette-claire');await js("$('cancel').click();edit('f','2')");
    await pointer(swatch);
    await js("$('ei').value='🚀';$('form').requestSubmit()");
    await until(()=>js("F('2').icon==='🚀' && F('2').color==='#5974c1'"));
    await js("edit('r',null);$('en').value='Manuel CHR016';$('eu').value='https://example.org/chr016';$('ed').value='2001-02-03';$('form').requestSubmit()");
    await until(()=>js("db.links.some(r=>r.name==='Manuel CHR016')"));
    assert.ok(await js("$('detail').innerText.includes('Date du favori inconnue') && $('detail').innerText.includes('03/02/2001')"));
}
