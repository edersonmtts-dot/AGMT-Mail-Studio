/* AGMT Studio mail · interface.js
   ÚNICA camada de design, layout, navegação, busca, sino, sugestões, diálogos e responsividade.
   Inclui as funções de descartar.js, importar.js e navegacao.js (não carregue esses arquivos junto).
   Carregue com <script src="/static/interface.js"></script> ao final do index.html. */
(function(){
const css=document.createElement('style');css.id='agmt-interface-css';css.textContent=`/* §1 base e estrutura original + design AGMT */

/* =====================================================================
   AGMT MAIL STUDIO · GUIA RÁPIDO DE COR
   ---------------------------------------------------------------------
   PARA TROCAR A COR VIOLETA DE TODO O PAINEL, ALTERE APENAS A LINHA:

       --brand: #1C3DD4;        <-- (bloco "COR DA MARCA" logo abaixo)

   Todos os tons derivados (gradientes, fundos claros, bordas, sombras e
   foco) são calculados automaticamente a partir dessa cor. Exemplos:
   azul #174DC9 · verde #0E8A5F · laranja #D9480F.
   Outra opção sem editar código: Configurações > Aparência.
   Dica: use uma cor escura o bastante para o texto branco dos botões
   continuar legível (contraste mínimo recomendado de 3:1).

   LAYOUT: o painel ocupa 100% da tela (como uma janela de navegador em
   tela cheia). O menu lateral e o cabeçalho ficam fixos; o conteúdo rola.
   ===================================================================== */

/* ---------- 1) COR DA MARCA (ÚNICO PONTO DE TROCA) ---------- */
:root{
  --brand:#1C3DD4;        /* <<< COR PRINCIPAL DO PAINEL */
  --accent-2:#DCE4FF;     /* cor secundária do botão "Sugestões" (opcional) */
}

/* ---------- 2) TONS DERIVADOS (NÃO PRECISA EDITAR) ----------
   Valores fixos abaixo servem de reserva para navegadores sem suporte a
   color-mix(). Em navegadores atuais, eles são sobrescritos pelo bloco
   @supports a partir de --brand. Só edite esta reserva se precisar
   suportar navegadores antigos com outra cor.                          */
:root{
  --brand-light:#4F6BF2;      /* início do degradê dos botões principais */
  --brand-dark:#3651E0;       /* fim do degradê e links do e-mail */
  --brand-tint:#EEF2FF;       /* fundos claros: ícones, item de menu ativo */
  --brand-tint-2:#E8EDFF;     /* item de template selecionado */
  --brand-tint-3:#C7D3FF;     /* início do botão "Sugestões" */
  --brand-line:#DDE5FF;       /* bordas suaves ao passar o mouse */
  --brand-border:#7F95F5;     /* bordas de seleção e botão principal */
  --brand-ink:#2A3FA8;        /* texto sobre fundos claros da marca */
  --brand-glow:rgba(67,97,238,.28);   /* sombras coloridas */
  --brand-ring:rgba(67,97,238,.14);   /* anel de foco/seleção */
}
@supports (color:color-mix(in srgb,red 50%,blue)){
  :root{
    --brand-light:color-mix(in srgb,var(--brand) 88%,#fff);
    --brand-dark:color-mix(in srgb,var(--brand) 82%,#000);
    --brand-tint:color-mix(in srgb,var(--brand) 11%,#fff);
    --brand-tint-2:color-mix(in srgb,var(--brand) 14%,#fff);
    --brand-tint-3:color-mix(in srgb,var(--brand) 38%,#fff);
    --brand-line:color-mix(in srgb,var(--brand) 16%,#fff);
    --brand-border:color-mix(in srgb,var(--brand) 72%,#fff);
    --brand-ink:color-mix(in srgb,var(--brand) 72%,#000);
    --brand-glow:color-mix(in srgb,var(--brand) 30%,transparent);
    --brand-ring:color-mix(in srgb,var(--brand) 12%,transparent);
  }
}

/* ---------- 3) NEUTROS E ESTRUTURA (não dependem da marca) ---------- */
:root{--ink:#111827;--text:#374151;--muted:#6b7280;--faint:#9ca3af;--line:#e5e7eb;--bg:#ffffff;--card:#fff;--danger:#e5241d}
*{box-sizing:border-box}html,body{height:100%}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--bg);color:var(--ink);font:400 14px/1.55 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden}button,input,select,textarea{font:inherit;color:inherit}button{cursor:pointer}[hidden]{display:none!important}svg{flex:none}
:focus-visible{outline:2px solid var(--brand);outline-offset:2px}

/* ---------- 4) TELA CHEIA ----------
   .frame ocupa 100% da largura e da altura da janela do navegador. */
.frame{width:100vw;height:100vh;height:100dvh;background:var(--bg);display:grid;grid-template-columns:240px minmax(0,1fr)}
.frame.collapsed{grid-template-columns:78px minmax(0,1fr)}
.side{background:#fff;padding:22px 16px 16px;border-right:1px solid #eef0f6;display:flex;flex-direction:column;gap:20px;min-width:0;min-height:0;height:100%;overflow-y:auto}
.brandrow{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 6px}
/* Logo + palavra "mail" (Poppins) ao lado da imagem */
.brandname{display:flex;align-items:center;gap:8px;min-width:0}.logo{width:66px;height:auto;display:block;border-radius:6px}
.brandtxt{font-family:Poppins,system-ui,sans-serif;font-weight:600;font-size:20px;line-height:1;letter-spacing:-.01em;color:var(--ink);padding-top:3px}
.icon-btn{width:32px;height:32px;border-radius:9px;border:0;background:transparent;color:var(--text);display:grid;place-items:center}.icon-btn:hover{background:#f1f2f8}
.menu{display:flex;flex-direction:column;gap:2px}.mi{display:flex;align-items:center;gap:12px;border:0;background:transparent;border-radius:11px;padding:10px 12px;color:var(--text);text-align:left;width:100%;font-size:13px}.mi:hover{background:#f6f6fc}.mi[aria-current=page]{background:var(--brand-tint);color:var(--brand);font-weight:500}.mi svg{width:18px;height:18px;stroke:currentColor}
/* Rodapé do menu lateral: opção Sair */
.side-foot{margin-top:auto;padding-top:12px;border-top:1px solid #eef0f6}.side-foot .mi:hover{background:#fdeceb;color:#b4231d}
.collapsed .lbl,.collapsed .brandtxt{display:none}.collapsed .mi{justify-content:center;padding:11px 0}.collapsed .brandrow{flex-direction:column;gap:10px}.collapsed .logo{width:46px}
.main{min-width:0;min-height:0;height:100%;display:flex;flex-direction:column;overflow:hidden}
.top{flex:none;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:18px 30px;flex-wrap:wrap}.crumb{font-size:13px;color:var(--text)}
.top-actions{display:flex;align-items:center;gap:12px}.search{display:flex;align-items:center;gap:9px;background:#fff;border:1px solid #eef0f6;border-radius:12px;padding:0 14px;height:40px;width:min(300px,38vw);box-shadow:0 2px 8px #3a3f6a0d}.search input{border:0;outline:0;background:transparent;width:100%;font-size:13px}.search svg{width:16px;height:16px;color:var(--muted)}
.bell{width:40px;height:40px;border-radius:12px;border:1px solid #eef0f6;background:#fff;display:grid;place-items:center;position:relative;box-shadow:0 2px 8px #3a3f6a0d}.bell svg{width:18px;height:18px}
.pop{position:absolute;right:0;top:46px;z-index:30;background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 34px #3a3f6a26;padding:14px;width:250px;font-size:12px;color:var(--text);text-align:left}
/* Botão "Sugestões": degradê entre a cor da marca (clara) e --accent-2 */
.ai{display:flex;align-items:center;gap:8px;height:40px;border-radius:12px;border:1px solid #fff;padding:0 16px;background:linear-gradient(100deg,var(--brand-tint-3),var(--accent-2));color:#232644;font-weight:500;box-shadow:0 4px 14px var(--brand-ring)}.ai svg{width:16px;height:16px}
#pgCampaign{flex:1;min-height:0;display:flex;flex-direction:column}
.titlebar{flex:none;background:#fff;padding:20px 30px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;box-shadow:0 1px 0 #eef0f6}.titlebar h1{margin:0;font-size:26px;line-height:1.2;font-weight:500}.titlebar p{margin:2px 0 0;color:var(--muted);font-size:13px}
.actions{display:flex;gap:12px;flex-wrap:wrap}.btn{height:42px;border-radius:12px;border:1px solid #fff;padding:0 18px;display:inline-flex;align-items:center;gap:9px;font-weight:500;font-size:13px;background:linear-gradient(#f2f3f7,#e6e8ee);box-shadow:0 3px 9px #3a3f6a24,inset 0 1px 0 #fff;color:#2a2d44}.btn:hover{filter:brightness(.98)}.btn svg{width:16px;height:16px}
/* Botão principal (Enviar campanha, Exportar HTML) */
.btn.primary{background:linear-gradient(135deg,var(--brand-light),var(--brand-dark));color:#fff;border-color:var(--brand-border);box-shadow:0 6px 18px var(--brand-glow),inset 0 1px 0 #ffffff55}.btn.small{height:34px;padding:0 12px;font-size:12px;border-radius:10px}
/* Área de trabalho: única região que rola; colunas laterais ficam fixas ao rolar */
.work{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:clamp(240px,17vw,300px) minmax(0,1fr) clamp(240px,17vw,300px);gap:22px;padding:0 30px 34px;align-items:start;background:#f7f8fc}.work>*{margin-top:26px}
.card{background:var(--card);border-radius:20px;padding:22px 20px;border:1px solid #f0f1f7;box-shadow:0 4px 24px #3a3f6a14;min-width:0}.card h2{margin:0 0 4px;font-size:15px;font-weight:500}.card .sub{margin:0 0 18px;color:var(--muted);font-size:12px}.card h3{margin:16px 0 10px;font-size:13px;font-weight:400;color:var(--text)}
.left,.right{position:sticky;top:26px;max-height:calc(100vh - 250px);max-height:calc(100dvh - 250px);overflow:auto}.pal{display:flex;align-items:center;gap:12px;width:100%;padding:9px 12px;margin-bottom:9px;border-radius:12px;border:1px solid #f0f1f7;background:#fff;box-shadow:0 2px 8px #3a3f6a10;text-align:left;cursor:grab}.pal:active{cursor:grabbing}.pal .ic{width:26px;height:26px;border-radius:8px;background:var(--brand-tint);color:var(--brand);display:grid;place-items:center}.pal svg{width:15px;height:15px}
.tpl{display:block;width:100%;text-align:left;padding:11px 14px;margin-bottom:9px;border-radius:12px;border:1px solid #edeef6;background:#fff;box-shadow:0 2px 8px #3a3f6a0d}.tpl[aria-pressed=true]{background:var(--brand-tint-2);border-color:var(--brand-border);color:var(--brand-ink)}
.mail{background:#fff;border-radius:20px;border:1px solid #f0f1f7;box-shadow:0 4px 24px #3a3f6a14;overflow:hidden;max-width:780px;margin:0 auto;min-width:0}.subj{padding:22px 28px 14px;border-bottom:1px solid #eceef5}.s1{border:0;outline:0;width:100%;font-size:26px;font-weight:600;line-height:1.25;background:transparent;color:var(--ink);padding:0}.s1::placeholder{color:#c1c4d2}.s2{border:0;outline:0;width:100%;font-size:12px;color:var(--muted);background:transparent;padding:4px 0 0}.s2::placeholder{color:#b8bccb}
.body{padding:20px 28px 34px;min-height:320px;background:#fff}.empty{border:1.5px dashed var(--brand-border);border-radius:14px;padding:26px;text-align:center;color:var(--muted)}
/* Bloco selecionado: contorno na cor da marca */
.block{position:relative;border:1.5px solid transparent;border-radius:14px;margin:7px 0;padding-left:10px;padding-right:10px;outline:0}.block:hover{border-color:var(--brand-line)}.block.sel{border-color:var(--brand);box-shadow:0 0 0 4px var(--brand-ring)}.block.over-before::before,.block.over-after::after{content:"";position:absolute;left:0;right:0;height:3px;border-radius:2px;background:var(--brand)}.block.over-before::before{top:-6px}.block.over-after::after{bottom:-6px}
.edit{outline:0;min-height:24px;white-space:pre-wrap;word-break:break-word}.edit:focus{box-shadow:0 0 0 2px var(--brand-ring);border-radius:6px}.cols{display:grid;grid-template-columns:1fr 1fr;gap:16px}.block img{display:block;width:100%;height:auto;border-radius:14px}.divider{height:1px;border:0;background:#e5e7f2;margin:0}.spacer{height:20px;border-radius:8px;background:repeating-linear-gradient(135deg,var(--brand-tint) 0 6px,transparent 6px 12px)}
.cta{display:inline-block;color:#fff;border-radius:12px;padding:13px 24px;font-weight:600;text-align:center;box-shadow:0 6px 18px var(--brand-glow);border:0;outline:0}.ctawrap{text-align:center}
.tools{position:absolute;top:-17px;left:14px;display:none;gap:3px;background:#fff;border:1px solid var(--brand-line);border-radius:10px;padding:3px;box-shadow:0 5px 16px #3a3f6a22;z-index:3}.tools button{width:28px;height:26px;border:0;background:transparent;border-radius:7px;color:var(--text);display:grid;place-items:center;font-size:12px}.tools button:hover{background:var(--brand-tint)}.block.sel .tools{display:flex}
.del{position:absolute;top:-10px;right:-10px;width:23px;height:23px;border-radius:7px;background:var(--danger);color:#fff;border:0;display:none;place-items:center;z-index:4;box-shadow:0 4px 10px #e5241d55;font-weight:700;line-height:1}.block.sel .del{display:grid}
.extras{display:none;margin:12px 0 4px;gap:8px}.block.sel .extras{display:grid}.fld{width:100%;border:1px solid #eceef6;background:#f8f9fc;border-radius:11px;padding:10px 12px;font-size:12px;color:var(--text);min-width:0}.fld[aria-invalid=true]{border-color:var(--danger);background:#fff5f5}.msg{color:#b4231d;font-size:11px;margin:0}
.props label{display:block;font-size:13px;color:var(--text);margin:16px 0 8px}.props label:first-of-type{margin-top:6px}.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sel2{appearance:none;-webkit-appearance:none;width:100%;border:1px solid #eceef6;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237d8296' stroke-width='2'%3E%3Cpath d='m7 15 5 5 5-5M7 9l5-5 5 5'/%3E%3C/svg%3E") no-repeat right 10px center;border-radius:11px;padding:10px 26px 10px 12px;font-size:12.5px;box-shadow:0 2px 8px #3a3f6a0d;color:var(--text);text-overflow:ellipsis}.sel2:disabled,.fld:disabled{opacity:.5}
.colorrow{display:flex;gap:10px;align-items:center}.swatch{width:40px;height:40px;border-radius:12px;border:1px solid #e5e7f2;background:#fff;padding:3px;cursor:pointer;flex:none}.colorrow .fld{background:#fff;box-shadow:0 2px 8px #3a3f6a0d}.hint{font-size:11px;color:var(--muted);margin-top:14px}
.page{flex:1;min-height:0;overflow:auto;padding:26px 30px 36px;background:#f7f8fc}.page h1{font-size:26px;font-weight:500;margin:0 0 4px}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px;margin-top:22px}.tag{display:inline-block;background:var(--brand-tint);color:var(--brand-ink);border-radius:20px;padding:3px 10px;font-size:11px;font-weight:500;margin-bottom:12px}.card details{margin-top:12px;color:var(--text);font-size:12px}.card summary{cursor:pointer;color:var(--brand)}
dialog{border:0;border-radius:22px;padding:0;max-width:min(760px,94vw);width:100%;box-shadow:0 30px 90px #1d1f3350;color:var(--ink)}dialog::backdrop{background:#1d1f3366;backdrop-filter:blur(3px)}.dlg{padding:24px}.dlg h2{margin:0 0 10px;font-size:18px;font-weight:500}.dlg ul{padding:0;margin:12px 0;list-style:none}.dlg li{padding:9px 12px;border-radius:10px;margin-bottom:6px;font-size:12px;background:#f3f4fa}.dlg li.err{background:#fdeceb;color:#8e1f19}.dlg li.warn{background:#fff6df;color:#765000}.dlg li.ok{background:#e9f8ef;color:#13633a}.dlgbar{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:18px}.pv{display:flex;justify-content:center;background:#eef0f7;border-radius:14px;padding:12px}.pv iframe{width:min(100%,680px);height:62vh;border:0;border-radius:10px;background:#fff}.pv.mobile iframe{width:375px;max-width:100%}.seg{display:flex;gap:6px;margin:10px 0}.seg button{height:34px;border-radius:10px;border:1px solid var(--line);background:#fff;padding:0 14px}.seg button[aria-pressed=true]{background:var(--brand-tint);border-color:var(--brand-border);color:var(--brand-ink)}
.toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:#1d1f33;color:#fff;padding:11px 18px;border-radius:12px;font-size:12.5px;z-index:99;max-width:min(560px,92vw);box-shadow:0 12px 30px #1d1f3344}.toast.err{background:#b4231d}
.appear{max-width:520px;margin-top:22px}.appear .colorrow{margin:10px 0 14px}
/* Tela exibida depois de "Sair" (cobre o painel inteiro) */
.bye{position:fixed;inset:0;z-index:300;display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 50% 30%,var(--brand-tint),var(--bg) 70%)}.byebox{background:#fff;border-radius:24px;padding:36px;max-width:460px;text-align:center;box-shadow:0 24px 70px #1d1f3326}.byebox img{width:78px;margin-bottom:14px;border-radius:8px}.byebox h2{margin:0 0 8px;font-size:22px;font-weight:600}.byebox p{margin:0 0 22px;color:var(--text)}
@media(max-width:1180px){.work{grid-template-columns:240px minmax(0,1fr)}.right{grid-column:1/-1;position:static;max-height:none}.right .grid3{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:0 18px}}
@media(max-width:860px){.frame{grid-template-columns:70px minmax(0,1fr)}.lbl,.brandtxt{display:none}.mi{justify-content:center;padding:11px 0}.brandrow{flex-direction:column}.logo{width:46px}.work{grid-template-columns:minmax(0,1fr);padding:0 16px 24px}.left,.right{position:static;max-height:none}.top,.titlebar,.page{padding-left:16px;padding-right:16px}.search{width:min(190px,36vw)}.body,.subj{padding-left:16px;padding-right:16px}.cols{grid-template-columns:1fr}.ai span{display:none}.ai{padding:0 12px}}
@media(prefers-reduced-motion:no-preference){.btn,.mi,.pal,.tpl{transition:background .15s,box-shadow .15s,filter .15s}}

/* ===================== DESIGN AGMT MAIL (plataforma) ===================== */
:root{--surface:#f8f9fc;--bd:#e8eaf0}
body{background:#fff}
.frame{grid-template-columns:272px minmax(0,1fr);background:#fff}.frame.collapsed{grid-template-columns:84px minmax(0,1fr)}
.side{background:#fff;padding:24px 16px 16px;border-right:1px solid var(--bd);gap:18px}
/* ---- MARCA (PNG): ajuste aqui o tamanho exibido ---- */
.brandrow{padding:0 4px;justify-content:flex-start}.brandname{min-width:0;display:block}
.logo{width:200px;height:44px;display:block;image-rendering:auto}
.logo-mark{display:none;width:36px;height:36px;image-rendering:auto}
.collapsed .logo{display:none}.collapsed .logo-mark{display:block;margin:0 auto}.collapsed .brandrow{justify-content:center;padding:0}
.biglogo{display:block;width:280px;max-width:100%;height:auto;aspect-ratio:1834.8/403.7;margin:0 auto 20px;image-rendering:auto}
.topl{display:flex;align-items:center;gap:10px;min-width:0}.topl .icon-btn{border:1px solid var(--bd);width:36px;height:36px;border-radius:10px}
.menu{gap:4px}.mi{padding:11px 14px;border-radius:10px;font-size:15px;font-weight:500;color:#1f2937;gap:14px}.mi:hover{background:#f3f5fb}.mi[aria-current=page]{background:var(--brand-tint);color:var(--brand);font-weight:600}.mi svg{width:20px;height:20px}
.planbox{margin-top:auto;border:1px solid var(--bd);background:var(--surface);border-radius:14px;padding:16px}.planbox h4{margin:0 0 12px;font-size:15px;font-weight:600;color:var(--ink)}
.planrow{display:flex;justify-content:space-between;font-size:12.5px;color:var(--text);margin-bottom:6px}.bar{height:5px;border-radius:99px;background:#e5e7eb;overflow:hidden;margin-bottom:12px}.bar i{display:block;height:100%;background:var(--brand);border-radius:99px}
.planbox p{margin:6px 0 0;padding-top:12px;border-top:1px solid var(--bd);font-size:12.5px;color:var(--text)}.planbox p a{color:var(--brand);font-weight:600;cursor:pointer}
.side-foot{margin-top:0;border-top:0;padding-top:0}.collapsed .planbox{display:none}.main{background:#fff}
.top{padding:14px 32px;border-bottom:1px solid var(--bd);background:#fff;flex-wrap:nowrap}.crumb{font-size:19px;font-weight:500;color:var(--ink)}
.search{background:#f3f4f8;border:0;box-shadow:none;border-radius:10px;height:42px;width:min(340px,34vw)}
.bell{background:transparent;border:0;box-shadow:none;border-radius:10px;width:40px;height:40px}.bell:hover,.icon-btn:hover{background:#f3f5fb}
.ai{background:var(--brand-tint);border:0;box-shadow:none;color:var(--brand);border-radius:10px;font-weight:600}
.userpill{display:flex;align-items:center;gap:10px;padding-left:6px}.avatar{width:36px;height:36px;border-radius:50%;background:#f97316;color:#fff;display:grid;place-items:center;font-weight:600;font-size:13px}
.userpill b{display:block;font-size:13px;font-weight:500;line-height:1.2;color:var(--ink)}.userpill small{display:block;font-size:12px;color:var(--muted);line-height:1.2}
.titlebar{box-shadow:none;border-bottom:1px solid var(--bd);padding:18px 32px}.titlebar h1{font-size:22px;font-weight:600}
.btn{background:#fff;border:1px solid #d9dce6;box-shadow:none;border-radius:10px;font-weight:500;color:var(--ink)}.btn:hover{background:#f6f7fb;filter:none}
.btn.primary{background:var(--brand);border-color:var(--brand);color:#fff;box-shadow:none}.btn.primary:hover{background:var(--brand-dark)}
.work,.page{background:#fff}.work{padding:0 32px 34px}
.card{border-radius:14px;border:1px solid var(--bd);box-shadow:none;background:#fff}.card h2{font-size:16px;font-weight:600}
.pal,.tpl{border:1px solid var(--bd);box-shadow:none;border-radius:10px;background:#fff}.pal:hover,.tpl:hover{border-color:var(--brand-border);background:var(--brand-tint)}
.mail{border-radius:14px;border:1px solid var(--bd);box-shadow:none}
.fld,.sel2{border:1px solid #d9dce6;background:#fff;box-shadow:none;border-radius:10px}
.page{padding:28px 32px 40px}.page h1{font-size:22px;font-weight:600;margin-bottom:16px}.cards{gap:16px}
.banner{display:flex;gap:18px;align-items:flex-start;background:#edf1fd;border:1px solid #dbe3f8;border-radius:14px;padding:24px;margin-bottom:20px}
.banner .bi{width:58px;height:58px;border-radius:12px;background:#dde5fb;color:var(--brand);display:grid;place-items:center;flex:none}
.banner h2{margin:0 0 4px;font-size:21px;font-weight:600;color:var(--brand)}.banner p{margin:0 0 16px;color:var(--text);font-size:14px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;margin-bottom:20px}
.stat{background:#fff;border:1px solid var(--bd);border-radius:14px;padding:18px 20px;display:flex;flex-direction:column;gap:14px}
.stat .si{width:50px;height:50px;border-radius:50%;display:grid;place-items:center;color:#fff}.stat .si svg{width:22px;height:22px}
.stat span{font-size:13px;color:var(--text)}.stat strong{font-size:30px;font-weight:700;color:var(--ink);line-height:1}
.chartcard{display:grid;grid-template-columns:minmax(220px,300px) minmax(0,1fr);border:1px solid var(--bd);border-radius:14px;overflow:hidden;margin-bottom:20px}
.chartcard>div{padding:22px}.chartcard>div:first-child{border-right:1px solid var(--bd)}.chartcard h3{margin:0 0 14px;font-size:18px;font-weight:600;color:var(--ink)}
.chartcard .k{font-size:13px;color:var(--muted)}.chartcard .v{font-size:30px;font-weight:700;color:var(--ink);margin-bottom:14px}
.bars{display:flex;align-items:flex-end;gap:14px;height:230px;border-bottom:1px solid var(--bd);padding-top:8px}.bars .col{flex:1;height:100%;display:flex;align-items:flex-end}.bars .col b{display:block;width:100%;border-radius:6px 6px 0 0;background:var(--brand)}
.legend{display:flex;gap:16px;font-size:12px;color:var(--text);margin-bottom:12px}.legend i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--brand);margin-right:6px}
.stepper{flex:none;display:flex;align-items:center;gap:12px 12px;padding:12px 32px;border-bottom:1px solid var(--bd);background:#fff;flex-wrap:wrap}
.stepper button{display:flex;align-items:center;gap:10px;border:0;background:transparent;font-weight:500;color:var(--muted);padding:2px 4px;border-radius:8px}
.stepper b{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#eef0f6;color:var(--muted);font-size:13px}
.stepper .on{color:var(--brand)}.stepper .on b{background:var(--brand);color:#fff}.stepper .done{color:var(--ink)}.stepper .done b{background:#16a34a;color:#fff}
.stepper i{flex:0 0 48px;height:2px;background:var(--bd)}
#pgPick{flex:1;min-height:0;overflow:auto;padding:28px 32px 40px}#pgPick h1{margin:0 0 4px;font-size:22px;font-weight:600}
.choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-top:22px}
.choice{text-align:left;border:1px solid var(--bd);border-radius:14px;background:#fff;padding:20px;display:flex;flex-direction:column;gap:8px}.choice:hover{border-color:var(--brand-border);background:var(--brand-tint)}
.choice .ic{width:42px;height:42px;border-radius:12px;background:var(--brand-tint);color:var(--brand);display:grid;place-items:center}.choice .ic svg{width:20px;height:20px}.choice strong{font-size:15px}.choice span{font-size:13px;color:var(--muted)}
#dlgTpl{max-width:min(820px,94vw)}#tplBody{min-height:260px;max-height:58vh;overflow:auto;padding-right:4px}
#tplBody h3{margin:14px 0 8px;font-size:13px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
.tplitem{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 14px;border:1px solid var(--bd);border-radius:12px;margin-bottom:8px}.tplitem b{display:block;font-weight:500}.tplitem small{color:var(--muted)}
#tplBody textarea{min-height:150px;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;resize:vertical;margin:8px 0}#tplBody ul{padding:0;margin:10px 0;list-style:none}#tplBody li{padding:8px 12px;border-radius:10px;margin-bottom:6px;font-size:12.5px;background:#f3f4fa}
#tplBody li.err{background:#fdeceb;color:#8e1f19}#tplBody li.warn{background:#fff6df;color:#765000}#tplBody li.ok{background:#e9f8ef;color:#13633a}
.edit a{color:var(--brand-dark);text-decoration:underline}
.rtbar{position:fixed;z-index:200;display:flex;flex-wrap:wrap;gap:4px;align-items:center;max-width:min(600px,96vw);background:#111827;color:#fff;border-radius:12px;padding:6px;box-shadow:0 12px 32px #11182766}
.rtbar[hidden]{display:none}.rtbar button,.rtbar .rc{min-width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:#fff;display:inline-grid;place-items:center;font-size:14px;padding:0 6px;cursor:pointer}
.rtbar button:hover,.rtbar .rc:hover{background:#ffffff22}.rtbar button.on{background:var(--brand)}.rtbar svg{width:16px;height:16px}
.rtbar select{height:32px;border-radius:8px;border:0;background:#1f2937;color:#fff;padding:0 6px;font-size:12.5px;max-width:120px}
.rtbar .sep{width:1px;height:20px;background:#ffffff33;margin:0 2px}
.rtbar .rc{position:relative;overflow:hidden}.rtbar .rc input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}.rtbar .rc span{pointer-events:none;font-weight:700;border-bottom:3px solid #fff;line-height:1}
.rtlink{flex-basis:100%;display:flex;gap:6px;align-items:center;background:#fff;border-radius:8px;padding:6px;color:#111827}.rtlink input{flex:1;min-width:140px;height:34px;padding:0 10px;margin:0}.rtlink .btn{height:34px}.rtlink .lmsg{font-size:11px;color:#b4231d}
.pgrp{margin:20px 0 2px;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);padding-top:14px;border-top:1px solid var(--bd)}
.rngrow{display:grid;grid-template-columns:minmax(0,1fr) 68px;gap:10px;align-items:center}.rngrow input[type=range]{accent-color:var(--brand);width:100%}.rngrow .fld{height:34px;padding:0 8px;text-align:center}
.segb{display:flex;gap:6px}.segb button{flex:1;height:34px;border:1px solid #d9dce6;border-radius:10px;background:#fff;font-size:12.5px;color:var(--text)}.segb button[aria-pressed=true]{background:var(--brand-tint);border-color:var(--brand-border);color:var(--brand-ink);font-weight:600}
.props .chk,.dlg .chk{display:flex;gap:8px;align-items:center;margin:14px 0 0;font-size:13px;color:var(--text)}.props .chk input,.dlg .chk input{accent-color:var(--brand)}
.imgw{position:relative;margin-left:auto;margin-right:auto;max-width:100%}.block .extras{display:none!important}
.rh{position:absolute;top:50%;width:10px;height:46px;margin-top:-23px;background:var(--brand);border:2px solid #fff;border-radius:6px;cursor:ew-resize;display:none;touch-action:none;z-index:3;box-shadow:0 2px 6px #0003}.rh-l{left:-6px}.rh-r{right:-6px}.block.sel .rh{display:block}
.rbadge{position:absolute;left:8px;bottom:8px;background:#111827d9;color:#fff;font-size:11px;padding:2px 8px;border-radius:99px;display:none;pointer-events:none}.block.sel .rbadge{display:block}
.imgbar{position:absolute;top:8px;right:8px;display:none;gap:3px;background:#111827;border-radius:10px;padding:4px;z-index:3}.block.sel .imgbar{display:flex}
.imgbar button{border:0;background:transparent;color:#fff;height:26px;min-width:30px;border-radius:7px;font-size:12px;padding:0 6px}.imgbar button:hover{background:#ffffff33}
.spacer{position:relative}.sh{position:absolute;left:50%;bottom:-6px;width:48px;height:10px;margin-left:-24px;border-radius:6px;background:var(--brand);cursor:ns-resize;display:none;touch-action:none;z-index:3}.block.sel .sh{display:block}
.cta{display:inline-flex;align-items:center;justify-content:center;gap:8px;max-width:100%}.ctl{outline:0;min-width:20px}.ic-l,.ic-r{font-weight:700}
/* ---- editor: novas funções ---- */
.edtools{flex:1 1 100%;margin-left:0;display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding-top:2px}.edtools[hidden]{display:none}
.edtools .tb{height:34px;min-width:34px;padding:0 10px;border:1px solid #d9dce6;border-radius:10px;background:#fff;color:var(--ink);font-size:13px;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.edtools .tb:hover:not(:disabled){background:#f3f5fb}.edtools .tb:disabled{opacity:.4;cursor:default}.edtools .tb[aria-pressed=true]{background:var(--brand-tint);border-color:var(--brand-border);color:var(--brand-ink);font-weight:600}
.edtools select{height:34px;border:1px solid #d9dce6;border-radius:10px;background:#fff;padding:0 8px;font-size:13px;color:var(--ink)}
.edtools .sp{width:1px;height:22px;background:var(--bd)}
.lst{margin:0;padding:0 0 0 24px}.lst li{margin:0 0 6px;outline:0;min-height:1.2em}
.colimg img{display:block;width:100%;height:auto;border-radius:12px}.colimg,.colbtn{cursor:pointer}
.socrow{display:flex;flex-wrap:wrap;align-items:center}.socrow img{display:block;border:0}.socrow img.off{opacity:.3}
.vcap{padding-top:8px;font-size:14px;font-weight:700;color:var(--brand-dark)}
#livePrev{display:block;margin:0 auto;height:72vh;min-height:420px;max-width:100%;border:1px solid var(--bd);border-radius:14px;background:#fff}#livePrev[hidden]{display:none}
#dlgLib,#dlgText{max-width:min(860px,94vw);width:min(860px,94vw)}
#libGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;max-height:56vh;overflow:auto;margin:14px 0;padding:2px}
#libGrid button{padding:0;border:1px solid var(--bd);border-radius:12px;overflow:hidden;background:#f6f7fb;aspect-ratio:4/3}#libGrid button:hover{border-color:var(--brand-border);box-shadow:0 0 0 3px var(--brand-ring)}#libGrid img{width:100%;height:100%;object-fit:cover;display:block}
#txtArea{width:100%;min-height:300px;font:13px/1.55 ui-monospace,Menlo,Consolas,monospace;resize:vertical;margin-top:10px;padding:12px}
@media(max-width:1180px){.chartcard{grid-template-columns:1fr}.chartcard>div:first-child{border-right:0;border-bottom:1px solid var(--bd)}}
@media(max-width:860px){.frame{grid-template-columns:70px minmax(0,1fr)}.logo{display:none}.logo-mark{display:block;margin:0 auto}.brandrow{justify-content:center;padding:0}.planbox,.userpill div{display:none}.top{padding:12px 16px}.banner{flex-direction:column}.stepper{padding:12px 16px}.edtools{margin-left:0}}

/* §2 login, revisão e passos */
#auth .fld,#liveReview .fld{display:block;width:100%;margin:7px 0 12px}#liveReview label{display:block;margin:9px 0;font-size:12px}#liveReview .btn,.page>.btn,.page .card .btn{margin:4px 8px 4px 0}.step{border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin:10px 0;background:#fbfbfe}.step h3{margin:0 0 8px;font-size:14px;font-weight:600}.step ul{padding:0;margin:0 0 10px;list-style:none}.step li{padding:7px 10px;border-radius:9px;margin-bottom:5px;font-size:12px;background:#f3f4fa}.step li.err{background:#fdeceb;color:#8e1f19}.step li.warn{background:#fff6df;color:#765000}.step li.ok{background:#e9f8ef;color:#13633a}#liveReview details{margin:12px 0}#liveReview summary{cursor:pointer;color:var(--brand)}#auth{z-index:301}dialog{max-height:92dvh;overflow:auto}.btn:disabled{opacity:.55;cursor:not-allowed}
/* §3 diálogos de contato e sino (empresa) */
#bell[data-unread]:not([data-unread=""])::after{content:attr(data-unread);position:absolute;top:0;right:0;background:#b4231d;color:white;border-radius:20px;padding:0 5px;font-size:11px}dialog .dlg{max-height:80vh;overflow:auto}dialog .dlg label{display:block;margin:8px 0}
/* §4 descartar e listas */

.btn.danger{color:#b4231d;border-color:#f1c7c4;background:#fff}.btn.danger:hover{background:#fdeceb}
.btn.danger.solid{background:#d92d20;border-color:#d92d20;color:#fff}.btn.danger.solid:hover{background:#b4231d}
.rowitem{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:12px 14px;border:1px solid #e8eaf0;border-radius:12px;margin-top:10px;flex-wrap:wrap}
.rowitem .meta{min-width:0}.rowitem .meta b{display:block;font-weight:600}.rowitem .meta small{color:#6b7280}.rowitem .acts{display:flex;gap:8px;flex-wrap:wrap}
.sec-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:16px 0 4px}
.badge{display:inline-block;padding:2px 8px;border-radius:99px;font-size:11.5px;background:#eef0f6;color:#374151;margin-left:6px}.badge.off{background:#fdeceb;color:#8e1f19}
#dlgDiscard{max-width:min(460px,92vw);width:min(460px,92vw)}#dlgDiscard .dlgbar{display:flex;gap:10px;justify-content:flex-end;margin-top:18px}#dscIn{width:100%;margin-top:6px}
#libGrid .libitem{position:relative}#libGrid .libitem>button:first-child{width:100%;height:100%}
#libGrid .libdel{position:absolute;top:6px;right:6px;width:28px;height:28px;aspect-ratio:auto;border-radius:50%;background:#111827;color:#fff;border:0;padding:0;font-size:16px;line-height:1;cursor:pointer}#libGrid .libdel:hover{background:#d92d20}

/* §5 (navegação antiga incorporada em §6) */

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

/* §6 camada final */

/* =====================================================================
   §6  CAMADA FINAL DE LAYOUT (vence as camadas anteriores; edite aqui)
   ===================================================================== */
:root{--side-w:264px;--top-h:64px;--pad-x:24px;--r-card:14px}
:focus-visible{outline:3px solid var(--brand-ring,rgba(28,61,212,.35));outline-offset:2px}
html{scroll-padding-top:96px;scroll-padding-bottom:24px}
::highlight(agmt-var){background:var(--brand-tint-2,#dbe3f8);color:var(--brand-ink,#142b94)}
.frame{grid-template-columns:var(--side-w) minmax(0,1fr)}
.frame.collapsed{--side-w:80px}
.frame.focus{grid-template-columns:minmax(0,1fr)}.frame.focus .side{display:none}
.side{padding:18px 12px 12px;gap:10px;overflow:hidden}
.brandrow{flex:none;padding:0 6px 6px}
.menu{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;gap:0;scrollbar-width:thin}
.mgroup{display:flex;flex-direction:column;gap:2px;padding:6px 0}.mgroup+.mgroup{border-top:1px solid var(--bd)}
.mhead{padding:6px 14px 4px;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.mi{min-height:40px;padding:8px 14px;font-size:14px;gap:12px;border-radius:10px}
.mi .lbl{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mi[aria-current=page]{box-shadow:inset 3px 0 0 var(--brand)}
.soon{margin-left:auto;font-size:10.5px;padding:2px 7px;border-radius:99px;background:#eef0f6;color:#6b7280;font-weight:500;white-space:nowrap}
.planbox{flex:none;margin:0;padding:12px 14px}.planbox h4{margin:0 0 8px;font-size:14px}.planrow{margin-bottom:4px}.bar{margin-bottom:8px}.planbox p{margin-top:2px;padding-top:8px}
.side-foot{flex:none;margin:0;padding-top:8px;border-top:1px solid var(--bd)}
@media(max-height:840px){.planbox{display:none}}
.collapsed .mhead{display:none}.collapsed .mgroup{padding:4px 0}.collapsed .mi{justify-content:center;padding:8px 0}.collapsed .soon{display:none}
.main{background:#fff;min-width:0}
.top{height:var(--top-h);min-height:var(--top-h);padding:0 var(--pad-x);gap:16px;flex-wrap:nowrap}
.topl{flex:1 1 0;min-width:0}
.crumb{flex:1 1 auto;min-width:0;font-size:18px;font-weight:600;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.top-actions{flex:none;gap:10px}
.search{flex:0 1 320px;width:320px;min-width:0;cursor:text}.search input{min-width:0;cursor:text}
.userpill{flex:none}.userpill b{display:block;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#insight{display:none}
#bell{position:relative}
#bell[data-unread]:not([data-unread=""])::after{content:attr(data-unread);position:absolute;top:2px;right:2px;min-width:18px;height:18px;line-height:18px;text-align:center;background:#b4231d;color:#fff;border-radius:99px;font-size:11px;padding:0 4px}
#pop{width:min(360px,92vw);max-height:60vh;overflow:auto;padding:8px;text-align:left}
#pop .nrow{display:flex;gap:8px;align-items:center;justify-content:space-between;width:100%;border:0;background:transparent;padding:10px;min-height:44px;border-radius:10px;text-align:left;font-size:13px}
#pop .nrow:hover{background:#f3f5fb}#pop .nrow.unread span:first-child{font-weight:600}
.page{padding:24px var(--pad-x) 40px}
.pagehead,.hubhead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px 16px;flex-wrap:wrap;margin:0 0 20px}
.pagehead h1,.hubhead h1,.page>h1{margin:0;font-size:24px;line-height:1.25}.hubhead .sub{margin:2px 0 0;color:var(--muted)}
.pagehead .acts,.hubhead .acts,.toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.toolbar{margin:4px 0 18px}
.page .btn,.page>.btn,.page .card .btn{margin:0}.card>.btn{margin:8px 8px 0 0}.card .toolbar .btn{margin:0}
.page .card{margin:0 0 16px}.cards .card{margin:0}
.page .banner,.page .stats,.page .chartcard{margin-bottom:20px}
.rowitem{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--bd);border-radius:12px;margin-top:10px}.rowitem .meta{min-width:0;flex:1 1 220px}.rowitem .meta b{display:block;font-weight:600;overflow-wrap:anywhere}.rowitem .acts{display:flex;gap:8px;flex-wrap:wrap}
.sec-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:16px 0 8px}
.badge{display:inline-block;padding:2px 8px;border-radius:99px;font-size:11.5px;background:#eef0f6;color:#374151;margin-left:6px}.badge.off{background:#fdeceb;color:#8e1f19}
.btn.danger{color:#b4231d;border-color:#f1c7c4;background:#fff}.btn.danger:hover{background:#fdeceb}.btn.danger.solid{background:#d92d20;border-color:#d92d20;color:#fff}.btn.danger.solid:hover{background:#b4231d}
.bc{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 4px;font-size:13px;color:var(--muted)}.bc button{border:0;background:transparent;color:var(--brand);padding:4px;min-height:28px;font-weight:600;text-decoration:underline}
.hubnote{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 16px;padding:12px 14px;border:1px solid var(--brand-line,#d7def8);background:var(--brand-tint,#e9edfb);border-radius:12px}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--bd);margin:0 0 8px;overflow-x:auto}
.tabs [role=tab]{border:0;background:transparent;padding:10px 16px;min-height:44px;font-weight:500;color:var(--muted);border-bottom:3px solid transparent;white-space:nowrap}
.tabs [role=tab][aria-selected=true]{color:var(--brand);border-bottom-color:var(--brand);font-weight:600}.tabs .n{margin-left:6px;font-size:12px;background:#eef0f6;border-radius:99px;padding:1px 7px;color:#4b5563}
.hrow{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:14px;align-items:center;padding:14px 4px;border-bottom:1px solid var(--bd)}
.hrow .t{min-width:0}.hrow b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hrow small{display:block;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pill{display:inline-block;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:600;background:#eef0f6;color:#374151;white-space:nowrap}
.pill.warn{background:#fff6df;color:#765000}.pill.ok{background:#e9f8ef;color:#13633a}.pill.run{background:var(--brand-tint,#e9edfb);color:var(--brand-ink,#142b94)}.pill.err{background:#fdeceb;color:#8e1f19}
.acts2{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
#pgCampaign{min-height:0}
.stepper{padding:8px var(--pad-x);gap:8px 12px;min-height:56px}.stepper button{min-height:36px}.stepper i{flex:0 0 32px}
.edtools{flex:1 1 auto;justify-content:flex-end;margin-left:auto;padding:0;gap:6px}
.titlebar{padding:12px var(--pad-x);flex-wrap:nowrap;gap:16px}
.titlebar>div:first-child{min-width:0;flex:1 1 auto}.titlebar h1{font-size:20px;margin:0}.titlebar p{margin:2px 0 0}
.titlebar .actions{flex:none;flex-wrap:nowrap;gap:8px;position:relative}
.sugbtn .cnt{margin-left:6px;background:var(--brand);color:#fff;border-radius:99px;font-size:11px;padding:0 6px}
.moremenu{position:absolute;right:0;top:calc(100% + 6px);min-width:230px;background:#fff;border:1px solid var(--bd);border-radius:12px;box-shadow:0 14px 40px rgba(17,24,39,.18);padding:6px;z-index:60;display:flex;flex-direction:column;gap:2px}
.moremenu[hidden]{display:none}
.moremenu .btn{width:100%;justify-content:flex-start;border:0;background:transparent;height:40px;border-radius:8px;box-shadow:none}.moremenu .btn:hover{background:#f3f5fb}.moremenu .btn.danger{color:#b4231d}
.work{padding:0 var(--pad-x) 32px;gap:20px}.left,.right{max-height:calc(100dvh - 240px)}
#blockFilter{width:100%;margin:0 0 10px}
#pasteBlock{width:100%;justify-content:center;margin-top:6px}
dialog{border-radius:16px;max-width:min(680px,94vw)}.dlg{padding:22px}.dlg label{display:block;margin:10px 0 0;font-size:13px}.dlg .fld{display:block;width:100%;margin-top:6px}
.dlg .list{display:flex;flex-direction:column;gap:6px;margin-top:10px;max-height:50vh;overflow:auto}.dlg .list .btn{width:100%;justify-content:flex-start;margin:0}
.dlgbar{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:18px}
#dlgDiscard{max-width:min(460px,92vw);width:min(460px,92vw)}#dscIn{width:100%;margin-top:6px}
#libGrid .libitem{position:relative}#libGrid .libitem>button:first-child{width:100%;height:100%}
#libGrid .libdel{position:absolute;top:6px;right:6px;width:28px;height:28px;aspect-ratio:auto;border-radius:50%;background:#111827;color:#fff;border:0;padding:0;font-size:16px;line-height:1;cursor:pointer}#libGrid .libdel:hover{background:#d92d20}
#navPalette{width:min(640px,94vw);padding:0;border:0;border-radius:16px;box-shadow:0 24px 70px rgba(17,24,39,.35)}#navPalette::backdrop{background:rgba(17,24,39,.4)}
#navPalette input{display:block;width:100%;border:0;border-bottom:1px solid var(--bd);padding:16px 18px;font-size:16px;outline:0;background:#fff}#navPalette input:focus-visible{box-shadow:inset 0 -3px 0 var(--brand)}
#navList{max-height:56vh;overflow:auto;padding:6px}#navList .gh{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);padding:10px 12px 4px;font-weight:600}
#navList [role=option]{display:flex;justify-content:space-between;gap:12px;padding:10px 12px;min-height:44px;border-radius:10px;cursor:pointer;align-items:center}#navList [role=option]>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#navList [role=option][aria-selected=true]{background:var(--brand-tint,#e9edfb);color:var(--brand-ink,#142b94)}#navList small{color:var(--muted);white-space:nowrap}
#navFoot{padding:8px 16px;font-size:12px;color:var(--muted);border-top:1px solid var(--bd)}
.scrim{position:fixed;inset:0;background:rgba(17,24,39,.45);z-index:70}.scrim[hidden]{display:none}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
@media(max-width:1180px){.stepper .edtools{flex:1 1 100%;justify-content:flex-start;margin-left:0}.titlebar{flex-wrap:wrap}.titlebar .actions{flex-wrap:wrap}}
@media(max-width:1100px){.userpill div{display:none}.search{flex-basis:240px;width:240px}}
@media(max-width:860px){
:root{--pad-x:16px}
.frame,.frame.collapsed{grid-template-columns:minmax(0,1fr)}
.side{position:fixed;top:0;left:0;bottom:0;width:min(86vw,300px);transform:translateX(-104%);transition:transform .2s;z-index:80;box-shadow:0 0 40px rgba(17,24,39,.3);overflow:auto}
.frame.drawer .side{transform:none}
.logo{display:block}.logo-mark{display:none}.collapsed .logo{display:block}.collapsed .logo-mark{display:none}.planbox{display:block}
.collapsed .mhead{display:block}.collapsed .lbl,.collapsed .brandtxt{display:inline}.collapsed .soon{display:inline}.collapsed .mi{justify-content:flex-start;padding:8px 14px}
.mi{min-height:44px}.icon-btn,.btn,.tabs [role=tab],.stepper button{min-height:44px;min-width:44px}
.search{position:relative;flex:none;width:44px;height:44px;padding:0;justify-content:center}.search svg{position:static}.search input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.crumb{font-size:16px}.top{gap:8px}
.work{grid-template-columns:minmax(0,1fr);padding:0 16px 24px}.left,.right{position:static;max-height:none}
.hrow{grid-template-columns:minmax(0,1fr)}.acts2{justify-content:flex-start}
.titlebar .actions{width:100%}.titlebar .actions .btn{flex:1 1 auto;justify-content:center}.moremenu{right:auto;left:0}
.stepper{overflow-x:auto}.edtools{overflow-x:auto;flex-wrap:nowrap}
}
`;
(document.head||document.documentElement).append(css);
function descartar(){

if(window.AGMT_UI&&window.AGMT_UI.installed)return;
const AG=window.AGMT_UI={installed:true};

/* ---------- diálogo único (descartar / nomear) ---------- */
function dlg(){let d=document.getElementById('dlgDiscard');if(d)return d;d=document.createElement('dialog');d.id='dlgDiscard';d.setAttribute('aria-labelledby','dscT');d.innerHTML='<div class="dlg"><h2 id="dscT"></h2><p class="sub" id="dscB"></p><label id="dscLab" for="dscIn" hidden></label><input class="fld" id="dscIn" hidden maxlength="120"><div class="dlgbar"><button type="button" class="btn" id="dscNo">Cancelar</button><button type="button" class="btn" id="dscYes"></button></div></div>';document.body.append(d);return d}
function ask({title,body,label,danger,input}){return new Promise(res=>{const d=dlg(),inp=d.querySelector('#dscIn'),lab=d.querySelector('#dscLab'),y=d.querySelector('#dscYes'),n=d.querySelector('#dscNo');d.querySelector('#dscT').textContent=title;d.querySelector('#dscB').textContent=body||'';inp.hidden=lab.hidden=!input;if(input){lab.textContent=input.label;inp.value=input.value||''}y.textContent=label;y.className='btn '+(danger?'danger solid':'primary');let done=false;const fin=v=>{if(done)return;done=true;d.close();res(v)};y.onclick=()=>{if(input&&!inp.value.trim()){inp.focus();return}fin(input?inp.value.trim():true)};n.onclick=()=>fin(input?null:false);d.oncancel=e=>{e.preventDefault();fin(input?null:false)};inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();y.click()}};d.showModal();(input?inp:n).focus()})}
AG.ask=ask;
AG.confirmDiscard=(what,detail)=>ask({title:'Descartar '+what+'?',body:detail||'Esta ação não pode ser desfeita.',label:'Descartar',danger:true});
AG.askName=(title,value='')=>ask({title,label:'Salvar',danger:false,input:{label:'Nome',value}});
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
AG.discard=async({what,detail,run,after,msg})=>{if(!await AG.confirmDiscard(what,detail))return false;await run();toast(msg||'Item descartado.');if(after)await after();return true};
const dbtn=(t,fn)=>{const b=action(t,fn);b.classList.add('danger');return b};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* ---------- Templates e rascunhos ---------- */
function itemRow(x,kind,label){const r=el('div','rowitem'),m=el('div','meta');m.append(el('b',null,x.name||x.subject||'Sem título'),el('small',null,(x.subject||'')+(x.updated?' · '+fmtDate(x.updated):'')));const a=el('div','acts');
 if(typeof openSavedHtml==='function')a.append(action('Abrir no editor',()=>openSavedHtml(x)));
 a.append(action('Baixar HTML',()=>downloadHtml(x.html||'',((x.name||'modelo')+'.html'))));
 a.append(dbtn('Descartar '+label,()=>AG.discard({what:label+' “'+(x.name||x.subject||'sem título')+'”',detail:'O arquivo é removido do servidor e não pode ser recuperado.',run:()=>api('workspace/'+kind+'/'+x.id,null,'DELETE'),after:()=>go(page),msg:cap(label)+' descartado.'})));
 r.append(m,a);return r}
function bulk(card0,rows,kind,plural){if(rows.length<2)return;card0.append(dbtn('Descartar todos ('+rows.length+')',()=>AG.discard({what:'todos os '+plural,detail:'Serão removidos '+rows.length+' itens do servidor. Esta ação não pode ser desfeita.',run:async()=>{for(const x of rows)await api('workspace/'+kind+'/'+x.id,null,'DELETE')},after:()=>go(page),msg:rows.length+' '+plural+' descartados.'})))}
function localDraft(){try{const o=JSON.parse(localStorage.getItem(KEY)||'null');return o&&Array.isArray(o.blocks)?o:null}catch(_){return null}}
library=async function(p,run){const [ts,ds]=await Promise.all([api('workspace/template'),api('workspace/draft')]);if(run!==pageRun)return;p.replaceChildren(el('h1',null,'Templates e rascunhos'));
 const m=card('Modelos do editor','Modelos fornecidos pela plataforma: abrem no construtor de blocos e não podem ser descartados.');for(const [k,v] of Object.entries(TEMPLATES))m.append(action(v[0],()=>{if(typeof startCampaign==='function')startCampaign({tpl:k,blocks:v[1]()},true);else{go('Campanhas');useTemplate(k)}}));p.append(m);
 const ld=localDraft(),lc=card('Rascunho deste navegador','Guardado só neste navegador, enquanto você edita.');if(ld){const r=el('div','rowitem'),mt=el('div','meta');mt.append(el('b',null,ld.subject||'Rascunho sem assunto'),el('small',null,ld.blocks.length+' blocos'));const ac=el('div','acts');ac.append(dbtn('Descartar rascunho local',()=>AG.discard({what:'o rascunho deste navegador',detail:'Remove a cópia guardada neste navegador. Cópias no servidor não são afetadas.',run:async()=>{localStorage.removeItem(KEY)},after:()=>go(page),msg:'Rascunho local descartado.'})));r.append(mt,ac);lc.append(r)}else lc.append(el('p','sub','Nenhum rascunho local.'));p.append(lc);
 for(const [title,rows,kind,label,plural,desc] of [['Templates salvos no servidor',ts,'template','template','templates','Reutilizáveis em novas campanhas.'],['Rascunhos no servidor',ds,'draft','rascunho','rascunhos','Cópias salvas com "Salvar rascunho".']]){const c=card(title,desc);for(const x of rows)c.append(itemRow(x,kind,label));if(!rows.length)c.append(el('p','sub','Nenhum item.'));bulk(c,rows,kind,plural);p.append(c)}};
/* ---------- Público: segmentos e contatos ---------- */
const aud0=audience;
audience=async function(p,run){await aud0(p,run);if(run!==pageRun)return;
 const sb=[...p.querySelectorAll('button')].find(b=>b.textContent==='Salvar segmento');if(sb)act(sb,async()=>{const n=await AG.askName('Salvar segmento');if(!n)return;await api('workspace/segment',{data:{name:n,...filters}});toast('Segmento salvo.');go('Público')});
 const [contacts,segments]=await Promise.all([api('contacts'),api('workspace/segment')]);if(run!==pageRun)return;
 const sc=card('Segmentos salvos','Combinações de tags guardadas para reutilizar.');for(const s of segments){const r=el('div','rowitem'),m=el('div','meta');m.append(el('b',null,s.name),el('small',null,'Inclui: '+(s.include||'—')+' · Exclui: '+(s.exclude||'—')));const a=el('div','acts');a.append(action('Aplicar',()=>{filters={include:s.include||'',exclude:s.exclude||''};if(typeof reviewVersion!=='undefined')reviewVersion++;go('Público')}),dbtn('Descartar segmento',()=>AG.discard({what:'segmento “'+s.name+'”',detail:'Campanhas já enviadas não são afetadas.',run:()=>api('workspace/segment/'+s.id,null,'DELETE'),after:()=>go('Público'),msg:'Segmento descartado.'})));r.append(m,a);sc.append(r)}if(!segments.length)sc.append(el('p','sub','Nenhum segmento salvo.'));bulk(sc,segments,'segment','segmentos');p.append(sc);
 const cc=card('Contatos','Descartar um contato o bloqueia para novos envios e cancela pendências em campanhas. O registro permanece na planilha e na tabela; para apagar de vez, remova-o lá. Quem se descadastrou continua bloqueado.');const q=el('input','fld');q.placeholder='Buscar por nome, e-mail ou empresa';q.setAttribute('aria-label','Buscar contato');const list=el('div'),more=el('button','btn','Mostrar mais');more.type='button';let shown=50;
 const draw=()=>{const t=q.value.trim().toLowerCase(),rows=contacts.filter(c=>!t||[c.Nome,c.Email,c.Empresa,c.Tag].join(' ').toLowerCase().includes(t));list.replaceChildren();for(const c of rows.slice(0,shown)){const r=el('div','rowitem'),m=el('div','meta'),b=el('b',null,c.Nome||c.Email);const stt=c.StatusEmail||'ativo';if(stt!=='ativo')b.append(el('span','badge off',stt));m.append(b,el('small',null,[c.Email,c.Empresa,c.Tag].filter(Boolean).join(' · ')));const a=el('div','acts');
  if(stt==='ativo')a.append(dbtn('Descartar contato',()=>AG.discard({what:'contato “'+(c.Nome||c.Email)+'”',detail:'Ele será bloqueado para novos envios e removido das campanhas pendentes. A planilha não é alterada.',run:()=>api('contacts/'+encodeURIComponent(c.ContatoID)+'/discard',{}),after:()=>go('Público'),msg:'Contato descartado.'})));
  else if(stt==='bloqueado')a.append(action('Restaurar contato',async()=>{await api('contacts/'+encodeURIComponent(c.ContatoID)+'/restore',{});toast('Contato restaurado.');go('Público')}));
  r.append(m,a);list.append(r)}if(!rows.length)list.append(el('p','sub','Nenhum contato encontrado.'));more.hidden=rows.length<=shown};
 q.oninput=()=>{shown=50;draw()};more.onclick=()=>{shown+=50;draw()};cc.append(q,list,more);draw();p.append(cc)};
/* ---------- Histórico de campanhas ---------- */
const DONE=['completed','cancelled'];
const discardCampaign=r=>AG.discard({what:'campanha “'+(r.name||'sem nome')+'”',detail:'Remove o relatório e o CSV desta campanha. Os limites diários continuam contando as tentativas já feitas.',run:()=>api('campaigns/'+r.id,null,'DELETE'),after:()=>go(page),msg:'Campanha descartada.'});
const dash0=dashboard;
dashboard=async function(p,run){await dash0(p,run);if(run!==pageRun)return;const g=p.querySelector('.cards');if(!g)return;const rows=await api('campaigns');if(run!==pageRun)return;g.replaceChildren();
 for(const r of rows.filter(x=>all||x.counts?.accepted)){const a=card(r.name,`${r.subject||''} · ${st(r.status)} · ${fmtDate(r.scheduled_at||r.finished||r.created)} · ${r.counts?.accepted||0} aceitos SMTP`);a.append(action('Ver relatório',()=>report(r.id)));if(DONE.includes(r.status))a.append(dbtn('Descartar campanha',()=>discardCampaign(r)));g.append(a)}
 if(!g.children.length)g.append(card('Nenhuma campanha nesta visão','Use "Mostrar todas" para ver agendamentos e pendências.'));
 const done=rows.filter(x=>DONE.includes(x.status));if(done.length>1){const bar=el('div','sec-head');bar.append(el('span','sub',done.length+' campanhas concluídas ou canceladas no histórico.'),dbtn('Descartar histórico concluído',()=>AG.discard({what:'o histórico concluído ('+done.length+' campanhas)',detail:'Remove relatórios e CSVs de todas as campanhas concluídas ou canceladas. Campanhas ativas e agendadas não são afetadas.',run:async()=>{for(const r of done)await api('campaigns/'+r.id,null,'DELETE')},after:()=>go(page),msg:done.length+' campanhas descartadas.'})));g.before(bar)}};
const rep0=report;
report=async function(id){await rep0(id);try{const d=await api('campaigns/'+id);if(!DONE.includes(d.summary.status))return;const p=$('#pgGeneric'),csv=[...p.querySelectorAll('a.btn')].find(x=>/CSV/.test(x.textContent));const b=dbtn('Descartar campanha',()=>discardCampaign(d.summary));if(csv)csv.after(b);else p.append(b)}catch(_){}};
/* ---------- Editor: mensagem iniciada, salvar e descartar ---------- */
async function discardMessage(){if(!await AG.confirmDiscard('a mensagem em edição','Remove blocos, assunto e o rascunho guardado neste navegador. Templates e rascunhos salvos no servidor não são afetados.'))return;try{localStorage.removeItem(KEY)}catch(_){}
 S={subject:'',pre:'',bg:'#FFFFFF',tpl:'blank',logoUrl:'',shell:true,blocks:[]};selected=null;const sj=$('#subject'),pr=$('#pre');if(sj)sj.value='';if(pr)pr.value='';if(typeof campStep!=='undefined')campStep='pick';if(typeof setLive==='function')setLive(null);render();dirty=false;markDirty(false);if(typeof hreset==='function')hreset();toast('Mensagem descartada.');go('Campanhas')}
function editorBar(){const sv=$('#save');if(!sv||$('#discardMsg'))return;const b=el('button','btn danger','Descartar mensagem');b.id='discardMsg';b.type='button';act(b,discardMessage);($('#saveTpl')||sv).after(b);
 const st2=$('#saveTpl');if(st2)act(st2,async()=>{const n=await AG.askName('Salvar como template');if(!n)return;await api('workspace/template',{data:{...campaignData(true),name:n}});toast('Template salvo.')})}
/* ---------- Escolha de template (etapa 1) e biblioteca de imagens, quando existirem ---------- */
if(typeof tabSaved==='function')tabSaved=function(box){box.replaceChildren(el('p','sub','Carregando…'));
 const draw=groups=>{box.replaceChildren();for(const [t,items] of groups){box.append(el('h3',null,t));if(!items.length){box.append(el('p','sub','Nenhum item.'));continue}for(const it of items){const row=el('div','tplitem'),d=el('div');d.append(el('b',null,it.name),el('small',null,it.sub||''));const ac=el('div','acts');ac.append(action('Usar',async()=>it.fn(),true));if(it.del)ac.append(dbtn('Descartar',()=>AG.discard({what:it.what,detail:it.detail||'O item é removido e não pode ser recuperado.',run:it.del,after:async()=>{tabSaved(box)},msg:it.msg})));row.append(d,ac);box.append(row)}}};
 const groups=[['Modelos AGMT',Object.entries(TEMPLATES).filter(([k])=>k!=='blank').map(([k,v])=>({name:v[0],sub:'Modelo do editor',fn:()=>startCampaign({tpl:k,blocks:v[1]()},false)}))]];
 const old=localDraft();if(old&&old.blocks.length)groups.push(['Rascunho deste navegador',[{name:old.subject||'Rascunho sem assunto',sub:old.blocks.length+' blocos',fn:()=>startCampaign({...old,logoUrl:''},false),what:'o rascunho deste navegador',msg:'Rascunho local descartado.',del:async()=>{localStorage.removeItem(KEY)}}]]);
 draw(groups);
 Promise.all([api('workspace/template'),api('workspace/draft')]).then(([ts,ds])=>{const mp=(kind,label)=>x=>({name:x.name||x.subject||'Sem título',sub:(x.subject||'')+(x.updated?' · '+fmtDate(x.updated):''),fn:()=>openSavedHtml(x),what:label+' “'+(x.name||x.subject||'sem título')+'”',msg:cap(label)+' descartado.',del:()=>api('workspace/'+kind+'/'+x.id,null,'DELETE')});if($('#tplBody')===box&&box.isConnected&&box.dataset.tab==='saved')draw([...groups,['Templates salvos no servidor',ts.map(mp('template','template'))],['Rascunhos no servidor',ds.map(mp('draft','rascunho'))]])}).catch(e=>{box.append(el('p','sub','Não foi possível carregar itens do servidor: '+e.message))})};
if(typeof libLoad==='function')libLoad=async function(){const g=$('#libGrid');g.replaceChildren(el('p','sub','Carregando…'));try{const L=await api('assets');g.replaceChildren();if(!L.length){g.append(el('p','sub','Nenhuma imagem enviada ainda. Use "Enviar nova imagem".'));return}
 for(const it of L){const w=el('div','libitem'),b=el('button');b.type='button';b.title=it.name;const im=el('img');im.src=it.url;im.alt=it.name;im.loading='lazy';b.append(im);b.onclick=()=>{const cb=libCb;$('#dlgLib').close();if(cb)cb(it.url)};
  const x=el('button','libdel','×');x.type='button';x.title='Descartar imagem';x.setAttribute('aria-label','Descartar imagem '+it.name);x.onclick=async e=>{e.stopPropagation();const ok=await AG.confirmDiscard('esta imagem','Ela deixa de aparecer na biblioteca e o arquivo é removido do servidor.');if(!ok)return;try{await api('assets/'+it.name,null,'DELETE')}catch(err){if(!/^USADA_EM_MODELO/.test(err.message)){toast(err.message,true);return}if(!await AG.confirmDiscard('a imagem mesmo assim','Ela aparece em rascunho ou template salvo, que ficará com a imagem quebrada.'))return;try{await api('assets/'+it.name+'?force=1',null,'DELETE')}catch(e2){toast(e2.message,true);return}}w.remove();toast('Imagem descartada.')};w.append(b,x);g.append(w)}}catch(e){g.replaceChildren(el('p','sub','Não foi possível carregar a biblioteca: '+e.message))}};
/* ---------- instalar ---------- */
function install(){editorBar();if(!$('#frame').hidden&&typeof go==='function')go(page)}
install();AG.install=install;

}

