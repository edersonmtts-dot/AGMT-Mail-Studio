/* AGMT Studio mail · interface.js
   Camada de interface: refinamento visual, UX, branding e responsividade.
   NÃO substitui funções do painel, descartar.js ou importar.js.
   Carregue DEPOIS do script principal e de descartar.js/importar.js. */
(function(){
const css=document.createElement('style');css.id='agmt-interface-css';css.textContent=`
/* =====================================================================
   AGMT Studio mail · interface.js
   Camada de interface: refinamento visual, UX, branding e responsividade.
   NÃO substitui funções do painel, descartar.js ou importar.js.
   ===================================================================== */
:root{
  --agmt-brand:#1C3DD4;
  --agmt-brand-ink:#142B94;
  --agmt-brand-tint:#E9EDFB;
  --agmt-brand-tint-2:#DBE3F8;
  --agmt-brand-line:#D7DEF8;
  --agmt-ink:#111827;
  --agmt-text:#374151;
  --agmt-muted:#6B7280;
  --agmt-line:#E8EAF0;
  --agmt-surface:#F8F9FC;
  --agmt-danger:#D92D20;
  --agmt-radius:14px;
  --agmt-side:264px;
  --agmt-top:64px;
  --agmt-pad:24px;
}
:focus-visible{outline:3px solid rgba(28,61,212,.35)!important;outline-offset:2px}
html{scroll-padding-top:96px;scroll-padding-bottom:24px}
::selection{background:var(--agmt-brand-tint-2);color:var(--agmt-brand-ink)}
/* ---------- estrutura ---------- */
.frame{grid-template-columns:var(--agmt-side) minmax(0,1fr)}
.frame.collapsed{grid-template-columns:80px minmax(0,1fr)}
.side{padding:18px 12px 12px;gap:10px;overflow:hidden}
.brandrow{flex:none;padding:0 6px 6px}
.menu{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;gap:0;scrollbar-width:thin}
.mgroup{display:flex;flex-direction:column;gap:2px;padding:6px 0}
.mgroup+.mgroup{border-top:1px solid var(--agmt-line)}
.mhead{padding:6px 14px 4px;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--agmt-muted)}
.mi{min-height:40px;padding:8px 14px;font-size:14px;gap:12px;border-radius:10px}
.mi .lbl{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mi[aria-current=page]{box-shadow:inset 3px 0 0 var(--agmt-brand)}
.soon{margin-left:auto;font-size:10.5px;padding:2px 7px;border-radius:99px;background:#EEF0F6;color:#6B7280;font-weight:500;white-space:nowrap}
.planbox{flex:none;margin:0;padding:12px 14px}
.planbox h4{margin:0 0 8px;font-size:14px}
.planrow{margin-bottom:4px}.bar{margin-bottom:8px}.planbox p{margin-top:2px;padding-top:8px}
.side-foot{flex:none;margin:0;padding-top:8px;border-top:1px solid var(--agmt-line)}
@media(max-height:840px){.planbox{display:none}}
.collapsed .mhead{display:none}.collapsed .mgroup{padding:4px 0}.collapsed .mi{justify-content:center;padding:8px 0}.collapsed .soon{display:none}
/* ---------- cabeçalho ---------- */
.main{background:#fff;min-width:0}
.top{height:var(--agmt-top);min-height:var(--agmt-top);padding:0 var(--agmt-pad);gap:16px;flex-wrap:nowrap}
.topl{flex:1 1 0;min-width:0}
.crumb{flex:1 1 auto;min-width:0;font-size:18px;font-weight:600;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.top-actions{flex:none;gap:10px}
.search{flex:0 1 320px;width:320px;min-width:0;cursor:text}
.search input{min-width:0;cursor:text}
.userpill{flex:none}
.userpill b{display:block;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#insight{display:none}
#bell{position:relative}
#bell[data-unread]:not([data-unread=""])::after{content:attr(data-unread);position:absolute;top:2px;right:2px;min-width:18px;height:18px;line-height:18px;text-align:center;background:#B4231D;color:#fff;border-radius:99px;font-size:11px;padding:0 4px}
#pop{width:min(360px,92vw);max-height:60vh;overflow:auto;padding:8px;text-align:left}
#pop .nrow{display:flex;gap:8px;align-items:center;justify-content:space-between;width:100%;border:0;background:transparent;padding:10px;min-height:44px;border-radius:10px;text-align:left;font-size:13px}
#pop .nrow:hover{background:#F3F5FB}
#pop .nrow.unread span:first-child{font-weight:600}
/* ---------- páginas ---------- */
.page{padding:24px var(--agmt-pad) 40px}
.pagehead,.hubhead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px 16px;flex-wrap:wrap;margin:0 0 20px}
.pagehead h1,.hubhead h1,.page>h1{margin:0;font-size:24px;line-height:1.25}
.hubhead .sub{margin:2px 0 0;color:var(--agmt-muted)}
.pagehead .acts,.hubhead .acts,.toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.toolbar{margin:4px 0 18px}
.page .btn,.page>.btn,.page .card .btn{margin:0}
.card>.btn{margin:8px 8px 0 0}
.card .toolbar .btn{margin:0}
.page .card{margin:0 0 16px}
.cards .card{margin:0}
.page .banner,.page .stats,.page .chartcard{margin-bottom:20px}
.rowitem{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--agmt-line);border-radius:12px;margin-top:10px}
.rowitem .meta{min-width:0;flex:1 1 220px}
.rowitem .meta b{display:block;font-weight:600;overflow-wrap:anywhere}
.rowitem .acts{display:flex;gap:8px;flex-wrap:wrap}
.sec-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:16px 0 8px}
.badge{display:inline-block;padding:2px 8px;border-radius:99px;font-size:11.5px;background:#EEF0F6;color:#374151;margin-left:6px}
.badge.off{background:#FDECEB;color:#8E1F19}
.btn.danger{color:#B4231D;border-color:#F1C7C4;background:#fff}
.btn.danger:hover{background:#FDECEB}
.btn.danger.solid{background:var(--agmt-danger);border-color:var(--agmt-danger);color:#fff}
.btn.danger.solid:hover{background:#B4231D}
.bc{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 4px;font-size:13px;color:var(--agmt-muted)}
.bc button{border:0;background:transparent;color:var(--agmt-brand);padding:4px;min-height:28px;font-weight:600;text-decoration:underline}
.hubnote{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 16px;padding:12px 14px;border:1px solid var(--agmt-brand-line);background:var(--agmt-brand-tint);border-radius:12px}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--agmt-line);margin:0 0 8px;overflow-x:auto}
.tabs [role=tab]{border:0;background:transparent;padding:10px 16px;min-height:44px;font-weight:500;color:var(--agmt-muted);border-bottom:3px solid transparent;white-space:nowrap}
.tabs [role=tab][aria-selected=true]{color:var(--agmt-brand);border-bottom-color:var(--agmt-brand);font-weight:600}
.tabs .n{margin-left:6px;font-size:12px;background:#EEF0F6;border-radius:99px;padding:1px 7px;color:#4B5563}
.hrow{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:14px;align-items:center;padding:14px 4px;border-bottom:1px solid var(--agmt-line)}
.hrow .t{min-width:0}
.hrow b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hrow small{display:block;color:var(--agmt-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pill{display:inline-block;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:600;background:#EEF0F6;color:#374151;white-space:nowrap}
.pill.warn{background:#FFF6DF;color:#765000}
.pill.ok{background:#E9F8EF;color:#13633A}
.pill.run{background:var(--agmt-brand-tint);color:var(--agmt-brand-ink)}
.pill.err{background:#FDECEB;color:#8E1F19}
.acts2{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
/* ---------- editor ---------- */
#pgCampaign{min-height:0}
.stepper{padding:8px var(--agmt-pad);gap:8px 12px;min-height:56px}
.stepper button{min-height:36px}
.stepper i{flex:0 0 32px}
.edtools{flex:1 1 auto;justify-content:flex-end;margin-left:auto;padding:0;gap:6px}
.titlebar{padding:12px var(--agmt-pad);flex-wrap:nowrap;gap:16px}
.titlebar>div:first-child{min-width:0;flex:1 1 auto}
.titlebar h1{font-size:20px;margin:0}
.titlebar p{margin:2px 0 0}
.titlebar .actions{flex:none;flex-wrap:nowrap;gap:8px;position:relative}
.moremenu{position:absolute;right:0;top:calc(100% + 6px);min-width:230px;background:#fff;border:1px solid var(--agmt-line);border-radius:12px;box-shadow:0 14px 40px rgba(17,24,39,.18);padding:6px;z-index:60;display:flex;flex-direction:column;gap:2px}
.moremenu[hidden]{display:none}
.moremenu .btn{width:100%;justify-content:flex-start;border:0;background:transparent;height:40px;border-radius:8px;box-shadow:none}
.moremenu .btn:hover{background:#F3F5FB}
.moremenu .btn.danger{color:#B4231D}
.work{padding:0 var(--agmt-pad) 32px;gap:20px}
.left,.right{max-height:calc(100dvh - 240px)}
#blockFilter{width:100%;margin:0 0 10px}
#pasteBlock{width:100%;justify-content:center;margin-top:6px}
/* ---------- diálogos ---------- */
dialog{border-radius:16px;max-width:min(680px,94vw)}
.dlg{padding:22px}
.dlg label{display:block;margin:10px 0 0;font-size:13px}
.dlg .fld{display:block;width:100%;margin-top:6px}
.dlg .list{display:flex;flex-direction:column;gap:6px;margin-top:10px;max-height:50vh;overflow:auto}
.dlg .list .btn{width:100%;justify-content:flex-start;margin:0}
.dlgbar{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:18px}
#dlgDiscard{max-width:min(460px,92vw);width:min(460px,92vw)}
#dscIn{width:100%;margin-top:6px}
#libGrid .libitem{position:relative}
#libGrid .libitem>button:first-child{width:100%;height:100%}
#libGrid .libdel{position:absolute;top:6px;right:6px;width:28px;height:28px;aspect-ratio:auto;border-radius:50%;background:#111827;color:#fff;border:0;padding:0;font-size:16px;line-height:1;cursor:pointer}
#libGrid .libdel:hover{background:var(--agmt-danger)}
/* ---------- busca global ---------- */
#navPalette{width:min(640px,94vw);padding:0;border:0;border-radius:16px;box-shadow:0 24px 70px rgba(17,24,39,.35)}
#navPalette::backdrop{background:rgba(17,24,39,.4)}
#navPalette input{display:block;width:100%;border:0;border-bottom:1px solid var(--agmt-line);padding:16px 18px;font-size:16px;outline:0;background:#fff}
#navPalette input:focus-visible{box-shadow:inset 0 -3px 0 var(--agmt-brand)}
#navList{max-height:56vh;overflow:auto;padding:6px}
#navList .gh{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--agmt-muted);padding:10px 12px 4px;font-weight:600}
#navList [role=option]{display:flex;justify-content:space-between;gap:12px;padding:10px 12px;min-height:44px;border-radius:10px;cursor:pointer;align-items:center}
#navList [role=option]>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#navList [role=option][aria-selected=true]{background:var(--agmt-brand-tint);color:var(--agmt-brand-ink)}
#navList small{color:var(--agmt-muted);white-space:nowrap}
#navFoot{padding:8px 16px;font-size:12px;color:var(--agmt-muted);border-top:1px solid var(--agmt-line)}
.scrim{position:fixed;inset:0;background:rgba(17,24,39,.45);z-index:70}
.scrim[hidden]{display:none}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
/* ---------- responsivo ---------- */
@media(max-width:1180px){.stepper .edtools{flex:1 1 100%;justify-content:flex-start;margin-left:0}.titlebar{flex-wrap:wrap}.titlebar .actions{flex-wrap:wrap}}
@media(max-width:1100px){.userpill div{display:none}.search{flex-basis:240px;width:240px}}
@media(max-width:860px){
:root{--agmt-pad:16px}
.frame,.frame.collapsed{grid-template-columns:minmax(0,1fr)}
.side{position:fixed;top:0;left:0;bottom:0;width:min(86vw,300px);transform:translateX(-104%);transition:transform .2s;z-index:80;box-shadow:0 0 40px rgba(17,24,39,.3);overflow:auto}
.frame.drawer .side{transform:none}
.logo{display:block}.logo-mark{display:none}.collapsed .logo{display:block}.collapsed .logo-mark{display:none}.planbox{display:block}
.collapsed .mhead{display:block}.collapsed .lbl,.collapsed .brandtxt{display:inline}.collapsed .soon{display:inline}.collapsed .mi{justify-content:flex-start;padding:8px 14px}
.mi{min-height:44px}
.icon-btn,.btn,.tabs [role=tab],.stepper button{min-height:44px;min-width:44px}
.search{position:relative;flex:none;width:44px;height:44px;padding:0;justify-content:center}
.search svg{position:static}
.search input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.crumb{font-size:16px}.top{gap:8px}
.work{grid-template-columns:minmax(0,1fr);padding:0 16px 24px}
.left,.right{position:static;max-height:none}
.hrow{grid-template-columns:minmax(0,1fr)}
.acts2{justify-content:flex-start}
.titlebar .actions{width:100%}
.titlebar .actions .btn{flex:1 1 auto;justify-content:center}
.moremenu{right:auto;left:0}
.stepper{overflow-x:auto}
.edtools{overflow-x:auto;flex-wrap:nowrap}
}

/* =====================================================================
   UI STABILITY PATCH · correções de quebra, alinhamento e responsividade
   ===================================================================== */
:root{
  --agmt-radius-sm:10px;
  --agmt-radius-lg:16px;
  --agmt-shadow-1:0 1px 2px rgba(16,24,40,.06);
  --agmt-shadow-2:0 8px 24px rgba(16,24,40,.08);
}
*{min-width:0}
body{overflow-x:hidden}
img,svg,video{max-width:100%}
.logo{width:auto!important;max-width:200px;height:44px!important;object-fit:contain}
.logo-mark{width:36px;height:36px;object-fit:contain}
.biglogo{width:min(280px,100%);height:auto}
.brandrow,.brandname,.topl,.top-actions,.userpill,.titlebar,.actions,.toolbar,.pagehead,.hubhead,.dlgbar,.rowitem,.hrow,.tplitem,.rtlink{min-width:0}
.brandname b,.brandtxt,.crumb,.titlebar h1,.page h1,.pagehead h1,.hubhead h1,.card h2,.card h3,.stat strong,.chartcard h3,.choice strong,.tplitem b,.hrow b{overflow-wrap:anywhere;word-break:break-word}
.mi,.btn,.pal,.tpl,.choice,.fld,.sel2,.tag,.pill,.badge,.soon{min-width:0;overflow-wrap:anywhere}
.btn{white-space:nowrap}
.btn span,.btn b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.top{align-items:center}
.topl{display:flex;align-items:center;gap:10px}
.search{display:flex;align-items:center}
.bell,.icon-btn,.ai,.userpill{display:flex;align-items:center;justify-content:center}
.userpill{gap:10px}
.side{display:flex;flex-direction:column}
.menu{display:flex;flex-direction:column}
.mi{display:flex;align-items:center}
.mi svg{flex:none}
.work{display:grid;grid-template-columns:minmax(220px,clamp(240px,18vw,300px)) minmax(0,1fr) minmax(220px,clamp(240px,18vw,300px));align-items:start}
.mail{width:100%;max-width:820px}
.subj,.body{min-width:0;overflow-wrap:anywhere}
.s1,.s2{overflow-wrap:anywhere}
.card{overflow:hidden}
.card .sub,.hint,.msg,.choice span,.tplitem small,.hrow small,.planrow,.planbox p{overflow-wrap:anywhere}
.props,.left,.right{min-width:0}
.fld,.sel2,textarea{width:100%;min-width:0}
.row2{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}
.colorrow{flex-wrap:wrap}
dialog{max-width:min(760px,94vw)}
.dlg{min-width:0;overflow-wrap:anywhere}
.dlgbar{align-items:center}
.pv{min-width:0}
.pv iframe{max-width:100%}
.toast{max-width:min(560px,92vw);overflow-wrap:anywhere}
.rtbar{max-width:min(640px,96vw)}
.rtlink input{min-width:0}
@media(max-width:1280px){
.work{grid-template-columns:minmax(210px,240px) minmax(0,1fr) minmax(210px,240px);gap:16px}
.titlebar,.top{padding-left:24px;padding-right:24px}
.work,.page{padding-left:24px;padding-right:24px}
}
@media(max-width:1100px){
.work{grid-template-columns:minmax(0,1fr)}
.left,.right{position:static;max-height:none;overflow:visible}
.mail{max-width:100%}
}
@media(max-width:860px){
.top,.titlebar,.work,.page{padding-left:16px;padding-right:16px}
.btn{height:44px}
.titlebar .actions{width:100%}
.titlebar .actions .btn{flex:1 1 auto;justify-content:center}
.cards,.choices,.stats{grid-template-columns:1fr}
.chartcard{grid-template-columns:1fr}
.chartcard>div:first-child{border-right:0;border-bottom:1px solid var(--agmt-line)}
}
`;
(document.head||document.documentElement).append(css);

/* ===================== §2 interface: navegação aditiva ===================== */
function interface(){
if(typeof go!=='function'||typeof renderMenu!=='function'||typeof api!=='function'||typeof report!=='function'){console.warn('interface.js: painel não encontrado');return}
const fold=t=>String(t??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const frame=$('#frame'),pg=$('#pgGeneric');
const MOBILE=()=>matchMedia('(max-width:860px)').matches;
/* menu agrupado: usa os itens existentes; não altera go() */
const GROUPS=[['Visão geral',['Painel']],['Operação',['Campanhas','Templates','Público']],['Resultados',['Análises']],['Plataforma',['Configurações','Integrações']],['Em breve',['Automações','Formulários']]];
const ICO=Object.fromEntries(menu);
renderMenu=function(){const m=$('#menu');m.replaceChildren();GROUPS.forEach(([g,items],gi)=>{const sec=el('div','mgroup'),hd=el('div','mhead',g);hd.id='mg'+gi;sec.setAttribute('role','group');sec.setAttribute('aria-labelledby',hd.id);sec.append(hd);for(const name of items){const b=el('button','mi');b.type='button';b.innerHTML=icon(ICO[name]);b.append(el('span','lbl',name));if(g==='Em breve')b.append(el('span','soon','Em breve'));b.title=name;b.setAttribute('aria-label',name+(g==='Em breve'?' (em breve)':''));if(name===page)b.setAttribute('aria-current','page');b.onclick=()=>go(name);sec.append(b)}m.append(sec)})};
/* gaveta e recolhimento */
const scrim=el('div','scrim');scrim.hidden=true;frame.append(scrim);
function closeDrawer(){frame.classList.remove('drawer');scrim.hidden=true;$('#collapse').setAttribute('aria-expanded','false')}
scrim.onclick=closeDrawer;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&frame.classList.contains('drawer'))closeDrawer()});
const collapse0=collapse;
$('#collapse').onclick=()=>{if(MOBILE()){const o=frame.classList.toggle('drawer');scrim.hidden=!o;$('#collapse').setAttribute('aria-expanded',String(o));return}collapse0();try{localStorage.setItem('agmt-nav-collapsed',frame.classList.contains('collapsed')?'1':'0')}catch(_){}};
try{if(!MOBILE()&&localStorage.getItem('agmt-nav-collapsed')==='1'&&!frame.classList.contains('collapsed'))collapse0()}catch(_){}
/* cabeçalho de páginas: agrupa botões soltos sem alterar go() */
let deco=false;
function decorate(){if(deco||pg.hidden)return;deco=true;try{
 const h1=[...pg.children].find(x=>x.tagName==='H1');
 if(h1&&!h1.closest('.pagehead')){const head=el('div','pagehead'),acts=el('div','acts');h1.before(head);head.append(h1,acts)}
 let run=null;for(const c of [...pg.children]){const bare=(c.tagName==='BUTTON'||c.tagName==='A')&&c.classList.contains('btn');if(bare){if(!run){run=el('div','toolbar');c.before(run)}run.append(c)}else run=null}
}finally{deco=false}}
new MutationObserver(decorate).observe(pg,{childList:true});
/* busca global: usa o campo existente; não substitui go() */
const srch=$('#search');srch.placeholder='Buscar · Ctrl+K';srch.setAttribute('aria-label','Busca global');srch.setAttribute('aria-haspopup','dialog');
let pal,inp,listEl,foot,opts=[],active=0,token=0,opener=null,cache=null,cacheAt=0;
async function sources(){if(cache&&Date.now()-cacheAt<60000)return cache;const get=async(...ps)=>{for(const p of ps){try{const r=await api(p);return Array.isArray(r)?r:(r.items||[])}catch(_){}}return null};const [c,t,k]=await Promise.all([get('history?offset=0','campaigns'),get('workspace/template'),get('contacts')]);cache={c,t,k};cacheAt=Date.now();return cache}
function buildPalette(){pal=el('dialog');pal.id='navPalette';pal.setAttribute('aria-label','Busca global');inp=el('input');inp.setAttribute('role','combobox');inp.setAttribute('aria-expanded','true');inp.setAttribute('aria-controls','navList');inp.setAttribute('aria-label','Buscar páginas, campanhas, templates e contatos');inp.placeholder='Buscar páginas, campanhas, templates e contatos';inp.autocomplete='off';listEl=el('div');listEl.id='navList';listEl.setAttribute('role','listbox');foot=el('div');foot.id='navFoot';foot.textContent='↑ ↓ navegar · Enter abrir · Esc fechar';pal.append(inp,listEl,foot);document.body.append(pal);
 inp.oninput=()=>render(inp.value);inp.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(opts.length){active=(active+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length;mark()}}else if(e.key==='Enter'){e.preventDefault();run(active)}};pal.addEventListener('close',()=>{if(opener&&opener.isConnected)opener.focus()})}
