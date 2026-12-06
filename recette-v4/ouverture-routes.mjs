import {launch,until,pause} from './comparer.mjs';
import path from 'node:path';
import {writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const app=await launch('routes',path.resolve(process.argv[2]),['--essai',randomUUID()]);
const js=app.js;
try{
    await pause(250);

    const setup=()=>{
        const bus=chrome.webview;
        window.plans=[];
        window.profiles={Default:'Atelier (Default)','Profile 1':'Atelier (Profile 1)'};
        window.msg=(kind,value)=>bus.dispatchEvent(new MessageEvent('message',{data:{kind,value}}));
        bus.postMessage=request=>{
            if(request.cmd==='profiles')msg('profiles',profiles);
            else if(request.cmd==='openChrome')plans.push(request.items);
            else throw Error('Unexpected '+request.cmd);
        };
        window.person={folders:[{id:1,parent:null,name:'Dossier',icon:'F',color:'#123456',note:''}],
            links:[1,2].map(id=>({id,name:'Marqueur '+id,url:'http://127.0.0.1/'+id,tags:'[]',note:''})),
            associations:[1,2].map(resource=>({folder:1,resource,position:resource})),pins:[{kind:'r',id:1}],trash:[],recent:[],
            origins:[{resource:1,sourceId:1,source:'A',path:''},{resource:1,sourceId:2,source:'B',path:''}],
            sourceProfiles:[{source:1,id:'Default'}],resourceProfiles:[]};
        msg('state',{sources:[1,2].map(id=>({id,name:'Source '+id,profile:'Fictif'})),entries:[1,2].map(source=>({source,id:1,parent:null,resource:1,title:'Partagé '+source,url:'http://127.0.0.1/1'}))});
        msg('personal',person);
    };
    await js('('+setup+')()');
    async function probe(label,run,expected){
        await js("plans.length=0;if($('dialog').open)$('dialog').close();"+run);
        const result=await js("plans.length?plans[0].map(x=>[x.id,x.profileId]):$('dialog').open?[...document.querySelectorAll('#dialog select')].map(s=>s.value):null");
        assert.deepEqual(result,expected,label);console.log('OK',label);
    }
    const personalNode="document.querySelector('#content [data-item=\"r:1\"],#content [data-node=\"r:1\"]')";
    const dbl=".dispatchEvent(new MouseEvent('dblclick',{bubbles:true,cancelable:true}))";
    const enter=".dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))";
    const target="navigate('mine','1');focus='r:1';sel=new Set(['r:1','r:2']);render();";
    await probe('fiche cible unique et provenance non associée',target+"document.querySelector('#detail [data-action=open]').click()",['']);
    await js("$('dialog').close();person.resourceProfiles=[{resource:1,id:'Disparu'}];delete profiles['Profile 1'];msg('personal',person)");
    await probe('préférence disparue même si un autre candidat est disponible',target+"document.querySelector('#detail [data-action=open]').click()",['']);
    const capture=await app.call('Page.captureScreenshot',{format:'png'});
    await writeFile(path.join(app.folder,'profil-disparu.png'),Buffer.from(capture.data,'base64'));
    const recentBefore=await js('JSON.stringify(db.recent)');
    await js("$('dialog').close()");
    assert.equal(await js('plans.length'),0);
    assert.equal(await js('JSON.stringify(db.recent)'),recentBefore);
    console.log('OK annulation : aucun message openChrome, récents inchangés');
    await js("person.resourceProfiles=[];profiles['Profile 1']='Atelier (Profile 1)';msg('personal',person)");
    await probe('source A liée sans emprunter B',"navigate('sources');document.querySelector('[data-import-nav=\"s1\"]').click();document.querySelector('#content [data-import-id]').dispatchEvent(new MouseEvent('dblclick',{bubbles:true}))",[[1,'Default']]);
    await js("person.sourceProfiles.push({source:2,id:'Default'});msg('personal',person)");
    for(const v of ['tiles','list','tree','graph']){
        await probe('fiche '+v,target+"view='"+v+"';render();document.querySelector('#detail [data-action=open]').click()",[[1,'Default']]);
    }
    for(const v of ['tiles','list','tree','graph']){
        const prepare=target+"view='"+v+"';sel=new Set(['r:1']);render();";
        await probe('double-clic '+v,prepare+personalNode+dbl,[[1,'Default']]);
        await probe('Entrée '+v,prepare+personalNode+enter,[[1,'Default']]);
    }
    const sourceRow="document.querySelector('#content [data-import-id=\"s1n1\"]')";
    const search="q='Partagé';$('search').value=q;render();";
    await probe('recherche source Entrée',"navigate('sources');"+search+sourceRow+enter,[[1,'Default']]);
    await js("person.sourceProfiles[1].id='Profile 1';msg('personal',person)");
    const selectOccurrence=(key,ctrl=false)=>"document.querySelector('#content [data-import-id=\""+key+"\"]').dispatchEvent(new MouseEvent('click',{bubbles:true,ctrlKey:"+ctrl+"}));";
    await probe('deux occurrences sélectionnées avec profils divergents',"navigate('sources');"+search+selectOccurrence('s1n1')+selectOccurrence('s2n1',true)+"document.querySelector('#editCommands [data-action=open]').click()",['']);
    await js("$('dialog').close();person.resourceProfiles=[{resource:1,id:'Profile 1'}];msg('personal',person)");
    await probe('préférence confirmée prioritaire même dans A',"navigate('sources');"+search+sourceRow+dbl,[[1,'Profile 1']]);
    await js("person.resourceProfiles=[];msg('personal',person)");
    await probe('recherche agrégée, deux associations différentes',"navigate('mine');"+search+sourceRow+dbl,['']);
    assert.match(await js("$('dialog').textContent"),/Partagé 1/);
    await probe('recherche personnelle',target+"q='Marqueur';render();"+personalNode+dbl,['']);
    await js("$('dialog').close();person.sourceProfiles[1].id='Default';msg('personal',person)");
    await probe('menu contextuel',target+"sel=new Set(['r:1']);view='list';render();"+personalNode+".dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));document.querySelector('#menu [data-action=open]').click()",[[1,'Default']]);
    await probe('lot',target+"document.querySelector('#editCommands [data-action=open]').click()",['Default','']);
    await probe('fiche dossier',target+"focus='f:1';render();document.querySelector('#detail [data-action=open]').click()",['Default','']);
    await js("person.resourceProfiles=[{resource:1,id:'Default',confirmed:0}];person.sourceProfiles=[{source:1,id:'Default'},{source:2,id:'Default'}];profiles={Default:'Atelier (Default)'};msg('personal',person)");
    await probe('préférence restaurée homonyme : aucun repli vers le profil unique',target+"document.querySelector('#detail [data-action=open]').click()",['']);
    await js("$('dialog').close();person.resourceProfiles=[];person.sourceProfiles[0].confirmed=0;msg('personal',person)");
    await probe('source restaurée avec même répertoire',target+"document.querySelector('#detail [data-action=open]').click()",['']);
    await js("$('dialog').close();person.sourceProfiles[0].confirmed=1;msg('personal',person)");
    await probe('favori',target+"document.querySelector('[data-pin=\"r:1\"]').click()",[[1,'Default']]);
}finally{app.ws.close();app.child.kill();}