function importar(){

if(typeof mk!=='function'||typeof TYPES==='undefined'||typeof colKeys!=='function'){console.warn('interface.js: editor não encontrado (importador)');return}
const FONTS={'Arial':"Arial,Helvetica,sans-serif",'Georgia':"Georgia,serif",'Verdana':"Verdana,Geneva,sans-serif",'Trebuchet MS':"'Trebuchet MS',Helvetica,sans-serif",'Tahoma':"Tahoma,Geneva,sans-serif",'Times New Roman':"'Times New Roman',Times,serif",'Courier New':"'Courier New',monospace"};
const INLINE=new Set(['a','b','strong','i','em','u','s','strike','del','ins','span','font','small','big','sub','sup','mark','abbr','label','code','q','cite','time','br','wbr']);
const b64dec=b=>new TextDecoder().decode(Uint8Array.from(atob(b),c=>c.charCodeAt(0)));
const _cc=new Map();
function cssColor(v){v=String(v||'').trim().toLowerCase();if(!v||/^(transparent|inherit|initial|none|currentcolor|unset)$/.test(v))return null;if(_cc.has(v))return _cc.get(v);let r=null,m;
 if(m=/^#([0-9a-f]{3})$/.exec(v))r='#'+[...m[1]].map(c=>c+c).join('').toUpperCase();
 else if(m=/^#([0-9a-f]{6})([0-9a-f]{2})?$/.exec(v))r=(m[2]&&parseInt(m[2],16)<40)?null:'#'+m[1].toUpperCase();
 else if(m=/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+%?))?\s*\)$/.exec(v)){const a=m[4]==null?1:(m[4].endsWith('%')?parseFloat(m[4])/100:parseFloat(m[4]));r=a<.15?null:'#'+[m[1],m[2],m[3]].map(x=>Math.min(255,+x).toString(16).padStart(2,'0')).join('').toUpperCase()}
 else if(/^[a-z]+$/.test(v)){const t=document.createElement('span');t.style.color=v;if(t.style.color){document.body.append(t);const c=getComputedStyle(t).color;t.remove();r=/^rgb/.test(c)?cssColor(c):null}}
 _cc.set(v,r);return r}
