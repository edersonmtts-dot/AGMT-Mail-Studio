/* AGMT Studio mail · interface.js
   Comportamento da interface: menu agrupado, busca global (Ctrl+K), gaveta no celular,
   retorno de foco em diálogos e ajustes de layout. Os estilos ficam no index.html.
   Carregue DEPOIS do script principal (e de descartar.js/importar.js). */
(()=>{
'use strict';
if(typeof go!=='function'||typeof renderMenu!=='function'||typeof api!=='function'||typeof report!=='function'||typeof collapse!=='function'||typeof el!=='function'||typeof icon!=='function'||typeof $!=='function'||typeof menu==='undefined'){console.warn('interface.js: painel não encontrado');return}

const fold=t=>String(t??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const frame=$('#frame'),pg=$('#pgGeneric'),collapseBtn=$('#collapse');
const MOBILE=()=>matchMedia('(max-width:860px)').matches;

/* diálogos: devolvem o foco ao elemento que os abriu */
const showModal=HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal=function(){
  const opener=document.activeElement;
  this.addEventListener('close',()=>{if(opener&&opener.isConnected&&opener!==document.body)opener.focus({preventScroll:true})},{once:true});
  return showModal.apply(this,arguments)};

/* menu agrupado (usa os itens existentes de `menu`; itens novos caem em "Outros") */
const GROUPS=[['Visão geral',['Painel']],['Operação',['Campanhas','Templates','Público']],['Resultados',['Análises']],['Plataforma',['Configurações','Integrações']],['Em breve',['Automações','Formulários']]];
const ICO=new Map(menu);
const NAV=()=>{const listed=new Set(GROUPS.flatMap(g=>g[1])),g=GROUPS.map(([t,xs])=>[t,xs.filter(n=>ICO.has(n))]),rest=[...ICO.keys()].filter(n=>!listed.has(n));if(rest.length)g.splice(4,0,['Outros',rest]);return g.filter(x=>x[1].length)};
renderMenu=function(){
  const m=$('#menu');m.replaceChildren();
  NAV().forEach(([title,items],gi)=>{
    const sec=el('div','mgroup'),head=el('div','mhead',title);head.id='mg'+gi;
    sec.setAttribute('role','group');sec.setAttribute('aria-labelledby',head.id);sec.append(head);
    for(const name of items){
      const soon=title==='Em breve',b=el('button','mi');b.type='button';b.innerHTML=icon(ICO.get(name));b.append(el('span','lbl',name));
      if(soon)b.append(el('span','soon','Em breve'));
      b.title=name;b.setAttribute('aria-label',name+(soon?' (em breve)':''));
      if(name===page)b.setAttribute('aria-current','page');
      b.onclick=()=>{go(name);if(MOBILE())closeDrawer()};sec.append(b)}
    m.append(sec)})};

/* gaveta (celular) e recolhimento (desktop) */
const scrim=el('div','scrim');scrim.hidden=true;frame.append(scrim);
function closeDrawer(){frame.classList.remove('drawer');scrim.hidden=true;collapseBtn.setAttribute('aria-expanded','false')}
scrim.onclick=closeDrawer;
const collapseBase=collapse;
collapseBtn.onclick=()=>{
  if(MOBILE()){const open=frame.classList.toggle('drawer');scrim.hidden=!open;collapseBtn.setAttribute('aria-expanded',String(open));return}
  collapseBase();try{localStorage.setItem('agmt-nav-collapsed',frame.classList.contains('collapsed')?'1':'0')}catch(_){}};
try{if(!MOBILE()&&localStorage.getItem('agmt-nav-collapsed')==='1'&&!frame.classList.contains('collapsed'))collapseBase()}catch(_){}
addEventListener('resize',()=>{if(!MOBILE()&&frame.classList.contains('drawer'))closeDrawer()});

/* altura útil das colunas laterais do editor */
const work=$('.work');
if(work&&'ResizeObserver' in window)new ResizeObserver(()=>work.style.setProperty('--work-h',work.clientHeight+'px')).observe(work);

/* páginas geradas por JS: título + ações agrupadas (idempotente) */
let busy=false;
function decorate(){
  if(busy||pg.hidden)return;busy=true;
  try{
    const h1=[...pg.children].find(x=>x.tagName==='H1');
    if(h1&&!h1.closest('.pagehead')){const head=el('div','pagehead'),acts=el('div','acts');h1.before(head);head.append(h1,acts)}
    let run=null;
    for(const c of [...pg.children]){
      const bare=(c.tagName==='BUTTON'||c.tagName==='A')&&c.classList.contains('btn');
      if(bare){if(!run){run=el('div','toolbar');c.before(run)}run.append(c)}else run=null}
  }finally{busy=false}}
new MutationObserver(decorate).observe(pg,{childList:true});

/* busca global: página, campanha, template e contato */
const srch=$('#search');
let pal,inp,list,foot,opts=[],active=0,token=0,cache=null,cacheAt=0;
const hooks=()=>window.AGMT||{};
async function sources(){
  if(cache&&Date.now()-cacheAt<60000)return cache;
  const get=async p=>{try{const r=await api(p);return Array.isArray(r)?r:(r.items||[])}catch(_){return null}};
  const [c,t,k]=await Promise.all([get('history?offset=0'),get('workspace/template'),get('contacts')]);
  cache={c,t,k};cacheAt=Date.now();return cache}
function build(){
  pal=el('dialog');pal.id='navPalette';pal.setAttribute('aria-label','Busca global');
  inp=el('input');inp.setAttribute('role','combobox');inp.setAttribute('aria-expanded','true');inp.setAttribute('aria-controls','navList');inp.setAttribute('aria-label','Buscar páginas, campanhas, templates e contatos');inp.placeholder='Buscar páginas, campanhas, templates e contatos';inp.autocomplete='off';
  list=el('div');list.id='navList';list.setAttribute('role','listbox');
  foot=el('div');foot.id='navFoot';foot.textContent='↑ ↓ navegar · Enter abrir · Esc fechar';
  pal.append(inp,list,foot);document.body.append(pal);
  inp.oninput=()=>draw(inp.value);
  inp.onkeydown=e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(opts.length){active=(active+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length;mark()}}
    else if(e.key==='Enter'){e.preventDefault();pick(active)}}}
function mark(){
  const os=[...list.querySelectorAll('[role=option]')];
  os.forEach((o,i)=>o.setAttribute('aria-selected',String(i===active)));
  const o=os[active];if(o){inp.setAttribute('aria-activedescendant',o.id);o.scrollIntoView({block:'nearest'})}}
function pick(i){const o=opts[i];if(!o)return;pal.close();o.fn()}
async function draw(q){
  const my=++token,n=fold(q.trim()),groups=[];opts=[];
  groups.push(['Páginas',NAV().flatMap(g=>g[1]).filter(p=>!n||fold(p).includes(n)).map(p=>({label:p,sub:'Página',fn:()=>go(p)}))]);
  if(n){
    list.replaceChildren(el('div','gh','Buscando…'));
    const s=await sources();if(my!==token)return;
    const hit=(...x)=>fold(x.join(' ')).includes(n);
    groups.push(['Campanhas',(s.c||[]).filter(c=>hit(c.name,c.subject)).slice(0,8).map(c=>({label:c.name||c.subject||'Sem nome',sub:'Campanha',fn:()=>hooks().openReport?hooks().openReport(c.id):report(c.id)}))]);
    groups.push(['Templates',(s.t||[]).filter(t=>hit(t.name,t.subject)).slice(0,8).map(t=>({label:t.name||t.subject||'Sem título',sub:'Template',fn:()=>openSavedHtml(t)}))]);
    groups.push(['Contatos',(s.k||[]).filter(c=>hit(c.Nome,c.Email,c.Empresa)).slice(0,8).map(c=>({label:c.Nome||c.Email,sub:c.Email,fn:()=>hooks().editorContact?hooks().editorContact(c):go('Público')}))]);
    const miss=[['campanhas',s.c],['templates',s.t],['contatos',s.k]].filter(x=>x[1]===null).map(x=>x[0]);
    foot.textContent=(miss.length?'Sem resposta de: '+miss.join(', ')+'. ':'')+'↑ ↓ navegar · Enter abrir · Esc fechar'}
  list.replaceChildren();let idx=0;
  for(const [g,items] of groups){
    if(!items.length)continue;list.append(el('div','gh',g));
    for(const it of items){
      const o=el('div');o.setAttribute('role','option');o.id='navopt'+idx;o.append(el('span',null,it.label),el('small',null,it.sub));
      const k=idx++;o.onclick=()=>pick(k);o.onmousemove=()=>{if(active!==k){active=k;mark()}};list.append(o);opts.push(it)}}
  if(!opts.length)list.append(el('div','gh','Nenhum resultado para esta busca.'));
  active=0;mark()}
function openPalette(q=''){if(!pal)build();if(!pal.open)pal.showModal();inp.value=q;draw(q);inp.focus()}
srch.addEventListener('click',()=>openPalette(srch.value));
srch.addEventListener('input',()=>{const v=srch.value;srch.value='';openPalette(v)});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    const t=e.target;if(t instanceof Element&&t.closest('.edit,[contenteditable="true"],#rtbar'))return;
    if(frame.hidden)return;e.preventDefault();openPalette()}
  if(e.key==='Escape'&&frame.classList.contains('drawer'))closeDrawer();
  if(e.key==='Escape'&&!$('#pop').hidden){$('#pop').hidden=true;$('#bell').setAttribute('aria-expanded','false');$('#bell').focus()}});

if(!frame.hidden)renderMenu();
})();
