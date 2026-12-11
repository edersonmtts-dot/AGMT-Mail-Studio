/* AGMT Studio mail · interface.js
   Comportamento da interface: menu agrupado, busca global (Ctrl+K), gaveta no celular,
   retorno de foco em diálogos, escolha de modelo na página (sem modal) e cards com pré-visualização.
   Os estilos ficam no index.html. Carregue DEPOIS do script principal, de descartar.js e de importar.js. */
(()=>{
'use strict';
if(typeof go!=='function'||typeof renderMenu!=='function'||typeof api!=='function'||typeof report!=='function'||typeof collapse!=='function'||typeof el!=='function'||typeof icon!=='function'||typeof $!=='function'||typeof menu==='undefined'||typeof library!=='function'||typeof dashboard!=='function'||typeof startCampaign!=='function'){console.warn('interface.js: painel não encontrado');return}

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
const scrim=el('div','scrim');scrim.hidden=true;document.body.append(scrim);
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

/* páginas geradas por JS: botões soltos viram uma barra de ações (idempotente) */
let busy=false;
function decorate(){
  if(busy||pg.hidden)return;busy=true;
  try{
    let run=null;
    for(const c of [...pg.children]){
      const bare=(c.tagName==='BUTTON'||c.tagName==='A')&&c.classList.contains('btn');
      if(bare){if(!run){run=el('div','toolbar');c.before(run)}run.append(c)}else run=null}
  }finally{busy=false}}
new MutationObserver(decorate).observe(pg,{childList:true});

/* ---------- Galeria de modelos: cards com pré-visualização do layout ---------- */
const THUMB_W=640;
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
function emailPreview(state){
  const keep=S;
  try{S={subject:'',pre:'',bg:'#FFFFFF',tpl:'blank',logoUrl:'',shell:true,blocks:[],...state};
    if(!Array.isArray(S.blocks)||!S.blocks.every(b=>b&&TYPES[b.type]))S.blocks=[];
    return emailHtml(true)}catch(_){return ''}finally{S=keep}}
const scaleOf=(th,f)=>{const w=th.clientWidth;if(w)f.style.transform='scale('+(w/THUMB_W)+')'};
const ro='ResizeObserver' in window?new ResizeObserver(es=>{for(const e of es){const f=e.target.querySelector('iframe');if(f)scaleOf(e.target,f)}}):null;
const queue=[];let running=0;
function pump(){while(running<2&&queue.length){running++;queue.shift()().finally(()=>{running--;pump()})}}
const io='IntersectionObserver' in window?new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){io.unobserve(e.target);e.target._go&&e.target._go()}},{rootMargin:'240px'}):null;
function thumb(html,label,loader){
  const b=el('button','tthumb');b.type='button';b.setAttribute('aria-label',label);
  const put=h=>{b.querySelector('.nop')?.remove();b.querySelector('iframe')?.remove();
    const f=document.createElement('iframe');f.setAttribute('sandbox','');f.setAttribute('tabindex','-1');f.setAttribute('aria-hidden','true');f.setAttribute('referrerpolicy','no-referrer');f.title='';f.srcdoc=h;b.prepend(f);scaleOf(b,f)};
  if(html)put(html);
  else{const note=el('span','nop','Carregando pré-visualização…');b.append(note);
    b._go=()=>{queue.push(async()=>{try{const h=await loader();if(h)put(h);else note.textContent='Sem pré-visualização'}catch(_){note.textContent='Sem pré-visualização'}});pump()};
    io?io.observe(b):b._go()}
  ro&&ro.observe(b);return b}
function tcard({title,subs=[],th,badge,actions=[]}){
  const c=el('article','tcard');if(badge)th.append(el('span','tbadge '+(badge[1]||''),badge[0]));c.append(th);
  const m=el('div','tmeta');m.append(el('b',null,title));for(const s of subs)m.append(el('small',null,s||'\u00a0'));m.title=title;c.append(m);
  if(actions.length){const a=el('div','tacts');for(const [label,fn,kind] of actions){const bt=action(label,fn,kind==='primary');if(kind==='danger')bt.classList.add('danger');a.append(bt)}c.append(a)}
  return c}
