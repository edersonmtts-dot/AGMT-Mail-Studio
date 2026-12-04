<<<<<<< HEAD
// public/interface.js
// UI BEHAVIOR PATCH — versão corrigida
// - Botões "Inserir cabeçalho padrão" e "Inserir rodapé padrão" movidos para o construtor de e-mails
// - Cabeçalho inserido antes dos blocos existentes; rodapé inserido depois
// - Modais reconstruídos com espaçamento e alinhamento consistentes
// - "Topo/Rodapé" renomeado para "Cabeçalho/Rodapé"
// - Sugestões de HTML padrão: empresa, descadastro, informações legais e logo
// - Campos de logo versão light e dark nas configurações
=======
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
>>>>>>> 0cb254b5566e8cb2e2b0279af1cc30727d98470b

const state = {
  blocks: [],
  selectedBlockId: null,
  dragIndex: null,
  settings: {
    companyName: '',
    companyCnpj: '',
    companyAddress: '',
    unsubscribeUrl: '',
    legalInfo: '',
    logoLightUrl: '',
    logoDarkUrl: '',
    primaryColor: '#2563eb',
    textColor: '#111827',
    backgroundColor: '#ffffff'
  }
};

const blockTypes = {
  heading: { label: 'Título', icon: 'H' },
  text: { label: 'Texto', icon: '¶' },
  image: { label: 'Imagem', icon: '🖼' },
  button: { label: 'Botão', icon: '🔘' },
  divider: { label: 'Divisor', icon: '—' },
  spacer: { label: 'Espaço', icon: '␣' },
  columns: { label: 'Colunas', icon: '▥' },
  social: { label: 'Redes sociais', icon: '◎' }
};

const uid = () => Math.random().toString(36).slice(2, 10);

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

<<<<<<< HEAD
function nl2br(value = '') {
  return escapeHtml(value).replace(/\n/g, '<br>');
}

function getBlock(id) {
  return state.blocks.find(block => block.id === id) || null;
}

function getSelectedBlock() {
  return getBlock(state.selectedBlockId);
}

function moveBlock(from, to) {
  if (from === to || from < 0 || to < 0 || from >= state.blocks.length || to >= state.blocks.length) return;
  const [block] = state.blocks.splice(from, 1);
  state.blocks.splice(to, 0, block);
  renderBlocks();
}

function duplicateBlock(id) {
  const index = state.blocks.findIndex(block => block.id === id);
  if (index < 0) return;
  const copy = JSON.parse(JSON.stringify(state.blocks[index]));
  copy.id = uid();
  state.blocks.splice(index + 1, 0, copy);
  renderBlocks();
}

function deleteBlock(id) {
  state.blocks = state.blocks.filter(block => block.id !== id);
  if (state.selectedBlockId === id) state.selectedBlockId = null;
  renderBlocks();
}

function selectBlock(id) {
  state.selectedBlockId = id;
  renderBlocks();
  renderInspector();
}

function addBlock(type) {
  const base = { id: uid(), type };

  if (type === 'heading') {
    Object.assign(base, { text: 'Novo título', level: 'h2', align: 'left' });
  } else if (type === 'text') {
    Object.assign(base, { text: 'Escreva aqui o seu conteúdo.', align: 'left' });
  } else if (type === 'image') {
    Object.assign(base, { src: '', alt: '', width: '100%', align: 'center', link: '' });
  } else if (type === 'button') {
    Object.assign(base, { text: 'Clique aqui', url: '', align: 'center', background: '#2563eb', color: '#ffffff', radius: 8 });
  } else if (type === 'divider') {
    Object.assign(base, { color: '#e5e7eb', thickness: 1, width: '100%' });
  } else if (type === 'spacer') {
    Object.assign(base, { height: 32 });
  } else if (type === 'columns') {
    Object.assign(base, { columns: 2, gap: 16, blocks: [[], []] });
  } else if (type === 'social') {
    Object.assign(base, { align: 'center', links: [] });
  }

  state.blocks.push(base);
  state.selectedBlockId = base.id;
  renderBlocks();
  renderInspector();
}