function pxOf(v,base=16){v=String(v||'').trim().toLowerCase();let m;if(m=/^([\d.]+)px$/.exec(v))return +m[1];if(m=/^([\d.]+)pt$/.exec(v))return +m[1]*4/3;if(m=/^([\d.]+)r?em$/.exec(v))return +m[1]*base;if(m=/^([\d.]+)%$/.exec(v))return +m[1]/100*base;const k={'x-small':10,small:13,medium:16,large:18,'x-large':24,'xx-large':32};return k[v]||null}
const snap=(v,a)=>a.reduce((p,c)=>Math.abs(c-v)<Math.abs(p-v)?c:p,a[0]);
const okHref=h=>/^(https:\/\/[^\s"'<>]+|mailto:[^\s"'<>]+|tel:[+\d()\-\s]+|\{\{descadastro\}\})$/i.test(String(h||'').trim());
function pickFont(f){f=String(f||'').toLowerCase();if(!f)return null;for(const k of Object.keys(FONTS))if(f.includes(k.toLowerCase()))return k;if(/monospace|courier/.test(f))return 'Courier New';if(/sans-serif|helvetica/.test(f))return 'Arial';if(/serif/.test(f))return 'Georgia';return null}
function cleanStyle(st){if(!st)return '';const o=[],c=cssColor(st.color),bg=cssColor(st.backgroundColor),fs=pxOf(st.fontSize),ff=pickFont(st.fontFamily),fw=st.fontWeight;
 if(c)o.push('color:'+c);if(bg)o.push('background-color:'+bg);if(fs&&fs>=8&&fs<=72)o.push('font-size:'+Math.round(fs)+'px');if(ff)o.push('font-family:'+FONTS[ff]);
 if(fw){if(fw==='bold'||fw==='bolder'||+fw>=600)o.push('font-weight:700');else if(fw==='normal'||+fw<=500)o.push('font-weight:400')}
 if(st.fontStyle==='italic')o.push('font-style:italic');const td=(st.textDecorationLine||'')+' '+(st.textDecoration||'');if(/underline/.test(td))o.push('text-decoration:underline');else if(/line-through/.test(td))o.push('text-decoration:line-through');return o.join(';')}
function cleanInline(html,o={}){const doc=new DOMParser().parseFromString('<!doctype html><body>'+String(html||''),'text/html'),email=!!o.email,col=!!o.collapse,LINK=mixHex(BRAND,'#000000',.18),B='\u0001',A='\u0002';
 const W=n=>{if(n.nodeType===3){let t=n.nodeValue;if(col)t=t.replace(/[ \t\r\n\f]+/g,' ');return esc(t).replace(/\u00a0/g,'&nbsp;')}
  if(n.nodeType!==1)return '';const t=n.tagName.toLowerCase();
  if(t==='br')return '<br>';
  if(/^(script|style|iframe|object|embed|form|input|textarea|select|svg|img|video|audio|canvas|head|title|meta|link|noscript|template)$/.test(t))return '';
  if(/^(div|p|li|h[1-6]|blockquote)$/.test(t)){const k=[...n.childNodes];if(k.length&&k[k.length-1].nodeName==='BR')k.pop();const ns=n.nextSibling,after=ns&&(ns.nodeType===1||(ns.nodeType===3&&ns.nodeValue.trim()))?A:'';return B+k.map(W).join('')+after}
  const s=[...n.childNodes].map(W).join('');if(!s)return '';
  const tg=({b:'b',strong:'b',i:'i',em:'i',cite:'i',u:'u',ins:'u',s:'s',strike:'s',del:'s'})[t];
  if(tg){const st=cleanStyle(n.style);return '<'+tg+(st?' style="'+st+'"':'')+'>'+s+'</'+tg+'>'}
  if(t==='sub'||t==='sup')return '<'+t+'>'+s+'</'+t+'>';
  if(t==='font'){const st=[],c=cssColor(n.getAttribute('color')),f=pickFont(n.getAttribute('face')),z=({1:10,2:13,3:16,4:18,5:24,6:32,7:48})[n.getAttribute('size')];if(c)st.push('color:'+c);if(f)st.push('font-family:'+FONTS[f]);if(z)st.push('font-size:'+z+'px');return st.length?'<span style="'+st.join(';')+'">'+s+'</span>':s}
  if(t==='a'){const h=(n.getAttribute('href')||'').trim();if(!okHref(h))return s;const own=cssColor(n.style.color),dec=/none/.test((n.style.textDecorationLine||'')+(n.style.textDecoration||''));const st=(email||own||dec)?'color:'+(own||LINK)+';text-decoration:'+(dec?'none':'underline'):'';return '<a href="'+esc(h)+'" target="_blank" rel="noopener"'+(st?' style="'+st+'"':'')+'>'+s+'</a>'}
  if(t==='mark'){const st=cleanStyle(n.style);return '<span style="'+(/background-color/.test(st)?st:'background-color:#FFF176;'+st)+'">'+s+'</span>'}
  const st=cleanStyle(n.style);return st?'<span style="'+st+'">'+s+'</span>':s};
 let out=[...doc.body.childNodes].map(W).join('');
 out=out.replace(/\u0002(?=\u0001)/g,'').replace(/^\u0001/,'').replace(/[\u0001\u0002]/g,'<br>');
 if(col)out=out.replace(/\s*<br>\s*/g,'<br>').replace(/^(<br>|&nbsp;)+|(<br>|&nbsp;)+$/g,'').replace(/^\s+|\s+$/g,'').replace(/(<br>){3,}/g,'<br><br>');else out=out.replace(/(<br>)+$/,'');
 return out}
function plainOf(h){const d=new DOMParser().parseFromString('<!doctype html><body>'+String(h||'').replace(/<br\s*\/?>/gi,'\n'),'text/html');return d.body.textContent.replace(/\u00a0/g,' ')}
const VARS=[['nome',/\{\{\s*(nome|name|first_?name|firstname|fname|primeiro_?nome)\s*\}\}|\*\|FNAME\|\*|%%first_?name%%/gi],['empresa',/\{\{\s*(empresa|company|company_?name|organization)\s*\}\}|\*\|COMPANY\|\*/gi],['email',/\{\{\s*(email|e-mail)\s*\}\}|\*\|EMAIL\|\*/gi],['descadastro',/\{\{\s*(descadastro|unsubscribe|unsubscribe_?url|unsubscribe_?link|unsub|link_?descadastro|url_?descadastro|link_?cancelamento)\s*\}\}|\*\|UNSUB\|\*|%%unsubscribe%%|\[unsubscribe\]/gi]];
const NK=()=>({src:'placeholder',alt:'',link:''}),NB=()=>({label:'Saiba mais',url:'https://agmt.com.br/',btn:'brand',tc:'#FFFFFF'});

function importHtml2(raw,opt={}){
 raw=String(raw||'').replace(/^\uFEFF/,'').trim();if(!raw)throw Error('Cole ou envie o código HTML.');if(raw.length>250000)throw Error('O HTML tem mais de 250 KB, limite aceito pelo servidor.');
 const sm=raw.match(/<!--AGMT-STATE:([A-Za-z0-9+\/=]+)-->/);
 if(sm){try{const st=JSON.parse(b64dec(sm[1]));if(st&&Array.isArray(st.blocks)&&st.blocks.every(b=>b&&TYPES[b.type]))return {exact:true,state:{...st,logoUrl:''},report:[['ok','Template criado neste editor: blocos, textos e formatação restaurados exatamente.']]}}catch(_){}}
 const rep=[],R=(l,m)=>rep.push([l,m]),seen=new Set(),once=(k,l,m)=>{if(!seen.has(k)){seen.add(k);R(l,m)}};
 if(raw.includes('\uFFFD'))R('warn','Caracteres inválidos detectados: salve o arquivo em UTF-8 e importe novamente se houver acentos quebrados.');
 for(const [v,re] of VARS)raw=raw.replace(re,'{{'+v+'}}');
 const doc=new DOMParser().parseFromString(raw,'text/html');
 const bad={script:0,iframe:0,object:0,embed:0,base:0,link:0,noscript:0,applet:0,frame:0,frameset:0,input:0,textarea:0,select:0,svg:0,video:0,audio:0,canvas:0};
 for(const t of Object.keys(bad)){const l=[...doc.querySelectorAll(t)];bad[t]=l.length;l.forEach(x=>x.remove())}
 const forms=[...doc.querySelectorAll('form')];forms.forEach(f=>f.replaceWith(...f.childNodes));
 const removed=Object.entries(bad).filter(([,n])=>n).map(([t,n])=>n+' <'+t+'>');if(forms.length)removed.push(forms.length+' <form> (conteúdo mantido)');
 if(removed.length)R('warn','Removidos por segurança/compatibilidade: '+removed.join(', ')+'.');
 let ev=0;doc.querySelectorAll('*').forEach(e=>{for(const a of [...e.attributes]){const n=a.name.toLowerCase(),v=a.value.trim();if(n.startsWith('on')){e.removeAttribute(a.name);ev++}else if(['href','src','background','action','xlink:href'].includes(n)&&/^\s*(javascript|vbscript|data:text\/html)/i.test(v)){e.removeAttribute(a.name);ev++}}});
 if(ev)R('warn',ev+' atributo(s) de script (onclick, javascript:) removidos.');
 doc.querySelectorAll('meta[http-equiv]').forEach(m=>m.remove());
 doc.querySelectorAll('a[href]').forEach(a=>{const v=a.getAttribute('href').trim();if(/^http:\/\//i.test(v)){a.setAttribute('href','https://'+v.slice(7));once('http','warn','Endereços http:// foram convertidos para https://.')}else if(/^\/\//.test(v))a.setAttribute('href','https:'+v)});
 let inl=0;try{const css=new Map(),own=new Map();for(const st of doc.querySelectorAll('style')){const sh=new CSSStyleSheet();sh.replaceSync(st.textContent.replace(/@import[^;]*;/gi,''));for(const r of sh.cssRules){if(!(r instanceof CSSStyleRule))continue;let els;try{els=doc.querySelectorAll(r.selectorText)}catch(_){continue}for(const e of els){if(!own.has(e))own.set(e,e.getAttribute('style')||'');css.set(e,(css.get(e)||'')+r.style.cssText+';')}}}for(const [e,c] of css){e.setAttribute('style',c+(own.get(e)||''));inl++}}catch(_){R('warn','Não foi possível converter o CSS interno em estilos inline; cores e fontes podem ter sido simplificadas.')}
 if(inl)R('ok','CSS interno aplicado aos elementos ('+inl+' regras convertidas em estilo inline).');
 const title=(doc.querySelector('title')?.textContent||'').trim();let pre='';
 const isHidden=n=>{const s=n.style||{};return n.hasAttribute&&n.hasAttribute('hidden')||s.display==='none'||s.visibility==='hidden'||/mso-hide\s*:\s*all/i.test(n.getAttribute('style')||'')||(!!s.maxHeight&&pxOf(s.maxHeight)===0)||s.fontSize==='0'||s.fontSize==='0px'||s.opacity==='0'};
 const grabPre=n=>{const t=n.textContent.replace(/\s+/g,' ').trim();if(!pre&&t.length>=8&&t.length<=200)pre=t};
 const body=doc.body;
 for(const x of body.querySelectorAll('div,span,p,td')){if(pre)break;if(isHidden(x)&&!x.querySelector('table'))grabPre(x)}
 const kidsOf=n=>[...n.children].filter(k=>!/^(script|style|link|meta|title)$/i.test(k.tagName)&&!isHidden(k)&&(k.textContent.trim()||k.querySelector('img,hr')));
 const widthOf=k=>{const s=k.style||{},a=k.getAttribute('width')||'';return pxOf(s.maxWidth)||pxOf(s.width)||(/^\d+(\.\d+)?$/.test(a)?+a:0)};
 let root=body;for(let n=body,g=0;g<14;g++){const k=kidsOf(n);if(k.length!==1){root=n;break}const w=widthOf(k[0]);if(w>=320&&w<=720){root=k[0];break}n=k[0];root=n}
 const rootW=widthOf(root)||600;
 const bgOf=n=>{const s=n.style||{};return cssColor(s.backgroundColor)||cssColor((/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/i.exec(s.background||'')||[])[0])||cssColor(n.getAttribute&&n.getAttribute('bgcolor'))};
 const rootBg=bgOf(root)||'#FFFFFF';
 const bgAbove=n=>{for(let x=n;x&&x!==root.parentElement;x=x.parentElement){const b=bgOf(x);if(b)return b}return rootBg};
 const ctxOf=(n,c)=>{const s=n.style||{},o={...c},col=cssColor(s.color||(n.getAttribute&&n.getAttribute('color'))),fs=pxOf(s.fontSize,c.fs||16),t=n.tagName.toLowerCase(),fw=s.fontWeight;if(col)o.color=col;if(fs)o.fs=fs;if(fw)o.weight=(fw==='bold'||+fw>=700)?700:(+fw>=600?600:400);if(t==='table')o.align='left';if(/^h[1-6]$/.test(t)){if(!fs)o.fs=({h1:32,h2:28,h3:24,h4:20,h5:18,h6:16})[t];if(!fw)o.weight=700}
  const al=(s.textAlign||n.getAttribute('align')||'').toLowerCase();if(['left','center','right'].includes(al))o.align=al;
  const lhs=String(s.lineHeight||'').trim();if(lhs){let r=null;if(/^[\d.]+$/.test(lhs))r=+lhs;else if(/(px|pt)$/.test(lhs)){const p=pxOf(lhs);if(p)r=p/(o.fs||16)}if(r)o.lh=Math.max(1.1,Math.min(2.4,Math.round(r*10)/10))}
  return o};
 let ctx0={fs:16};{const chain=[];for(let x=root;x;x=x.parentElement)chain.unshift(x);for(const x of chain)ctx0=ctxOf(x,ctx0)}
 /* espaçamento: o 1º bloco de cada célula leva o padding de cima, o último o de baixo; os demais, as margens dos parágrafos */
 const tdOf=n=>{for(let x=n;x&&x!==root.parentElement;x=x.parentElement)if(/^(td|th)$/i.test(x.tagName))return x;return null};
 const padsOf=td=>{if(!td)return {t:0,b:0,l:0,r:0};const s=td.style||{},tb=td.closest('table'),cp=+(tb&&tb.getAttribute('cellpadding'))||0,g=v=>{const p=pxOf(v);return p==null?cp:p};return {t:g(s.paddingTop),b:g(s.paddingBottom),l:g(s.paddingLeft),r:g(s.paddingRight)}};
 const out=[],tag=(b,n)=>{b._td=tdOf(n)||null;b._mt=pxOf(n.style&&n.style.marginTop)||0;b._mb=pxOf(n.style&&n.style.marginBottom)||0;const tb=(tdOf(n)||n).closest&&(tdOf(n)||n).closest('table');b._tm=pxOf(tb&&tb.style&&tb.style.marginBottom)||0;return b};
 const sig=a=>a.filter(x=>x.nodeType===1||(x.nodeType===3&&x.nodeValue.trim()));
 const isInlineOnly=n=>![...n.querySelectorAll('*')].some(x=>!INLINE.has(x.tagName.toLowerCase()));
 const normUrl=(u,what)=>{u=String(u||'').trim();if(/^http:\/\//i.test(u)){once('http','warn','Endereços http:// foram convertidos para https://.');return 'https://'+u.slice(7)}if(/^\/\//.test(u)){once('http','warn','Endereços http:// foram convertidos para https://.');return 'https:'+u}if(u&&!/^(https:|mailto:|tel:|\{\{descadastro\}\})/i.test(u))once('rel-'+what,'warn','Há '+(what==='img'?'imagens':'links')+' com caminho relativo, #, cid: ou data: — troque por URL https:// completa antes de enviar.');return u};
 const alignOf=n=>{for(let x=n;x&&x!==root.parentElement;x=x.parentElement){const a=((x.style&&x.style.textAlign)||x.getAttribute('align')||'').toLowerCase();if(['left','center','right'].includes(a))return a}return 'left'};
 const radiusOf=(s,max)=>{const r=parseFloat(s&&s.borderRadius);return Number.isFinite(r)?Math.max(0,Math.min(max,Math.round(r))):null};
 const btnLike=a=>{if(a.tagName!=='A'||!a.getAttribute('href'))return false;const t=a.textContent.trim();if(!t||t.length>60)return false;const s=a.style,bg=bgOf(a),pad=Math.max(pxOf(s.paddingLeft)||0,pxOf(s.paddingTop)||0),p=a.parentElement,pbg=p&&/^td$/i.test(p.tagName)&&sig([...p.childNodes]).length===1?bgOf(p):null;return !!((bg&&bg!=='#FFFFFF'&&(pad>=6||/block/.test(s.display||'')||s.borderRadius))||(pbg&&pbg!=='#FFFFFF')||(/\b(btn|button|cta)\b/i.test(a.className)&&t.length<=40))};
 const btnData=(a,ctx)=>{const own=bgOf(a),holder=a.parentElement,hb=holder&&bgOf(holder);return {label:a.textContent.replace(/[\s\u00a0\u200a]+/g,' ').trim().slice(0,60),url:normUrl(a.getAttribute('href'),'link'),btn:own&&own!=='#FFFFFF'?own:(hb&&hb!=='#FFFFFF'?hb:'brand'),tc:cssColor(a.style.color)||ctx.color||'#FFFFFF'}};
 const emitButton=(a,ctx,c)=>{const d=btnData(a,ctx),s=a.style,fs=pxOf(s.fontSize)||ctx.fs||15,lhp=pxOf(s.lineHeight)||Math.round(fs*1.3),pt=pxOf(s.paddingTop)||0,pl=pxOf(s.paddingLeft)||0,bw=pxOf(s.borderTopWidth)||0,bc=cssColor(s.borderTopColor)||cssColor((/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/i.exec(s.border||'')||[])[0]);
  const H=2*pt+lhp+2*bw,fw=s.fontWeight,o={...d,align:alignOf(a.parentElement||a),fs:snap(fs,SIZES),weight:(fw==='bold'||+fw>=700)?700:600,bg:bgAbove(a.parentElement||c||a),py:Math.max(6,Math.min(30,Math.round((H-20)/2))),px:Math.max(12,Math.min(80,Math.round(pl+bw)||24))};
  const rd=radiusOf(s,40);if(rd!=null)o.radius=rd;if(bc&&bw>0){o.bord=Math.min(6,Math.round(bw));o.bordc=bc;o.px=Math.max(12,Math.round(pl))}
  if(/block/.test(s.display||'')&&/100%/.test(s.width||''))o.full=true;out.push(tag(mk('button',o),a))};
 const emitText=(html,ctx,c)=>{const h=cleanInline(html,{collapse:true}),p=plainOf(h);if(!p.replace(/[\s\u00a0\u200a]/g,''))return;out.push(tag(mk('text',{text:p,textH:h,fs:snap(ctx.fs||16,SIZES),color:ctx.color||'#2B2F42',weight:ctx.weight||400,align:ctx.align||'left',lh:ctx.lh||1.6,bg:bgAbove(c)}),c))};
 const emitInline=(nodes,ctx,c)=>{const g=sig(nodes);if(!g.length)return;if(g.length===1&&g[0].nodeType===1&&g[0].tagName==='A'&&btnLike(g[0])){emitButton(g[0],ctx,c);return}const w=doc.createElement('div');nodes.forEach(x=>w.append(x.cloneNode(true)));emitText(w.innerHTML,ctx,c)};
 const imgData=(img,a)=>{const lk=normUrl((a||img.closest('a'))?.getAttribute('href')||'','link'),src=(img.getAttribute('src')||'').trim();return {src:/^data:/i.test(src)?src:normUrl(src,'img'),alt:img.getAttribute('alt')||'',link:validUrl(lk)?lk:''}};
 const emitImg=(img,ctx,a)=>{const w=+img.getAttribute('width')||pxOf(img.style.width)||pxOf(img.style.maxWidth)||0,h=+img.getAttribute('height')||pxOf(img.style.height)||0,src=(img.getAttribute('src')||'').trim();if(!src)return;if((w&&w<=3)||(h&&h<=3)){once('pix','warn','Pixel(s) de rastreamento de 1x1 removido(s).');return}
  const mw=pxOf(img.style.maxWidth)||pxOf(img.parentElement&&img.parentElement.style&&img.parentElement.style.maxWidth)||0,ww=w&&!/%$/.test(img.getAttribute('width')||'')?w:mw,P=padsOf(tdOf(img)),cw=Math.max(200,rootW-P.l-P.r);
  const o={...imgData(img,a),bg:bgAbove(img.parentElement||img),radius:radiusOf(img.style,48)??0};if(ww){let pc=Math.round(ww/cw*100/5)*5;o.w=pc>=95?100:Math.max(10,pc);if(o.w<100)o.align=alignOf(img.parentElement||img)}out.push(tag(mk('image',o),img))};
 const emptyBox=n=>!n.textContent.replace(/[\s\u00a0\u200a]/g,'')&&!n.querySelector('img,hr,svg,video,input');
 const emitGap=n=>{const td=n.querySelector&&n.querySelector('td,div'),s=n.style||{},hv=pxOf(s.height)||+n.getAttribute('height')||(td&&(pxOf(td.style.height)||+td.getAttribute('height')))||0,bt=pxOf(s.borderTopWidth)||0,bg=bgOf(n)||(td&&bgOf(td));if(bt>0){out.push(mk('divider',{color:cssColor(s.borderTopColor)||'#E5E7F2',thick:Math.min(8,Math.max(1,Math.round(bt))),pt:12,pb:12,bg:bgAbove(n)}));return}if(hv>0&&hv<=3&&bg){out.push(mk('divider',{color:bg,thick:Math.max(1,Math.round(hv)),pt:12,pb:12,bg:rootBg}));return}if(hv>=6)out.push(mk('spacer',{h:Math.min(200,Math.round(hv)),pt:0,pb:0,bg:bgAbove(n)}))};
 /* colunas: cada lado pode ser texto, imagem ou botão */
 const visibleClone=n=>{const c=n.cloneNode(true);c.querySelectorAll('*').forEach(x=>{if(x.isConnected!==undefined&&isHidden(x))x.remove()});return c};
 const cellKind=c=>{const vc=visibleClone(c),txt=vc.textContent.replace(/[\s\u00a0\u200a]/g,''),imgs=[...vc.querySelectorAll('img')].filter(i=>{const w=+i.getAttribute('width')||0;return !(w&&w<=3)});
  if(!txt&&imgs.length===1)return {k:'image',img:imgs[0],node:vc};
  const bt=[...vc.querySelectorAll('a')].filter(btnLike);if(!imgs.length&&bt.length===1&&vc.textContent.replace(/[\s\u00a0\u200a]/g,'')===bt[0].textContent.replace(/[\s\u00a0\u200a]/g,''))return {k:'button',a:bt[0],node:vc};
  if(txt&&!imgs.length&&!bt.length)return {k:'text',node:vc};return null};
 const pcOf=c=>{const w=c.getAttribute('width')||c.style.width||'';return /%$/.test(w)?parseFloat(w):0};
 const emitColumns=(tr,cells,ks,ctx)=>{const n=cells.length,wd=cells.map(c=>pcOf(c));let ws=wd;if(wd.some(x=>!x)){const px=cells.map(c=>pxOf(c.style.width)||+c.getAttribute('width')||0);ws=px.every(Boolean)?px:cells.map(()=>1)}const tot=ws.reduce((a,c)=>a+c,0)||1,pct=ws.map(x=>x/tot*100);
  const cand=RATIOS[n],ratio=cand.reduce((p,c)=>{const d=c.split('-').map(Number).reduce((s,v,i)=>s+Math.abs(v-pct[i]),0);return d<p[1]?[c,d]:p},[cand[0],1e9])[0];
  const ti=ks.findIndex(k=>k.k==='text');let c0=ctx;if(ti>=0){c0=ctxOf(cells[ti],ctx);const d=ks[ti].node.querySelector('[style*="font-size"],[style*="color"],[style*="line-height"]');if(d)c0=ctxOf(d,c0)}
  const b={left:'',right:'',ratio,extra:n-2,fs:snap(c0.fs||14,SIZES),color:c0.color||'#2B2F42',weight:c0.weight||400,align:c0.align||'left',lh:c0.lh||1.6,gap:16,stack:true,bg:bgAbove(tr),lk:'text',rk:'text',limg:NK(),rimg:NK(),lbtn:NB(),rbtn:NB(),valign:cells.some(x=>/middle/i.test(x.getAttribute('valign')||x.style.verticalAlign||''))?'middle':'top'};
  const isRound=im=>{const s=(im.getAttribute('style')||'')+' '+(im.parentElement?.getAttribute('style')||'');const m=/border-radius\s*:\s*([\d.]+)(%|px)/i.exec(s);if(!m)return false;return m[2]==='%'?+m[1]>=45:+m[1]>=60};
  COLK.slice(0,n).forEach((s,i)=>{const key=colText(s),k=ks[i];b[s+'k']=k.k;b[s+'img']=NK();b[s+'btn']=NB();if(k.k==='text'){const h=cleanInline(k.node.innerHTML,{collapse:true});b[key]=plainOf(h);b[key+'H']=h}
   else if(k.k==='image'){b[s+'img']={...NK(),...imgData(k.img,null),round:isRound(k.img)}}else{const d=btnData(k.a,c0);b[s+'btn']={label:d.label,url:d.url,btn:d.btn,tc:d.tc}}});
  out.push(tag(mk('columns',b),tr))};
 const emitRow=(tr,ctx)=>{const cells=[...tr.children].filter(c=>/^(td|th)$/i.test(c.tagName)&&!isHidden(c));
  if(cells.length>=2&&cells.length<=4){const ks=cells.map(cellKind);if(ks.every(Boolean)&&!ks.every(k=>k.k==='button')){emitColumns(tr,cells,ks,ctx);return}}
  if(cells.filter(c=>c.textContent.trim()||c.querySelector('img')).length>1)once('stack','warn','Linhas com 5 ou mais colunas, ou com conteúdo misto numa mesma coluna, foram empilhadas (o editor suporta de 2 a 4 colunas: texto, imagem ou botão).');cells.forEach(c=>walk(c,ctx))};
 const walkKids=(n,ctx)=>{let run=[];const flush=()=>{if(run.length)emitInline(run,ctx,n);run=[]};for(const c of n.childNodes){if(c.nodeType===3){run.push(c);continue}if(c.nodeType!==1)continue;const t=c.tagName.toLowerCase();if(INLINE.has(t)&&isInlineOnly(c)&&!isHidden(c))run.push(c);else{flush();walk(c,ctx)}}flush()};
 function walk(n,cin){if(n.nodeType!==1)return;const tg=n.tagName.toLowerCase();if(/^(script|style|link|meta|title|head)$/.test(tg))return;if(isHidden(n)){grabPre(n);return}const ctx=ctxOf(n,cin);
  if(tg==='img'){emitImg(n,ctx,null);return}if(tg==='hr'){out.push(mk('divider',{color:cssColor(n.style.borderTopColor)||cssColor(n.style.backgroundColor)||cssColor(n.getAttribute('color'))||'#E5E7F2',pt:12,pb:12,bg:bgAbove(n)}));return}
  if(tg==='a'){const im=n.querySelector('img');if(im&&!n.textContent.trim()){emitImg(im,ctx,n)}else if(btnLike(n))emitButton(n,ctx,n.parentElement||n);else emitInline([n],ctx,n.parentElement||n);return}
  if(tg==='ul'||tg==='ol'){const items=[...n.children].filter(x=>x.tagName==='LI').map(li=>cleanInline(li.innerHTML,{collapse:true})).filter(x=>plainOf(x).trim());if(items.length)out.push(tag(mk('list',{items,ordered:tg==='ol',fs:snap(ctx.fs||16,SIZES),color:ctx.color||'#2B2F42',weight:ctx.weight||400,align:ctx.align||'left',lh:ctx.lh||1.6,bg:bgAbove(n)}),n));return}
  if(emptyBox(n)){if(!/^(tbody|thead|tfoot)$/.test(tg))emitGap(n);return}
  if(tg==='tr'){emitRow(n,ctx);return}
  if(!/^(table|tbody|thead|tfoot)$/.test(tg)&&isInlineOnly(n)){emitInline([...n.childNodes],ctx,n);return}
  walkKids(n,ctx)}
 walkKids(root,ctx0);
 if(!out.length){const t=body.textContent.replace(/\s+/g,' ').trim();if(t){out.push(mk('text',{text:t,textH:esc(t),bg:rootBg}));R('warn','A estrutura não pôde ser interpretada; todo o texto foi colocado em um único bloco.')}else R('err','Nenhum conteúdo foi encontrado no HTML.')}
 /* aplica espaçamentos por célula */
 const groups=new Map();out.forEach(b=>{if(b._td!==undefined){const k=b._td||'root';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(b)}});
 const side=(v,extra)=>Math.max(0,Math.min(120,Math.round((v-32-extra)/4)*4)),extra=Math.max(0,(rootW-600)/2);
 for(const [td,arr] of groups){const P=td==='root'?{t:0,b:0,l:0,r:0}:padsOf(td);arr.forEach((b,i)=>{b.pt=snap(i===0?P.t:b._mt,SPACES);b.pb=snap(i===arr.length-1?Math.max(P.b,b._tm||0):b._mb,SPACES);const dl=side(P.l,extra),dr=side(P.r,extra);if(dl>0)b.pl=dl;if(dr>0)b.pr=dr})}
 out.forEach(b=>{delete b._td;delete b._mt;delete b._mb;delete b._tm});
 const cnt=k=>out.filter(b=>b.type===k).length,cimg=out.filter(b=>b.type==='columns'&&colKeys(b).some(k=>b[k+'k']!=='text')).length;
 if(out.length)R('ok',out.length+' blocos criados: '+cnt('text')+' texto, '+cnt('list')+' lista, '+cnt('image')+' imagem, '+cnt('button')+' botão, '+cnt('columns')+' colunas'+(cimg?' ('+cimg+' com imagem ou botão)':'')+', '+cnt('divider')+' divisor, '+cnt('spacer')+' espaço.');
 if(out.some(b=>b.type==='image'&&!validUrl(b.src)))R('warn','Imagens sem URL https:// precisam ser publicadas (botão "Enviar imagem") antes do envio.');
 if(!/\{\{descadastro\}\}/.test(raw))R('warn','Sem link de descadastro: o servidor acrescenta o rodapé de cancelamento automaticamente.');
 R('ok','Variáveis padronizadas para {{nome}}, {{empresa}}, {{email}} e {{descadastro}} (inclui {{LINK_DESCADASTRO}}).');
 for(const m of new Set(raw.match(/\{\{[^}]+\}\}/g)||[]))if(!['{{nome}}','{{empresa}}','{{email}}','{{descadastro}}'].includes(m))R('err','Variável não reconhecida: '+m+' — o servidor rejeita o envio. Edite no texto.');
 if(!/^#FFFFFF$/i.test(rootBg))R('ok','Cor de fundo do e-mail: '+rootBg+'.');
 R('ok','Layout convertido em blocos editáveis. Não são preservados: CSS avançado (@media, fontes web, posicionamento), barras decorativas ao lado de títulos e hover de botão.');
 return {exact:false,state:{subject:title.slice(0,200),pre:pre.slice(0,160),bg:rootBg,tpl:'import',shell:!!opt.shell,blocks:out,logoUrl:''},report:rep}}
importHtml=importHtml2;
window.AGMT_IMPORT_V2=true;

}


function layout(){
if(typeof go!=='function'||typeof renderMenu!=='function'||typeof report!=='function'||typeof api!=='function'){console.warn('interface.js: painel não encontrado');return}
const NS={tab:'all',shown:20,scroll:0,editor:false};
const MOBILE=()=>matchMedia('(max-width:860px)').matches;
const fold=t=>String(t??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const frame=$('#frame'),pg=$('#pgGeneric');
const GROUPS=[['Visão geral',['Painel']],['Operação',['Campanhas','Templates','Público']],['Resultados',['Análises']],['Plataforma',['Configurações','Integrações']],['Em breve',['Automações','Formulários']]];
const ICO=Object.fromEntries(menu);
const nav=name=>{NS.editor=false;closeDrawer();go(name)};
renderMenu=function(){const m=$('#menu');m.replaceChildren();GROUPS.forEach(([g,items],gi)=>{const sec=el('div','mgroup'),hd=el('div','mhead',g);hd.id='mg'+gi;sec.setAttribute('role','group');sec.setAttribute('aria-labelledby',hd.id);sec.append(hd);for(const name of items){const b=el('button','mi');b.type='button';b.innerHTML=icon(ICO[name]);b.append(el('span','lbl',name));if(g==='Em breve')b.append(el('span','soon','Em breve'));b.title=name;b.setAttribute('aria-label',name+(g==='Em breve'?' (em breve)':''));if(name===page)b.setAttribute('aria-current','page');b.onclick=()=>nav(name);sec.append(b)}m.append(sec)})};
const scrim=el('div','scrim');scrim.hidden=true;frame.append(scrim);
function closeDrawer(){frame.classList.remove('drawer');scrim.hidden=true;$('#collapse').setAttribute('aria-expanded','false')}
scrim.onclick=closeDrawer;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&frame.classList.contains('drawer'))closeDrawer()});
const collapse0=collapse;
function setFocus(on){frame.classList.toggle('focus',on);const b=$('#navFocus');if(b){b.setAttribute('aria-pressed',String(on));b.textContent=on?'Sair do modo foco':'Modo foco'}}
function toggleNav(){if(MOBILE()){const o=frame.classList.toggle('drawer');scrim.hidden=!o;$('#collapse').setAttribute('aria-expanded',String(o));return}if(frame.classList.contains('focus')){setFocus(false);return}collapse0();try{localStorage.setItem('agmt-nav-collapsed',frame.classList.contains('collapsed')?'1':'0')}catch(_){}}
$('#collapse').onclick=toggleNav;
try{if(!MOBILE()&&localStorage.getItem('agmt-nav-collapsed')==='1'&&!frame.classList.contains('collapsed'))collapse0()}catch(_){}
function shell(name){page=name;++pageRun;renderMenu();$('#pgCampaign').hidden=true;const pk=$('#pgPick');if(pk)pk.hidden=true;const sp=$('#stepper');if(sp)sp.hidden=true;const d=$('#dlgTpl');if(d&&d.open)d.close();pg.hidden=false;$('#crumb').textContent=name}
const scroller=()=>pg.closest('.main')||document.scrollingElement;
const go1=go;
go=function(name){if(page==='Campanhas'&&!NS.editor&&!pg.hidden){try{NS.scroll=scroller().scrollTop}catch(_){}}
 if(name==='Campanhas'){if(NS.editor)return go1(name);shell(name);return hub()}
 NS.editor=false;return go1(name)};
for(const fn of ['startCampaign','newCampaign']){const f0=window[fn];if(typeof f0!=='function')continue;window[fn]=async function(...a){const prev=NS.editor;NS.editor=true;let r;try{r=await f0.apply(this,a)}catch(e){NS.editor=prev;throw e}if(r===false||(!pg.hidden&&page==='Campanhas'&&$('#pgCampaign').hidden&&$('#pgPick').hidden))NS.editor=prev;return r}}
const hasLocal=()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'null');return o&&Array.isArray(o.blocks)&&o.blocks.length?o:null}catch(_){return null}};
const statusInfo=s=>({scheduled:['Agendada',''],running:['Em envio','run'],paused:['Pausada','warn'],needs_review:['Precisa de revisão','warn'],completed:['Concluída','ok'],cancelled:['Cancelada','err']})[s]||[st(s),''];
const actionFor=c=>({scheduled:'Ver agendamento',running:'Acompanhar envio',paused:'Acompanhar envio',needs_review:'Revisar ocorrência'})[c.status]||'Ver relatório';
function openReport(id){NS.editor=false;shell('Campanhas');return report(id)}
async function hub(){const run=pageRun;pg.replaceChildren();
 const head=el('div','hubhead'),ttl=el('div');ttl.append(el('h1',null,'Campanhas'),el('p','sub','Crie, retome e acompanhe seus envios.'));const acts=el('div','acts');acts.append(sugButton(),action('Nova campanha',()=>newCampaign(),true));head.append(ttl,acts);pg.append(head);
 const note=(txt,label,fn)=>{const n=el('div','hubnote');n.append(el('span',null,txt),action(label,fn,true));pg.append(n)};
 if(typeof campStep!=='undefined'&&campStep==='edit'&&S.blocks.length)note('Você tem uma mensagem em edição'+(dirty?' com alterações não salvas.':'.'),'Voltar ao editor',()=>{NS.editor=true;go('Campanhas')});
 else if(typeof readSession==='function'&&readSession())note('Há uma mensagem em edição recuperada deste navegador.','Retomar edição',async()=>{NS.editor=true;if(!await resumeSession())NS.editor=false});
 const tabs=el('div','tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Filtrar campanhas');const list=el('div');list.setAttribute('role','tabpanel');list.setAttribute('aria-live','polite');pg.append(tabs,list);list.append(el('p','sub','Carregando…'));
 let rows=[],drafts=[];try{[rows,drafts]=await Promise.all([api('campaigns'),api('workspace/draft').catch(()=>[])])}catch(e){if(run===pageRun)list.replaceChildren(el('p','sub','Não foi possível carregar: '+e.message));return}
 if(run!==pageRun)return;const items=[],ld=hasLocal();
 if(ld)items.push({k:'draft',name:ld.subject||'Rascunho deste navegador',sub:'Salvo neste navegador · '+ld.blocks.length+' blocos',status:'Rascunho',cls:'',act:'Continuar edição',fn:()=>startCampaign({...ld,logoUrl:''},false)});
 for(const d of drafts)items.push({k:'draft',name:d.name||d.subject||'Rascunho sem título',sub:'Salvo no servidor'+(d.updated?' · '+fmtDate(d.updated):''),status:'Rascunho',cls:'',act:'Continuar edição',fn:()=>openSavedHtml(d)});
 for(const c of rows){const [lab,cls]=statusInfo(c.status);items.push({k:c.status==='scheduled'?'scheduled':['completed','cancelled'].includes(c.status)?'history':'other',name:c.name||c.subject||'Sem nome',sub:(c.subject&&c.subject!==c.name?c.subject+' · ':'')+fmtDate(c.scheduled_at||c.finished||c.created)+' · '+(c.counts?.accepted||0)+' aceitos SMTP',status:lab,cls,act:actionFor(c),fn:()=>openReport(c.id),hot:c.status==='needs_review'})}
 const TABS=[['all','Todas',()=>true],['draft','Rascunhos',x=>x.k==='draft'],['scheduled','Agendadas',x=>x.k==='scheduled'],['history','Histórico',x=>x.k==='history']];
 const draw=()=>{[...tabs.children].forEach(b=>{const on=b.dataset.t===NS.tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});const f=TABS.find(t=>t[0]===NS.tab)[2],vis=items.filter(f);list.replaceChildren();for(const x of vis.slice(0,NS.shown)){const r=el('div','hrow'),t=el('div','t');t.append(el('b',null,x.name),el('small',null,x.sub));const a=el('div','acts2');a.append(action(x.act,x.fn,x.k==='draft'||x.hot));r.append(t,el('span','pill '+x.cls,x.status),a);list.append(r)}
  if(!vis.length)list.append(el('p','sub','Nenhuma campanha nesta visão.'));if(vis.length>NS.shown)list.append(action('Mostrar mais',()=>{NS.shown+=20;draw()}))};
 for(const [k,lab,f] of TABS){const b=el('button',null,lab);b.type='button';b.setAttribute('role','tab');b.dataset.t=k;b.append(el('span','n',String(items.filter(f).length)));b.onclick=()=>{NS.tab=k;NS.shown=20;draw()};b.onkeydown=e=>{const bs=[...tabs.children],i=bs.indexOf(b),n=e.key==='ArrowRight'?bs[(i+1)%bs.length]:e.key==='ArrowLeft'?bs[(i-1+bs.length)%bs.length]:e.key==='Home'?bs[0]:e.key==='End'?bs[bs.length-1]:null;if(n){e.preventDefault();n.click();n.focus()}};tabs.append(b)}
 draw();try{scroller().scrollTop=NS.scroll}catch(_){}}
const rep0=report;
report=async function(id){await rep0(id);if(pg.hidden)return;let name='Campanha';try{const d=await api('campaigns/'+id);name=d.summary.name||d.summary.subject||name}catch(_){}
 const bc=el('nav','bc');bc.setAttribute('aria-label','Trilha de navegação');const back=el('button',null,'Campanhas');back.type='button';back.onclick=()=>{NS.editor=false;go('Campanhas')};const cur=el('span',null,name);cur.setAttribute('aria-current','page');bc.append(back,el('span',null,'›'),cur);pg.prepend(bc);$('#crumb').textContent='Campanhas › '+name;try{scroller().scrollTop=0}catch(_){}};
if(typeof dashboard==='function'){const d0=dashboard;dashboard=async function(p,run){await d0(p,run);if(run!==pageRun||page!=='Painel')return;try{const rows=await api('campaigns');if(run!==pageRun)return;const c=card('Continue de onde parou','Atalhos para o que precisa da sua atenção.'),tb=el('div','toolbar'),ld=hasLocal();let n=0;
 if(ld){tb.append(action('Continuar rascunho: '+(ld.subject||'sem assunto'),()=>startCampaign({...ld,logoUrl:''},false),true));n++}
 for(const r of rows.filter(x=>x.status==='needs_review').slice(0,3)){tb.append(action('Revisar ocorrência: '+(r.name||r.subject),()=>openReport(r.id),true));n++}
 for(const r of rows.filter(x=>['running','paused'].includes(x.status)).slice(0,2)){tb.append(action('Acompanhar envio: '+(r.name||r.subject),()=>openReport(r.id)));n++}
 if(n){c.append(tb);const h1=p.querySelector('.pagehead,h1');h1?h1.after(c):p.prepend(c)}}catch(_){}}}
let deco=false;
function decorate(){if(deco||pg.hidden)return;deco=true;try{
 const h1=[...pg.children].find(x=>x.tagName==='H1');
 if(h1){const head=el('div','pagehead'),acts=el('div','acts');h1.before(head);head.append(h1,acts)}
 const acts=pg.querySelector(':scope>.pagehead>.acts');
 if(acts&&acts.dataset.page!==page){acts.dataset.page=page;acts.replaceChildren();const A=window.AGMT_APP||{};
  if(page==='Público'&&A.contactPanel)acts.append(action('Gerenciar contatos',()=>A.contactPanel()));
  if((page==='Painel'||page==='Análises')&&A.historyView)acts.append(action('Histórico de campanhas',()=>A.historyView()));
  if(['Painel','Análises','Público','Configurações'].includes(page))acts.append(sugButton())}
 let run=null;for(const c of [...pg.children]){const bare=(c.tagName==='BUTTON'||c.tagName==='A')&&c.classList.contains('btn');if(bare){if(!run){run=el('div','toolbar');c.before(run)}run.append(c)}else run=null}
}finally{deco=false}}
new MutationObserver(decorate).observe(pg,{childList:true});
const tb0=document.querySelector('#pgCampaign .titlebar>div');if(tb0){const bc=el('nav','bc');bc.setAttribute('aria-label','Trilha de navegação');const b=el('button',null,'Campanhas');b.type='button';b.onclick=()=>{NS.editor=false;go('Campanhas')};bc.append(b,el('span',null,'›'),el('span',null,'Nova campanha'));tb0.prepend(bc)}
const send=$('#send');if(send){const t=[...send.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(t)t.textContent='Continuar para revisão'}
let savedTxt='';function dirtyText(){const d=$('#dirty');if(d)d.textContent=dirty?'· Alterações não salvas':(savedTxt?'· '+savedTxt:'')}
{const md=markDirty;markDirty=function(v=true){if(v!==false)savedTxt='';const r=md.apply(this,arguments);dirtyText();return r}}
{const t0=toast;toast=function(m,e){const r=t0(m,e);if(typeof m==='string'&&!e){if(/cópia HTML salva no servidor/.test(m))savedTxt='Salvo no servidor e neste navegador';else if(/^Rascunho salvo neste navegador/.test(m))savedTxt='Salvo neste navegador';dirtyText()}return r}}
const acts0=document.querySelector('#pgCampaign .titlebar .actions');
if(acts0){const fb=el('button','btn','Modo foco');fb.type='button';fb.id='navFocus';fb.setAttribute('aria-pressed','false');
 const more=el('button','btn','Mais ações');more.type='button';more.id='moreBtn';more.setAttribute('aria-haspopup','menu');more.setAttribute('aria-expanded','false');
 const menuEl=el('div','moremenu');menuEl.id='moreMenu';menuEl.hidden=true;menuEl.setAttribute('role','menu');
 for(const x of [$('#saveTpl'),$('#discardMsg'),fb])if(x)menuEl.append(x);
 const closeMore=()=>{menuEl.hidden=true;more.setAttribute('aria-expanded','false')};
 fb.onclick=()=>{setFocus(!frame.classList.contains('focus'));closeMore()};
 more.onclick=()=>{menuEl.hidden=!menuEl.hidden;more.setAttribute('aria-expanded',String(!menuEl.hidden))};
 document.addEventListener('click',e=>{if(!menuEl.hidden&&!e.target.closest('#moreMenu,#moreBtn'))closeMore()});menuEl.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMore();more.focus()}});
 menuEl.addEventListener('click',e=>{if(e.target.closest('.btn'))closeMore()});
 (send||acts0.lastElementChild).before(more);acts0.append(menuEl)}