const ask=o=>window.AGMT_UI&&AGMT_UI.discard?AGMT_UI.discard(o):(confirm('Descartar '+o.what+'?')?(async()=>{await o.run();toast(o.msg||'Item descartado.');if(o.after)await o.after()})():false);
const localDraftState=()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'null');return o&&Array.isArray(o.blocks)&&o.blocks.length&&o.blocks.every(b=>b&&TYPES[b.type])?o:null}catch(_){return null}};
const dropLocal=()=>ask({what:'o rascunho deste navegador',detail:'Remove a cópia guardada neste navegador. Cópias no servidor não são afetadas.',run:async()=>{localStorage.removeItem(KEY)},after:()=>go(page),msg:'Rascunho local descartado.'});
const campHtml=new Map();
const campLoader=id=>()=>{if(!campHtml.has(id))campHtml.set(id,api('campaigns/'+id).then(d=>(d.template&&d.template.html)||'').catch(e=>{campHtml.delete(id);throw e}));return campHtml.get(id)};
const savedItem=(x,kind,label)=>({title:x.name||x.subject||'Sem título',subs:[x.subject||'',x.updated?fmtDate(x.updated):''].filter(Boolean),html:x.html||'',x,kind,label,
  del:()=>ask({what:label+' “'+(x.name||x.subject||'sem título')+'”',detail:'O arquivo é removido do servidor e não pode ser recuperado.',run:()=>api('workspace/'+kind+'/'+x.id,null,'DELETE'),after:()=>go(page),msg:cap1(label)+' descartado.'})});

/* etapa 1 da campanha: tudo na página, sem modal */
let pickQ='',pickSrv=null;
function pickItems(){
  const it=[];
  for(const [k,v] of Object.entries(TEMPLATES)){if(k==='blank')continue;
    it.push({cat:'agmt',title:v[0],subs:['Modelo AGMT'],html:emailPreview({tpl:k,blocks:v[1]()}),use:()=>startCampaign({tpl:k,blocks:v[1]()},false)})}
  const ld=localDraftState();
  if(ld)it.push({cat:'local',title:ld.subject||'Rascunho sem assunto',subs:[ld.blocks.length+' blocos · neste navegador'],html:emailPreview(ld),use:()=>startCampaign({...ld,logoUrl:''},false),del:dropLocal});
  if(pickSrv){
    for(const x of pickSrv.ts){const s=savedItem(x,'template','template');it.push({cat:'saved',...s,use:()=>openSavedHtml(x)})}
    for(const x of pickSrv.ds){const s=savedItem(x,'draft','rascunho');it.push({cat:'drafts',...s,use:()=>openSavedHtml(x)})}}
  return it}
function importPanel(box){
  box.replaceChildren(el('h2',null,'Importar HTML'),el('p','sub','O HTML é higienizado (scripts, formulários e eventos removidos), o CSS é aplicado inline e o conteúdo vira blocos editáveis.'));
  const f=el('input','fld');f.type='file';f.accept='.html,.htm,text/html';f.setAttribute('aria-label','Arquivo HTML');
  const ta=el('textarea','fld');ta.placeholder='Ou cole aqui o código HTML completo do e-mail…';ta.setAttribute('aria-label','Código HTML');
  const lb=el('label','chk'),cb=el('input');cb.type='checkbox';lb.append(cb,document.createTextNode(' Adicionar logo e rodapé padrão AGMT (deixe desmarcado se o HTML já tem cabeçalho e rodapé)'));
  const res=el('div');
  f.onchange=async()=>{const x=f.files[0];if(!x)return;try{if(x.size>250000)throw Error('O arquivo tem mais de 250 KB.');ta.value=await readFileText(x)}catch(e){toast(e.message,true)}};
  box.append(f,ta,lb,action('Analisar HTML',async()=>{const r=importHtml(ta.value,{shell:cb.checked});staged=r;stage(r,res)},true),res);
  if(staged)stage(staged,res)}
