star=key=>write('pin',{keys:[key]});
recover=id=>write('recover',{id:Number(id)});
undo=$('undo').onclick=()=>write('undo',{});
redo=$('redo').onclick=()=>write('redo',{});
const arrangeAction=action;
action=function(cmd){
    if(cmd!=='delete')return arrangeAction(cmd);
    if(real.selection.size && (importedScope()||q||filter))return demoOnly();
    const keys=sel.size?[...sel]:focus?[focus]:[];
    if(keys.length)modal('Mettre à la corbeille','<p>Retirer ces éléments du classement personnel ? Les liens des dossiers restent disponibles.</p>',()=>write('trash',{keys}));
};
chrome.webview.addEventListener('message',({data:{kind,value}})=>{
    if(kind!=='recovered')return;
    writing=false;if($('dialog').open)$('dialog').close();render();toast(value);
});
function textMatch(...values){
    const needle=q.trim().toLocaleLowerCase('fr');
    return values.flat(Infinity).some(v=>String(v??'').toLocaleLowerCase('fr').includes(needle));
}
matches=r=>(!filter||origins.some(o=>String(o.resource)===r.id && o.profile===filter))
    &&textMatch(r.name,r.url,r.note,r.tags,r.folders.flatMap(path));
const originalOrder=ordered;
ordered=function(items){
    if(!['new','old','modified'].includes(sort))return originalOrder(items);
    const field=sort==='modified'?'modified':'created';
    const time=item=>item[field]||'';
    return [...items].sort((a,b)=>!time(a)?(time(b)?1:0):!time(b)?-1:(sort==='old'?1:-1)*time(a).localeCompare(time(b)));
};
$('sort').add(new Option('Modification récente','modified'));
function searchGraph(fs,rs){
    const previous={db,scope,loc,q,filter};
    try{
        const folders=fs.slice(0,14),ids=new Set(folders.map(f=>f.id));
        db={...universe,folders:folders.map(f=>({...f,parent:ids.has(f.parent)?f.parent:'root'})),
            links:rs.slice(0,16).map(r=>({...r,folders:r.folders.filter(id=>ids.has(id)).length?r.folders.filter(id=>ids.has(id)):['root']}))};
        scope='mine';loc='root';q='';filter='';
        const fragment=document.createElement('div');fragment.innerHTML=personalGraph();separateNodes(fragment);
        for(const node of fragment.querySelectorAll('[data-node]')){
            const id=node.dataset.node.slice(2);
            if(real.nodes.has(id)){node.dataset.importId=id;node.setAttribute('aria-label','Occurrence source · '+trail(real.nodes.get(id)));}
        }
        const center=fragment.querySelector('[data-node=center] text');if(center)center.textContent='Résultats';
        return fragment.innerHTML;
    }finally{({db,scope,loc,q,filter}=previous);}
}
function results(){
    const sourceOnly=scope==='sources';
    const personalFolders=sourceOnly?[]:ordered(db.folders.filter(f=>textMatch(f.name,f.note,path(f.id)) && (!filter||db.links.some(r=>r.folders.some(id=>descendants(f.id).includes(id))&&origins.some(o=>String(o.resource)===r.id&&o.profile===filter)))));
    const personalLinks=sourceOnly?[]:ordered(db.links.filter(matches));
    const imported=[...branch('root')].filter(n=>matchesImport(n));
    if(sort==='alpha')imported.sort((a,b)=>a.name.localeCompare(b.name,'fr'));
    if(['old','new','modified'].includes(sort)){
        const field=sort==='modified'?'modified':'added';
        imported.sort((a,b)=>a[field]==null?Number(b[field]!=null):b[field]==null?-1:(sort==='old'?1:-1)*(a[field]-b[field]));
    }
    const section=(name,body)=>body?'<div class="label">'+name+'</div>'+body:'';
    const personal=(kind,item)=>view==='tiles'?tile(kind,item):row(kind,item);
    const group=html=>view==='tiles'&&html?'<div class="grid">'+html+'</div>':html;
    if(view==='tree'){
        const foundFolders=new Set(personalFolders.map(f=>f.id)),foundLinks=new Set(personalLinks.map(r=>r.id)),seen=new Set();
        const indent=(depth,html)=>'<div style="padding-left:'+depth*12+'px">'+html+'</div>';
        const personalBranch=(parent,depth)=>ordered(kids(parent)).map(f=>{
            const linksHere=personalLinks.filter(r=>foundLinks.has(r.id)&&r.folders.includes(f.id)&&!seen.has(r.id));
            linksHere.forEach(r=>seen.add(r.id));
            const nested=personalBranch(f.id,depth+1);
            if(!foundFolders.has(f.id)&&!linksHere.length&&!nested)return '';
            return indent(depth,row('f',f))+linksHere.map(r=>indent(depth+1,row('r',r))).join('')+nested;
        }).join('');
        const mine=(sourceOnly?'':personalBranch('root',0))+personalLinks.filter(r=>!seen.has(r.id)).map(r=>row('r',r)).join('');
        const found=new Set(imported.map(n=>n.id));
        const sourceBranch=(parent,depth)=>children(parent).map(n=>{
            const nested=n.folder?sourceBranch(n.id,depth+1):'';
            return found.has(n.id)||nested?indent(depth,sourceRow(n))+nested:'';
        }).join('');
        return section('Mon univers',mine)+section('Occurrences et dossiers de source',sourceBranch('root',0));
    }
    if(view==='graph'){
        const fs=[...personalFolders,...imported.filter(n=>n.folder).map(n=>({...n,name:'🌐 '+n.name,color:'#d4a36a'}))];
        const rs=[...personalLinks,...imported.filter(n=>!n.folder).map(n=>({...n,name:'🌐 '+n.name,folders:[n.parent],tags:[],profile:'',note:''}))];
        const overflow=[...fs.slice(14),...rs.slice(16)].map(x=>real.nodes.has(x.id)?sourceRow(x):row(F(x.id)===x?'f':'r',x)).join('');
        return searchGraph(fs,rs)+section('Autres résultats',overflow);
    }
    return section('Dossiers personnels',group(personalFolders.map(x=>personal('f',x)).join('')))
        +section('Ressources',group(personalLinks.map(x=>personal('r',x)).join('')))
        +section('Occurrences et dossiers de source',view==='tiles'?sourceTiles(imported):imported.map(sourceRow).join(''));
}
const priorRender=render;
render=function(){
    priorRender();
    $('undo').disabled=!canUndo;$('redo').disabled=!canRedo;
    const profiles=[...new Set(real.sources.map(s=>s.profile).filter(Boolean))];
    $('profileFilter').replaceChildren(new Option('Tous les profils',''),...profiles.map(p=>new Option(p,p)));
    $('profileFilter').value=filter;
    if((q.trim()||filter) && ['mine','sources','all'].includes(scope)){
        $('heading').textContent='Résultats de recherche';
        $('content').innerHTML=results()||'<div class="empty">Aucun résultat.</div>';
        if(real.focus)occurrenceDetail();
        if(real.selection.size){$('bulk').classList.remove('hidden');$('bulk').firstChild.textContent=real.selection.size+' sélectionné(s) ';}
    }
    if(scope==='trash')for(const restore of $('content').querySelectorAll('[data-recover]')){
        const purge=document.createElement('button');purge.textContent='Purger';purge.className='danger';
        purge.onclick=()=>modal('Purger définitivement','<p>Effacer définitivement les éléments personnels de cette entrée ? Les occurrences des sources sont conservées.</p>',()=>write('purge',{id:Number(restore.dataset.recover),confirmed:true}));
        restore.after(purge);
    }
};
$('search').oninput=e=>{
    q=e.target.value;real.focus=null;real.selection.clear();sel.clear();focus=null;
    if(q.trim() && scope!=='sources')scope='mine';render();
};
