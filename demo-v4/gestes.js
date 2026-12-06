const gestureStyle=document.createElement('style');
gestureStyle.textContent=`
body.dark dialog,body.dark input,body.dark select,body.dark textarea{color-scheme:dark}
dialog input,dialog select,dialog textarea{color:var(--ink);background:var(--paper)}
.icon-palette{display:flex;gap:4px;flex-wrap:wrap}.icon-palette button{font-size:1.25em}
.split .name.selected{color:var(--accent);background:var(--soft);outline:2px solid var(--accent)}
.before-drop{box-shadow:inset 0 3px var(--accent)}.after-drop{box-shadow:inset 0 -3px var(--accent)}
`;
document.head.append(gestureStyle);
const editFields=edit;
edit=function(kind,id){
    editFields(kind,id);
    if(kind!=='f'||!$('ei')||writing)return;
    const palette=document.createElement('div');palette.className='icon-palette';
    for(const [icon,label] of [['📁','Dossier'],['🧰','Atelier'],['📚','Livres'],['🌿','Nature'],['🎨','Création'],['⭐','Étoile'],['🔬','Sciences'],['🎵','Musique']]){
        const b=document.createElement('button');b.type='button';b.textContent=icon;b.title=label;b.setAttribute('aria-label',label);
        b.onclick=()=>$('ei').value=icon;palette.append(b);
    }
    $('ei').after(palette);
};
let splitSide='source', selectionTimer;
const keyOf=e=>e?.dataset.item||e?.dataset.node;
function stop(e){e.preventDefault();e.stopImmediatePropagation();}
function contextKeys(){
    const source=scope==='sources'||scope==='split'&&splitSide==='source';
    const selector=source?'[data-import-id]':scope==='split'?'.split section:nth-child(2) [data-item]':'[data-item],[data-node]';
    return {source,keys:[...new Set([...$('content').querySelectorAll(selector)].map(e=>source?e.dataset.importId:keyOf(e)).filter(k=>k&&k!=='center'))]};
}
const gesturesRender=render;
render=function(){
    clearTimeout(selectionTimer);
    gesturesRender();
    const split=scope==='split';
    for(const id of ['viewSelect','sort','profileFilter','notes'])$(id).disabled=split;
    if(split){
        for(const e of $('content').querySelectorAll('[data-item]'))if(!e.dataset.importId)e.classList.toggle('selected',sel.has(e.dataset.item));
        const hint=$('content').querySelector('.split section:nth-child(2) p.small');
        if(hint)hint.textContent='Dépose un lien pour l’associer, ou une branche source pour la copier avec son contenu.';
        $('subtitle').textContent='Source : copier · Personnel : déplacer · Bord : réordonner.';
    }
    if(scope==='mine'&&F(loc)){
        const center=$('content').querySelector('[data-node=center]');
        if(center)center.dataset.node='f:'+loc;
    }
    const {source,keys}=contextKeys(),chosen=source?real.selection:sel;
    $('selectAll').textContent=keys.length&&keys.every(k=>chosen.has(k))?'Tout désélectionner':'Tout sélectionner';
};
window.addEventListener('click',e=>{
    if(e.target.closest('.chr-tree'))return;
    const b=e.target.closest('button'),item=e.target.closest('[data-node],[data-item]');
    if(b?.id==='selectAll'){
        stop(e);const {source,keys}=contextKeys(),chosen=source?real.selection:sel;
        const next=new Set(keys.every(k=>chosen.has(k))?[]:keys);
        if(source){real.selection=next;real.focus=null;}else{sel=next;focus=null;}render();return;
    }
    if(scope==='split'){
        if(e.target.closest('[data-import-id]'))splitSide='source';
        if(item?.dataset.nav&&item.closest('.split')){
            stop(e);splitSide='mine';real.selection.clear();real.focus=null;select('f',item.dataset.nav,e);return;
        }
        return;
    }
    const key=keyOf(item);
    if(scope!=='mine'||!item?.closest('#content')||!key?.startsWith('f:')||!F(key.slice(2))||
       e.target.closest('button,input,select,a')||e.ctrlKey||e.shiftKey||e.metaKey)return;
    // Keep the original hit target until Windows has classified the pointer gesture.
    stop(e);
    clearTimeout(selectionTimer);
    real.selection.clear();real.focus=null;
    sel=new Set([key]);focus=key;anchor=key;
    for(const node of $('content').querySelectorAll('[data-item],[data-node]')){
        const selected=keyOf(node)===key;
        node.classList.toggle('selected',selected);
        const checkbox=node.querySelector('[data-check]');
        if(checkbox)checkbox.checked=selected;
    }
    selectionTimer=setTimeout(render,systemDoubleClickTime);
},true);
window.addEventListener('dblclick',e=>{
    if(e.target.closest('.chr-tree'))return;
    if(scope==='split'&&e.target.closest('.split')){stop(e);return;}
    const item=e.target.closest('#content [data-node],#content [data-item]');
    const key=keyOf(item);
    if(scope!=='mine'||!key?.startsWith('f:'))return;
    stop(e);
    if(key===focus&&!e.target.closest('button,input,select,a')&&!e.ctrlKey&&!e.shiftKey){
        clearTimeout(selectionTimer);navigate('mine',key.slice(2));
    }
},true);
window.addEventListener('keydown',e=>{
    if(e.target.closest('.chr-tree'))return;
    if(e.key==='Enter'&&scope==='mine'&&!$('dialog').open&&!e.target.closest('input,textarea,button,select')&&focus?.startsWith('f:')&&F(focus.slice(2))){
        stop(e);navigate('mine',focus.slice(2));
    }
},true);
window.addEventListener('contextmenu',e=>{
    const ranger=scope==='split' && e.target.closest('.split section:nth-child(2)');
    if(e.target.closest('input,textarea,[contenteditable=true]'))return;
    if(!ranger && (scope!=='mine'||!e.target.closest('#content,#tree')||e.target.closest('[data-import-id],[data-import-nav]')))return;
    const item=e.target.closest('[data-item],[data-node]'),key=keyOf(item);
    if(ranger && item && !key?.startsWith('f:'))return;
    const dest=key?.startsWith('f:')?key.slice(2):ranger?'root':loc;
    e.preventDefault();
    setTimeout(()=>{
    const menu=$('menu');
    if(!item||key==='center'){e.preventDefault();menu.replaceChildren();menu.classList.remove('hidden');}
    for(const [kind,caption] of [['f','Nouveau dossier'],['r','Nouveau lien']]){
        if(ranger && kind!=='f')continue;
        const b=document.createElement('button');b.textContent=caption;b.dataset.create=kind;
        b.onclick=()=>{menu.classList.add('hidden');if(!ranger)navigate('mine',dest);edit(kind);if(kind==='f')$('ep').value=dest;};
        menu.append(b);
    }
    menu.style.left=Math.max(0,Math.min(e.clientX,innerWidth-menu.offsetWidth))+'px';
    menu.style.top=Math.max(0,Math.min(e.clientY,innerHeight-menu.offsetHeight))+'px';
    });
},true);
function clearEdge(){document.querySelectorAll('.before-drop,.after-drop').forEach(e=>e.classList.remove('before-drop','after-drop'));}
for(const type of ['dragover','drop'])window.addEventListener(type,e=>{
    clearEdge();
    if(!drag||drag.scope==='sources'||!['mine','split'].includes(scope)||scope==='mine'&&sort!=='manual')return;
    const target=e.target.closest('[data-item]');if(!target||target.dataset.importId)return;
    const key=target.dataset.item,rect=target.getBoundingClientRect(),frac=(e.clientY-rect.top)/rect.height;
    if(!e.altKey&&frac>.25&&frac<.75)return;
    const [kind,id]=key.split(':');if(!drag.keys.every(k=>k.startsWith(kind+':')&&k!==key))return;
    stop(e);const before=e.altKey||frac<=.25;
    if(type==='dragover'){target.classList.add(before?'before-drop':'after-drop');e.dataTransfer.dropEffect='move';return;}
    const origin=drag;drag=null;
    arrange(before?'before':'after',origin.keys,false,{from:Number(kind==='f'?F(id)?.parent:origin.loc)||null,target:Number(id)});
},true);
window.addEventListener('dragend',clearEdge);