const ETl=$('#edtools');if(ETl&&!ETl.querySelector('.sugbtn'))ETl.append(sugButton('editor'));
{const pw=$('#paletteWrap');if(pw&&!$('#blockFilter')){const f=el('input','fld');f.id='blockFilter';f.type='search';f.placeholder='Filtrar blocos e templates';f.setAttribute('aria-label','Filtrar blocos e templates');f.oninput=()=>{const q=fold(f.value.trim());let n=0;$$('#palette .pal,#templates .tpl').forEach(x=>{const ok=!q||fold(x.dataset.label).includes(q);x.hidden=!ok;if(ok)n++});$('#nores').hidden=n>0};pw.prepend(f)}}
function sugList(){const out=[];if(page==='Campanhas'&&NS.editor&&typeof lint==='function'){try{for(const [lv,msg] of lint())if(lv!=='ok')out.push({text:msg,go:/assunto/i.test(msg)?()=>$('#subject').focus():/prévia/i.test(msg)?()=>$('#pre').focus():null})}catch(_){}}return out}
async function sugAsync(){const out=sugList();try{const rows=await api('campaigns');for(const r of rows.filter(x=>x.status==='needs_review'))out.push({text:'Campanha aguardando revisão: '+(r.name||r.subject),go:()=>openReport(r.id)});if(hasLocal()&&!NS.editor)out.push({text:'Há um rascunho neste navegador para continuar.',go:()=>startCampaign({...hasLocal(),logoUrl:''},false)})}catch(_){}
 const A=window.AGMT_APP;if(A&&A.company&&!A.company().name&&page!=='Campanhas')out.push({text:'Preencha os dados da empresa em Configurações para reutilizá-los no painel.',go:()=>nav('Configurações')});return out}