function mark(){const os=[...listEl.querySelectorAll('[role=option]')];os.forEach((o,i)=>o.setAttribute('aria-selected',String(i===active)));const o=os[active];if(o){inp.setAttribute('aria-activedescendant',o.id);o.scrollIntoView({block:'nearest'})}}
function run(i){const o=opts[i];if(!o)return;pal.close();o.fn()}
async function render(q){const my=++token,n=fold(q.trim());opts=[];const groups=[];groups.push(['Páginas',GROUPS.flatMap(g=>g[1]).filter(p=>!n||fold(p).includes(n)).map(p=>({label:p,sub:'Página',fn:()=>go(p)}))]);
 if(n){listEl.replaceChildren(el('div','gh','Buscando…'));const s=await sources();if(my!==token)return;const m=(...x)=>fold(x.join(' ')).includes(n);
  groups.push(['Campanhas',(s.c||[]).filter(c=>m(c.name,c.subject)).slice(0,8).map(c=>({label:c.name||c.subject||'Sem nome',sub:'Campanha',fn:()=>report(c.id)}))]);
  groups.push(['Templates',(s.t||[]).filter(t=>m(t.name,t.subject)).slice(0,8).map(t=>({label:t.name||t.subject||'Sem título',sub:'Template',fn:()=>openSavedHtml(t)}))]);
  groups.push(['Contatos',(s.k||[]).filter(c=>m(c.Nome,c.Email,c.Empresa)).slice(0,8).map(c=>({label:c.Nome||c.Email,sub:c.Email,fn:()=>go('Público')}))]);
  const miss=[['campanhas',s.c],['templates',s.t],['contatos',s.k]].filter(x=>x[1]===null).map(x=>x[0]);foot.textContent=(miss.length?'Sem resposta de: '+miss.join(', ')+'. ':'')+'↑ ↓ navegar · Enter abrir · Esc fechar'}
 listEl.replaceChildren();let idx=0;for(const [g,items] of groups){if(!items.length)continue;listEl.append(el('div','gh',g));for(const it of items){const o=el('div');o.setAttribute('role','option');o.id='navopt'+idx;o.append(el('span',null,it.label),el('small',null,it.sub));const k=idx++;o.onclick=()=>run(k);o.onmousemove=()=>{if(active!==k){active=k;mark()}};listEl.append(o);opts.push(it)}}
 if(!opts.length)listEl.append(el('div','gh','Nenhum resultado para esta busca.'));active=0;mark()}
