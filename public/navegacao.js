/* AGMT Studio mail · navegacao.js — navegação reorganizada (menu agrupado, hub de Campanhas, busca global, sino acionável,
   sugestões por contexto, modo foco e gaveta no celular). Carregue DEPOIS dos demais scripts: <script src="/static/navegacao.js"></script> */
(function(){
if(window.AGMT_NAV)return;
if(typeof go!=='function'||typeof renderMenu!=='function'||typeof api!=='function'||typeof report!=='function'){console.warn('navegacao.js: painel não encontrado');return}
window.AGMT_NAV=true;
const NS={tab:'all',shown:20,scroll:0,editor:false,saved:'',list:null};
const MOBILE=()=>matchMedia('(max-width:860px)').matches;
const norm=t=>String(t??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const css=document.createElement('style');css.textContent=`
:focus-visible{outline:3px solid rgba(28,61,212,.45);outline-offset:2px}html{scroll-padding-top:96px;scroll-padding-bottom:24px}
.mgroup{display:flex;flex-direction:column;gap:2px;margin-top:10px}.mhead{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);padding:6px 14px 4px}
.collapsed .mhead{font-size:0;height:1px;background:var(--bd,#e8eaf0);margin:8px 12px;padding:0}
.mi[aria-current=page]{box-shadow:inset 3px 0 0 var(--brand)}.mi{min-height:44px}
.soon{margin-left:auto;font-size:10.5px;padding:2px 7px;border-radius:99px;background:#eef0f6;color:#6b7280;font-weight:500}.collapsed .soon{display:none}
.hubhead{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:6px}.hubhead h1{margin:0}.hubhead .acts{display:flex;gap:8px;flex-wrap:wrap}
.hubnote{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:14px 0;padding:12px 14px;border:1px solid var(--brand-line,#d7def8);background:var(--brand-tint,#e9edfb);border-radius:12px}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--bd,#e8eaf0);margin:18px 0 8px;overflow-x:auto}.tabs [role=tab]{border:0;background:transparent;padding:12px 16px;min-height:44px;font-weight:500;color:var(--muted);border-bottom:3px solid transparent;white-space:nowrap}
.tabs [role=tab][aria-selected=true]{color:var(--brand);border-bottom-color:var(--brand);font-weight:600}.tabs .n{margin-left:6px;font-size:12px;background:#eef0f6;border-radius:99px;padding:1px 7px;color:#4b5563}
.hrow{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:14px;align-items:center;padding:14px 4px;border-bottom:1px solid var(--bd,#e8eaf0)}.hrow .t{min-width:0}.hrow b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hrow small{color:var(--muted)}
.pill{display:inline-block;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:600;background:#eef0f6;color:#374151}.pill.warn{background:#fff6df;color:#765000}.pill.ok{background:#e9f8ef;color:#13633a}.pill.run{background:var(--brand-tint,#e9edfb);color:var(--brand-ink,#142b94)}.pill.err{background:#fdeceb;color:#8e1f19}
.bc{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px;font-size:13px;color:var(--muted)}.bc button{border:0;background:transparent;color:var(--brand);padding:6px 4px;min-height:32px;font-weight:600;text-decoration:underline}
.sugbtn{position:relative}.sugbtn .cnt{margin-left:6px;background:var(--brand);color:#fff;border-radius:99px;font-size:11px;padding:0 6px}
#navPalette{width:min(640px,94vw);padding:0;border:0;border-radius:16px;box-shadow:0 24px 70px rgba(17,24,39,.35)}#navPalette::backdrop{background:rgba(17,24,39,.4)}
#navPalette input{width:100%;border:0;border-bottom:1px solid #e8eaf0;padding:16px 18px;font-size:16px;outline:0}#navPalette input:focus-visible{outline:0;box-shadow:inset 0 -3px 0 var(--brand)}
#navList{max-height:56vh;overflow:auto;padding:6px}#navList .gh{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);padding:10px 12px 4px;font-weight:600}
#navList [role=option]{display:flex;justify-content:space-between;gap:12px;padding:10px 12px;min-height:44px;border-radius:10px;cursor:pointer;align-items:center}#navList [role=option][aria-selected=true]{background:var(--brand-tint,#e9edfb);color:var(--brand-ink,#142b94)}#navList small{color:var(--muted)}
#navFoot{padding:8px 16px;font-size:12px;color:var(--muted);border-top:1px solid #e8eaf0}
#bell[data-unread]:not([data-unread=""])::after{content:attr(data-unread);position:absolute;top:2px;right:2px;min-width:18px;height:18px;line-height:18px;text-align:center;background:#b4231d;color:#fff;border-radius:99px;font-size:11px;padding:0 4px}#bell{position:relative}
#pop{width:min(360px,92vw);max-height:60vh;overflow:auto;padding:8px;text-align:left}#pop .nrow{display:flex;gap:8px;align-items:center;justify-content:space-between;width:100%;border:0;background:transparent;padding:10px;min-height:44px;border-radius:10px;text-align:left}#pop .nrow:hover{background:#f3f5fb}#pop .nrow.unread b{font-weight:700}
.frame.focus{grid-template-columns:minmax(0,1fr)!important}.frame.focus .side{display:none}
.scrim{position:fixed;inset:0;background:rgba(17,24,39,.45);z-index:70}.scrim[hidden]{display:none}
@media(max-width:860px){.frame,.frame.collapsed{grid-template-columns:minmax(0,1fr)!important}.side{position:fixed!important;top:0;left:0;bottom:0;width:min(86vw,300px)!important;transform:translateX(-104%);transition:transform .2s;z-index:80;box-shadow:0 0 40px rgba(17,24,39,.3);overflow:auto}
.frame.drawer .side{transform:none}.logo{display:block!important}.logo-mark{display:none!important}.planbox{display:block!important}.mi{justify-content:flex-start!important;padding:11px 14px!important}.lbl,.soon{display:inline!important}.mhead{font-size:11px!important;height:auto!important;background:none!important;margin:0!important;padding:6px 14px 4px!important}
.icon-btn,.btn,.tabs [role=tab]{min-height:44px;min-width:44px}.hrow{grid-template-columns:minmax(0,1fr)}.hrow .acts2{display:flex;gap:8px;flex-wrap:wrap}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;document.head.append(css);
/* ---------- menu agrupado ---------- */
const GROUPS=[['Visão geral',['Painel']],['Operação',['Campanhas','Templates','Público']],['Resultados',['Análises']],['Plataforma',['Configurações','Integrações']],['Em breve',['Automações','Formulários']]];
const ICO=Object.fromEntries(menu);
const nav=name=>{NS.editor=false;closeDrawer();go(name)};
renderMenu=function(){const m=$('#menu');m.replaceChildren();GROUPS.forEach(([g,items],gi)=>{const sec=el('div','mgroup'),h=el('div','mhead',g);h.id='mg'+gi;sec.setAttribute('role','group');sec.setAttribute('aria-labelledby',h.id);sec.append(h);for(const name of items){const b=el('button','mi');b.type='button';b.innerHTML=icon(ICO[name]);b.append(el('span','lbl',name));if(g==='Em breve')b.append(el('span','soon','Em breve'));b.title=name;b.setAttribute('aria-label',name+(g==='Em breve'?' (em breve)':''));if(name===page)b.setAttribute('aria-current','page');b.onclick=()=>nav(name);sec.append(b)}m.append(sec)})};
const frame=$('#frame'),scrim=el('div','scrim');scrim.hidden=true;frame.append(scrim);
function closeDrawer(){frame.classList.remove('drawer');scrim.hidden=true;$('#collapse').setAttribute('aria-expanded',String(!frame.classList.contains('collapsed')))}
scrim.onclick=closeDrawer;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&frame.classList.contains('drawer'))closeDrawer()});
const collapse0=collapse;
function toggleNav(){if(MOBILE()){const o=frame.classList.toggle('drawer');scrim.hidden=!o;$('#collapse').setAttribute('aria-expanded',String(o));return}if(frame.classList.contains('focus')){setFocus(false);return}collapse0();try{localStorage.setItem('agmt-nav-collapsed',frame.classList.contains('collapsed')?'1':'0')}catch(_){}}
$('#collapse').onclick=toggleNav;
try{if(!MOBILE()&&localStorage.getItem('agmt-nav-collapsed')==='1'&&!frame.classList.contains('collapsed'))collapse0()}catch(_){}
function setFocus(on){frame.classList.toggle('focus',on);const b=$('#navFocus');if(b){b.setAttribute('aria-pressed',String(on));b.textContent=on?'Sair do modo foco':'Modo foco'}$('#collapse').setAttribute('aria-expanded',String(!on))}
/* ---------- páginas: hub de Campanhas ---------- */
function shell(name){page=name;++pageRun;renderMenu();$('#pgCampaign').hidden=true;const pk=$('#pgPick');if(pk)pk.hidden=true;const sp=$('#stepper');if(sp)sp.hidden=true;const d=$('#dlgTpl');if(d&&d.open)d.close();$('#pgGeneric').hidden=false;$('#crumb').textContent=name}
const scroller=()=>$('#pgGeneric').closest('.main')||document.scrollingElement;
const go1=go;
go=function(name){if(page==='Campanhas'&&!NS.editor&&!$('#pgGeneric').hidden){try{NS.scroll=scroller().scrollTop}catch(_){}}
 if(name==='Campanhas'){if(NS.editor)return go1(name);shell(name);return hub()}
 NS.editor=false;return go1(name)};
for(const fn of ['startCampaign','newCampaign']){if(typeof window[fn]==='function'){const f0=window[fn];window[fn]=function(...a){NS.editor=true;return f0.apply(this,a)}}}
const localDraft=()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'null');return o&&Array.isArray(o.blocks)&&o.blocks.length?o:null}catch(_){return null}};
const statusInfo=s=>({scheduled:['Agendada',''],running:['Em envio','run'],paused:['Pausada','warn'],needs_review:['Precisa de revisão','warn'],completed:['Concluída','ok'],cancelled:['Cancelada','err']})[s]||[st(s),''];
const actionFor=c=>({scheduled:'Ver agendamento',running:'Acompanhar envio',paused:'Acompanhar envio',needs_review:'Revisar ocorrência'})[c.status]||'Ver relatório';
function openReport(id){NS.editor=false;shell('Campanhas');return report(id)}
async function hub(){const run=pageRun,p=$('#pgGeneric');p.replaceChildren();
 const head=el('div','hubhead'),ttl=el('div');ttl.append(el('h1',null,'Campanhas'),el('p','sub','Crie, retome e acompanhe seus envios.'));const acts=el('div','acts');acts.append(sugButton(),action('Nova campanha',()=>newCampaign(),true));head.append(ttl,acts);p.append(head);
 if(typeof campStep!=='undefined'&&campStep==='edit'&&typeof S!=='undefined'&&S.blocks.length){const n=el('div','hubnote');n.append(el('span',null,'Você tem uma mensagem em edição'+(dirty?' com alterações não salvas.':'.')),action('Voltar ao editor',()=>{NS.editor=true;go('Campanhas')},true));p.append(n)}
 const tabs=el('div','tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Filtrar campanhas');const list=el('div');list.setAttribute('role','tabpanel');list.setAttribute('aria-live','polite');p.append(tabs,list);list.append(el('p','sub','Carregando…'));
 let rows=[],drafts=[];try{[rows,drafts]=await Promise.all([api('campaigns'),api('workspace/draft').catch(()=>[])])}catch(e){if(run===pageRun)list.replaceChildren(el('p','sub','Não foi possível carregar: '+e.message));return}
 if(run!==pageRun)return;const items=[];const ld=localDraft();
 if(ld)items.push({k:'draft',name:ld.subject||'Rascunho deste navegador',sub:'Salvo neste navegador · '+ld.blocks.length+' blocos',status:'Rascunho',cls:'',act:'Continuar edição',fn:()=>{NS.editor=true;startCampaign({...ld,logoUrl:''},false)}});
 for(const d of drafts)items.push({k:'draft',name:d.name||d.subject||'Rascunho sem título',sub:'Salvo no servidor'+(d.updated?' · '+fmtDate(d.updated):''),status:'Rascunho',cls:'',act:'Continuar edição',fn:()=>{NS.editor=true;typeof openSavedHtml==='function'?openSavedHtml(d):toast('Abra o rascunho em Templates.',true)}});
 for(const c of rows){const [lab,cls]=statusInfo(c.status);items.push({k:c.status==='scheduled'?'scheduled':['completed','cancelled'].includes(c.status)?'history':'other',name:c.name||c.subject||'Sem nome',sub:(c.subject&&c.subject!==c.name?c.subject+' · ':'')+fmtDate(c.scheduled_at||c.finished||c.created)+' · '+(c.counts?.accepted||0)+' aceitos SMTP',status:lab,cls,act:actionFor(c),fn:()=>openReport(c.id)})}
 const TABS=[['all','Todas',()=>true],['draft','Rascunhos',x=>x.k==='draft'],['scheduled','Agendadas',x=>x.k==='scheduled'],['history','Histórico',x=>x.k==='history']];
 const draw=()=>{[...tabs.children].forEach(b=>{const on=b.dataset.t===NS.tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});const f=TABS.find(t=>t[0]===NS.tab)[2],vis=items.filter(f);list.replaceChildren();for(const x of vis.slice(0,NS.shown)){const r=el('div','hrow'),t=el('div','t');t.append(el('b',null,x.name),el('small',null,x.sub));const pill=el('span','pill '+x.cls,x.status),a=el('div','acts2');a.append(action(x.act,x.fn,x.k==='draft'||x.status==='Precisa de revisão'));r.append(t,pill,a);list.append(r)}
  if(!vis.length)list.append(el('p','sub','Nenhuma campanha nesta visão.'));if(vis.length>NS.shown)list.append(action('Mostrar mais',()=>{NS.shown+=20;draw()}))};
 for(const [k,lab,f] of TABS){const b=el('button',null,lab);b.type='button';b.setAttribute('role','tab');b.dataset.t=k;b.append(el('span','n',String(items.filter(f).length)));b.onclick=()=>{NS.tab=k;NS.shown=20;draw()};b.onkeydown=e=>{const bs=[...tabs.children],i=bs.indexOf(b),n=e.key==='ArrowRight'?bs[(i+1)%bs.length]:e.key==='ArrowLeft'?bs[(i-1+bs.length)%bs.length]:e.key==='Home'?bs[0]:e.key==='End'?bs[bs.length-1]:null;if(n){e.preventDefault();n.click();n.focus()}};tabs.append(b)}
 draw();try{scroller().scrollTop=NS.scroll}catch(_){}}
/* ---------- relatório com trilha e retorno ---------- */
const rep0=report;
report=async function(id){await rep0(id);const p=$('#pgGeneric');if(!p||p.hidden)return;let name='Campanha';try{const d=await api('campaigns/'+id);name=d.summary.name||d.summary.subject||name}catch(_){}
 const bc=el('nav','bc');bc.setAttribute('aria-label','Trilha de navegação');const back=el('button',null,'Campanhas');back.type='button';back.onclick=()=>{NS.editor=false;go('Campanhas')};const cur=el('span',null,name);cur.setAttribute('aria-current','page');bc.append(back,el('span',null,'›'),cur);p.prepend(bc);$('#crumb').textContent='Campanhas › '+name;try{scroller().scrollTop=0}catch(_){}};
/* ---------- Painel: continuar de onde parou ---------- */
if(typeof dashboard==='function'){const d0=dashboard;dashboard=async function(p,run){await d0(p,run);if(run!==pageRun||page!=='Painel')return;try{const rows=await api('campaigns');if(run!==pageRun)return;const c=card('Continue de onde parou','Atalhos para o que precisa da sua atenção.'),ld=localDraft();let n=0;if(ld){c.append(action('Continuar rascunho: '+(ld.subject||'sem assunto'),()=>{NS.editor=true;startCampaign({...ld,logoUrl:''},false)},true));n++}
 for(const r of rows.filter(x=>x.status==='needs_review').slice(0,3)){c.append(action('Revisar ocorrência: '+(r.name||r.subject),()=>openReport(r.id),true));n++}for(const r of rows.filter(x=>['running','paused'].includes(x.status)).slice(0,2)){c.append(action('Acompanhar envio: '+(r.name||r.subject),()=>openReport(r.id)));n++}
 if(n){const h=p.querySelector('h1');h?h.after(c):p.prepend(c)}}catch(_){}}}
/* ---------- editor: trilha, estado de salvamento, rótulo e modo foco ---------- */
const tb=document.querySelector('#pgCampaign .titlebar>div');if(tb){const bc=el('nav','bc');bc.setAttribute('aria-label','Trilha de navegação');const b=el('button',null,'Campanhas');b.type='button';b.onclick=()=>{NS.editor=false;go('Campanhas')};bc.append(b,el('span',null,'›'),el('span',null,'Nova campanha'));tb.prepend(bc)}
const send=$('#send');if(send){const t=[...send.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(t)t.textContent='Continuar para revisão'}
function dirtyText(){const d=$('#dirty');if(d)d.textContent=dirty?'· Alterações não salvas':(NS.saved?'· '+NS.saved:'')}
const md0=markDirty;markDirty=function(v=true){if(v!==false)NS.saved='';const r=md0(v);dirtyText();return r};
const toast0=toast;toast=function(m,e){const r=toast0(m,e);if(typeof m==='string'&&!e){if(/cópia HTML salva no servidor/.test(m))NS.saved='Salvo no servidor e neste navegador';else if(/^Rascunho salvo neste navegador/.test(m))NS.saved='Salvo neste navegador';dirtyText()}return r};
const acts=document.querySelector('#pgCampaign .titlebar .actions');if(acts){const f=el('button','btn','Modo foco');f.type='button';f.id='navFocus';f.setAttribute('aria-pressed','false');f.onclick=()=>setFocus(!frame.classList.contains('focus'));acts.prepend(sugButton('editor'),f)}
/* ---------- sugestões por contexto ---------- */
function sugList(){const out=[];if(page==='Campanhas'&&NS.editor&&typeof lint==='function'){try{for(const [lv,msg] of lint())if(lv!=='ok')out.push({text:msg,go:/assunto/i.test(msg)?()=>$('#subject').focus():/prévia/i.test(msg)?()=>$('#pre').focus():null})}catch(_){}}return out}
async function sugAsync(){const out=sugList();try{const rows=await api('campaigns');for(const r of rows.filter(x=>x.status==='needs_review'))out.push({text:'Campanha aguardando revisão: '+(r.name||r.subject),go:()=>openReport(r.id)});if(localDraft()&&!NS.editor)out.push({text:'Há um rascunho neste navegador para continuar.',go:()=>{NS.editor=true;startCampaign({...localDraft(),logoUrl:''},false)}})}catch(_){}if(page==='Configurações'){try{const c=await api('company');if(!c.name)out.push({text:'Preencha os dados da empresa para reutilizá-los no painel.'})}catch(_){}}return out}
function sugButton(kind){const b=el('button','btn sugbtn','Sugestões');b.type='button';if(kind==='editor'){const n=sugList().length;if(n)b.append(el('span','cnt',String(n)))}b.onclick=async()=>{const items=await sugAsync();dialog('Sugestões para esta tela',w=>{if(!items.length)w.append(el('p',null,'Nenhuma pendência detectada nesta tela.'));for(const x of items){const r=el('div','hrow');r.append(el('span',null,x.text),x.go?action('Ir até lá',()=>{d.close();x.go()},true):el('span'));w.append(r)}w.append(el('p','sub','As sugestões vêm de regras do painel; nenhum dado é enviado a serviço externo.'))},d=>{window.__sugDlg=d})};return b}
let d;function dialog(title,fill,onOpen){d=el('dialog');const w=el('div','dlg'),h=el('h2',null,title);h.id='navdlg'+Date.now();d.setAttribute('aria-labelledby',h.id);w.append(h);d.append(w);document.body.append(d);fill(w);const bar=el('div','dlgbar'),c=el('button','btn','Fechar');c.type='button';c.onclick=()=>d.close();bar.append(c);w.append(bar);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();if(onOpen)onOpen(d)}
const ins=$('#insight');if(ins)ins.hidden=true;
for(const nm of ['Painel','Configurações']){/* botão de sugestões nas páginas genéricas */}
const go2=go;go=function(name){const r=go2(name);if(['Painel','Configurações'].includes(name)){const h=$('#pgGeneric h1');if(h&&!$('#pgGeneric .sugbtn')){const b=sugButton();b.style.marginLeft='12px';h.after(b)}}return r};
/* ---------- busca global (Ctrl+K) ---------- */
const oldS=$('#search'),srch=oldS.cloneNode(true);oldS.replaceWith(srch);srch.placeholder='Buscar · Ctrl+K';srch.setAttribute('aria-label','Busca global');srch.setAttribute('aria-haspopup','dialog');
let cache=null,cacheAt=0;
async function sources(){if(cache&&Date.now()-cacheAt<60000)return cache;const get=async(...ps)=>{for(const p of ps){try{const r=await api(p);return Array.isArray(r)?r:(r.items||[])}catch(_){}}return null};const [c,t,k]=await Promise.all([get('history?offset=0','campaigns'),get('workspace/template'),get('contacts')]);cache={c,t,k};cacheAt=Date.now();return cache}
let pal,inp,listEl,foot,opts=[],active=0,token=0,opener=null;
function buildPalette(){pal=el('dialog');pal.id='navPalette';pal.setAttribute('aria-label','Busca global');inp=el('input');inp.setAttribute('role','combobox');inp.setAttribute('aria-expanded','true');inp.setAttribute('aria-controls','navList');inp.setAttribute('aria-label','Buscar páginas, campanhas, templates e contatos');inp.placeholder='Buscar páginas, campanhas, templates e contatos';inp.autocomplete='off';listEl=el('div');listEl.id='navList';listEl.setAttribute('role','listbox');foot=el('div');foot.id='navFoot';foot.textContent='↑ ↓ navegar · Enter abrir · Esc fechar';pal.append(inp,listEl,foot);document.body.append(pal);
 inp.oninput=()=>render(inp.value);inp.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(opts.length){active=(active+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length;mark()}}else if(e.key==='Enter'){e.preventDefault();run(active)}};pal.addEventListener('close',()=>{if(opener&&opener.isConnected)opener.focus()})}
function mark(){[...listEl.querySelectorAll('[role=option]')].forEach((o,i)=>{o.setAttribute('aria-selected',String(i===active))});const o=listEl.querySelectorAll('[role=option]')[active];if(o){inp.setAttribute('aria-activedescendant',o.id);o.scrollIntoView({block:'nearest'})}}
function run(i){const o=opts[i];if(!o)return;pal.close();o.fn()}
async function render(q){const my=++token,n=norm(q.trim());opts=[];const groups=[];const pages=GROUPS.flatMap(g=>g[1]).filter(p=>!n||norm(p).includes(n)).map(p=>({label:p,sub:'Página',fn:()=>nav(p)}));groups.push(['Páginas',pages]);
 if(n){listEl.replaceChildren(el('div','gh','Buscando…'));const s=await sources();if(my!==token)return;const m=(...x)=>norm(x.join(' ')).includes(n);
  groups.push(['Campanhas',(s.c||[]).filter(c=>m(c.name,c.subject)).slice(0,8).map(c=>({label:c.name||c.subject||'Sem nome',sub:statusInfo(c.status)[0],fn:()=>openReport(c.id)}))]);
  groups.push(['Templates',(s.t||[]).filter(t=>m(t.name,t.subject)).slice(0,8).map(t=>({label:t.name||t.subject||'Sem título',sub:'Template',fn:()=>typeof openSavedHtml==='function'?(NS.editor=true,openSavedHtml(t)):nav('Templates')}))]);
  groups.push(['Contatos',(s.k||[]).filter(c=>m(c.Nome,c.Email,c.Empresa)).slice(0,8).map(c=>({label:c.Nome||c.Email,sub:c.Email,fn:()=>nav('Público')}))]);
  const miss=[['campanhas',s.c],['templates',s.t],['contatos',s.k]].filter(x=>x[1]===null).map(x=>x[0]);foot.textContent=(miss.length?'Sem resposta de: '+miss.join(', ')+'. ':'')+'↑ ↓ navegar · Enter abrir · Esc fechar'+(s.c&&!s.c.length?'':' · campanhas: até as mais recentes carregadas')}
 listEl.replaceChildren();let idx=0;for(const [g,items] of groups){if(!items.length)continue;listEl.append(el('div','gh',g));for(const it of items){const o=el('div');o.setAttribute('role','option');o.id='navopt'+idx;o.append(el('span',null,it.label),el('small',null,it.sub));const k=idx++;o.onclick=()=>run(k);o.onmousemove=()=>{if(active!==k){active=k;mark()}};listEl.append(o);opts.push(it)}}
 if(!opts.length)listEl.append(el('div','gh','Nenhum resultado para esta busca.'));active=0;mark()}
function openPalette(q=''){if(!pal)buildPalette();opener=document.activeElement;if(!pal.open)pal.showModal();inp.value=q;render(q);inp.focus()}
srch.addEventListener('click',()=>openPalette(srch.value));srch.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key.length===1&&!e.ctrlKey&&!e.metaKey){}});srch.addEventListener('input',()=>{const v=srch.value;srch.value='';openPalette(v)});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){const t=e.target;if(t instanceof Element&&t.closest('.edit,[contenteditable="true"],#rtbar'))return;if($('#frame').hidden)return;e.preventDefault();openPalette()}});
/* ---------- sino acionável ---------- */
const oldB=$('#bell'),bell=oldB.cloneNode(true);oldB.replaceWith(bell);let events=[],seen=new Set(),polling=false;try{seen=new Set(JSON.parse(localStorage.getItem('agmt-nav-read')||'[]'))}catch(_){}
const pop=$('#pop');
function drawBell(){pop.replaceChildren();const pend=events.filter(e=>e.pending||!seen.has(e.id)).length;bell.dataset.unread=pend||'';bell.setAttribute('aria-label','Notificações'+(pend?': '+pend+' pendentes':''));
 if(!events.length)pop.append(el('p','sub','Nenhuma notificação.'));for(const e of events){const b=el('button','nrow'+((e.pending||!seen.has(e.id))?' unread':''));b.type='button';b.append(el('span',null,e.text),el('span','pill '+(e.pending?'warn':''),e.pending?'Pendente':(seen.has(e.id)?'Lida':'Nova')));b.onclick=()=>{seen.add(e.id);save();pop.hidden=true;bell.setAttribute('aria-expanded','false');if(e.go)e.go();drawBell()};pop.append(b)}
 if(events.some(e=>!e.pending&&!seen.has(e.id)))pop.append(action('Marcar como lidas',async()=>{events.filter(e=>!e.pending).forEach(e=>seen.add(e.id));save();drawBell()}))}
function save(){try{localStorage.setItem('agmt-nav-read',JSON.stringify([...seen].slice(-200)))}catch(_){}}
async function refreshBell(){if(polling||document.hidden||!csrf)return;polling=true;try{const [rows,state]=await Promise.all([api('campaigns'),api('state').catch(()=>({}))]);events=[];if(state.scheduler?.error)events.push({id:'sched:'+state.scheduler.error,text:'O agendador registrou um erro.',pending:true});for(const c of rows.filter(x=>x.status==='needs_review'))events.push({id:c.id+':needs_review',text:'Precisa de revisão · '+(c.name||c.subject),pending:true,go:()=>openReport(c.id)});for(const c of rows.filter(x=>['completed','cancelled'].includes(x.status)).slice(0,10))events.push({id:c.id+':'+c.status,text:statusInfo(c.status)[0]+' · '+(c.name||c.subject),go:()=>openReport(c.id)});drawBell()}catch(_){}finally{polling=false}}
bell.addEventListener('click',()=>{const o=pop.hidden;pop.hidden=!o;bell.setAttribute('aria-expanded',String(o));if(o)refreshBell()});
pop.addEventListener('keydown',e=>{if(e.key==='Escape'){pop.hidden=true;bell.setAttribute('aria-expanded','false');bell.focus()}});
setInterval(refreshBell,60000);setTimeout(refreshBell,1500);
/* re-renderiza a tela atual com as novas funções */
if(!$('#frame').hidden)go(page);else renderMenu();
})();
