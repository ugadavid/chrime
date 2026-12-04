let visibleIconKeys=new Map();
function siteGlyph(id,fallback){
    const hash=visibleIconKeys.get(String(id));
    if(!hash)return E(fallback);
    return '<span class="site-glyph"><span aria-hidden="true">'+E(fallback)+'</span><img loading="lazy" draggable="false" alt="" src="/icons/'+hash+'"></span>';
}
const siteStyles=document.createElement('style');
siteStyles.textContent='.site-glyph{position:relative;display:inline-block}.site-glyph>span{visibility:hidden}.site-glyph img{position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%;width:1em;height:1em;object-fit:contain}';
document.head.append(siteStyles);
icon=function(r){
    const id=r.resource??r.id;
    const label=visibleIconKeys.has(String(id))?'Icône locale du site':'Lien';
    return '<span class="favico" title="'+label+'">'+siteGlyph(id,r.icon||'↗')+'</span>';
};
const beforeIcons=render;
render=function(){
    beforeIcons();
    if(!focus?.startsWith('r:')||real.focus||importedScope())return;
    const resource=R(focus.slice(2));
    if(!resource)return;
    const title=$('detail').querySelector('h2');
    if(title&&resource.siteIcon)title.innerHTML=siteGlyph(resource.id,'🔗')+' '+E(resource.name);
    function command(caption,remove){
        const button=document.createElement('button');
        button.className='panelbtn';button.textContent=caption;
        button.onclick=()=>send('manualIcon',{id:Number(resource.id),remove});
        $('detail').append(button);
    }
    command('Choisir une icône locale…',false);
    if(resource.manualIcon)command('Retirer mon icône',true);
};
