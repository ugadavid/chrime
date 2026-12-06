$('backup').onclick=()=>send('backup');
$('restore').onclick=()=>send('restore');
let whenProfiles;
function profilesFor(callback){
    whenProfiles=callback;
    send('profiles');
}
chrome.webview.addEventListener('message',({data:{kind,value}})=>{
    if(kind==='profiles'){const callback=whenProfiles;whenProfiles=null;callback?.(value);}
    if(kind==='error')whenProfiles=null;
    if(kind==='restored'){whenProfiles=null;navigate('mine','root');toast('Bibliothèque restaurée. Secours : '+value);}
    if(kind==='openResult')toast(value);
});
function chooseChrome(source,ids,caption){
    profilesFor(profiles=>{
        if(!Object.keys(profiles).length)return toast('Aucun profil Chrome local disponible.');
        modal(caption,
            '<select id="chromeChoice"><option value="">Choisir…</option></select>',()=>{
                const profileId=$('chromeChoice').value;
                if(!profileId)return false;
                send('bindChrome',source?{source,id:ids[0],profileId}:{source,ids,profileId});
            });
        for(const [key,label] of Object.entries(profiles))$('chromeChoice').add(new Option(label,key));
        const bindings=source?chromeSources:chromeResources, pending=source?pendingSources:pendingResources;
        const first=bindings.get(ids[0]);
        $('chromeChoice').value=ids.every(id=>!pending.has(id)&&bindings.get(id)===first)&&Object.hasOwn(profiles,first)?first:'';
    });
}
const beforeChromeRender=render;
render=function(){
    beforeChromeRender();
    const source=(importedScope()||q||filter)&&real.nodes.get(real.focus);
    const detailOpen=$('detail').querySelector('[data-action=open]');
    if(detailOpen&&focus){
        const target=focus;
        detailOpen.onclick=e=>{e.stopPropagation();openInChrome(null,[target]);};
    }
    const keys=sel.size?[...sel]:focus?[focus]:[];
    const ids=source?[source.source?.id]:keys.filter(k=>k.startsWith('r:')).map(k=>Number(k.slice(2)));
    if(!ids.length||!ids[0])return;
    const lot=!source && keys.length>1;
    const caption=source?'Associer le profil Chrome de la source':'Choisir le profil d’ouverture'+(lot?' · '+ids.length+' lien(s)':'');
    const button=document.createElement('button');
    button.className='panelbtn';
    const current=!lot&&(source?chromeSources:chromeResources).get(ids[0]);
    button.textContent=caption+(current?' · '+current+((source?pendingSources:pendingResources).has(ids[0])?' (à confirmer)':''):'');
    const choose=()=>chooseChrome(!!source,ids,caption+(lot&&ids.length<keys.length?' · dossiers exclus':''));
    button.onclick=choose;
    $('detail').append(button);
    if(!source && sel.size){
        const bulk=document.createElement('button');
        bulk.textContent='Profil d’ouverture · '+ids.length+' lien(s)'+(ids.length<keys.length?' · dossiers exclus':'');
        bulk.onclick=choose;
        $('bulk').append(bulk);
    }
};
function resolvedProfile(preferred,sourceIds,profiles){
    const valid=id=>Object.hasOwn(profiles,id);
    if(preferred)return valid(preferred)?preferred:'';
    if(!sourceIds.length){
        const available=Object.keys(profiles);
        return available.length===1?available[0]:'';
    }
    const bindings=sourceIds.map(id=>chromeSources.get(id));
    const first=bindings[0];
    return first&&valid(first)&&bindings.every(id=>id===first)?first:'';
}
function openInChrome(sourceKeys,personalKeys){
    const selectedOrigins=new Map(),names=new Map();
    const ids=new Set();
    if(sourceKeys){
        for(const key of sourceKeys){
            const node=real.nodes.get(key);
            for(const entry of node?.folder?branch(key):[node])if(entry?.resource){
                const id=Number(entry.resource);
                ids.add(id);
                names.set(id,entry.name||entry.url);
                if(!selectedOrigins.has(id))selectedOrigins.set(id,new Set());
                selectedOrigins.get(id).add(entry.source.id);
            }
        }
    }else{
        for(const key of personalKeys??(sel.size?sel:focus?[focus]:[])){
            if(key.startsWith('r:'))ids.add(Number(key.slice(2)));
            else if(key.startsWith('f:')){
                const folders=new Set(descendants(key.slice(2)));
                for(const r of db.links)if(r.folders.some(f=>folders.has(f)))ids.add(Number(r.id));
            }
        }
    }
    if(!ids.size)return toast('Aucun lien à ouvrir.');
    profilesFor(profiles=>{
        const keys=Object.keys(profiles);
        if(!keys.length)return toast('Aucun profil Chrome local disponible.');
        const items=[...ids].map(id=>{
            const preferred=chromeResources.get(id);
            const relevant=sourceKeys && scope==='sources'?[...selectedOrigins.get(id)]:origins.filter(o=>o.resource===id).map(o=>o.sourceId);
            const pending=pendingResources.has(id)||(!preferred&&relevant.some(source=>pendingSources.has(source)));
            const profileId=pending?'':resolvedProfile(preferred,relevant,profiles);
            return {id,profileId,sourceIds:relevant};
        });
        const launch=()=>send('openChrome',{items});
        if(items.every(x=>x.profileId)&&items.length<10)return launch();
        modal('Ouvrir dans Chrome · '+items.length+' lien(s)',items.map(x=>'<p>'+E(names.get(x.id)||R(String(x.id))?.name||R(String(x.id))?.url)+' <select id="choice'+x.id+'"></select></p>').join(''),()=>{
            for(const x of items){x.profileId=$('choice'+x.id).value;x.explicit=true;}
            if(items.some(x=>!x.profileId)){toast('Choisissez un profil pour chaque lien.');return false;}
            launch();
        });
        for(const x of items){
            const select=$('choice'+x.id);select.add(new Option('Choisir un profil…',''));
            for(const key of keys)select.add(new Option(profiles[key],key));
            select.value=x.profileId;
        }
    });
}
const beforeChromeAction=action;
action=function(cmd){
    if(cmd!=='open')return beforeChromeAction(cmd);
    const source=(importedScope()||q||filter)&&real.selection.size;
    openInChrome(source?[...real.selection]:null);
};
