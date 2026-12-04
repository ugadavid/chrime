from pathlib import Path

here = Path(__file__).resolve().parent
surface = (here.parent / 'chrime-v4.html').read_text(encoding='utf-8')
surface = surface.replace('chrime-demo-', 'chrime-etude-hors-produit-')
surface = surface.replace("out=fullTree(loc)+links()", "out=studyTree(loc)+links()")
surface = surface.replace("else if(view==='tiles')out=", "else if(view==='list'&&scope==='mine')out=studyList(fs,rs);\nelse if(view==='tiles')out=")
css = """
<style>
#content details { margin:10px 0; }
#content summary { cursor:pointer; padding:9px; font-weight:bold; }
.study-children { margin-left:36px; padding-left:12px; border-left:2px solid var(--line); }
.study-record { display:grid; grid-template-columns:minmax(0, 2fr) minmax(120px,1fr); gap:12px; align-items:center; border-bottom:1px solid var(--line); }
.study-record .row { min-width:0; }
.study-record > span { padding:8px; }
</style>
"""
surface = surface.replace('</head>',css+'</head>')
script = (here / 'etude.js').read_text(encoding='utf-8')
surface = surface.replace('</script></body>',script+'\n</script></body>')
surface = "\n".join(line.rstrip() for line in surface.splitlines()) + "\n"
surface = surface.replace("function studyTree(id)", """const renderStudy = render;
render = function(){
 renderStudy();
 if(focus==='r:partage' && loc==='second') {
 const button=document.createElement('button');
 button.className='panelbtn';
 button.textContent='↗ FirstDossiers · hors du sous-arbre';
 button.onclick=()=>navigate('mine','first');
 $('detail').append(button);
 }
};
function studyTree(id)""")
(here / 'enveloppe-v4.html').write_text(surface,encoding='utf-8')
