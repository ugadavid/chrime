const args = new URLSearchParams(location.hash.slice(1));
const folder = (id,parent,name,icon,color) => ({id,parent,name,icon,color,date:'2026-12-04',note:''});
const resource = (id,name,folders,tag) => ({id,name,folders,tags:[tag],date:'2026-12-04',profile:'Atelier',url:'https://example.org/'+id,icon:'↗',note:''});
db = {
 folders:[folder('second','root','SecondOne','🧰','#d9a14b'),folder('sous','second','SousSecond','✦','#2ba98d'),folder('archives','second','Archives','📁','#987bd1'),folder('first','root','FirstDossiers','📁','#6eabe4')],
 links:[resource('test','LienDeTest',['sous'],'Essai'),resource('partage','Paramétrouilles',['sous','archives','first'],'Réglages'),resource('long','GitHub | Plugins Chrome et documentation des paramètres avancés',['archives'],'Lecture')],
 sources:[],pins:['f:second'],recent:[],trash:[]
};
const baseGraph = graph;
graph = function() {
 if(loc!=='second') return baseGraph();
 const template=document.createElement('template');
 template.innerHTML=baseGraph();
 const layer=template.content.querySelector('#graphLayer');
 const node=(key,x,y,width,lines,color)=>{
   const title=key.startsWith('f:')?F(key.slice(2)).name:R(key.slice(2)).name;
   return '<g data-node="'+key+'"><title>'+E(title)+'</title><rect x="'+x+'" y="'+(y-32)+'" width="'+width+'" height="64" rx="11" fill="var(--paper)" stroke="'+color+'" stroke-width="2"/><text text-anchor="middle" fill="var(--ink)" font-size="16">'+lines.map((line,i)=>'<tspan x="'+(x+width/2)+'" y="'+(y+5+(i-(lines.length-1)/2)*18)+'">'+E(line)+'</tspan>').join('')+'</text></g>';
 };
 const edge=(a,b,c,d,association)=>'<path d="M '+a+' '+b+' C '+(a+c)/2+' '+b+' '+(a+c)/2+' '+d+' '+c+' '+d+'" fill="none" stroke="'+(association?'#6398ae':'var(--ink)')+'" stroke-width="2" '+(association?'stroke-dasharray="7 5"':'')+'/>';
 layer.innerHTML=edge(165,260,270,150,false)+edge(165,260,270,370,false)+edge(440,150,552,80,true)+edge(440,150,552,260,true)+edge(440,370,552,260,true)+edge(440,370,552,450,true)
 +node('f:second',10,260,155,['SecondOne'],F('second').color)+node('f:sous',270,150,170,['SousSecond'],F('sous').color)+node('f:archives',270,370,170,['Archives'],F('archives').color)
 +node('r:test',552,80,335,['LienDeTest'],'#79b3cf')+node('r:partage',552,260,335,['Paramétrouilles','↗ 1 dossier hors du sous-arbre'],'#79b3cf')+node('r:long',552,450,335,['GitHub | Plugins Chrome et','documentation des paramètres avancés'],'#79b3cf');
 template.content.querySelector('p.small').textContent='Trait plein · parenté des dossiers　 Trait discontinu · association à une ressource';
 return template.innerHTML;
};
function studyTree(id) {
 return ordered(kids(id)).map(f=>'<details open><summary>'+E(f.icon)+' '+E(f.name)+'</summary><div class="study-children">'+studyTree(f.id)+ordered(db.links.filter(r=>r.folders.includes(f.id)&&matches(r))).map(r=>row('r',r)).join('')+'</div></details>').join('');
}
function studyList(fs,rs) {
 const record=(type,x,info)=>'<div class="study-record">'+row(type,x)+'<span>'+E(info)+'</span></div>';
 return '<div class="study-record label"><span>Élément</span><span>Classement</span></div>'+fs.map(f=>record('f',f,path(f.parent).join(' / '))).join('')+rs.map(r=>record('r',r,r.folders.map(id=>F(id).name).join(' · '))).join('');
}
document.addEventListener('dblclick',e=>{
 const k=e.target.closest('[data-item],[data-node]');const id=k?.dataset.item||k?.dataset.node;
 if(id?.startsWith('f:'))navigate('mine',id.slice(2));
});
document.body.classList.toggle('dark',args.get('theme')==='sombre');
view=args.get('vue')||'tree';
navigate('mine','second');
select('r','partage');
