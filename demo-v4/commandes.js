const commands={
    open:'Ouvrir',attach:'Associer à un dossier…',move:'Déplacer…',tag:'Ajouter un tag…',
    delete:'Mettre à la corbeille…',profile:'Profil d’ouverture…',clear:'Désélectionner'
};
const editCommands=$('undo').parentElement;
editCommands.id='editCommands';
function selectionState(){
    const source=scope==='sources'||scope==='split'&&splitSide==='source'||!!((q||filter)&&real.selection.size);
    const keys=scope==='trash'?[]:[...(source?real.selection:sel)].filter(k=>k!=='root'&&k!=='center');
    const resources=new Set();
    let onlyLinks=keys.length>0,canMove=keys.length>0&&!source;
    for(const key of keys){
        const id=source?real.nodes.get(key)?.resource:key.startsWith('r:')?Number(key.slice(2)):null;
        if(id==null)onlyLinks=false;
        else{
            resources.add(id);
            if(scope!=='mine'||!places.has(loc+':'+id))canMove=false;
        }
    }
    const any=keys.length>0;
    return {source,keys,resources,available:{open:any,attach:onlyLinks,move:canMove,tag:onlyLinks,
        delete:any&&!source,profile:resources.size>0,clear:any}};
}
function runSelection(command){
    const state=selectionState();
    if(!state.available[command])return;
    if(command==='clear'){
        sel.clear();real.selection.clear();focus=anchor=real.focus=real.anchor=null;render();
    }else if(command==='profile'){
        chooseChrome(false,[...state.resources],'Choisir le profil d’ouverture · '+state.resources.size+' lien(s)'+
            (state.keys.length>state.resources.size&&!state.source?' · dossiers exclus':''));
    }else action(command);
}
function commandButton(label,run){
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.onclick=e=>{
        e.stopPropagation();$('menu').classList.add('hidden');
        editCommands.closest('details').open=false;run();
    };
    return b;
}
function makeCommand(key){
    const b=commandButton(commands[key],()=>runSelection(key));
    b.dataset.action=key;return b;
}
for(const key of Object.keys(commands))editCommands.append(makeCommand(key));
function updateCommands(){
    const {keys,available}=selectionState(),count=keys.length;
    $('selectionCount').textContent=count===0?'Aucun élément sélectionné':count===1?'1 élément sélectionné':count+' éléments sélectionnés';
    for(const b of editCommands.querySelectorAll('[data-action]'))b.disabled=!available[b.dataset.action];
    const total=(n,one,many)=>n+' '+(n>1?many:one);
    $('status').textContent=total(db.links.length,'lien','liens')+' · '+total(db.folders.length,'dossier','dossiers')+
        (importedScope()?' · '+total(real.sources.length,'source','sources'):'')+' · Bibliothèque locale';
}
const navigateBeforeCommands=navigate;
navigate=function(...args){
    real.selection.clear();real.focus=real.anchor=null;splitSide='source';
    navigateBeforeCommands(...args);
};
$('profileFilter').addEventListener('change',()=>{sel.clear();real.selection.clear();focus=real.focus=null;render();});
window.addEventListener('contextmenu',e=>{
    if($('dialog').open||e.target.closest('input,textarea,[contenteditable=true]'))return;
    const node=e.target.closest('[data-import-id],[data-import-nav],[data-item],[data-node],[data-pin]');
    if(!node)return;
    const source=!!(node.dataset.importId||node.dataset.importNav);
    const key=source?(node.dataset.importId||node.dataset.importNav):(node.dataset.item||node.dataset.node||node.dataset.pin);
    if(source?!real.nodes.has(key):!(/^[fr]:\d+$/.test(key)))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(node.dataset.pin&&importedScope())navigate('pins');
    const chosen=source?real.selection:sel;
    if(!chosen.has(key)){chosen.clear();chosen.add(key);}
    if(source){sel.clear();focus=null;real.focus=real.anchor=key;splitSide='source';}
    else{real.selection.clear();real.focus=null;focus=anchor=key;splitSide='mine';}
    render();
    const menu=$('menu'),state=selectionState();
    menu.replaceChildren();
    for(const name of Object.keys(commands))if(state.available[name])menu.append(makeCommand(name));
    if(state.keys.length===1){
        if(!source){
            const modify=commandButton('Modifier…',()=>edit(key[0],key.slice(2)));
            modify.dataset.edit=key;menu.append(modify);
            if(key.startsWith('r:')&&scope==='mine'&&places.has(loc+':'+key.slice(2))){
                const unlink=commandButton('Retirer du dossier',()=>action('unlink'));
                unlink.dataset.action='unlink';menu.append(unlink);
            }
        }
        const pin=source?(real.nodes.get(key)?.resource?'r:'+real.nodes.get(key).resource:null):key;
        if(pin)menu.append(commandButton(db.pins.includes(pin)?'★ Retirer des favoris':'☆ Ajouter aux favoris',()=>star(pin)));
    }
    menu.classList.remove('hidden');
    const position=()=>{
        menu.style.left=Math.max(0,Math.min(e.clientX,innerWidth-menu.offsetWidth))+'px';
        menu.style.top=Math.max(0,Math.min(e.clientY,innerHeight-menu.offsetHeight))+'px';
    };
    position();requestAnimationFrame(position);
},true);