function insertHeaderBeforeBlocks() {
  const header = {
    id: uid(),
    type: 'custom-html',
    html: buildDefaultHeaderHtml()
  };

  state.blocks.unshift(header);
  state.selectedBlockId = header.id;
  renderBlocks();
  renderInspector();
}

function insertFooterAfterBlocks() {
  const footer = {
    id: uid(),
    type: 'custom-html',
    html: buildDefaultFooterHtml()
  };

  state.blocks.push(footer);
  state.selectedBlockId = footer.id;
  renderBlocks();
  renderInspector();
}

function buildDefaultHeaderHtml() {
  const company = escapeHtml(state.settings.companyName || 'Sua Empresa');
  const logoLight = escapeHtml(state.settings.logoLightUrl || '');
  const logoDark = escapeHtml(state.settings.logoDarkUrl || '');

  return `
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#ffffff;border-bottom:1px solid #e5e7eb;">
      <tr>
        <td align="center" style="padding:24px 16px;">
          ${logoLight ? `<img src="${logoLight}" alt="${company}" width="160" style="display:block;margin:0 auto;max-width:160px;height:auto;" />` : `<span style="font-size:20px;font-weight:700;color:#111827;">${company}</span>`}
        </td>
      </tr>
    </table>
  `.trim();
}

function buildDefaultFooterHtml() {
  const company = escapeHtml(state.settings.companyName || 'Sua Empresa');
  const cnpj = escapeHtml(state.settings.companyCnpj || '');
  const address = escapeHtml(state.settings.companyAddress || '');
  const legal = escapeHtml(state.settings.legalInfo || '');
  const unsubscribe = escapeHtml(state.settings.unsubscribeUrl || '#');

  return `
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f9fafb;border-top:1px solid #e5e7eb;">
      <tr>
        <td align="center" style="padding:24px 16px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#6b7280;">
          <div style="font-weight:700;color:#111827;">${company}</div>
          ${cnpj ? `<div>CNPJ: ${cnpj}</div>` : ''}
          ${address ? `<div>${address}</div>` : ''}
          ${legal ? `<div style="margin-top:8px;">${legal}</div>` : ''}
          <div style="margin-top:12px;">
            <a href="${unsubscribe}" style="color:#6b7280;text-decoration:underline;">Descadastrar</a>
          </div>
        </td>
      </tr>
    </table>
  `.trim();
}