function dialog(title,fill){const d=el('dialog'),w=el('div','dlg'),h2=el('h2',null,title);h2.id='navdlg'+Date.now();d.setAttribute('aria-labelledby',h2.id);w.append(h2);d.append(w);document.body.append(d);fill(w,d);const bar=el('div','dlgbar'),c=el('button','btn','Fechar');c.type='button';c.onclick=()=>d.close();bar.append(c);w.append(bar);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal()}
function sugButton(kind){const b=el('button','btn sugbtn','Sugestões');b.type='button';if(kind==='editor'){const n=sugList().length;if(n)b.append(el('span','cnt',String(n)))}
 b.onclick=async()=>{const items=await sugAsync();dialog('Sugestões para esta tela',(w,d)=>{if(!items.length)w.append(el('p',null,'Nenhuma pendência detectada nesta tela.'));const l=el('div','list');for(const x of items){const r=el('div','rowitem');r.append(el('span','meta',x.text),x.go?action('Ir até lá',()=>{d.close();x.go()},true):el('span'));l.append(r)}w.append(l,el('p','sub','As sugestões vêm de regras do painel; nenhum dado é enviado a serviço externo.'))})};return b}
const ins=$('#insight');if(ins){ins.onclick=null;ins.hidden=true}
const srch=$('#search');srch.oninput=null;srch.placeholder='Buscar · Ctrl+K';srch.setAttribute('aria-label','Busca global');srch.setAttribute('aria-haspopup','dialog');
let cache=null,cacheAt=0;
async function sources(){if(cache&&Date.now()-cacheAt<60000)return cache;const get=async(...ps)=>{for(const p of ps){try{const r=await api(p);return Array.isArray(r)?r:(r.items||[])}catch(_){}}return null};const [c,t,k]=await Promise.all([get('history?offset=0','campaigns'),get('workspace/template'),get('contacts')]);cache={c,t,k};cacheAt=Date.now();return cache}
let pal,inp,listEl,foot,opts=[],active=0,token=0,opener=null;
function buildPalette(){pal=el('dialog');pal.id='navPalette';pal.setAttribute('aria-label','Busca global');inp=el('input');inp.setAttribute('role','combobox');inp.setAttribute('aria-expanded','true');inp.setAttribute('aria-controls','navList');inp.setAttribute('aria-label','Buscar páginas, campanhas, templates e contatos');inp.placeholder='Buscar páginas, campanhas, templates e contatos';inp.autocomplete='off';listEl=el('div');listEl.id='navList';listEl.setAttribute('role','listbox');foot=el('div');foot.id='navFoot';foot.textContent='↑ ↓ navegar · Enter abrir · Esc fechar';pal.append(inp,listEl,foot);document.body.append(pal);
 inp.oninput=()=>render(inp.value);inp.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(opts.length){active=(active+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length;mark()}}else if(e.key==='Enter'){e.preventDefault();run(active)}};pal.addEventListener('close',()=>{if(opener&&opener.isConnected)opener.focus()})}
