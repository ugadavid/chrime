// Adapt the existing V4 controls before its first render. The model below is a read projection.
const emptyUniverse=()=>({folders:[],links:[],sources:[],pins:[],recent:[],trash:[]});
let universe=db=emptyUniverse(),origins=[],places=new Map(),writing=false;
expanded=new Set(['root']);
const unavailable=()=>toast('Cette commande est indisponible dans cet atelier.');
save=function(){
    try {localStorage.setItem('chrime-demo-prefs-v4',JSON.stringify({dark:document.body.classList.contains('dark'),size:$('size').value,view,leftFold,rightFold}));}
    catch {storage=false;}
};
change=undo=redo=star=moveBatch=recover=unavailable;
for(const id of ['backup','restore','undo','redo'])$(id).onclick=unavailable;
$('restoreFile').onchange=unavailable;
$('help').onclick=()=>modal('Bienvenue dans Chrime','<p>Mon univers enregistre vos dossiers, vos fiches et leurs associations. Sources Chrome présente vos imports HTML.</p><p>Utilisez Créer, la fiche et le menu contextuel. Ranger permet de classer les liens par glisser-déposer. Ctrl ajoute une association. Alt-déposer place avant un frère en tri manuel.</p>',()=>true);
let canUndo=false,canRedo=false;
const personalGraph=graph;
graph=function(){
    const html=personalGraph();
    if(db!==universe || scope==='sources')return html;
    const fragment=document.createElement('div');fragment.innerHTML=html;
    for(const node of fragment.querySelectorAll('[data-node^="f:"]')){
        const folder=F(node.dataset.node.slice(2)),label=node.querySelector('text');
        if(folder&&label)label.textContent=(folder.icon||'📁')+' '+label.textContent;
    }
    separateNodes(fragment);
    return fragment.innerHTML;
};
let pendingSources=new Set(),pendingResources=new Set();
let chromeSources=new Map(),chromeResources=new Map();
function applyPersonal(state){
    const model=emptyUniverse();
    model.folders=state.folders.map(f=>({...f,icon:f.icon||'📁',id:String(f.id),parent:f.parent===null?'root':String(f.parent)}));
    const folders=new Map();
    places=new Map();
    for(const a of state.associations){
        if(!folders.has(a.resource))folders.set(a.resource,[]);
        folders.get(a.resource).push(String(a.folder));
        places.set(a.folder+':'+a.resource,a.position);
    }
    visibleIconKeys=new Map(state.links.filter(r=>/^[0-9A-F]{64}$/.test(r.siteIcon)).map(r=>[String(r.id),r.siteIcon]));
    model.links=state.links.map(r=>({...r,id:String(r.id),folders:folders.get(r.id)||[],tags:JSON.parse(r.tags),profile:'',icon:'↗'}));
    model.recent=state.recent.map(x=>({...x,id:String(x.id)}));
    pendingSources=new Set(state.sourceProfiles.filter(x=>x.confirmed===0).map(x=>x.source));
    pendingResources=new Set(state.resourceProfiles.filter(x=>x.confirmed===0).map(x=>x.resource));
    chromeSources=new Map(state.sourceProfiles.map(x=>[x.source,x.id]));
    chromeResources=new Map(state.resourceProfiles.map(x=>[x.resource,x.id]));
    model.pins=state.pins.map(p=>p.kind+':'+p.id);
    model.trash=state.trash.map(t=>({...t,id:String(t.id)}));
    canUndo=state.canUndo;canRedo=state.canRedo;
    origins=state.origins;
    universe=db=model;
    if(sel.size||focus){
        const valid=new Set([...model.links.map(r=>'r:'+r.id),...model.folders.map(f=>'f:'+f.id)]);
        for(const key of sel)if(!valid.has(key))sel.delete(key);
        if(!valid.has(focus))focus=null;
    }
}
const baseLinks=links;
function byAssociation(rs,folder){
    if(sort!=='manual')return rs;
    return [...rs].sort((a,b)=>(places.get(folder+':'+a.id)??Infinity)-(places.get(folder+':'+b.id)??Infinity));
}
links=function(deep=false){
    const result=baseLinks(deep);
    return db===universe && scope==='mine' && loc!=='root'?byAssociation(result,loc):result;
};
const renderWithSources=render;
render=function(){
    renderWithSources();
    if(importedScope())return;
    $('status').textContent=db.links.length+' liens · '+db.folders.length+' dossiers · Bibliothèque locale';
    const [kind,id]=(focus||'').split(':');
    const item=kind==='f'?F(id):R(id);
    if(!item)return;
    const detail=$('detail');
    if(kind==='r'){
        if(item.date){
            const personalDate=document.createElement('p');
            personalDate.textContent='Date personnelle : '+dates(item.date);
            detail.insertBefore(personalDate,detail.querySelector('hr'));
        }
        const profile=[...detail.querySelectorAll('p')].find(p=>p.textContent.startsWith('Profil :'));
        if(profile)profile.textContent='Profil d’ouverture : '+(chromeResources.get(Number(id))||'non défini');
        const provenance=[...detail.querySelectorAll('p')].find(p=>p.textContent.startsWith('Sources :'));
        if(provenance){
            const refs=origins.filter(v=>String(v.resource)===id);
            provenance.textContent='Sources : '+(refs.map(v=>v.source+' '+v.path+' · ajout source '+(v.added==null?'inconnu':displayDate(v.added))+' · modification source '+(v.modified==null?'inconnue':displayDate(v.modified))+' · dernier import de la source '+dates(v.imported)+' · dernière provenance '+dates(v.lastSeen)).join(' • ')||'Création manuelle');
        }
    }
    if(kind==='r' && item.tags.length){
        const tags=document.createElement('p');
        for(const t of item.tags){const tag=document.createElement('span');tag.className='tag';tag.textContent=t;tags.append(tag);}
        detail.insertBefore(tags,detail.querySelector('hr'));
    }
    if(item.created){
        const line=document.createElement('p');line.className='small';
        line.textContent='Fiche créée le '+dates(item.created)+' · modifiée le '+dates(item.modified);
        detail.insertBefore(line,detail.querySelector('hr'));
    }
};
function write(command,fields){
    if(!writing){writing=true;send(command,fields);}
    return false;
}
const v4Edit=edit;
edit=function(kind,id){
    if(writing)return;
    v4Edit(kind,id); // The V4 supplies its fields, labels, defaults and keyboard submission.
    const folder=kind==='f';
    if(!folder){
        $('ep').value='';$('ep').disabled=true;
        document.querySelector('label[for=ep]').textContent='Profil d’ouverture (choix dans la fiche)';
    }
    submit=()=>{
        const common={id:id?Number(id):null,name:$('en').value,note:$('note').value};
        if(!common.name.trim()){toast('Un nom, s’il te plaît.');return false;}
        return folder?write('folder',{...common,folder:Number($('ep').value)||null,icon:$('ei').value||'📁',color:$('ec').value,date:$('fd').value}):
            write('resource',{...common,folder:scope==='mine'?Number(loc)||null:null,url:$('eu').value,tags:$('et').value,date:$('ed').value});
    };
};
function itemsFor(keys,source){
    return keys.map(key=>{
        if(!source){const [kind,id]=key.split(':');return {kind,id:Number(id)};}
        const n=real.nodes.get(key);
        if(!n?.resource)throw Error('Choisissez uniquement des liens de la source.');
        return {kind:'r',id:n.resource,source:n.source.id,hash:n.source.hash,occurrence:Number(key.split('n')[1])};
    });
}
function arrange(operation,keys,source,fields){
    try{return write('arrange',{operation,items:itemsFor(keys,source),...fields});}
    catch(error){toast(error.message);return false;}
}
const v4Action=action;
action=function(command){
    if(command==='clear')return v4Action(command);
    if(!['move','attach','unlink','tag'].includes(command))return unavailable();
    const source=(importedScope()||q||filter)&&real.selection.size>0;
    const keys=source?[...real.selection]:sel.size?[...sel]:focus?[focus]:[];
    if(!keys.length)return toast('Choisissez au moins un élément.');
    if(source && !['attach','tag'].includes(command))return demoOnly();
    try{itemsFor(keys,source);}catch(error){return toast(error.message);}
    const from=scope==='mine'?Number(loc)||null:null;
    if(command==='unlink')return arrange(command,keys,source,{from});
    if(command==='tag'){
        modal('Ajouter un tag',field('Tag','tag'),()=>arrange(command,keys,source,{tag:$('tag').value}));return;
    }
    v4Action(command);
    if(source||keys.some(k=>k.startsWith('r:')))$('dest').querySelector('option[value=root]')?.remove();
    submit=()=>arrange(command,keys,source,{from,dest:Number($('dest').value)||null});
};
moveBatch=function(keys,d,origin,copy){
    const source=origin.scope==='sources';
    if(source)return write('arrange',{operation:'copySource',dest:Number(d)||null,items:keys.map(key=>{
        const n=real.nodes.get(key);return {source:n.source.id,hash:n.source.hash,occurrence:Number(key.split('n')[1])||0};
    })});
    if(origin.scope==='split')copy=origin.copy;
    return arrange(copy?'attach':'move',keys,source,{from:Number(origin.loc)||null,dest:Number(d)||null});
};
document.addEventListener('drop',e=>{if(drag?.scope==='split')drag.copy=e.ctrlKey;},true);
// Alt-drop on a sibling places the selection immediately before it in manual order.
for(const type of ['dragover','drop'])document.addEventListener(type,e=>{
    if(!drag||!e.altKey||drag.scope!=='mine')return;
    const target=e.target.closest('[data-item]');
    if(!target)return;
    e.preventDefault();e.stopImmediatePropagation();
    if(type==='dragover'){target.classList.add('drop');return;}
    const origin=drag;drag=null;target.classList.remove('drop');
    if(sort!=='manual')return toast('Choisissez le tri manuel pour réordonner.');
    const [kind,id]=target.dataset.item.split(':');
    if(origin.keys.some(k=>!k.startsWith(kind+':')))return toast('Choisissez des frères du même type.');
    const parent=kind==='f'?F(id)?.parent:origin.loc;
    arrange('before',origin.keys,false,{from:Number(parent)||null,target:Number(id)});
},true);
chrome.webview.addEventListener('message',({data:{kind}})=>{
    if(kind!=='arranged')return;
    writing=false;if($('dialog').open)$('dialog').close();render();toast('Classement enregistré.');
});
document.addEventListener('keydown',e=>{
    if($('dialog').open && writing && e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();}
},true);
document.addEventListener('click',e=>{
    if(writing && e.target.closest('#cancel')){e.preventDefault();e.stopImmediatePropagation();}
},true);
chrome.webview.addEventListener('message',({data:{kind,value}})=>{
    if(kind==='personal'){applyPersonal(value);render();return;}
    if(kind==='error'){writing=false;return;}
    if(kind!=='saved')return;
    writing=false;if($('dialog').open)$('dialog').close();
    const rangerFolder=scope==='split' && value.kind==='f';
    if(importedScope()&&!rangerFolder)navigate('mine');
    focus=value.kind+':'+value.id;sel=new Set([focus]);anchor=focus;
    if(value.kind==='f'){const folder=F(String(value.id));if(folder)expanded.add(folder.parent);}
    if(rangerFolder){
        real.selection.clear();real.focus=null;splitSide='mine';
        for(const context of ['mine-ranger','mine-side-ranger']){
            const opened=treeStates.get(context);
            opened?.add('root');
            let folder=F(String(value.id));
            while(folder && folder.parent!=='root'){
                opened?.add('f:'+folder.parent);folder=F(folder.parent);
            }
        }
    }
    render();
    if(rangerFolder)$('content').querySelector('[data-item="'+focus+'"]')?.scrollIntoView({block:'nearest'});
});
