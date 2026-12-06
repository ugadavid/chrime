import {launch,until,pause} from './comparer.mjs';
import {spawnSync} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const [exe,id,phase]=process.argv.slice(2);
const app=await launch(phase,exe,['--essai',id],path.join(tmpdir(),'Chrime-Atelier-012',id,'WebView2'));
const {js,call}=app;
async function importFile(name,existing=false){
    await js("$('import').click()");
    const p=spawnSync('python',['recette-v4/dialogue.py',String(app.child.pid),'Importer des favoris Netscape','1',path.resolve('fixtures/dates/'+name+'.html')],{timeout:20000,encoding:'utf8'});
    assert.equal(p.status,0,p.stderr);
    await until(()=>js("!!$('importName') && $('dialog').open"));
    if(existing)await js("const s=$('importSource');s.value=[...s.options].find(o=>o.textContent==='Dates a').value;s.onchange()");
    else await js("$('importName').value='Dates "+name+"'");
    await js("$('form').requestSubmit()");
    await until(()=>js("!$('dialog').open"));
}
async function graph(where,width,height){
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await js("navigate('mine',"+JSON.stringify(where)+");view='graph';render()");
    await pause(250);
    const geometry=await js("(()=>{const g=$('graph'),c=$('content'),p=g.nextElementSibling;return {cadre:g.clientHeight,zone:c.clientHeight,bas:p.getBoundingClientRect().bottom-c.getBoundingClientRect().bottom,texte:g.querySelector('text').getScreenCTM().a*14}})()");
    console.log(where,width,height,geometry);
    if(phase==='apres')assert.ok(geometry.bas<=2 && geometry.bas>=-40);
    const {data}=await call('Page.captureScreenshot',{format:'png'});
    await writeFile('reports/CHR-015/'+phase+'-'+where+'.png',Buffer.from(data,'base64'));
}
try{
    await until(()=>js('db.links.length===350'));
    if(phase==='avant'){
        // Render the exact validated SVG into a transparent square for the Windows icon.
        const svg=await readFile('maquettes/chrime-logo.svg','utf8');
        assert.ok((await readFile('maquettes/chrime-v4.html','utf8')).includes(svg.trim()));
        const data=await js("(async()=>{const i=new Image();i.src='data:image/svg+xml;base64,"+Buffer.from(svg.replace('<svg ','<svg width="1024" height="1024" ')).toString('base64')+"';await i.decode();const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(i,0,0);return c.toDataURL().split(',')[1]})()");
        await writeFile('dist/chr015-logo.png',Buffer.from(data,'base64'));
        await importFile('a');await importFile('b');
        await js("edit('r','2');$('ed').value='1995-03-16';$('form').requestSubmit()");
        await until(()=>js("R('2').date==='1995-03-16'"));
    }
    if(phase==='apres'||phase==='relance'){
        assert.equal(await js('R("1").sourceAdded'),946684800);
        assert.equal(await js('R("1").date'),null);
        assert.equal(await js('itemDate(R("1"))'),'Ajout source · 01/01/2000');
        assert.match(await js('itemDate(R("2"))'),/Date personnelle/);
        assert.equal(await js('itemDate(R("4"))'),'Date inconnue');
        for(const [sortKey,expected] of [['old',['2','1','5','3','4']],['new',['5','1','2','3','4']]]){
            assert.deepEqual(await js("sort='"+sortKey+"';ordered(db.links.slice(0,5)).map(r=>r.id)"),expected);
        }
        await js("sort='manual'");
        if(phase==='relance'){await importFile('a',true);assert.equal(await js('R("1").sourceAdded'),946684800);}
    }
    if(phase==='complement'){
        await js("navigate('mine','1');view='list';render();edit('r','1')");
        assert.equal(await js("$('ed').value"),'');
        await js("$('note').value='Note fictive CHR-015';$('form').requestSubmit()");
        await until(()=>js("R('1').note==='Note fictive CHR-015'"));
        assert.equal(await js("R('1').date"),null);
        await js("navigate('sources');view='graph';render()");
        await until(()=>js("!!$('graphLayer')"));
        for(const [w,h] of [[1690,988],[1050,760]]){
            await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,mobile:false,deviceScaleFactor:1});
            await js("$('leftToggle').click();$('rightToggle').click();$('size').value=18;$('size').oninput()");
            await pause(120);
            assert.ok(await js("Math.abs($('graph').firstElementChild.viewBox.baseVal.width-$('graph').firstElementChild.clientWidth)<1"));
            assert.ok(await js("document.scrollingElement.scrollHeight<=innerHeight+1"));
            const point=await js("(()=>{const r=$('graph').getBoundingClientRect();return {x:r.x+8,y:r.y+8}})()");
            await call('Input.dispatchMouseEvent',{type:'mouseWheel',...point,deltaX:0,deltaY:-90});
            assert.ok(await js("zoom>1"));
            await js("document.querySelector('[data-zoom=reset]').click()");
        }
        const msg=async data=>js("chrome.webview.postMessage("+JSON.stringify(data)+")");
        const hash=spawnSync('python',['-c',"import sys,sqlite3;print(sqlite3.connect(sys.argv[1]).execute('select hash from source where id=2').fetchone()[0])",path.join(tmpdir(),'Chrime-Atelier-012',id,'bibliotheque.sqlite')],{encoding:'utf8'}).stdout.trim();
        await msg({cmd:'arrange',operation:'copySource',dest:2,items:[{source:2,hash,occurrence:1}]});
        await until(()=>js("db.folders.some(f=>f.parent==='2'&&f.name==='Dates fictives')"));
        const folder=await js("db.folders.find(f=>f.parent==='2'&&f.name==='Dates fictives')");
        assert.ok(folder.created && !folder.date);
        await msg({cmd:'resource',id:null,name:'Fiche manuelle CHR015',url:'https://example.org/manuelle015',folder:2,tags:'',date:'',note:''});
        await until(()=>js("db.links.some(r=>r.name==='Fiche manuelle CHR015')"));
        const manual=await js("db.links.find(r=>r.name==='Fiche manuelle CHR015')");
        assert.ok(manual.created && !manual.date && manual.sourceAdded==null);
        console.log('Édition, fiche manuelle, dossier copié, graphe Sources, redimensionnement, taille du texte, repli et molette vérifiés.');
    }
    if(['avant','apres'].includes(phase)){
        await graph('root',1600,1100);await graph('2',1600,1100);
        await js("view='list';render();save()");
    }
}finally{app.ws.close();app.child.kill();}
