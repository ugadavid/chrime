const branchClosed = new Set();
let showExternal = false;
const personalView = () => scope === 'mine' && !q && !filter && db === universe;
const styleViews = document.createElement('style');
styleViews.textContent = `
.branch-heading{display:flex;align-items:center;gap:4px}.branch-heading .row{flex:1;min-width:0}
.branch-children{margin-left:32px;padding-left:12px;border-left:2px solid var(--line)}
.list-record{display:grid;grid-template-columns:minmax(0,2fr) minmax(90px,1fr);gap:12px;align-items:center;border-bottom:1px solid var(--line)}
.list-record .row{min-width:0}.list-record>span{overflow-wrap:anywhere;padding:8px}
#graph [data-node].selected rect{stroke:var(--accent);stroke-width:4}
`;
document.head.append(styleViews);
const priorTree = fullTree;
fullTree = function(id,depth=0){
    if(!personalView())return priorTree(id,depth);
    return ordered(kids(id)).map(f=>{
        const direct = byAssociation(ordered(db.links.filter(r=>r.folders.includes(f.id)&&matches(r))),f.id);
        const closed = branchClosed.has(f.id);
        const toggle = '<button class="arrow" data-branch="'+E(f.id)+'" aria-expanded="'+!closed+'" aria-label="'+(closed?'Déplier':'Replier')+' '+E(f.name)+'">'+(closed?'▸':'▾')+'</button>';
        const heading = '<div class="branch-heading">'+(kids(f.id).length||direct.length?toggle:'<span class="arrow">·</span>')+row('f',f)+'</div>';
        return heading+(closed?'':'<div class="branch-children">'+fullTree(f.id,depth+1)+direct.map(r=>row('r',r)).join('')+'</div>');
    }).join('');
};
const priorGraph = graph;
graph = function(){
    if(!personalView())return priorGraph();
    const branch = new Set(descendants(loc));
    const folders = [...branch].slice(0,loc==='root'?15:14);
    const visible = new Set(folders);
    const resources = links(true).filter(r=>r.folders.some(id=>visible.has(id))).slice(0,16);
    const nodes = new Map(), columns = [], edges = [];
    function place(key,name,color,level,hint='',external=false){
        const column=columns[level]??=[];
        const node={key,name,color,hint,external,level};
        column.push(node);nodes.set(key,node);
    }
    const folderKey=id=>id==='root'?'center':'f:'+id;
    for(const id of folders){
        const f=F(id),parent=nodes.get(folderKey(f?.parent));
        place(folderKey(id),f?.name||'Mon univers',f?.color||'#e6ae58',parent?parent.level+1:0);
        if(parent)edges.push([parent.key,folderKey(id),false]);
    }
    const resourceLevel=columns.length;
    for(const r of resources){
        const outside=r.folders.filter(id=>!branch.has(id)&&F(id));
        const key='r:'+r.id;
        place(key,r.name,'#79b3cf',resourceLevel,outside.length?'↗ '+outside.length+' hors du sous-arbre':'');
        for(const id of r.folders){
            if(!visible.has(id)&&!(showExternal&&outside.includes(id)))continue;
            const fk=folderKey(id);
            if(!nodes.has(fk)){const f=F(id);place(fk,f.name,f.color,resourceLevel+1,'Dossier extérieur',true);}
            edges.push([fk,key,true]);
        }
    }
    if(!resources.length&&folders.length===1&&loc==='root')return '<div class="empty">Rien à explorer.</div>';
    const width=columns.length*250, height=Math.max(340,...columns.map(c=>c.length*100));
    columns.forEach((column,i)=>column.forEach((n,j)=>{n.x=i*250+125;n.y=height*(j+.5)/column.length;}));
    const lines=edges.map(([ak,bk,association])=>{
        const a=nodes.get(ak),b=nodes.get(bk),dir=Math.sign(b.x-a.x);
        const x=a.x+dir*103,end=b.x-dir*103,mid=(x+end)/2;
        return '<path data-relation="'+(association?'association':'parent')+'" d="M'+x+' '+a.y+' C'+mid+' '+a.y+' '+mid+' '+b.y+' '+end+' '+b.y+'" fill="none" stroke="'+(association?'#6398ae':'var(--ink)')+'" stroke-width="2" '+(association?'stroke-dasharray="7 5"':'')+'/>';
    }).join('');
    const boxes=[...nodes.values()].map(n=>{
        const chars=Array.from(n.name),labels=[chars.slice(0,25).join('')];
        if(chars.length>25)labels.push(chars.slice(25,48).join('')+(chars.length>48?'…':''));
        if(n.hint)labels.push(n.hint);
        return '<g data-node="'+E(n.key)+'" class="'+(sel.has(n.key)?'selected':'')+'"><title>'+E(n.name)+'</title><rect x="'+(n.x-103)+'" y="'+(n.y-36)+'" width="206" height="72" rx="11" fill="var(--paper)" stroke="'+E(n.color)+'" stroke-width="2" '+(n.external?'stroke-dasharray="4 3"':'')+'/>'+labels.map((l,i)=>'<text x="'+n.x+'" y="'+(n.y+5+(i-(labels.length-1)/2)*17)+'" text-anchor="middle" fill="var(--ink)" font-size="14">'+E(l)+'</text>').join('')+'</g>';
    }).join('');
    const scale=Math.min(900/width,560/height,1.3);
    return '<div class="graph-tools"><button data-zoom="1.2">＋</button><button data-zoom="0.8333">−</button><button data-zoom="reset">Recentrer</button><span class="small">Glisser le fond pour déplacer · molette pour zoomer</span><label><input id="outsideGraph" type="checkbox" '+(showExternal?'checked':'')+'> Afficher les associations extérieures</label></div><div class="graph" id="graph"><svg viewBox="0 0 900 560"><g id="graphLayer" transform="translate('+pan.x+' '+pan.y+') translate(450 280) scale('+zoom+') translate(-450 -280)"><g transform="translate('+(900-width*scale)/2+' '+(560-height*scale)/2+') scale('+scale+')">'+lines+boxes+'</g></g></svg></div><p class="small">Trait plein · parenté des dossiers　 Trait discontinu · association à une ressource. Branche locale · 14 dossiers et 16 liens au maximum.</p>';
};
document.addEventListener('change',e=>{if(e.target.id==='outsideGraph'){showExternal=e.target.checked;render();}});
document.addEventListener('click',e=>{
    const b=e.target.closest('[data-branch]');
    if(b){const id=b.dataset.branch;branchClosed.has(id)?branchClosed.delete(id):branchClosed.add(id);render();}
});
const renderViews=render;
render=function(){
    renderViews();
    if(!personalView())return;
    if(view==='list'){
        const rows=[...$('content').children].filter(el=>el.dataset.item);
        if(rows.length)$('content').insertAdjacentHTML('afterbegin','<div class="list-record label"><span>Élément</span><span>Classement</span></div>');
        for(const el of rows){
            const [kind,id]=el.dataset.item.split(':');
            const wrapper=document.createElement('div');wrapper.className='list-record';
            const info=document.createElement('span');
            info.textContent=kind==='f'?(path(F(id).parent).join(' / ')||'Mon univers'):R(id).folders.map(f=>F(f)?.name).filter(Boolean).join(' · ');
            el.replaceWith(wrapper);wrapper.append(el,info);
        }
    }
    if(view==='graph'&&focus?.startsWith('r:')){
        const branch=new Set(descendants(loc));
        for(const id of R(focus.slice(2))?.folders||[]){
            if(branch.has(id)||!F(id))continue;
            const button=document.createElement('button');button.className='panelbtn';
            button.textContent='↗ '+path(id).join(' / ')+' · hors du sous-arbre';
            button.onclick=()=>navigate('mine',id);$('detail').append(button);
        }
    }
};