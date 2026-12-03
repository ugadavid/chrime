'use strict';
const $ = id => document.getElementById(id);
const send = (cmd, fields = {}) => chrome.webview.postMessage({cmd, ...fields});
const sections = ['Mon univers', 'Sources Chrome', 'Ranger'];
let section = sections[0], sources = [], entries = [], current, selected;
let prefs = {l:false, r:false, dark:false, size:17};
const expanded = new Set();

function make(tag, label, cls) {
  const el = document.createElement(tag);
  if (label != null) el.textContent = label;
  if (cls) el.className = cls;
  return el;
}
function button(label, fn, cls) {
  const el = make('button', label, cls);
  el.type = 'button';
  el.onclick = fn;
  return el;
}
function unavailable(el) {
  el.disabled = true;
  el.title = 'Disponible dans un prochain jalon';
}
for (const id of ['backup','restore','undo','redo','newFolder','newLink','search','viewSelect','sort','profileFilter','notes','selectAll']) unavailable($(id));
$('viewSelect').value = 'tree';
$('search').placeholder = 'Recherche à venir…';
$('favoritesBar').textContent = '★  Favoris de Chrime · Aucun favori';
$('status').setAttribute('role','status');
function applyPrefs(save) {
  for (const [side, folded] of [['left',prefs.l],['right',prefs.r]]) {
    $('shell').classList.toggle(side+'-fold', folded);
    $(side+'Full').classList.toggle('hidden', folded);
    $(side+'Rail').classList.toggle('hidden', !folded);
    const toggle = $(side+'Toggle');
    toggle.textContent = (side==='left') !== folded ? '‹' : '›';
    toggle.title = (folded?'Déployer':'Replier')+' le volet '+(side==='left'?'gauche':'droit');
    toggle.setAttribute('aria-label',toggle.title);
    toggle.setAttribute('aria-expanded',String(!folded));
  }
  document.body.classList.toggle('dark',prefs.dark);
  document.body.style.setProperty('--size',prefs.size+'px');
  $('size').value = prefs.size;
  $('sizeLabel').textContent = prefs.size+' px';
  $('theme').setAttribute('aria-pressed',String(prefs.dark));
  if (save) send('prefs', prefs);
}
$('leftToggle').onclick = () => { prefs.l=!prefs.l; applyPrefs(true); };
$('rightToggle').onclick = () => { prefs.r=!prefs.r; applyPrefs(true); };
$('theme').onclick = () => { prefs.dark=!prefs.dark; applyPrefs(true); };
$('size').oninput = () => { prefs.size=Number($('size').value); applyPrefs(false); };
$('size').onchange = () => applyPrefs(true);

