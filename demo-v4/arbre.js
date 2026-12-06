// One row renderer for the personal and imported projections.
const treeStyle=document.createElement('style');
treeStyle.textContent=`
.chr-tree{min-width:0}
.chr-tree .tree-line{display:flex;align-items:center;box-sizing:border-box;min-height:28px;padding-inline-start:calc(var(--level)*16px);gap:3px;color:var(--ink);border-radius:3px}
.chr-tree .tree-line.selected,.chr-tree .tree-line.current{background:var(--soft)}
.chr-tree .tree-line:focus-visible{outline:1px solid var(--accent);outline-offset:-1px}
.chr-tree .tree-fold,.chr-tree .tree-space{flex:0 0 18px;width:18px;height:24px;display:grid;place-items:center}
.chr-tree .tree-fold{padding:0;border:0;background:transparent;box-shadow:none;color:inherit;font-size:12px}
.chr-tree .tree-icon{flex:0 0 19px;text-align:center}
.chr-tree .tree-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:normal;min-width:0;flex:1}
`;
document.head.append(treeStyle);
const treeStates=new Map();
const sidePaths=new Map();
let treeIndex=null, treeFocus=null;
const treeAnchors=new Map();
function personalIndex(){
    if(treeIndex?.data===db)return treeIndex.groups;
    const groups=new Map();
    function add(parent,node){
        if(!groups.has(parent))groups.set(parent,[]);
        groups.get(parent).push(node);
    }
    for(const f of db.folders)add(f.parent,{...f,folder:true});
    for(const r of db.links)for(const parent of r.folders)add(parent,{...r,folder:false});
    for(const [id,nodes] of groups){
        const dirs=nodes.filter(n=>n.folder),links=nodes.filter(n=>!n.folder);
        groups.set(id,[...dirs,...byAssociation(links,id)]);
    }
    treeIndex={data:db,groups};return groups;
}
function commonTree(source,surface,root){
    const panel=surface==='side',context=(source?'source-':'mine-')+surface+(panel&&scope==='split'?'-ranger':'');
    if(!treeStates.has(context))treeStates.set(context,new Set(['root']));
    const opened=treeStates.get(context);
    let required=new Set();
    if(panel && scope===(source?'sources':'mine')){
        const current=source?real.at:loc;
        let path=sidePaths.get(context);
        if(path?.current!==current){
            required=new Set(['root']);
            let id=current;
            while(id && id!=='root'){
                id=source?real.nodes.get(id)?.parent:F(id)?.parent;
                if(id && id!=='root')required.add(source?id:'f:'+id);
            }
            path={current,required};sidePaths.set(context,path);
        }
        required=path.required;
    }
    const groups=source?null:personalIndex();
    const get=id=>(source?children(id):groups.get(id)||[]).filter(n=>!panel||n.folder);
    const html=[];
    function visit(parent,level){
        let nodes=get(parent);
        if(surface==='main' && sort!=='manual')nodes=source?sourceOrder(nodes):ordered(nodes);
        for(const n of nodes){
            const key=source?n.id:(n.folder?'f:':'r:')+n.id;
            const expandable=n.folder&&get(n.id).length>0;
            const open=expandable&&(opened.has(key)||required.has(key));
            const selected=source?real.selection.has(key):sel.has(key);
            const current=panel&&(source?real.at:loc)===n.id;
            const attrs=source?'data-import-id="'+E(key)+'"': 'data-item="'+E(key)+'"'+(n.folder?' data-drop="'+E(n.id)+'"':'');
            const nav=panel||surface==='ranger'?n.folder?' '+(source?'data-import-nav':'data-nav')+'="'+E(n.id)+'"':'':'';
            html.push('<div class="tree-line '+(selected?'selected ':'')+(current?'current':'')+'" role="treeitem" aria-level="'+(level+1)+'" aria-selected="'+selected+'" '+(expandable?'aria-expanded="'+open+'"':'')+' style="--level:'+level+'" tabindex="'+(!html.length?'0':'-1')+'" data-key="'+E(key)+'" data-folder="'+(n.folder?'1':'0')+'" data-parent="'+E(parent)+'" '+attrs+nav+' draggable="true" title="'+E(n.name)+'">'+
                (expandable?'<button class="tree-fold" tabindex="-1" aria-label="'+(open?'Replier':'Déplier')+' '+E(n.name)+'">'+(open?'▾':'▸')+'</button>':'<span class="tree-space"></span>')+
                '<span class="tree-icon" aria-hidden="true">'+(n.folder?(source?'📁':E(n.icon||'📁')):siteGlyph(source?n.resource:n.id,'↗'))+'</span><span class="tree-label grow">'+E(n.name)+'</span></div>');
            if(open)visit(n.id,level+1);
        }
    }
    if(panel && root==='root'){
        const isOpen=opened.has('root')||required.has('root');
        html.push('<div class="tree-line" role="treeitem" aria-level="1" aria-expanded="'+isOpen+'" style="--level:0" tabindex="0" data-key="root" data-folder="1" data-parent="" '+(source?'data-import-nav':'data-nav')+'="root"><button class="tree-fold" tabindex="-1" aria-label="Déplier ou replier la racine">'+(isOpen?'▾':'▸')+'</button><span class="tree-icon">📁</span><span class="tree-label">'+(source?'Toutes les sources':'Mon univers')+'</span></div>');
        if(isOpen)visit(root,1);
    }else visit(root,0);
    return html.length?'<div class="chr-tree" role="tree" aria-multiselectable="true" data-context="'+context+'">'+html.join('')+'</div>':'';
}
tree=(id,surface='side')=>commonTree(false,surface,id);
fullTree=id=>commonTree(false,'main',id);
sourceTreeHtml=(id,depth,withRows)=>commonTree(true,withRows?(scope==='split'?'ranger':'main'):'side',id);
function treeInfo(line){
    const host=line.closest('.chr-tree'),context=host.dataset.context;
    return {host,context,source:context.startsWith('source-'),key:line.dataset.key,folder:line.dataset.folder==='1'};
}
function treeSelect(line,e){
    const {host,context,source,key}=treeInfo(line);
    const chosen=source?real.selection:sel;
    const rows=[...host.children];
    const base=treeAnchors.get(context);
    const initial=rows.findIndex(r=>r.dataset.key===base?.key&&r.dataset.parent===base?.parent);
    if(!e.shiftKey&&!e.ctrlKey&&!e.metaKey)chosen.clear();
    if(e.shiftKey&&initial>=0){
        if(!e.ctrlKey)chosen.clear();
        const end=rows.indexOf(line);
        rows.slice(Math.min(initial,end),Math.max(initial,end)+1).forEach(row=>chosen.add(row.dataset.key));
    }else{
        if((e.ctrlKey||e.metaKey)&&chosen.has(key))chosen.delete(key);else chosen.add(key);
        treeAnchors.set(context,{key,parent:line.dataset.parent});
        if(source)real.anchor=key;else anchor=key;
    }
    if(source){sel.clear();focus=null;real.focus=key;splitSide='source';}
    else{real.selection.clear();real.focus=null;focus=key;splitSide='mine';}
    for(const row of host.children){const active=chosen.has(row.dataset.key);row.classList.toggle('selected',active);row.setAttribute('aria-selected',active);}
    treeFocus={context,key,parent:line.dataset.parent};
    line.focus({preventScroll:true});
    clearTimeout(selectionTimer);
    updateCommands();
    selectionTimer=setTimeout(()=>{render();restoreTreeFocus();},systemDoubleClickTime);
}
function restoreTreeFocus(){
    if(!treeFocus)return;
    const host=document.querySelector('.chr-tree[data-context="'+CSS.escape(treeFocus.context)+'"]');
    const target=host?.querySelector('[data-key="'+CSS.escape(treeFocus.key)+'"][data-parent="'+CSS.escape(treeFocus.parent)+'"]');
    if(target){for(const row of host.children)row.tabIndex=row===target?0:-1;target.focus({preventScroll:true});}
}
function flipTree(line){
    const {context,key}=treeInfo(line);
    const opened=treeStates.get(context);
    if(line.getAttribute('aria-expanded')==='true'){
        opened.delete(key);sidePaths.get(context)?.required.delete(key);
        const {host,source}=treeInfo(line),chosen=source?real.selection:sel;
        const hidden=new Set();
        let next=line.nextElementSibling;
        while(next && Number(next.ariaLevel)>Number(line.ariaLevel)){
            hidden.add(next);next=next.nextElementSibling;
        }
        const visible=new Set([...host.children].filter(row=>!hidden.has(row)).map(row=>row.dataset.key));
        let lost=false;
        for(const row of hidden)if(!visible.has(row.dataset.key)&&chosen.delete(row.dataset.key))lost=true;
        if(lost){
            if(key!=='root')chosen.add(key);
            if(source){real.focus=real.anchor=key==='root'?null:key;}
            else{focus=anchor=key==='root'?null:key;}
            treeAnchors.set(context,{key,parent:line.dataset.parent});
        }
    }else opened.add(key);
    treeFocus={context,key,parent:line.dataset.parent};
    render();restoreTreeFocus();
}
function openTree(line){
    const {source,key,folder}=treeInfo(line);
    if(scope==='split')return;
    if(key==='root'){source?openFolder('root'):navigate('mine','root');return;}
    if(folder){source?openFolder(key):navigate('mine',key.slice(2));}
    else if(source)openInChrome([key]);else openInChrome(null,[key]);
}
for(const type of ['click','dblclick','keydown'])window.addEventListener(type,e=>{
    const line=e.target.closest?.('.tree-line');if(!line)return;
    const {host,context}=treeInfo(line);
    if(type==='click'){
        stop(e);
        if(e.target.closest('.tree-fold'))flipTree(line);
        else if(context.endsWith('-side')&&scope!=='split'&&!e.ctrlKey&&!e.shiftKey)openTree(line);
        else if(line.dataset.key!=='root')treeSelect(line,e);
    }else if(type==='dblclick'){
        stop(e);if(!e.target.closest('.tree-fold'))openTree(line);
    }else{
        const rows=[...host.children],i=rows.indexOf(line);
        if(e.key==='Enter'){stop(e);openTree(line);return;}
        if(e.key===' '){stop(e);treeSelect(line,e);return;}
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
        stop(e);let next;
        if(e.key==='ArrowLeft'&&line.getAttribute('aria-expanded')==='true'||e.key==='ArrowRight'&&line.getAttribute('aria-expanded')==='false'){flipTree(line);return;}
        if(e.key==='ArrowLeft')next=rows.slice(0,i).reverse().find(r=>+r.ariaLevel<+line.ariaLevel);
        else if(e.key==='ArrowRight')next=+rows[i+1]?.ariaLevel>+line.ariaLevel?rows[i+1]:null;
        else next=rows[e.key==='Home'?0:e.key==='End'?rows.length-1:i+(e.key==='ArrowUp'?-1:1)];
        if(next){if(e.ctrlKey&&!e.shiftKey){clearTimeout(selectionTimer);next.focus();}else treeSelect(next,e);next.scrollIntoView({block:'nearest'});}
    }
},true);

document.addEventListener('dragstart',e=>{
    const row=e.target.closest?.('.tree-line[data-item]');
    if(drag && row && row.dataset.folder==='0')drag.loc=row.dataset.parent;
});