function renderPick(refetch=true){
  const root=$('#pickRoot');if(!root)return;
  const items=pickItems(),CATS=[['all','Todos os modelos'],['agmt','Modelos AGMT'],['saved','Templates salvos'],['drafts','Rascunhos no servidor'],['local','Rascunho do navegador'],['import','Importar HTML']];
  if(!CATS.some(c=>c[0]===pickTab))pickTab='all';
  const wrap=el('div','pick'),side=el('aside','pickside'),main=el('div','pickmain');
  const q=el('input','fld');q.type='search';q.placeholder='Pesquisar modelos';q.setAttribute('aria-label','Pesquisar modelos');q.value=pickQ;q.autocomplete='off';
  const cats=el('div','pickcats');cats.setAttribute('role','group');cats.setAttribute('aria-label','Categorias de modelos');
  const grid=el('div','tplgrid');
  const count=c=>c==='import'?'':String(c==='all'?items.length:items.filter(i=>i.cat===c).length);
  for(const [c,l] of CATS){const b=el('button','pickcat');b.type='button';b.setAttribute('aria-pressed',String(pickTab===c));b.append(el('span',null,l));if(c!=='import')b.append(el('small',null,count(c)));b.onclick=()=>{pickTab=c;staged=c==='import'?staged:null;renderPick(false)};cats.append(b)}
  side.append(q,cats);
  const sb=el('div','startbar');sb.append(el('span',null,'Comece do zero e crie em uma tela em branco'),action('Começar do zero',async()=>{startCampaign({tpl:'blank',blocks:[]},false)},true));
  const draw=()=>{grid.replaceChildren();const n=fold(pickQ.trim());
    const list=items.filter(i=>(pickTab==='all'||i.cat===pickTab)&&(!n||fold(i.title+' '+(i.subs||[]).join(' ')).includes(n)));
    if(!list.length){grid.replaceChildren(el('p','tempty',pickSrv||pickTab==='agmt'||pickTab==='local'?'Nenhum modelo encontrado.':'Carregando modelos salvos…'));return}
    for(const i of list){const th=thumb(i.html,'Usar modelo '+i.title);th.onclick=()=>i.use();
      const acts=[['Usar modelo',async()=>i.use(),'primary']];if(i.del)acts.push(['Descartar',async()=>i.del(),'danger']);
      grid.append(tcard({title:i.title,subs:i.subs,th,actions:acts}))}};
  q.oninput=()=>{pickQ=q.value;if(pickTab!=='import')draw()};
  if(pickTab==='import'){const box=el('div','impbox');importPanel(box);main.append(box)}else{main.append(sb,grid);draw()}
  wrap.append(side,main);root.replaceChildren(wrap);
  if(refetch)Promise.all([api('workspace/template'),api('workspace/draft')]).then(([ts,ds])=>{const nv={ts,ds},same=pickSrv&&JSON.stringify(pickSrv)===JSON.stringify(nv);pickSrv=nv;if(!same&&!$('#pgPick').hidden)renderPick(false)}).catch(()=>{if(!pickSrv){pickSrv={ts:[],ds:[]};if(!$('#pgPick').hidden)renderPick(false)}})}
window.renderPick=renderPick;

/* Templates e rascunhos: grade de cards com pré-visualização */
function section(title,sub,cards,extra){
  const s=el('section','tsec'),hd=el('header'),t=el('div');t.append(el('h2',null,title));if(sub)t.append(el('p',null,sub));hd.append(t);if(extra)hd.append(extra);s.append(hd);
  const g=el('div','tplgrid');if(cards.length)g.append(...cards);else g.append(el('p','tempty','Nenhum item.'));s.append(g);return s}