function switchSection(name) { section=name; selected=null; render(); }
for (const name of sections) $('scopes').append(button(name,()=>switchSection(name)));
function showSource(id) {
  current=id; section=sections[1]; selected=null; render();
}
function date(seconds) {
  return seconds==null?'Inconnue':new Date(seconds*1000).toLocaleString('fr-FR');
}
function detail() {
  const box=$('detail');
  box.replaceChildren();
  if (!selected) { box.textContent='Sélectionnez un dossier ou un lien pour lire sa fiche.'; return; }
  const source=sources.find(s=>s.id===current);
  const title=make('h2',selected.title || '(Sans titre)');
  const info=make('section');
  title.id='fiche'; info.id='infos';
  title.tabIndex=-1; info.tabIndex=-1;
  box.append(title);
  if (selected.url) box.append(make('p',selected.url));
  info.append(make('h3','Dates et provenance'),make('p','Source · '+source.name),
    make('p','Profil fourni · '+(source.profile || 'Non renseigné')),
    make('p','Ajout · '+date(selected.added)),make('p','Modification · '+date(selected.modified)),
    make('p','Import · '+new Date(source.imported).toLocaleString('fr-FR')));
  box.append(info);
}
for (const b of $('rightRail').querySelectorAll('button')) {
  if (b.dataset.detailPart==='commentaire') unavailable(b);
  else b.onclick=()=>{prefs.r=false; applyPrefs(true); ($(b.dataset.detailPart) || $('rightToggle')).focus();};
}
function render() {
  for (const b of $('scopes').children) b.classList.toggle('active',b.textContent===section);
  $('sideTitle').textContent=section;
  $('heading').textContent=section;
  $('tree').replaceChildren(); $('quick').replaceChildren(); $('leftRail').replaceChildren(); $('content').replaceChildren();
  $('crumb').textContent=''; $('subtitle').textContent='';
  const shortcut=button('⇩',()=>send('choose'),'rail-btn');
  shortcut.title='Importer des favoris'; shortcut.setAttribute('aria-label',shortcut.title);
  $('leftRail').append(shortcut);
  $('quick').append(button('⇩ Importer des favoris…',()=>send('choose'),'panelbtn'));
  if (section===sections[1]) {
    for (const source of sources) {
      const row=button('▤ '+source.name,()=>showSource(source.id),'panelbtn');
      row.classList.toggle('active',source.id===current);
      $('tree').append(row);
      const rail=button('▤',()=>showSource(source.id),'rail-btn');
      rail.title=source.name; rail.setAttribute('aria-label',source.name); $('leftRail').append(rail);
    }
    const source=sources.find(s=>s.id===current);
    if (source) {
      $('heading').textContent=source.name; $('crumb').textContent=section;
      const children=new Map();
      for (const e of entries) if(e.source===current) {
        if(!children.has(e.parent)) children.set(e.parent,[]);
        children.get(e.parent).push(e);
      }
      for (const e of children.get(null) || []) {
        if (e.url) continue;
        const jump=button('📁',()=>{
          selected=e; expanded.add(current+'-'+e.id); render();
          $('entry-'+current+'-'+e.id).focus();
        },'rail-btn');
        jump.title=e.title || '(Sans titre)';
        jump.setAttribute('aria-label','Dossier '+jump.title+' · position '+e.id);
        $('leftRail').append(jump);
      }
      function branch(parent, host) {
        for(const e of children.get(parent) || []) {
          const key=current+'-'+e.id, group=make('div'), row=make('div',null,'nav');
          if(children.has(e.id)) {
            const arrow=button(expanded.has(key)?'▾':'▸',()=>{
              if(expanded.has(key)) expanded.delete(key); else expanded.add(key);
              render(); $('arrow-'+key).focus();
            },'arrow');
            arrow.id='arrow-'+key; arrow.setAttribute('aria-label','Branche '+e.title);
            arrow.setAttribute('aria-expanded',String(expanded.has(key))); row.append(arrow);
          }
          const b=button((e.url?'↗ ':'📁 ')+(e.title || '(Sans titre)'),()=>{
            selected=e; render(); $('entry-'+key).focus();
          },'name');
          b.id='entry-'+key; b.classList.toggle('current',selected===e); row.append(b); group.append(row); host.append(group);
          if(expanded.has(key)) { const sub=make('div'); sub.style.paddingLeft='1em'; group.append(sub); branch(e.id,sub); }
        }
      }
      branch(null,$('content'));
      if (!children.size) $('content').append(make('p','Cette source est vide.','empty'));
    } else $('content').append(make('p','Aucune source. Importez un fichier de favoris depuis le menu Fichier.','empty'));
  } else $('content').append(make('p',section===sections[0]?'Aucun classement personnel. Vos imports sont visibles dans Sources Chrome.':'Le rangement sera disponible dans un prochain jalon.','empty'));
  detail();
}
$('import').onclick=()=>{document.querySelector('.menubar details').open=false; send('choose');};
$('help').onclick=()=>{ $('status').textContent='Fichier → Importer, puis Sources Chrome pour parcourir les données.'; };
function preview(p) {
  $('fields').replaceChildren();
  $('modalTitle').textContent='Aperçu de l’import';
  $('fields').append(make('p',p.folders+' dossier(s) · '+p.links+' lien(s) accepté(s)'));
  for(const w of p.warnings) $('fields').append(make('p',w));
  $('fields').append(make('p',p.sample.join(' · ')));
  const name=make('input'), profile=make('input'), names=make('datalist');
  names.id='names'; name.setAttribute('list','names'); name.id='sourceName'; profile.id='profileName';
  name.required=true; name.maxLength=profile.maxLength=120; name.value=p.name.slice(0,120);
  for (const s of sources) { const opt=make('option'); opt.value=s.name; names.append(opt); }
  const fill=()=>{profile.value=sources.find(s=>s.name===name.value)?.profile || '';};
  name.onchange=fill; fill();
  for(const [caption,field] of [['Nom de la source',name],['Profil source (facultatif)',profile]]) {
    const label=make('label',caption); label.append(field); $('fields').append(label);
  }
  $('fields').append(names,make('p','Choisissez un nom existant pour remplacer son dernier import.'));
  $('dialog').showModal(); name.focus();
}
$('form').onsubmit=e=>{e.preventDefault(); send('import',{name:$('sourceName').value,profile:$('profileName').value});};
$('cancel').onclick=()=>{ send('cancel'); $('dialog').close(); };
$('dialog').oncancel=()=>send('cancel');
chrome.webview.addEventListener('message',({data:{kind,value}})=>{
  if (kind==='state') {
    sources=value.sources; entries=value.entries;
    if(value.prefs) {const p=value.prefs; prefs={l:!!p.l,r:!!p.r,dark:!!p.dark,size:p.size};}
    current=sources.some(s=>s.id===current)?current:sources[0]?.id;
    selected=null; applyPrefs(false); render();
  } else if(kind==='preview') preview(value);
  else if(kind==='done') {
    const name=$('sourceName').value.trim();
    $('dialog').close(); expanded.clear(); showSource(sources.find(s=>s.name===name)?.id);
    $('status').textContent=value;
  } else if(kind==='error') {
    if($('dialog').open) $('fields').append(make('p',value));
    $('status').textContent=value;
  }
});
send('state');
