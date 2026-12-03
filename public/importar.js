/* AGMT Studio mail · importar.js — importador de HTML melhorado (colunas com imagem/botão, botões fiéis, espaçamento).
   Carregue DEPOIS do script principal: <script src="/static/importar.js"></script> antes do último </body>. */
(function(){
if(typeof importHtml!=='function'||typeof mk!=='function'||typeof TYPES==='undefined'){console.warn('importar.js: editor não encontrado');return}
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
  const cand={2:['50-50','33-67','67-33','25-75','75-25'],3:['33-33-33','25-50-25','50-25-25','25-25-50'],4:['25-25-25-25']}[n],ratio=cand.reduce((p,c)=>{const d=c.split('-').map(Number).reduce((s,v,i)=>s+Math.abs(v-pct[i]),0);return d<p[1]?[c,d]:p},[cand[0],1e9])[0];
  const ti=ks.findIndex(k=>k.k==='text');let c0=ctx;if(ti>=0){c0=ctxOf(cells[ti],ctx);const d=ks[ti].node.querySelector('[style*="font-size"],[style*="color"],[style*="line-height"]');if(d)c0=ctxOf(d,c0)}
  const b={left:'',right:'',ratio,extra:n-2,fs:snap(c0.fs||14,SIZES),color:c0.color||'#2B2F42',weight:c0.weight||400,align:c0.align||'left',lh:c0.lh||1.6,gap:16,stack:true,bg:bgAbove(tr),lk:'text',rk:'text',limg:NK(),rimg:NK(),lbtn:NB(),rbtn:NB(),valign:cells.some(x=>/middle/i.test(x.getAttribute('valign')||x.style.verticalAlign||''))?'middle':'top'};
  const isRound=im=>{const s=(im.getAttribute('style')||'')+' '+(im.parentElement?.getAttribute('style')||'');const m=/border-radius\s*:\s*([\d.]+)(%|px)/i.exec(s);if(!m)return false;return m[2]==='%'?+m[1]>=45:+m[1]>=60};
  const CK=['l','r','c0','c1'],CT=k=>k==='l'?'left':k==='r'?'right':k+'text';
  CK.slice(0,n).forEach((s,i)=>{const key=CT(s),k=ks[i];b[s+'k']=k.k;b[s+'img']=NK();b[s+'btn']=NB();if(k.k==='text'){const h=cleanInline(k.node.innerHTML,{collapse:true});b[key]=plainOf(h);b[key+'H']=h}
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
 const cnt=k=>out.filter(b=>b.type===k).length,cimg=out.filter(b=>b.type==='columns'&&['l','r','c0','c1'].slice(0,2+Math.max(0,Number(b.extra)||0)).some(k=>b[k+'k']!=='text')).length;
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
})();
