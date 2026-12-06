const paneStyle=document.createElement('style');
paneStyle.textContent=`
html,body{height:100%;margin:0}
body{display:flex;flex-direction:column;overflow:hidden}
body>.menubar,body>header,body>.favorites,body>footer{flex:none}
body>.shell{flex:1;min-height:0;grid-template-rows:minmax(0,1fr)}
.shell main,.shell aside,.shell article{display:flex;flex-direction:column;min-height:0;min-width:0;overflow:hidden}
.shell .panel-top,main>.central-head,main>.central-context{flex:none}
#content,#leftFull,#rightFull,#leftRail,#rightRail{min-height:0;overflow:auto;overscroll-behavior:contain}
#content{flex:1}
#content:has(>.split){overflow:hidden}
#content>.split{height:100%;min-height:0;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:minmax(0,1fr)}
#content>.split>section{min-height:0;overflow:auto;overscroll-behavior:contain}
.graph-surface{height:100%;display:flex;flex-direction:column;min-height:0}
/* Keep the canvas usable when wrapped controls and legend exceed a short viewport.
   The existing central scroller makes the legend reachable in that case. */
.graph-surface>.graph{height:auto;flex:1 0 6em;min-height:6em}
.graph-surface>.graph-tools,.graph-surface>p{flex:none}
.central-head,.central-context{min-width:0}
.central-context{max-height:4.5em;overflow:auto}
.menu{max-height:90vh;overflow:auto}
`;
document.head.append(paneStyle);

// Ranger rebuilds both section elements on each render. Keep their offsets
// alongside the stable side panes, after all view adapters have rendered.
const renderPanes=render;
let graphResize;
function fitGraph(){
    graphResize?.disconnect();
    const frame=$('graph'),layer=$('graphLayer');
    if(!frame||!layer)return;
    const tools=frame.previousElementSibling,legend=frame.nextElementSibling;
    const surface=document.createElement('div');surface.className='graph-surface';
    tools.before(surface);surface.append(tools,frame);
    if(legend?.matches('p.small'))surface.append(legend);
    const svg=layer.ownerSVGElement;
    const scene=document.createElementNS(svg.namespaceURI,'g');
    scene.append(...layer.childNodes);layer.append(scene);
    const bounds=scene.getBBox();
    function resize(){
        const w=svg.clientWidth,h=svg.clientHeight;
        if(!w||!h||!bounds.width||!bounds.height)return;
        const scale=Math.min(1.6,w*.95/bounds.width,h*.95/bounds.height);
        svg.setAttribute('viewBox',[450-w/2,280-h/2,w,h].join(' '));
        scene.setAttribute('transform',`translate(450 280) scale(${scale}) translate(${-bounds.x-bounds.width/2} ${-bounds.y-bounds.height/2})`);
    }
    resize();graphResize=new ResizeObserver(resize);graphResize.observe(svg);
}
let displayedContext;
render=function(){
    const context=JSON.stringify([scope,loc,view,real.at,q,filter,sort]);
    const selectors=['#leftFull','#rightFull','#content','.split>section:first-child','.split>section:nth-child(2)'];
    const offsets=selectors.map(s=>document.querySelector(s)?.scrollTop||0);
    renderPanes();
    fitGraph();
    sizePanes();updateCommands();
    selectors.forEach((s,i)=>{
        const el=document.querySelector(s);
        if(el)el.scrollTop=i<2||context===displayedContext?offsets[i]:0;
    });
    displayedContext=context;
};
const preferredWidths={};
const widthKey='chrime-largeurs-volets-v1';
try{
    const stored=JSON.parse(localStorage.getItem(widthKey));
    for(const side of ['left','right'])if(Number.isFinite(stored?.[side])&&stored[side]>0)preferredWidths[side]=stored[side];
}catch{}
const separators={};
paneStyle.textContent+=`
#shell{position:relative;grid-template-columns:var(--actual-left) minmax(0,1fr) var(--actual-right)}
.pane-divider{position:absolute;top:0;bottom:0;width:8px;z-index:3;cursor:col-resize;touch-action:none;user-select:none;transform:translateX(-50%)}
.pane-divider.left{left:var(--actual-left)}.pane-divider.right{left:calc(100% - var(--actual-right))}
.pane-divider:hover,.pane-divider:focus-visible,.pane-divider.dragging{background:var(--accent);opacity:.5}
#selectionCount{white-space:nowrap}footer{flex-wrap:wrap}
`;
function paneLimits(){
    const width=$('shell').clientWidth;
    const budget=Math.max(0,width-Math.min(width*.55,Math.max(300,parseFloat(getComputedStyle(document.body).fontSize)*21)));
    return {width,max:budget/2,min:Math.min(150,budget/2)};
}
function sizePanes(){
    const {width,max,min}=paneLimits();
    // Independent limits keep the opposite divider stationary, even in a narrow window.
    for(const [side,initial,fold] of [['left',Math.max(230,width*.18),leftFold],['right',Math.max(245,width*.19),rightFold]]){
        const actual=fold?52:Math.round(Math.max(min,Math.min(max,preferredWidths[side]??initial)));
        $('shell').style.setProperty('--actual-'+side,actual+'px');
        const sep=separators[side];
        sep.hidden=fold;sep.setAttribute('aria-valuenow',actual);
        sep.setAttribute('aria-valuemin',Math.round(min));sep.setAttribute('aria-valuemax',Math.round(max));
    }
}
for(const side of ['left','right']){
    const sep=document.createElement('div'),sign=side==='left'?1:-1;
    separators[side]=sep;sep.className='pane-divider '+side;sep.tabIndex=0;
    sep.setAttribute('role','separator');sep.setAttribute('aria-orientation','vertical');
    sep.setAttribute('aria-controls',side+'Panel');sep.setAttribute('aria-label','Largeur du volet '+(sign===1?'gauche':'droit'));
    $('shell').append(sep);
    function measured(){return $(side+'Panel').getBoundingClientRect().width;}
    function resize(value){
        const {max,min}=paneLimits();
        preferredWidths[side]=Math.round(Math.max(min,Math.min(value,max)));
        sizePanes();
    }
    function persist(){try{localStorage.setItem(widthKey,JSON.stringify(preferredWidths));}catch{storage=false;}}
    let start;
    sep.onpointerdown=e=>{
        if(e.button!==0)return;
        e.preventDefault();sep.setPointerCapture(e.pointerId);start={x:e.clientX,width:measured(),id:e.pointerId};
        sep.classList.add('dragging');
    };
    sep.onpointermove=e=>{if(start?.id===e.pointerId)resize(start.width+sign*(e.clientX-start.x));};
    sep.onlostpointercapture=()=>{if(start)persist();start=null;sep.classList.remove('dragging');};
    sep.onkeydown=e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault();resize(measured()+sign*(e.key==='ArrowRight'?10:-10));persist();
    };
}
new ResizeObserver(sizePanes).observe($('shell'));
