import {launch,until,pause} from './comparer.mjs';
import {writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const [exe,id,phase]=process.argv.slice(2);
const app=await launch(phase,exe,['--essai',id],path.join(tmpdir(),'Chrime-Atelier-012',id,'WebView2'));
const {js,call}=app;
const shot=async name=>{
    await pause(180);
    const {data}=await call('Page.captureScreenshot',{format:'png'});
    await writeFile('reports/CHR-017/'+name+'.png',Buffer.from(data,'base64'));
};
const viewSize=(width,height)=>call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
async function selection(){
    await js("navigate('mine','1');view='list';sel=new Set(['r:1','r:2','r:3']);focus='r:1';render()");
}
try{
    await until(()=>js("db.links.length>=350"));
    await viewSize(1450,980);
    if(phase==='avant'){
        await js("edit('f','1');$('ec').value='#3d79a5';$('form').requestSubmit()");
        await until(()=>js("F('1').color==='#3d79a5'"));
        await selection();await shot('avant-24');
    }else if(phase==='favori25'){
        await js("edit('f','2');$('ec').value='#3868a1';$('ec').dispatchEvent(new Event('input'));document.querySelector('.favorite-colors>button').click();$('cancel').click()");
    }else if(phase==='direct'||phase==='depuis25'){
        assert.ok(await js("document.body.classList.contains('dark')&&$('size').value==='19'&&view==='list'"));
        if(phase==='direct')assert.ok(await js("F('1').icon==='🧶'&&F('1').color==='#3d79a5'&&R('1').date==='2026-01-01'&&itemDate(R('1')).includes('01/01/2000')"));
        else assert.ok(await js("JSON.parse(localStorage.getItem('chrime-couleurs-favorites-v1')).includes('#3868a1')"));
        await selection();assert.equal(await js("$('selectionCount').textContent"),'3 éléments sélectionnés');
        await shot(phase);
    }else if(phase==='profil-contextuel'){
        await selection();
        await js("document.querySelector('#content [data-item=\"r:2\"]').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}))");
        await js("$('menu').querySelector('[data-action=profile]').click()");
        await until(()=>js("!!$('chromeChoice') && $('dialog').open"));
        await js("$('chromeChoice').value='Profile 1';$('form').requestSubmit()");
        await until(()=>js("!$('dialog').open"));
        for(const resource of [1,2,3]){
            await js("document.querySelector('#content [data-item=\"r:"+resource+"\"]').click()");
            await until(()=>js("$('detail').textContent.includes('Profil d’ouverture : Profile 1')"));
        }
        await js("$('undo').click()");
        await until(()=>js("!$('detail').textContent.includes('Profil d’ouverture : Profile 1')"));
    }else await exercise();
}finally{app.ws.close();app.child.kill()}
async function exercise(){
    const count=()=>js("$('selectionCount').textContent");
    const dimensions=()=>js("['leftPanel','rightPanel'].map(id=>$(id).getBoundingClientRect().width)");
    const top=()=>js("$('content').getBoundingClientRect().top");
    const command=(menu,key)=>js("document.querySelector('#"+menu+" [data-action="+key+"]').click()");
    const ctx=(selector)=>js("document.querySelector("+JSON.stringify(selector)+").dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:560,clientY:360}))");
    const row=id=>'#content [data-item="r:'+id+'"]';
    const wait=expression=>until(()=>js(expression));
    const undo=()=>js("$('undo').click()");
    async function drag(side,delta){
        const point=await js("(()=>{const r=document.querySelector('.pane-divider."+side+"').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+60}})()");
        await call('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',buttons:1,clickCount:1});
        await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x+delta,y:point.y,button:'left',buttons:1});
        await pause(80);
        await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x+delta,y:point.y,button:'left',clickCount:1});
    }
    if(phase==='largeurs'){
        const stored=await js("JSON.parse(localStorage.getItem('chrime-largeurs-volets-v1'))");
        assert.deepEqual(await dimensions(),[stored.left,stored.right]);return;
    }
    await js("navigate('mine','1');view='list';render()");
    assert.equal(await count(),'Aucun élément sélectionné');
    assert.ok(await js("!$('reset')&&!$('bulk')"));
    const base=await top();
    await selection();assert.equal(await top(),base);
    await ctx(row(2));assert.equal(await count(),'3 éléments sélectionnés');
    await ctx(row(4));assert.equal(await count(),'1 élément sélectionné');
    await command('menu','clear');assert.equal(await count(),'Aucun élément sélectionné');
    await js("$('selectAll').click()");assert.equal(await count(),'350 éléments sélectionnés');
    await command('editCommands','clear');
    for(const menu of ['editCommands','menu']){
        for(const [key,done] of [['attach',"R('1').folders.includes('3')"],['move',"!R('1').folders.includes('1')"],['tag',"R('1').tags.includes('Essai017')"],['delete',"!R('1')"]]){
            await selection();
            if(menu==='menu')await ctx(row(1));
            else await js("$('undo').closest('details').open=true");
            await command(menu,key);
            assert.ok(await js("$('dialog').open"),key);
            if(key==='tag')await js("$('tag').value='Essai017'");
            if(key==='attach'||key==='move')await js("$('dest').value='3'");
            if(key==='delete'){await js("$('cancel').click()");assert.ok(await js("!!R('1')"));if(menu==='menu')await ctx(row(1));await command(menu,key);}
            await js("$('form').requestSubmit()");
            await wait(done);await wait("!$('dialog').open");
            if(key==='delete')assert.equal(await count(),'Aucun élément sélectionné');
            await undo();await wait('!('+done+')');
        }
    }
    await selection();await ctx(row(2));await shot('contextuel');
    await js("$('menu').classList.add('hidden');$('undo').closest('details').open=true");await shot('edition');
    await js("$('undo').closest('details').open=false;navigate('sources');view='list';render()");
    await ctx('#content [data-import-id="s1n1"]');
    assert.ok(await js("!!$('menu').querySelector('[data-action=tag]')&&!$('menu').querySelector('[data-action=delete]')&&!$('menu').querySelector('[data-action=move]')"));
    await js("$('menu').classList.add('hidden');navigate('trash')");assert.equal(await count(),'Aucun élément sélectionné');
    assert.ok(await js("[...$('editCommands').querySelectorAll('[data-action]')].every(b=>b.disabled)"));
    await selection();
    const before=await dimensions();
    await js("$('content').scrollTop=740;$('leftFull').scrollTop=250");
    const offsets=()=>js("[$('content').scrollTop,$('leftFull').scrollTop]");
    const positions=await offsets();
    await drag('left',74);let after=await dimensions();assert.deepEqual(after,[before[0]+74,before[1]]);
    await drag('right',-62);after=await dimensions();assert.deepEqual(after,[before[0]+74,before[1]+62]);
    assert.deepEqual(await offsets(),positions);
    for(const [side,index] of [['left',0],['right',1]]){
        await js("$('"+side+"Toggle').click()");
        assert.equal((await dimensions())[1-index],after[1-index]);
        await js("$('"+side+"Toggle').click()");assert.deepEqual(await dimensions(),after);
    }
    await js("$('theme').click();$('size').value=21;$('size').oninput()");
    await shot('volets-redimensionnes');
    await viewSize(860,720);await pause(150);
    const narrow=await dimensions();
    for(const mode of ['tiles','list','tree','graph']){
        await js("navigate('mine','2');view='"+mode+"';render()");
        assert.ok(await js("document.scrollingElement.scrollWidth<=innerWidth+1&&document.scrollingElement.scrollHeight<=innerHeight+1"),mode);
    }
    await wait("$('graph')?.firstElementChild.clientHeight>0 && Math.abs($('graph').firstElementChild.viewBox.baseVal.width-$('graph').firstElementChild.clientWidth)<1");
    await js("navigate('split')");assert.equal(await js("document.querySelectorAll('.split>section').length"),2);
    await viewSize(1450,980);await pause(150);assert.deepEqual(await dimensions(),after);
    console.log(JSON.stringify({before,after,narrow,positions}));
    await viewSize(860,720);await pause(150);
    const both=await dimensions();
    await drag('left',-20);assert.deepEqual(await dimensions(),[both[0]-20,both[1]]);
    await viewSize(1450,980);await pause(150);
    await drag('left',after[0]-(await dimensions())[0]);assert.deepEqual(await dimensions(),after);
}