function openPalette(q=''){if(!pal)buildPalette();opener=document.activeElement;if(!pal.open)pal.showModal();inp.value=q;render(q);inp.focus()}
srch.addEventListener('click',()=>openPalette(srch.value));srch.addEventListener('input',()=>{const v=srch.value;srch.value='';openPalette(v)});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){const t=e.target;if(t instanceof Element&&t.closest('.edit,[contenteditable="true"],#rtbar'))return;if(frame.hidden)return;e.preventDefault();openPalette()}});
/* sino: usa o pop existente; não substitui notifications() */
const bell=$('#bell'),pop=$('#pop');
bell.addEventListener('click',()=>{const o=pop.hidden;pop.hidden=!o;bell.setAttribute('aria-expanded',String(o))});
pop.addEventListener('keydown',e=>{if(e.key==='Escape'){pop.hidden=true;bell.setAttribute('aria-expanded','false');bell.focus()}});
/* editor: rótulo seguro e filtro de blocos */
const send=$('#send');if(send){const t=[...send.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(t)t.textContent='Continuar para revisão'}
{const pw=$('#paletteWrap');if(pw&&!$('#blockFilter')){const f=el('input','fld');f.id='blockFilter';f.type='search';f.placeholder='Filtrar blocos e templates';f.setAttribute('aria-label','Filtrar blocos e templates');f.oninput=()=>{const q=fold(f.value.trim());let n=0;$$('#palette .pal,#templates .tpl').forEach(x=>{const ok=!q||fold(x.dataset.label).includes(q);x.hidden=!ok;if(ok)n++});$('#nores').hidden=n>0};pw.prepend(f)}}
if(!frame.hidden)renderMenu();
}

})();