function mark(){const os=[...listEl.querySelectorAll('[role=option]')];os.forEach((o,i)=>o.setAttribute('aria-selected',String(i===active)));const o=os[active];if(o){inp.setAttribute('aria-activedescendant',o.id);o.scrollIntoView({block:'nearest'})}}
function run(i){const o=opts[i];if(!o)return;pal.close();o.fn()}
async function render(q){const my=++token,n=fold(q.trim());opts=[];const groups=[];groups.push(['Páginas',GROUPS.flatMap(g=>g[1]).filter(p=>!n||fold(p).includes(n)).map(p=>({label:p,sub:'Página',fn:()=>nav(p)}))]);
 if(n){listEl.replaceChildren(el('div','gh','Buscando…'));const s=await sources();if(my!==token)return;const m=(...x)=>fold(x.join(' ')).includes(n);
  groups.push(['Campanhas',(s.c||[]).filter(c=>m(c.name,c.subject)).slice(0,8).map(c=>({label:c.name||c.subject||'Sem nome',sub:statusInfo(c.status)[0],fn:()=>openReport(c.id)}))]);
  groups.push(['Templates',(s.t||[]).filter(t=>m(t.name,t.subject)).slice(0,8).map(t=>({label:t.name||t.subject||'Sem título',sub:'Template',fn:()=>{NS.editor=true;openSavedHtml(t)}}))]);
  groups.push(['Contatos',(s.k||[]).filter(c=>m(c.Nome,c.Email,c.Empresa)).slice(0,8).map(c=>({label:c.Nome||c.Email,sub:c.Email,fn:()=>{const A=window.AGMT_APP;nav('Público');if(A&&A.editorContact)A.editorContact(c)}}))]);
  const miss=[['campanhas',s.c],['templates',s.t],['contatos',s.k]].filter(x=>x[1]===null).map(x=>x[0]);foot.textContent=(miss.length?'Sem resposta de: '+miss.join(', ')+'. ':'')+'↑ ↓ navegar · Enter abrir · Esc fechar'}
 listEl.replaceChildren();let idx=0;for(const [g,items] of groups){if(!items.length)continue;listEl.append(el('div','gh',g));for(const it of items){const o=el('div');o.setAttribute('role','option');o.id='navopt'+idx;o.append(el('span',null,it.label),el('small',null,it.sub));const k=idx++;o.onclick=()=>run(k);o.onmousemove=()=>{if(active!==k){active=k;mark()}};listEl.append(o);opts.push(it)}}
 if(!opts.length)listEl.append(el('div','gh','Nenhum resultado para esta busca.'));active=0;mark()}
