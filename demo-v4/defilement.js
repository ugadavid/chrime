const paneStyle=document.createElement('style');
paneStyle.textContent=`
html,body{height:100%;margin:0}
body{display:flex;flex-direction:column;overflow:hidden}
body>.menubar,body>header,body>.favorites,body>footer{flex:none}
body>.shell{flex:1;min-height:0;grid-template-rows:minmax(0,1fr)}
.shell main,.shell aside,.shell article{display:flex;flex-direction:column;min-height:0;min-width:0;overflow:hidden}
.shell .panel-top,main>.central-head,main>.central-context,main>#bulk{flex:none}
#content,#leftFull,#rightFull,#leftRail,#rightRail{min-height:0;overflow:auto;overscroll-behavior:contain}
#content{flex:1}
#content:has(>.split){overflow:hidden}
#content>.split{height:100%;min-height:0;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:minmax(0,1fr)}
#content>.split>section{min-height:0;overflow:auto;overscroll-behavior:contain}
.central-head,.central-context,#bulk{min-width:0}
.central-context{max-height:4.5em;overflow:auto}
.menu{max-height:90vh;overflow:auto}
`;
document.head.append(paneStyle);

// Ranger rebuilds both section elements on each render. Keep their offsets
// alongside the stable side panes, after all view adapters have rendered.
const renderPanes=render;
let displayedContext;
render=function(){
    const context=JSON.stringify([scope,loc,view,real.at,q,filter,sort]);
    const selectors=['#leftFull','#rightFull','#content','.split>section:first-child','.split>section:nth-child(2)'];
    const offsets=selectors.map(s=>document.querySelector(s)?.scrollTop||0);
    renderPanes();
    selectors.forEach((s,i)=>{
        const el=document.querySelector(s);
        if(el)el.scrollTop=i<2||context===displayedContext?offsets[i]:0;
    });
    displayedContext=context;
};