/* =====================================================================
   UI BEHAVIOR PATCH · prévia, modais, logo automática e topo/rodapé
   ===================================================================== */
(function(){
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
function toastMsg(m,err){ if(typeof toast==='function') toast(m,err); else console.log(m); }
/* modal spacing */
const css=document.createElement('style');css.textContent=`
.dlgbar{gap:14px!important;margin-top:18px!important;justify-content:flex-end!important;flex-wrap:wrap!important}
.dlgbar .btn{min-width:104px}
.dlgbar .btn+.btn{margin-left:0}
`;
document.head.append(css);
/* preview refresh */
document.addEventListener('click',e=>{
 const b=e.target.closest('button,[role=button]');
 if(!b) return;
 const t=(b.textContent||'').trim();
 if(!/pr[ée]via\s+desktop/i.test(t)) return;
 setTimeout(()=>{
  const f=document.querySelector('.pv iframe');
  if(!f) return;
  try{
   const d=typeof campaignData==='function'?campaignData(true):null;
   const html=d&&(d.html||(d.template&&d.template.html));
   if(html) f.srcdoc=html;
  }catch(_){}
 },80);
},true);
/* no auto logo */
if(typeof window.startCampaign==='function'){
 const sc=window.startCampaign;
 window.startCampaign=function(...a){
  if(a[0]&&typeof a[0]==='object'){a[0]={...a[0],logoUrl:''}}
  return sc.apply(this,a);
 };
}
/* standard header/footer templates */
const TOP='__AGMT_TOP__',FOOT='__AGMT_FOOTER__';
async function listTemplates(){try{return await api('workspace/template')}catch(_){return []}}
async function upsertStd(kind,html){
 const name=kind==='top'?TOP:FOOT;
 const list=await listTemplates();
 const old=(list||[]).find(x=>x.name===name);
 const payload={data:{name,subject:name,html,text:'',include:'',exclude:''}};
 if(old){payload.id=old.id;payload.revision=old.revision||0}
 await api('workspace/template',payload);
}
async function insertStd(kind){
 try{
  const list=await listTemplates();
  const name=kind==='top'?TOP:FOOT;
  const item=(list||[]).find(x=>x.name===name);
  if(!item){toastMsg('Cadastre o '+(kind==='top'?'topo':'rodapé')+' padrão nas configurações.',true);return}
  const conv=typeof importHtml==='function'?importHtml(item.html,{shell:false}):null;
  const blocks=conv&&conv.state&&conv.state.blocks;
  if(!blocks||!blocks.length){toastMsg('Não foi possível converter o padrão em blocos.',true);return}
  if(typeof S==='object'&&S&&Array.isArray(S.blocks)){S.blocks.push(...blocks);if(typeof render==='function')render();toastMsg('Bloco inserido.')}
 }catch(e){toastMsg(e.message||'Falha ao inserir.',true)}
}
function addEditorButtons(){
 const send=$('#send');if(!send||$('#agmtTopBtn'))return;
 const mk=(id,label,kind)=>{const b=el('button','btn',label);b.id=id;b.type='button';b.onclick=()=>insertStd(kind);return b};
 const top=mk('agmtTopBtn','Inserir topo padrão','top');
 const foot=mk('agmtFootBtn','Inserir rodapé padrão','foot');
 send.before(top,foot);
}
/* settings UI */
function ensureSettingsUI(){
 const pg=$('#pgGeneric');if(!pg||pg.hidden)return;
 const h=pg.querySelector('h1');if(!h||!/configura/i.test(h.textContent||''))return;
 if($('#agmtEmailStd'))return;
 const card=el('div','card');card.id='agmtEmailStd';
 card.append(el('h2',null,'E-mail padrão'));
 card.append(el('p','sub','Cadastre o topo e o rodapé reutilizáveis. Eles não são inseridos automaticamente; use os botões no editor.'));
 const area=(id,label)=>{const l=el('label',null,label);const t=el('textarea','fld');t.id=id;t.rows=6;t.placeholder='Cole aqui o HTML do '+(id==='agmtTopHtml'?'topo':'rodapé');return [l,t]};
 const [lt,tt]=area('agmtTopHtml','Topo padrão');
 const [lf,tf]=area('agmtFootHtml','Rodapé padrão');
 const bs=el('div','dlgbar');
 const bt=el('button','btn','Salvar topo');bt.onclick=async()=>{try{await upsertStd('top',tt.value.trim());toastMsg('Topo padrão salvo.')}catch(e){toastMsg(e.message||'Falha ao salvar.',true)}};
 const bf=el('button','btn','Salvar rodapé');bf.onclick=async()=>{try{await upsertStd('foot',tf.value.trim());toastMsg('Rodapé padrão salvo.')}catch(e){toastMsg(e.message||'Falha ao salvar.',true)}};
 bs.append(bt,bf);
 card.append(lt,tt,lf,tf,bs);
 pg.append(card);
}
new MutationObserver(()=>{addEditorButtons();ensureSettingsUI()}).observe(document.body,{childList:true,subtree:true});
addEditorButtons();ensureSettingsUI();
})();
