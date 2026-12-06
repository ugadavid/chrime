// This script is installed only on the local workshop page, after the original V4 has initialized.
const style=document.createElement('style');
style.textContent='[data-import-id] .grow,[data-import-nav],.tile[data-import-nav] strong,#detail:has([data-import-demo]){min-width:0;overflow-wrap:anywhere}';
document.head.append(style);
const send = (cmd, fields={}) => chrome.webview.postMessage({cmd,...fields});
const real = {nodes:new Map(), children:new Map(), sources:[], at:'root', selection:new Set(), focus:null, anchor:null};
const importedScope = () => scope==='sources' || scope==='split';
const children = id => real.children.get(id) || [];
const branch = function*(id) {
    for(const n of children(id)) { yield n; if(n.folder) yield* branch(n.id); }
};
function project(state) {
    real.nodes.clear(); real.children.clear(); real.sources=state.sources;
    function add(n) {
        real.nodes.set(n.id,n);
        if(!real.children.has(n.parent)) real.children.set(n.parent,[]);
        real.children.get(n.parent).push(n);
    }
    for(const s of state.sources) add({id:'s'+s.id,parent:'root',name:s.name,folder:true,source:s,icon:'🌐'});
    const sources=new Map(state.sources.map(s=>[s.id,s]));
    for(const e of state.entries) {
        const prefix='s'+e.source+'n';
        add({id:prefix+e.id,parent:e.parent==null?'s'+e.source:prefix+e.parent,name:e.title,
            folder:e.resource==null,source:sources.get(e.source),resource:e.resource,url:e.url,
            added:e.added,modified:e.modified,icon:e.resource==null?'📁':'↗'});
    }
    if(!real.nodes.has(real.at)) real.at='root';
    real.selection.clear(); real.focus=real.anchor=null;
}
function trail(n) {
    const names=[];
    while(n) {names.unshift(n.name); n=real.nodes.get(n.parent);}
    return names.join(' / ');
}
const displayDate = t => t==null?'Date inconnue':new Date(t*1000).toLocaleDateString('fr-FR');
function chronological(items,time){
    return [...items].sort((a,b)=>{
        const x=time(a),y=time(b);
        if(!Number.isFinite(x))return Number(Number.isFinite(y));
        if(!Number.isFinite(y))return -1;
        return (sort==='old'?1:-1)*(x-y);
    });
}
function sourceOrder(items){
    if(sort==='manual')return items;
    if(sort==='alpha')return [...items].sort((a,b)=>a.name.localeCompare(b.name,'fr'));
    return chronological(items,n=>sort==='modified'?n.modified:n.added);
}
function matchesImport(n) {
    return (!filter || n.source.profile===filter) && (!q || [n.name,n.url,trail(n)].filter(Boolean).join(' ').toLocaleLowerCase().includes(q.toLocaleLowerCase()));
}
const marked = id => real.selection.has(id)?'selected':'';
function sourceRow(n) {
    // Use the original V4 row, with an occurrence ID and an explicit source caption.
    const x={...n,tags:[],note:'',profile:n.source.profile||'',date:null};
    const el=document.createElement('template');
    el.innerHTML=row(n.folder?'f':'r',x,scope==='split'?displayDate(n.added):trail(n)+' · '+displayDate(n.added));
    const r=el.content.firstElementChild;
    const pin=r.querySelector('[data-star]');if(pin && n.resource)pin.textContent=db.pins.includes('r:'+n.resource)?'★':'☆';
    r.dataset.importId=n.id; r.classList.toggle('selected',real.selection.has(n.id));
    r.querySelector('input').toggleAttribute('checked',real.selection.has(n.id));
    r.title=n.name;
    return r.outerHTML;
}
let sourceTreeHtml;
function sourceTiles(nodes) {
    let html='',grid=false;
    for(const n of nodes) {
        if(n.folder!==grid){html+=n.folder?'<div class="grid">':'</div>';grid=n.folder;}
        html+=n.folder?'<div class="tile '+marked(n.id)+'" style="--c:#d4a36a" data-import-nav="'+n.id+'" title="'+E(n.name)+'"><div class="emoji">'+n.icon+'</div><strong>'+E(n.name)+'</strong><div class="meta">Structure importée · '+displayDate(n.added)+'</div></div>':sourceRow(n);
    }
    return html+(grid?'</div>':'');
}
// Keep the original radial coordinates whenever all frames are clear. In a crowded
// graph, reserve a cell near each radial position, starting with the central node.
function separateNodes(fragment) {
    const groups=[...fragment.querySelectorAll('#graphLayer > g[data-node]')];
    const nodes=groups.map(group=>{
        const rect=group.querySelector('rect');
        const width=Number(rect.getAttribute('width')),height=Number(rect.getAttribute('height'));
        return {group,id:group.dataset.node,width,height,x:Number(rect.getAttribute('x'))+width/2,
            y:Number(rect.getAttribute('y'))+height/2};
    });
    const gap=8;
    if(!nodes.some((a,i)=>nodes.slice(i+1).some(b=>
        Math.abs(a.x-b.x)<(a.width+b.width)/2+gap && Math.abs(a.y-b.y)<(a.height+b.height)/2+gap))) return;

    // The V4 viewBox (900 × 560) fits 45 cells for at most 31 frames of 132 × 38.
    const cells=[];
    for(let y=40;y<=520;y+=60) for(let x=90;x<=810;x+=180) cells.push({x,y});
    const positions=new Map();
    for(const node of nodes){
        const distance=c=>(c.x-node.x)**2+(c.y-node.y)**2;
        let best=0;
        for(let i=1;i<cells.length;i++) if(distance(cells[i])<distance(cells[best])) best=i;
        const [cell]=cells.splice(best,1);
        // Retain the radial offset inside the cell wherever the frame and its margin fit.
        const dx=(180-node.width-gap)/2,dy=(60-node.height-gap)/2;
        const x=Math.max(cell.x-dx,Math.min(cell.x+dx,node.x));
        const y=Math.max(cell.y-dy,Math.min(cell.y+dy,node.y));
        node.group.setAttribute('transform','translate('+(x-node.x)+' '+(y-node.y)+')');
        positions.set(node.id,{x,y});
    }
    // Reattach every original SVG edge, including all associations of a shared resource.
    function endpoint(x,y){
        const nearest=nodes.reduce((best,n)=>Math.hypot(n.x-x,n.y-y)<Math.hypot(best.x-x,best.y-y)?n:best);
        return positions.get(nearest.id);
    }
    for(const edge of fragment.querySelectorAll('#graphLayer > path')){
        const [x1,y1,x2,y2]=edge.getAttribute('d').slice(1).replace('L',' ').trim().split(/\s+/).map(Number);
        const a=endpoint(x1,y1),b=endpoint(x2,y2);
        edge.setAttribute('d','M'+a.x+' '+a.y+' L'+b.x+' '+b.y);
    }
}
function sourceGraph(nodes) {
    // Feed the original graph layout only the visible source hierarchy. It is a pure renderer.
    const folders=nodes.filter(n=>n.folder).slice(0,14);
    const ids=new Set(folders.map(n=>n.id));
    const linksInView=nodes.filter(n=>!n.folder && (n.parent===real.at || ids.has(n.parent))).slice(0,16);
    const previous={db,scope,loc,q,filter};
    const center=real.nodes.get(real.at)?.name||'Sources Chrome';
    try {
        const folderData=folders.map(n=>({...n,parent:ids.has(n.parent)?n.parent:'root',color:'#d4a36a'}));
        db={folders:folderData,links:linksInView.map(n=>({...n,folders:[ids.has(n.parent)?n.parent:'root'],profile:n.source.profile||'',tags:[],note:'',date:''}))};
        scope='mine';loc='root';q='';filter='';
        const template=document.createElement('template');
        template.innerHTML=graph();
        separateNodes(template.content);
        const label=template.content.querySelector('[data-node=center] text');
        if(label)label.textContent=center.length>21?center.slice(0,20)+'…':center;
        for(const el of template.content.querySelectorAll('[data-node]:not([data-node=center])')){
            el.dataset.importId=el.dataset.node.slice(2);
            const title=document.createElementNS('http://www.w3.org/2000/svg','title');
            title.textContent=real.nodes.get(el.dataset.importId).name;el.append(title);
        }
        const note=template.content.querySelector('p.small');
        if(note)note.textContent='Graphe local : maximum 14 dossiers et 16 occurrences. Les liens suivent leur dossier source.';
        const box=document.createElement('div');box.append(template.content);return box.innerHTML;
    } finally {db=previous.db;scope=previous.scope;loc=previous.loc;q=previous.q;filter=previous.filter;}
}
const originalRender=render;
render=function(){
    originalRender();
    if(!importedScope())return;
    const current=real.nodes.get(real.at);
    if(scope==='sources'){
        $('tree').innerHTML=sourceTreeHtml('root',0,false);
        $('heading').textContent=q?'Résultats de recherche':current?.name||'Sources Chrome';
        $('crumb').textContent='Sources Chrome'+(current?' / '+trail(current):'');
        $('subtitle').textContent='Imports HTML en lecture seule. Associez les liens à vos dossiers personnels.';
        const profiles=[...new Set(real.sources.map(s=>s.profile).filter(Boolean))];
        $('profileFilter').replaceChildren(new Option('Tous les profils',''),...profiles.map(p=>new Option(p,p)));
        $('profileFilter').value=filter;
        const descendants=[...branch(real.at)].filter(matchesImport);
        const items=(q||filter?descendants:children(real.at));
        const out=view==='graph'?sourceGraph(descendants):view==='tiles'?sourceTiles(sourceOrder(items)):
            view==='tree'&&!q&&!filter?sourceTreeHtml(real.at,0,true):sourceOrder(descendants).map(sourceRow).join('');
        $('content').innerHTML=out||'<div class="empty">Aucun élément importé dans cette vue.</div>';
    }else{
        $('content').querySelector('.split section').innerHTML='<h2>🌐 Sources Chrome</h2>'+sourceTreeHtml('root',0,true);
        $('subtitle').textContent='Glisse un lien de la source vers un dossier personnel pour l’associer.';
    }
    occurrenceDetail();
    if(real.selection.size){$('bulk').classList.remove('hidden');$('bulk').firstChild.textContent=real.selection.size+' sélectionné(s) ';}
    $('status').textContent=real.sources.length+' source(s) importée(s) · classement personnel';
};
function occurrenceDetail(){
    const n=real.nodes.get(real.focus);
    if(n){
        $('detail').innerHTML='<h2>'+(n.folder?n.icon:siteGlyph(n.resource,n.icon))+' '+E(n.name)+'</h2><p class="small">'+E(n.url||trail(n))+'</p><p><strong>Source :</strong> '+E(n.source.name)+'</p><p><strong>Profil déclaré :</strong> '+E(n.source.profile||'Non renseigné')+'</p><p><strong>Ajout source :</strong> '+displayDate(n.added)+'</p><p><strong>Dernier import :</strong> '+dates(n.source.imported)+'</p><p><strong>Modification source :</strong> '+displayDate(n.modified)+'</p><p class="small">'+E(trail(n))+'</p>'+(n.folder?'<button class="panelbtn" data-import-nav="'+n.id+'">Explorer le dossier</button>':'<button class="panelbtn" data-import-demo data-chrome-detail data-chrome-open>↗ Ouvrir</button>');
    }
}
function openFolder(id){
    scope='sources';real.at=id;real.selection.clear();real.focus=id;real.anchor=null;sel.clear();focus=null;q='';$('search').value='';zoom=1;pan={x:0,y:0};render();
}
function selectReal(id,e){
    const keys=[...new Set([...$('content').querySelectorAll('[data-import-id]')].map(x=>x.dataset.importId))];
    if(e.shiftKey && keys.includes(real.anchor) && keys.includes(id)){
        const a=keys.indexOf(real.anchor),b=keys.indexOf(id);
        const range=keys.slice(Math.min(a,b),Math.max(a,b)+1);
        real.selection=new Set(e.ctrlKey||e.metaKey?[...real.selection,...range]:range);
    }else if(e.ctrlKey||e.metaKey||e.target.matches('[data-check]')){
        if(real.selection.has(id))real.selection.delete(id);else real.selection.add(id);real.anchor=id;
    }else{real.selection=new Set([id]);real.anchor=id;}
    sel.clear();focus=null;real.focus=id;render();
}
const demoOnly=()=>toast('Geste de démonstration · la source importée reste en lecture seule.');
for(const type of ['click','dblclick','contextmenu','dragstart','drop','keydown'])document.addEventListener(type,e=>{
    if(!importedScope() && !((q || filter) && (real.selection.size || e.target.closest?.('[data-import-id],[data-import-nav],[data-import-demo]'))))return;
    const el=e.target.closest?.('[data-import-id],[data-import-nav],[data-import-demo]');
    if(type==='click' && e.target.closest?.('[data-star]') && el?.dataset.importId){e.preventDefault();e.stopImmediatePropagation();const n=real.nodes.get(el.dataset.importId);if(n?.resource)star('r:'+n.resource);return;}
    if(type==='dragstart' && el?.dataset.importId){
        const id=el.dataset.importId;drag={keys:real.selection.has(id)?[...real.selection]:[id],scope:'sources',loc:null};
        e.stopImmediatePropagation();e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='copy';return;
    }
    if(!el){
        if(type==='click' && importedScope() && e.target.closest('#selectAll')){
            e.stopImmediatePropagation();real.selection=new Set([...$('content').querySelectorAll('[data-import-id]')].map(x=>x.dataset.importId));render();return;
        }
        if(real.selection.size && e.target.closest?.('#bulk') && type==='click'){e.stopImmediatePropagation();if(e.target.closest('[data-action=clear]')){real.selection.clear();real.focus=null;render();}else action(e.target.closest('[data-action]')?.dataset.action);return;}
        if(type==='keydown'&&e.key==='Enter'&&real.focus&&!$('dialog').open&&!e.target.closest('input,button,textarea,select')){e.preventDefault();e.stopImmediatePropagation();const n=real.nodes.get(real.focus);if(n?.folder)openFolder(n.id);else if(n)openInChrome([n.id]);return;}
        if(type==='keydown'&&e.key==='Escape'&&!$('dialog').open){real.selection.clear();real.focus=null;render();}
        if(type==='click'&&e.target.closest?.('[data-scope],[data-nav],[data-pin],[data-item]')){real.selection.clear();real.focus=null;filter='';}
        return;
    }
    if(type==='keydown' && !['Enter',' '].includes(e.key))return;
    e.preventDefault();e.stopImmediatePropagation();
    const id=el.dataset.importId||el.dataset.importNav;
    if(type==='keydown'&&e.key==='Enter'&&id){const n=real.nodes.get(id);if(n?.folder)openFolder(id);else if(n)openInChrome([id]);return;}
    if(type==='contextmenu' && id && real.nodes.has(id)){
        if(!real.selection.has(id))selectReal(id,e);
        const menu=$('menu');
        menu.replaceChildren();
        for(const caption of ['↗ Ouvrir','✎ Modifier','☆ Favori Chrime','Associer à un dossier','Déplacer','Retirer du dossier','Ajouter un tag','Corbeille']){
            const b=document.createElement('button');b.textContent=caption;b.dataset.importDemo='';if(caption==='↗ Ouvrir')b.dataset.chromeOpen='';if(caption.includes('Favori Chrime') && real.nodes.get(id)?.resource){const key='r:'+real.nodes.get(id).resource;b.dataset.sourcePin=key;b.textContent=(db.pins.includes(key)?'★':'☆')+' Favori Chrime';}if(caption==='Associer à un dossier'||caption==='Ajouter un tag')b.dataset.arrange=caption.startsWith('Associer')?'attach':'tag';menu.append(b);
        }
        menu.style.left=Math.min(e.clientX,innerWidth-275)+'px';menu.style.top=Math.min(e.clientY,innerHeight-340)+'px';
        menu.classList.remove('hidden');return;
    }
    if(type==='click' && el.hasAttribute('data-chrome-open')){ $('menu').classList.add('hidden');openInChrome(el.hasAttribute('data-chrome-detail')?[real.focus]:real.selection.size?[...real.selection]:[real.focus]);return; }
    if(type==='click' && el.dataset.sourcePin){$('menu').classList.add('hidden');star(el.dataset.sourcePin);return;}
    if(type==='click' && el.dataset.arrange){$('menu').classList.add('hidden');action(el.dataset.arrange);return;}
    if(type==='dragstart'||type==='drop'||el.hasAttribute('data-import-demo')||e.target.closest('[data-star]')){
        $('menu').classList.add('hidden');demoOnly();return;
    }
    if(el.hasAttribute('data-import-nav') || (type==='dblclick'&&real.nodes.get(id)?.folder))openFolder(id);
    else if(type==='dblclick')openInChrome([id]);else selectReal(id,e);
},true);
$('import').textContent='Importer des favoris…';
$('import').onclick=()=>send('choose');
let previewOpen=false;
$('dialog').addEventListener('close',()=>{if(previewOpen){previewOpen=false;send('cancel');}});
chrome.webview.addEventListener('message',({data:{kind,value}})=>{
    if(kind==='state'){project(value);render();return;}
    if(kind==='error'){toast(value);if(previewOpen)$('importError').textContent=value;return;}
    if(kind==='done'){
        previewOpen=false;$('dialog').close();
        const source=real.sources.find(s=>s.name===value.name);
        openFolder('s'+source.id);toast(value.changed?'Source enregistrée.':'Fichier identique. Source inchangée.');return;
    }
    if(kind!=='preview')return;
    const options=real.sources.map(s=>'<option value="'+s.id+'">'+E(s.name)+'</option>').join('');
    const depth=new Map();
    const sample=value.entries.map(e=>{
        const level=e.Parent==null?0:(depth.get(e.Parent)??0)+1;
        depth.set(e.Id,level);
        const name=e.Title.length>72?e.Title.slice(0,71)+'…':e.Title;
        return '<div class="small" style="padding-left:'+Math.min(level,8)*12+'px" title="'+E(e.Title)+'">'+(e.Url==null?'📁 ':'↗ ')+E(name)+'</div>';
    }).join('');
    modal('Import HTML — aperçu','<p>'+value.folders+' dossier(s) · '+value.links+' lien(s) importable(s)</p>'+
      value.warnings.map(w=>'<p class="small">'+E(w)+'</p>').join('')+sample+(value.entries.length<value.folders+value.links?'<p class="small">Premières entrées de l’export.</p>':'')+
      '<label>Source<select id="importSource"><option value="">Nouvelle source</option>'+options+'</select></label>'+
      field('Nom de la nouvelle source','importName')+field('Profil source déclaré (facultatif)','importProfile')+'<p id="importError"></p>',()=>{
        const source=real.sources.find(s=>String(s.id)===$('importSource').value);
        const name=source?.name||$('importName').value.trim();
        if(!name || (!source && real.sources.some(s=>s.name===name))){$('importError').textContent='Saisissez un nouveau nom ou choisissez la source existante.';return false;}
        send('import',{name,profile:$('importProfile').value});return false;
    });
    previewOpen=true;
    $('importSource').onchange=()=>{const s=real.sources.find(s=>String(s.id)===$('importSource').value);$('importName').disabled=!!s;$('importName').value=s?.name||'';$('importProfile').value=s?.profile||'';};
});
send('state');