function openPalette(q=''){if(!pal)buildPalette();opener=document.activeElement;if(!pal.open)pal.showModal();inp.value=q;render(q);inp.focus()}
srch.addEventListener('click',()=>openPalette(srch.value));srch.addEventListener('input',()=>{const v=srch.value;srch.value='';openPalette(v)});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){const t=e.target;if(t instanceof Element&&t.closest('.edit,[contenteditable="true"],#rtbar'))return;if(frame.hidden)return;e.preventDefault();openPalette()}});
const bell=$('#bell'),pop=$('#pop');let events=[],seen=new Set(),polling=false;try{seen=new Set(JSON.parse(localStorage.getItem('agmt-nav-read')||'[]'))}catch(_){}
const saveSeen=()=>{try{localStorage.setItem('agmt-nav-read',JSON.stringify([...seen].slice(-200)))}catch(_){}};
function drawBell(){pop.replaceChildren();const pend=events.filter(e=>e.pending||!seen.has(e.id)).length;bell.dataset.unread=pend||'';bell.setAttribute('aria-label','Notificações'+(pend?': '+pend+' pendentes':''));
 if(!events.length)pop.append(el('p','sub','Nenhuma notificação.'));for(const e of events){const b=el('button','nrow'+((e.pending||!seen.has(e.id))?' unread':''));b.type='button';b.append(el('span',null,e.text),el('span','pill '+(e.pending?'warn':''),e.pending?'Pendente':(seen.has(e.id)?'Lida':'Nova')));b.onclick=()=>{seen.add(e.id);saveSeen();pop.hidden=true;bell.setAttribute('aria-expanded','false');if(e.go)e.go();drawBell()};pop.append(b)}
 if(events.some(e=>!e.pending&&!seen.has(e.id))){const mk2=el('button','btn small','Marcar como lidas');mk2.type='button';mk2.onclick=()=>{events.filter(e=>!e.pending).forEach(e=>seen.add(e.id));saveSeen();drawBell()};pop.append(mk2)}}