const bulkBtn=(rows,kind,plural)=>{if(rows.length<2)return null;const b=action('Descartar todos ('+rows.length+')',async()=>ask({what:'todos os '+plural,detail:'Serão removidos '+rows.length+' itens do servidor. Esta ação não pode ser desfeita.',run:async()=>{for(const x of rows)await api('workspace/'+kind+'/'+x.id,null,'DELETE')},after:()=>go(page),msg:rows.length+' '+plural+' descartados.'}));b.classList.add('danger');return b};
library=async function(p,run){
  const [ts,ds]=await Promise.all([api('workspace/template'),api('workspace/draft')]);if(run!==pageRun)return;
  p.replaceChildren(el('h1',null,'Templates e rascunhos'));
  const agmt=Object.entries(TEMPLATES).map(([k,v])=>{const th=thumb(emailPreview({tpl:k,blocks:v[1]()}),'Usar modelo '+v[0]),use=()=>startCampaign({tpl:k,blocks:v[1]()},true);th.onclick=use;return tcard({title:v[0],subs:['Modelo do editor'],th,actions:[['Usar modelo',async()=>use(),'primary']]})});
  p.append(section('Modelos do editor','Fornecidos pela plataforma; abrem no construtor de blocos e não podem ser descartados.',agmt));
  const ld=localDraftState();
  p.append(section('Rascunho deste navegador','Guardado só neste navegador, enquanto você edita.',ld?[(()=>{const th=thumb(emailPreview(ld),'Abrir rascunho local'),use=()=>startCampaign({...ld,logoUrl:''},false);th.onclick=use;return tcard({title:ld.subject||'Rascunho sem assunto',subs:[ld.blocks.length+' blocos'],th,actions:[['Abrir no editor',async()=>use(),'primary'],['Descartar',async()=>dropLocal(),'danger']]})})()]:[]));
  for(const [title,sub,rows,kind,label,plural] of [['Templates salvos no servidor','Reutilizáveis em novas campanhas.',ts,'template','template','templates'],['Rascunhos no servidor','Cópias salvas com "Salvar rascunho".',ds,'draft','rascunho','rascunhos']]){
    const cards=rows.map(x=>{const s=savedItem(x,kind,label),th=thumb(s.html,'Abrir '+s.title+' no editor');th.onclick=()=>openSavedHtml(x);
      return tcard({title:s.title,subs:s.subs,th,actions:[['Abrir no editor',async()=>openSavedHtml(x),'primary'],['Baixar HTML',async()=>downloadHtml(x.html||'',(x.name||'modelo')+'.html')],['Descartar',async()=>s.del(),'danger']]})});
    p.append(section(title,sub,cards,bulkBtn(rows,kind,plural)))}};

/* Últimas campanhas (Painel e Análises): cards com pré-visualização da mensagem enviada */
const DONE=['completed','cancelled'];
const dash1=dashboard;
dashboard=async function(p,run){
  await dash1(p,run);if(run!==pageRun)return;
  const g=p.querySelector(':scope > .cards');if(!g)return;
  let rows;try{rows=await api('campaigns')}catch(_){return}if(run!==pageRun)return;
  const vis=rows.filter(x=>all||x.counts?.accepted),grid=el('div','tplgrid');
  const tone={completed:'ok',running:'ok',scheduled:'warn',paused:'warn',needs_review:'warn',cancelled:'off'};
  for(const r of vis){
    const th=thumb('', 'Abrir relatório de '+(r.name||'campanha'),campLoader(r.id));th.onclick=()=>report(r.id);
    const acts=[['Ver relatório',async()=>report(r.id),'primary']];
    if(DONE.includes(r.status))acts.push(['Descartar',async()=>ask({what:'campanha “'+(r.name||'sem nome')+'”',detail:'Remove o relatório e o CSV desta campanha. Os limites diários continuam contando as tentativas já feitas.',run:()=>api('campaigns/'+r.id,null,'DELETE'),after:()=>go(page),msg:'Campanha descartada.'}),'danger']);
    grid.append(tcard({title:r.name||'Sem nome',subs:[r.subject||'',fmtDate(r.scheduled_at||r.finished||r.created)+' · '+(r.counts?.accepted||0)+' aceitos SMTP'],th,badge:[st(r.status),tone[r.status]||''],actions:acts}))}
  if(!vis.length){g.replaceChildren(card('Nenhuma campanha nesta visão','Use "Mostrar todas" para ver agendamentos e pendências.'));return}
  g.replaceWith(grid)};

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