function renderBlock(block) {
  const align = block.align || 'left';

  if (block.type === 'heading') {
    const tag = block.level || 'h2';
    return `<${tag} style="margin:0 0 12px;color:#111827;text-align:${align};">${escapeHtml(block.text || '')}</${tag}>`;
  }

  if (block.type === 'text') {
    return `<div style="color:#374151;font-size:16px;line-height:24px;text-align:${align};">${nl2br(block.text || '')}</div>`;
  }

  if (block.type === 'image') {
    if (!block.src) {
      return `<div style="padding:24px;background:#f3f4f6;border:1px dashed #d1d5db;text-align:center;color:#6b7280;">Imagem</div>`;
    }
    const image = `<img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt || '')}" width="${escapeHtml(block.width || '100%')}" style="display:block;max-width:100%;height:auto;margin:0 auto;" />`;
    return block.link ? `<a href="${escapeHtml(block.link)}">${image}</a>` : image;
  }

  if (block.type === 'button') {
    return `
      <div style="text-align:${align};">
        <a href="${escapeHtml(block.url || '#')}" style="display:inline-block;padding:12px 24px;background:${escapeHtml(block.background || '#2563eb')};color:${escapeHtml(block.color || '#ffffff')};border-radius:${escapeHtml(block.radius || 8)}px;text-decoration:none;font-weight:600;">${escapeHtml(block.text || 'Botão')}</a>
      </div>
    `.trim();
  }

  if (block.type === 'divider') {
    return `<hr style="border:none;border-top:${escapeHtml(block.thickness || 1)}px solid ${escapeHtml(block.color || '#e5e7eb')};width:${escapeHtml(block.width || '100%')};margin:16px 0;" />`;
  }

  if (block.type === 'spacer') {
    return `<div style="height:${Number(block.height || 32)}px;"></div>`;
  }

  if (block.type === 'columns') {
    const count = Math.max(1, Number(block.columns || 2));
    const cells = Array.from({ length: count }, () => `
      <td style="padding:0 ${Number(block.gap || 16) / 2}px;vertical-align:top;">
        <div style="min-height:40px;background:#f9fafb;border:1px dashed #d1d5db;border-radius:8px;"></div>
      </td>
    `).join('');

    return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>${cells}</tr></table>`;
  }

  if (block.type === 'social') {
    const links = (block.links || []).map(link => `
      <a href="${escapeHtml(link.url || '#')}" style="display:inline-block;margin:0 6px;color:#2563eb;text-decoration:none;font-weight:600;">${escapeHtml(link.label || 'Link')}</a>
    `).join('');

    return `<div style="text-align:${align};">${links || '<span style="color:#9ca3af;">Adicione links sociais</span>'}</div>`;
  }

  if (block.type === 'custom-html') {
    return block.html || '';
  }

  return '';
}

function renderBlocks() {
  const canvas = document.getElementById('email-canvas');
  if (!canvas) return;

  if (!state.blocks.length) {
    canvas.innerHTML = `
      <div class="empty-state">
        <strong>Construtor vazio</strong>
        <p>Adicione blocos ou insira o cabeçalho padrão para começar.</p>
      </div>
    `;
    return;
  }

  canvas.innerHTML = state.blocks.map((block, index) => `
    <article class="block-card ${block.id === state.selectedBlockId ? 'selected' : ''}" data-id="${block.id}">
      <header class="block-card-header">
        <span class="block-type">${blockTypes[block.type]?.label || block.type}</span>
        <div class="block-actions">
          <button type="button" data-action="move-up" data-id="${block.id}" ${index === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" data-action="move-down" data-id="${block.id}" ${index === state.blocks.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" data-action="duplicate" data-id="${block.id}">Duplicar</button>
          <button type="button" data-action="delete" data-id="${block.id}">Excluir</button>
        </div>
      </header>
      <div class="block-preview">${renderBlock(block)}</div>
    </article>
  `).join('');
}

function renderInspector() {
  const inspector = document.getElementById('block-inspector');
  if (!inspector) return;

  const block = getSelectedBlock();

  if (!block) {
    inspector.innerHTML = `
      <div class="inspector-empty">
        <strong>Nenhum bloco selecionado</strong>
        <p>Selecione um bloco no construtor para editar suas propriedades.</p>
      </div>
    `;
    return;
  }

  inspector.innerHTML = `
    <h3>${blockTypes[block.type]?.label || block.type}</h3>
    ${renderInspectorFields(block)}
  `;
}

function renderInspectorFields(block) {
  if (block.type === 'heading') {
    return `
      <label>Texto<input type="text" data-field="text" value="${escapeHtml(block.text || '')}" /></label>
      <label>Nível
        <select data-field="level">
          <option value="h1" ${block.level === 'h1' ? 'selected' : ''}>H1</option>
          <option value="h2" ${block.level === 'h2' ? 'selected' : ''}>H2</option>
          <option value="h3" ${block.level === 'h3' ? 'selected' : ''}>H3</option>
        </select>
      </label>
      <label>Alinhamento
        <select data-field="align">
          <option value="left" ${block.align === 'left' ? 'selected' : ''}>Esquerda</option>
          <option value="center" ${block.align === 'center' ? 'selected' : ''}>Centro</option>
          <option value="right" ${block.align === 'right' ? 'selected' : ''}>Direita</option>
        </select>
      </label>
    `;
  }

  if (block.type === 'text') {
    return `
      <label>Texto<textarea data-field="text" rows="6">${escapeHtml(block.text || '')}</textarea></label>
      <label>Alinhamento
        <select data-field="align">
          <option value="left" ${block.align === 'left' ? 'selected' : ''}>Esquerda</option>
          <option value="center" ${block.align === 'center' ? 'selected' : ''}>Centro</option>
          <option value="right" ${block.align === 'right' ? 'selected' : ''}>Direita</option>
        </select>
      </label>
    `;
  }

  if (block.type === 'image') {
    return `
      <label>URL da imagem<input type="url" data-field="src" value="${escapeHtml(block.src || '')}" /></label>
      <label>Texto alternativo<input type="text" data-field="alt" value="${escapeHtml(block.alt || '')}" /></label>
      <label>Largura<input type="text" data-field="width" value="${escapeHtml(block.width || '100%')}" /></label>
      <label>Link<input type="url" data-field="link" value="${escapeHtml(block.link || '')}" /></label>
      <label>Alinhamento
        <select data-field="align">
          <option value="left" ${block.align === 'left' ? 'selected' : ''}>Esquerda</option>
          <option value="center" ${block.align === 'center' ? 'selected' : ''}>Centro</option>
          <option value="right" ${block.align === 'right' ? 'selected' : ''}>Direita</option>
        </select>
      </label>
    `;
  }

  if (block.type === 'button') {
    return `
      <label>Texto<input type="text" data-field="text" value="${escapeHtml(block.text || '')}" /></label>
      <label>URL<input type="url" data-field="url" value="${escapeHtml(block.url || '')}" /></label>
      <label>Cor de fundo<input type="color" data-field="background" value="${escapeHtml(block.background || '#2563eb')}" /></label>
      <label>Cor do texto<input type="color" data-field="color" value="${escapeHtml(block.color || '#ffffff')}" /></label>
      <label>Raio da borda<input type="number" data-field="radius" value="${escapeHtml(block.radius || 8)}" /></label>
      <label>Alinhamento
        <select data-field="align">
          <option value="left" ${block.align === 'left' ? 'selected' : ''}>Esquerda</option>
          <option value="center" ${block.align === 'center' ? 'selected' : ''}>Centro</option>
          <option value="right" ${block.align === 'right' ? 'selected' : ''}>Direita</option>
        </select>
      </label>
    `;
  }

  if (block.type === 'divider') {
    return `
      <label>Cor<input type="color" data-field="color" value="${escapeHtml(block.color || '#e5e7eb')}" /></label>
      <label>Espessura<input type="number" min="1" data-field="thickness" value="${escapeHtml(block.thickness || 1)}" /></label>
      <label>Largura<input type="text" data-field="width" value="${escapeHtml(block.width || '100%')}" /></label>
    `;
  }

  if (block.type === 'spacer') {
    return `<label>Altura<input type="number" min="0" data-field="height" value="${escapeHtml(block.height || 32)}" /></label>`;
  }

  if (block.type === 'columns') {
    return `
      <label>Colunas<input type="number" min="1" max="4" data-field="columns" value="${escapeHtml(block.columns || 2)}" /></label>
      <label>Espaçamento<input type="number" min="0" data-field="gap" value="${escapeHtml(block.gap || 16)}" /></label>
    `;
  }

  if (block.type === 'social') {
    return `
      <label>Alinhamento
        <select data-field="align">
          <option value="left" ${block.align === 'left' ? 'selected' : ''}>Esquerda</option>
          <option value="center" ${block.align === 'center' ? 'selected' : ''}>Centro</option>
          <option value="right" ${block.align === 'right' ? 'selected' : ''}>Direita</option>
        </select>
      </label>
      <p class="inspector-note">Edite os links sociais no HTML exportado ou adicione-os posteriormente.</p>
    `;
  }

  if (block.type === 'custom-html') {
    return `
      <label>HTML personalizado<textarea data-field="html" rows="12">${escapeHtml(block.html || '')}</textarea></label>
      <div class="html-suggestions">
        <button type="button" data-action="suggest-header">Sugerir cabeçalho</button>
        <button type="button" data-action="suggest-footer">Sugerir rodapé</button>
      </div>
    `;
  }

  return '<p class="inspector-note">Este tipo de bloco não possui propriedades editáveis.</p>';
}

function renderSettings() {
  const settings = state.settings;

  return `
    <label>Nome da empresa<input type="text" data-setting="companyName" value="${escapeHtml(settings.companyName || '')}" /></label>
    <label>CNPJ<input type="text" data-setting="companyCnpj" value="${escapeHtml(settings.companyCnpj || '')}" /></label>
    <label>Endereço<input type="text" data-setting="companyAddress" value="${escapeHtml(settings.companyAddress || '')}" /></label>
    <label>URL de descadastro<input type="url" data-setting="unsubscribeUrl" value="${escapeHtml(settings.unsubscribeUrl || '')}" /></label>
    <label>Informações legais<textarea data-setting="legalInfo" rows="3">${escapeHtml(settings.legalInfo || '')}</textarea></label>
    <label>Logo versão light<input type="url" data-setting="logoLightUrl" value="${escapeHtml(settings.logoLightUrl || '')}" /></label>
    <label>Logo versão dark<input type="url" data-setting="logoDarkUrl" value="${escapeHtml(settings.logoDarkUrl || '')}" /></label>
    <label>Cor primária<input type="color" data-setting="primaryColor" value="${escapeHtml(settings.primaryColor || '#2563eb')}" /></label>
    <label>Cor do texto<input type="color" data-setting="textColor" value="${escapeHtml(settings.textColor || '#111827')}" /></label>
    <label>Cor de fundo<input type="color" data-setting="backgroundColor" value="${escapeHtml(settings.backgroundColor || '#ffffff')}" /></label>
  `;
}

function updateBlockField(id, field, value) {
  const block = getBlock(id);
  if (!block) return;
  block[field] = value;
  renderBlocks();
}

function updateSetting(field, value) {
  state.settings[field] = value;
}

function exportHtml() {
  const body = state.blocks.map(block => renderBlock(block)).join('\n');
  const settings = state.settings;

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(settings.companyName || 'E-mail')}</title>
</head>
<body style="margin:0;padding:0;background:${escapeHtml(settings.backgroundColor || '#ffffff')};color:${escapeHtml(settings.textColor || '#111827')};">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
    <tr>
      <td align="center" style="padding:24px 16px;">
        <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;">
          <tr>
            <td style="padding:24px;background:#ffffff;border-radius:12px;">
              ${body}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function bindEvents() {
  document.addEventListener('click', event => {
    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) return;

    const action = actionButton.dataset.action;
    const id = actionButton.dataset.id;

    if (action === 'move-up') {
      const index = state.blocks.findIndex(block => block.id === id);
      moveBlock(index, index - 1);
    }

    if (action === 'move-down') {
      const index = state.blocks.findIndex(block => block.id === id);
      moveBlock(index, index + 1);
    }

    if (action === 'duplicate') duplicateBlock(id);
    if (action === 'delete') deleteBlock(id);

    if (action === 'select-block') selectBlock(id);

    if (action === 'insert-header') insertHeaderBeforeBlocks();
    if (action === 'insert-footer') insertFooterAfterBlocks();

    if (action === 'suggest-header') {
      const block = getSelectedBlock();
      if (block) {
        block.html = buildDefaultHeaderHtml();
        renderBlocks();
        renderInspector();
      }
    }

    if (action === 'suggest-footer') {
      const block = getSelectedBlock();
      if (block) {
        block.html = buildDefaultFooterHtml();
        renderBlocks();
        renderInspector();
      }
    }
  });

  document.addEventListener('input', event => {
    const field = event.target.dataset.field;
    const setting = event.target.dataset.setting;

    if (field && state.selectedBlockId) {
      updateBlockField(state.selectedBlockId, field, event.target.value);
    }

    if (setting) updateSetting(setting, event.target.value);
  });
}

function init() {
  bindEvents();
  renderBlocks();
  renderInspector();
}

document.addEventListener('DOMContentLoaded', init);
=======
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
>>>>>>> 0cb254b5566e8cb2e2b0279af1cc30727d98470b