async function refreshBell(){if(polling||document.hidden||!csrf)return;polling=true;try{const [rows,state]=await Promise.all([api('campaigns'),api('state').catch(()=>({}))]);events=[];if(state.scheduler?.error)events.push({id:'sched:'+state.scheduler.error,text:'O agendador registrou um erro.',pending:true});for(const c of rows.filter(x=>x.status==='needs_review'))events.push({id:c.id+':needs_review',text:'Precisa de revisão · '+(c.name||c.subject),pending:true,go:()=>openReport(c.id)});for(const c of rows.filter(x=>['completed','cancelled'].includes(x.status)).slice(0,10))events.push({id:c.id+':'+c.status,text:statusInfo(c.status)[0]+' · '+(c.name||c.subject),go:()=>openReport(c.id)});drawBell()}catch(_){}finally{polling=false}}
bell.onclick=()=>{const o=pop.hidden;pop.hidden=!o;bell.setAttribute('aria-expanded',String(o));if(o)refreshBell()};
pop.addEventListener('keydown',e=>{if(e.key==='Escape'){pop.hidden=true;bell.setAttribute('aria-expanded','false');bell.focus()}});
setInterval(refreshBell,60000);setTimeout(refreshBell,1500);
if(!frame.hidden)go(page);else renderMenu();
}

function boot(){importar();descartar();layout()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
