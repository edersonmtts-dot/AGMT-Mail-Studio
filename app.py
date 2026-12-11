import os, json, time, re, secrets, hashlib, hmac, smtplib, ssl, io, csv, fcntl, threading
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from contextlib import contextmanager
from email.message import EmailMessage
from html import escape
import requests
from PIL import Image, ImageOps
from flask import Flask, request, session, jsonify, send_from_directory, Response
from werkzeug.exceptions import HTTPException, NotFound
from werkzeug.security import check_password_hash

DATA=Path(os.getenv('DATA_DIR','./data')); DATA.mkdir(parents=True,exist_ok=True)
MEDIA=DATA/'media'; MEDIA.mkdir(exist_ok=True)
BASE=os.getenv('PUBLIC_URL','http://localhost:8000').rstrip('/')
SECRET=os.getenv('SECRET_KEY','')
if len(SECRET)<40 or 'SUBSTITUA' in SECRET: raise RuntimeError('SECRET_KEY precisa de pelo menos 40 caracteres aleatorios, sem placeholder')
for secret_name in ('INTERNAL_SECRET','BRIDGE_SECRET'):
 if len(os.getenv(secret_name,''))<40 or 'SUBSTITUA' in os.getenv(secret_name,''):raise RuntimeError(secret_name+' precisa de pelo menos 40 caracteres aleatorios')
app=Flask(__name__,static_folder='public',static_url_path='/static')
app.config.update(SECRET_KEY=SECRET,MAX_CONTENT_LENGTH=3*1024*1024,SESSION_COOKIE_HTTPONLY=True,SESSION_COOKIE_SAMESITE='Strict',SESSION_COOKIE_SECURE=BASE.startswith('https://'),PERMANENT_SESSION_LIFETIME=28800)
TZ=ZoneInfo('America/Sao_Paulo'); failures={}
STATIC_OK=('.js','.css','.png','.jpg','.jpeg','.gif','.svg','.ico','.webp','.woff','.woff2')
FIELDS=['ContatoID','Nome','Email','Empresa','Cargo','Tag','Origem','PermissaoMarketing','EvidenciaPermissao','Ativo','Observacoes']
OPFIELDS=['StatusEmail','CampanhaAtual','StatusEnvio','UltimoEnvioEm','UltimaSincronizacaoEm','UltimoErro']
class Rule(Exception): pass

def require(ok,msg):
 if not ok: raise Rule(msg)
def read(name,default=None):
 p=DATA/(name+'.json'); return json.loads(p.read_text()) if p.exists() else (default if default is not None else {})
def save(name,obj):
 p=DATA/(name+'.json'); tmp=DATA/(name+'.'+secrets.token_hex(6)+'.tmp')
 with tmp.open('w') as f: json.dump(obj,f,ensure_ascii=False); f.flush(); os.fsync(f.fileno())
 os.replace(tmp,p)
@contextmanager
def locked():
 with (DATA/'app.lock').open('a') as f:
  fcntl.flock(f,fcntl.LOCK_EX)
  try: yield
  finally: fcntl.flock(f,fcntl.LOCK_UN)
def audit(event,**kw):
 with (DATA/'audit.jsonl').open('a') as f: f.write(json.dumps({'at':time.time(),'event':event,**kw})+'\n')
def bridge(action,data=None):
 url=os.environ['N8N_BRIDGE_URL'].rstrip('/')+'/'+action
 r=requests.post(url,json=data or {},headers={'X-AGMT-Bridge':os.environ['BRIDGE_SECRET']},timeout=90)
 r.raise_for_status(); result=r.json()
 require(not isinstance(result,dict) or not result.get('error'),'Erro retornado pelo adaptador n8n')
 return result
def contacts():
 rows=bridge('list'); require(isinstance(rows,list),'Adaptador list deve devolver um array JSON'); require(len(rows)<=5000,'Limite piloto: 5000 registros'); rows=rows
 return [r for r in rows if r.get('ContatoID')]
def patch(row,values): return bridge('update',{'row_id':row['id'],'data':values})
def yes(v):return str(v).strip().upper() in ('SIM','TRUE','1')
def tags(v):
 import unicodedata
 v=unicodedata.normalize('NFKD',str(v)).encode('ascii','ignore').decode().lower()
 return sorted(set(re.sub(r'\s+','_',s.strip()) for s in v.split(',') if s.strip()))
def email_ok(v):return bool(re.fullmatch(r'[^\s@,;<>\r\n]+@[^\s@,;<>\r\n]+\.[^\s@,;<>\r\n]+',v))
def eligible(r):return yes(r.get('Ativo')) and yes(r.get('PermissaoMarketing')) and r.get('StatusEmail','ativo')=='ativo' and email_ok(r.get('Email',''))
def selected(rows,c):
 inc=set(tags(c.get('include',''))); exc=set(tags(c.get('exclude','')))
 return [r for r in rows if eligible(r) and inc.issubset(set(tags(r.get('Tag','')))) and not exc.intersection(tags(r.get('Tag','')))]
def digest(d):return hashlib.sha256(json.dumps(d,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
def token(cid):return hmac.new(SECRET.encode(),('unsubscribe:'+cid).encode(),hashlib.sha256).hexdigest()
def render(c,r,test=False):
 body=mirror(c['html'],True)
 url=BASE+'/unsubscribe?cid='+requests.utils.quote(r['ContatoID'])+'&token='+token(r['ContatoID'])
 vals={'nome':r.get('Nome',''),'empresa':r.get('Empresa',''),'email':r.get('Email',''),'descadastro':url}
 for k,v in vals.items():body=body.replace('{{'+k+'}}',escape(str(v),quote=True))
 require(not re.search(r'{{\s*[^}]+}}',body),'Variavel desconhecida no HTML')
 foot='<div style="text-align:center;font:12px Arial;color:#777;padding:24px">AGMT · <a href="'+escape(url,quote=True)+'">Cancelar inscricao</a></div>'
 if '{{descadastro}}' not in c['html']:
  body=body.replace('</body>',foot+'</body>') if '</body>' in body else body+foot
 return body,url

def smtp_send(c,r,to=None,test=False):
 body,url=render(c,r,test)
 m=EmailMessage(); m['From']=os.environ['SMTP_FROM'];m['To']=to or r['Email'];m['Subject']=('[TESTE] ' if test else '')+mirror(c['subject'])
 m['Reply-To']=os.getenv('SMTP_REPLY_TO',os.environ['SMTP_FROM'])
 m['List-Unsubscribe']='<'+url+'>';m['List-Unsubscribe-Post']='List-Unsubscribe=One-Click'
 from email.utils import make_msgid
 m['Message-ID']=make_msgid(domain=os.environ['SMTP_FROM'].split('@')[-1].strip('>'))
 m.set_content(mirror(c.get('text','')) or 'Versao HTML disponivel neste e-mail.');m.add_alternative(body,subtype='html')
 host=os.environ['SMTP_HOST'];port=int(os.getenv('SMTP_PORT','587'));ctx=ssl.create_default_context()
 transport=smtplib.SMTP_SSL(host,port,timeout=30,context=ctx) if port==465 else smtplib.SMTP(host,port,timeout=30)
 try:
  if port!=465:transport.ehlo();transport.starttls(context=ctx);transport.ehlo()
  transport.login(os.environ['SMTP_USER'],os.environ['SMTP_PASSWORD']);transport.send_message(m)
 finally:
  try:transport.quit()
  except Exception:pass
 return m['Message-ID']

def validate(c):
 require(isinstance(c,dict),'Campanha invalida')
 for k in ('name','subject','html'):require(isinstance(c.get(k),str) and c[k].strip(),f'Campo obrigatorio: {k}')
 require(len(c['html'])<=250000,'HTML maior que 250 KB');require(len(c['subject'])<=200 and not re.search(r'[\r\n]',c['subject']),'Assunto invalido')
 require(not re.search(r'<\s*(script|iframe|object|embed|form|base)\b|\son\w+\s*=|javascript:',c['html'],re.I),'HTML contem elemento ou comportamento proibido')
 render(c,{'ContatoID':'teste','Nome':'Contato','Empresa':'Empresa','Email':'teste@example.com'})
 return {k:str(c.get(k,'')) for k in ('name','subject','html','text','include','exclude')}

MODE=os.getenv('SCHEDULER','internal').strip().lower()
require(MODE in ('internal','off'),'SCHEDULER invalido')
HEALTH={'mode':MODE,'last_at':0,'last_reason':'','error':''}
INTERVAL=30
CAP=100

def quota(now):
 h=sorted(t for t in read('history',[]) if t>now-86400)
 return h,max(0,h[-1]+INTERVAL-now if h else 0,h[-CAP]+86400-now if len(h)>=CAP else 0)
def reserve():
 now=time.time();h,delay=quota(now);require(delay<=0,'Aguarde a cota ou o intervalo SMTP');save('history',h+[now]);return now

def at_value(v):
 if not v:return 0
 require(isinstance(v,str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}',v),'Data invalida')
 try:d=datetime.fromisoformat(v).replace(tzinfo=TZ)
 except ValueError:raise Rule('Data invalida')
 require(d.timestamp()>time.time() and allowed(d),'Selecione uma data futura dentro da janela de envio');return d.timestamp()
def allowed(d):return d.weekday()<5 and int(os.getenv('START_HOUR','9'))<=d.hour<int(os.getenv('END_HOUR','18'))
def cid_ok(cid):require(isinstance(cid,str) and re.fullmatch('[a-f0-9]{24}',cid),'Identificador invalido');return cid

def collection(prefix):return [read(p.stem) for p in DATA.glob(prefix+'-*.json')]
def short(c):
 from collections import Counter
 rows=c.get('recipients',[]);attempts=sum(bool(r.get('at')) for r in rows)
 return {**{k:c.get(k) for k in ('id','name','subject','created','finished','scheduled_at','status')},'counts':dict(Counter(r['status'] for r in rows)),'total':len(rows),'attempts':attempts,'audience':c.get('audience',{})}
def archive(c):
 if c.get('status') in ('completed','cancelled'):
  c.setdefault('finished',time.time());save('archive-'+cid_ok(c['id']),c)
def campaign_by_id(cid):
 cid_ok(cid);c=read('campaign');c=c if c.get('id')==cid else read('queue-'+cid) or read('archive-'+cid);require(c,'Campanha nao encontrada');return c

@app.get('/api/campaigns')
def campaigns():
 data={c['id']:c for c in collection('archive')+collection('queue') if c};c=read('campaign')
 if c:data[c['id']]=c
 return jsonify([short(c) for c in sorted(data.values(),key=lambda z:z.get('created',0),reverse=True)[:100]])
@app.get('/api/campaigns/<cid>')
def campaign_detail(cid):
 c=campaign_by_id(cid);return jsonify(summary=short(c),recipients=c.get('recipients',[]),template={k:c.get(k,'') for k in ('name','subject','html','text')})
@app.post('/api/campaigns/<cid>/schedule')
def change_schedule(cid):
 with locked():
  cid_ok(cid);key='queue-'+cid;c=read(key);active=read('campaign')
  if not c and active.get('id')==cid and active.get('status')=='scheduled':c=active;key='campaign'
  require(c.get('status')=='scheduled','A campanha ja saiu da fila');d=request.json
  if d.get('cancel') is True:
   c['status']='cancelled'
   for r in c['recipients']:
    if r['status']=='pending':r['status']='cancelled'
   archive(c)
   if key=='campaign':save(key,c)
   else:(DATA/(key+'.json')).unlink(missing_ok=True)
  else:
   at=at_value(d.get('scheduled_for'));require(at,'Informe data e hora');c['scheduled_at']=at;save(key,c)
 return jsonify(ok=True)

def clean_draft(d):
 require(isinstance(d,dict),'Dados invalidos');fields={k:d.get(k,'') for k in ('name','subject','html','text','include','exclude')};require(all(isinstance(v,str) for v in fields.values()),'Campos invalidos');require(len(fields['html'])<=250000 and len(fields['subject'])<=200 and len(fields['name'])<=200,'Campos excedem limite');return fields

@app.get('/api/workspace/<kind>')
def workspace(kind):
 require(kind in ('draft','template','segment'),'Colecao invalida');data=sorted(collection('v2_'+kind),key=lambda d:d['updated'],reverse=True)
 if kind=='template':data+=list(c for c in collection('template') if c.get('id') not in {d['id'] for d in data})
 if kind=='draft':
  old=read('draft')
  if old:data.append({**old,'id':'legacy','revision':0,'updated':0})
 return jsonify(data)
@app.post('/api/workspace/<kind>')
def workspace_put(kind):
 require(kind in ('draft','template','segment'),'Colecao invalida');d=request.json; require(isinstance(d,dict),'Dados invalidos');cid=cid_ok(d.get('id') or secrets.token_hex(12));raw=d.get('data',{});c=clean_draft(raw)
 if kind=='segment':
  c={k:c[k] for k in ('name','include','exclude')};require(c['name'].strip() and (c['include'].strip() or c['exclude'].strip()),'Informe nome e ao menos um filtro')
 if kind=='template':
  c=validate(c);c.pop('include');c.pop('exclude')
 key='v2_'+kind+'-'+cid
 with locked():
  old=read(key);require(d.get('revision',0)==old.get('revision',0),'Conflito: o item mudou em outra sessao');require(old or len(list(DATA.glob('v2_'+kind+'-*.json')))<100,'Limite de 100 itens nesta colecao');item={**c,'id':cid,'revision':old.get('revision',0)+1,'updated':time.time()};save(key,item)
 return jsonify(item)
@app.delete('/api/workspace/<kind>/<cid>')
def workspace_delete(kind,cid):
 require(kind in ('draft','template','segment'),'Colecao invalida')
 with locked():
  if kind=='draft' and cid=='legacy':(DATA/'draft.json').unlink(missing_ok=True)
  else:
   cid_ok(cid);(DATA/('v2_'+kind+'-'+cid+'.json')).unlink(missing_ok=True)
   if kind=='template':(DATA/('template-'+cid+'.json')).unlink(missing_ok=True)
 audit('discarded',kind=kind,id=cid)
 return jsonify(ok=True)

# ---- Descartar: historico, contatos e imagens ----
@app.delete('/api/campaigns/<cid>')
def campaign_delete(cid):
 cid_ok(cid);done=('completed','cancelled');found=False
 with locked():
  active=read('campaign')
  if active.get('id')==cid:
   require(active.get('status') in done,'Cancele a campanha antes de descartar');(DATA/'campaign.json').unlink();found=True
  q=read('queue-'+cid)
  if q:
   require(q.get('status') in done,'Cancele o agendamento antes de descartar');(DATA/('queue-'+cid+'.json')).unlink();found=True
  p=DATA/('archive-'+cid+'.json')
  if p.exists():p.unlink();found=True
  require(found,'Campanha nao encontrada')
 audit('campaign_discarded',id=cid)
 return jsonify(ok=True)
def contact_row(cid):
 require(isinstance(cid,str) and re.fullmatch(r'[A-Za-z0-9_-]{1,80}',cid),'Identificador invalido')
 row=next((r for r in contacts() if r['ContatoID']==cid),None);require(row,'Contato nao encontrado');return row
@app.post('/api/contacts/<cid>/discard')
def contact_discard(cid):
 with locked():
  row=contact_row(cid);require(row.get('StatusEmail','ativo')!='descadastrado','Contato descadastrado pelo proprio destinatario: o bloqueio e permanente')
  patch(row,{'StatusEmail':'bloqueado','StatusEnvio':'cancelado','UltimoErro':'Descartado no painel'})
  for key,c in [('campaign',read('campaign'))]+[('queue-'+q['id'],q) for q in collection('queue') if q]:
   if c and c.get('status') in ('running','scheduled','paused','needs_review'):
    changed=False
    for r in c.get('recipients',[]):
     if r.get('cid')==cid and r.get('status')=='pending':r['status']='cancelled';changed=True
    if changed:save(key,c)
 audit('contact_discarded',id=cid)
 return jsonify(ok=True)
@app.post('/api/contacts/<cid>/restore')
def contact_restore(cid):
 with locked():
  row=contact_row(cid);require(row.get('StatusEmail')=='bloqueado' and row.get('UltimoErro')=='Descartado no painel','So contatos descartados neste painel podem ser restaurados')
  patch(row,{'StatusEmail':'ativo','StatusEnvio':'','UltimoErro':''})
 audit('contact_restored',id=cid)
 return jsonify(ok=True)
@app.delete('/api/assets/<name>')
def asset_delete(name):
 require(re.fullmatch(r'[a-f0-9]{40}\.(jpg|png|gif)',name),'Arquivo invalido');force=request.args.get('force')=='1'
 with locked():
  p=MEDIA/name;require(p.exists(),'Imagem nao encontrada')
  require(not read('company').get('logo','').endswith('/'+name),'Imagem em uso como logo da empresa: troque a logo em Configuracoes antes de descartar')
  sent=[c for c in [read('campaign')]+collection('archive')+collection('queue') if c and name in str(c.get('html',''))]
  require(not sent,'Imagem usada em campanha enviada ou agendada: descartar quebraria o e-mail ja distribuido')
  docs=collection('v2_draft')+collection('v2_template')+collection('template')+[read('draft')]
  require(force or not any(d and name in str(d.get('html','')) for d in docs),'USADA_EM_MODELO: a imagem aparece em rascunho ou template salvo')
  p.unlink()
 audit('asset_discarded',name=name)
 return jsonify(ok=True)

@app.get('/api/assets')
def assets():
 f=sorted((f for f in MEDIA.iterdir() if re.fullmatch(r'[a-f0-9]{40}\.(jpg|png|gif)',f.name)),key=lambda f:f.stat().st_mtime,reverse=True)[:100];return jsonify([{'name':p.name,'url':BASE+'/media/'+p.name} for p in f])

@app.post('/api/contacts/register')
def contact_register():
 url=os.getenv('SHEETS_WRITE_URL','');secret=os.getenv('SHEETS_WRITE_SECRET','');require(url.startswith('https://') and len(secret)>=40,'Cadastro direto nao configurado: use o Google Sheets')
 d=request.json;require(isinstance(d,dict),'Dados invalidos');row={k:str(d.get(k,'')).strip()[:300] for k in ('Nome','Email','Empresa','Tag')};row['Email']=row['Email'].lower();require(row['Nome'] and email_ok(row['Email']),'Informe nome e e-mail valido')
 require(all(not re.match(r'^[=+@-]',v) for v in row.values()),'Campo inicia com caractere de formula')
 with locked():
  require(not any(str(r.get('Email','')).lower()==row['Email'] for r in contacts()),'Endereco ja cadastrado');pending=read('sheet_pending',{});require(row['Email'] not in pending,'Cadastro ja solicitado; confira a planilha antes de repetir');cid='AGMT-'+secrets.token_hex(12); pending[row['Email']]=cid;save('sheet_pending',pending)
  resp=requests.post(url,json={**row,'ContatoID':cid,'Cargo':'','Origem':'Painel AGMT','PermissaoMarketing':'NAO','EvidenciaPermissao':'','Ativo':'SIM','Observacoes':''},headers={'X-AGMT-Sheets':secret},allow_redirects=False,timeout=30);resp.raise_for_status();require(resp.status_code==200 and resp.json().get('ok') is True,'Resultado nao confirmado; confira a planilha')
 return jsonify(ok=True,id=cid)


@app.get('/api/history')
def permanent_history():
 offset=request.args.get('offset',0,type=int);require(offset>=0,'Pagina invalida')
 items={c['id']:c for c in collection('archive')+collection('queue') if c};c=read('campaign')
 if c:items[c['id']]=c
 rows=sorted(items.values(),key=lambda x:(x.get('created',0),x['id']),reverse=True)
 return jsonify(items=[short(x) for x in rows[offset:offset+50]],total=len(rows))

PROFILE_FIELDS=('name','cnpj','phone','replyTo','website','instagram','facebook','linkedin','youtube','x','address','logo')
SOCIAL={'instagram':(('instagram.com',),'https://instagram.com/'),'facebook':(('facebook.com','fb.com'),'https://facebook.com/'),'linkedin':(('linkedin.com',),'https://www.linkedin.com/company/'),'youtube':(('youtube.com','youtu.be'),'https://youtube.com/@'),'x':(('x.com','twitter.com'),'https://x.com/')}
COMPANY_TOKENS={'empresa_remetente':'name','site_empresa':'website','instagram_empresa':'instagram','facebook_empresa':'facebook','linkedin_empresa':'linkedin','youtube_empresa':'youtube','x_empresa':'x','email_empresa':'replyTo','endereco_empresa':'address','telefone_empresa':'phone','cnpj_empresa':'cnpj'}
def norm_url(x,field,hosts=None,base=None):
 x=x.strip()
 if not x:return ''
 if base and re.fullmatch(r'@?[A-Za-z0-9._-]{1,60}',x):return base+x.lstrip('@')
 if not re.match(r'https?://',x,re.I):x='https://'+x
 x=re.sub(r'^http://','https://',x,flags=re.I)
 require(bool(re.fullmatch(r'https://[^\s<>"\x27]+',x)),'Endereco invalido: '+field)
 host=re.match(r'https://([^/:?#]+)',x).group(1).lower()
 host=host[4:] if host.startswith('www.') else host
 require('.' in host,'Endereco invalido: '+field)
 if hosts:require(any(host==h or host.endswith('.'+h) for h in hosts),'O endereco de '+field+' nao pertence a essa rede')
 return re.sub(r'^https://[^/?#]+',lambda m:m.group(0).lower(),x)
def norm_phone(x):
 d=re.sub(r'\D','',x)
 if not d:return ''
 if d.startswith('55') and len(d)>11:d=d[2:]
 require(len(d) in (10,11) and d[0]!='0' and (len(d)==10 or d[2]=='9'),'Telefone invalido: use DDD + numero')
 return '(%s) %s-%s'%(d[:2],d[2:-4],d[-4:])
def cnpj_ok(d):
 if len(d)!=14 or len(set(d))==1:return False
 def dv(n):
  s=0;p=n-7
  for i in range(n):
   s+=int(d[i])*p;p-=1
   if p<2:p=9
  r=s%11;return 0 if r<2 else 11-r
 return dv(12)==int(d[12]) and dv(13)==int(d[13])
def mirror(text,html=False):
 co=read('company');name=str(co.get('name',''));logo=str(co.get('logo',''));text=str(text)
 q=(lambda s:escape(str(s),quote=True)) if html else str
 if html:
  tag=('<img src="'+q(logo)+'" alt="'+q(name)+'" style="display:inline-block;max-width:200px;height:auto;border:0">') if logo else ''
  text=re.sub(r'(<[^>]*>)|\{\{logo_empresa\}\}',lambda m:m.group(1).replace('{{logo_empresa}}',q(name)) if m.group(1) else tag,text)
 else:text=text.replace('{{logo_empresa}}',name)
 text=text.replace('{{logo_empresa_url}}',q(logo))
 for k,f in COMPANY_TOKENS.items():text=text.replace('{{'+k+'}}',q(co.get(f,'')))
 return text
@app.get('/api/company')
def company_get():return jsonify(read('company'))
@app.post('/api/company')
def company_save():
 d=request.json;require(isinstance(d,dict),'Dados invalidos');v={}
 for k in PROFILE_FIELDS:
  x=d.get(k,'');require(isinstance(x,str) and len(x)<=300,'Campo invalido: '+k);v[k]=re.sub(r'\s+',' ',x).strip() if k in ('name','address') else x.strip()
 require(v['name'],'Informe o nome da empresa');require(len(v['name'])<=120,'Nome da empresa muito longo (max. 120)');require(len(v['address'])<=200,'Endereco muito longo (max. 200)')
 v['website']=norm_url(v['website'],'site')
 for k,(hosts,base) in SOCIAL.items():v[k]=norm_url(v[k],k,hosts,base)
 v['replyTo']=v['replyTo'].lower();require(not v['replyTo'] or email_ok(v['replyTo']),'E-mail invalido')
 v['phone']=norm_phone(v['phone']);dg=re.sub(r'\D','',v['cnpj']);require(not dg or cnpj_ok(dg),'CNPJ invalido')
 v['cnpj']='%s.%s.%s/%s-%s'%(dg[:2],dg[2:5],dg[5:8],dg[8:12],dg[12:]) if dg else ''
 lg=v['logo'];pre=BASE+'/media/'
 require(not lg or (lg.startswith(pre) and re.fullmatch(r'[a-f0-9]{40}\.(jpg|png|gif)',lg[len(pre):]) and (MEDIA/lg[len(pre):]).exists()),'Logo invalida: envie a imagem pelo painel')
 with locked():save('company',v)
 return jsonify(v)

@app.post('/api/contacts/<cid>/edit')
def contact_edit(cid):
 require(bool(re.fullmatch(r'[A-Za-z0-9_-]{1,80}',cid)),'Identificador invalido')
 url=os.getenv('SHEETS_WRITE_URL','');secret=os.getenv('SHEETS_WRITE_SECRET','');require(url.startswith('https://') and len(secret)>=40,'Webhook de escrita nao configurado')
 d=request.json;require(isinstance(d,dict),'Dados invalidos');changes={}
 for k in ('Nome','Empresa','Tag'):
  v=d.get(k,'');require(isinstance(v,str) and len(v)<=300,'Campo invalido');v=v.strip();require(not re.match(r'^[=+@-]',v),'Campo inicia com caractere de formula');changes[k]=v
 require(changes['Nome'],'Informe o nome')
 with locked():
  matches=[r for r in contacts() if r['ContatoID']==cid];require(len(matches)==1,'Contato ausente ou duplicado')
  try:
   resp=requests.post(url,json={'operation':'update','ContatoID':cid,**changes},headers={'X-AGMT-Sheets':secret},allow_redirects=False,timeout=30)
   result=resp.json() if resp.status_code==200 else {}
  except (requests.RequestException,ValueError):raise Rule('Resultado nao confirmado; confira a planilha antes de repetir')
  require(isinstance(result,dict) and result.get('ok') is True and result.get('operation')=='update' and result.get('ContatoID')==cid,'Edicao nao confirmada; confira o webhook e a planilha')
 return jsonify(ok=True,pending_sync=True)

@app.before_request
def protect():
 if request.path.startswith('/static/') and not request.path.lower().endswith(STATIC_OK):raise NotFound()
 if request.content_length and request.content_length>3*1024*1024:raise Rule('Requisicao muito grande')
 if request.path.startswith('/internal/'):
  require(hmac.compare_digest(request.headers.get('X-AGMT-Internal',''),os.environ['INTERNAL_SECRET']),'Nao autorizado')
 elif request.path.startswith('/api/') and request.path!='/api/login':
  if not session.get('auth'):return jsonify(error='Sessao expirada'),401
  if request.method!='GET':require(hmac.compare_digest(request.headers.get('X-CSRF',''),session.get('csrf','!')),'CSRF invalido')
@app.after_request
def headers(r):
 r.headers['X-Content-Type-Options']='nosniff';r.headers['Referrer-Policy']='no-referrer';r.headers['X-Frame-Options']='DENY'
 if not request.path.startswith('/media/'):r.headers['Cache-Control']='no-store'
 return r
@app.errorhandler(Rule)
def rule(e):return jsonify(error=str(e)),400
@app.errorhandler(Exception)
def err(e):
 if isinstance(e,HTTPException):return jsonify(error=e.name),e.code
 app.logger.exception('Falha de operacao')
 return jsonify(error='Falha no servidor. Consulte os logs privados; a operacao pode exigir revisao.'),500
@app.get('/favicon.ico')
def favicon():return '',204
@app.get('/')
def index():return send_from_directory('public','index.html')
@app.post('/api/login')
def login():
 # Limite global: independe de cabecalhos de proxy manipulaveis.
 now=time.time(); tries=failures.setdefault('login',[]);tries[:]=[t for t in tries if now-t<900]
 require(len(tries)<10,'Muitas tentativas. Aguarde 15 minutos.')
 if not check_password_hash(os.environ['ADMIN_PASSWORD_HASH'],str((request.json or {}).get('password',''))):
  tries.append(now);return jsonify(error='Senha incorreta'),401
 session.clear();session['auth']=True;session['csrf']=secrets.token_urlsafe(32);session.permanent=True
 return jsonify(csrf=session['csrf'])
@app.get('/api/session')
def sess():return jsonify(csrf=session['csrf'])
@app.post('/api/logout')
def logout():session.clear();return jsonify(ok=True)
@app.get('/api/contacts')
def get_contacts():
 rows=contacts();return jsonify([{k:r.get(k,'') for k in ['ContatoID','Nome','Email','Empresa','Tag','StatusEmail','Ativo','PermissaoMarketing']} for r in rows])
@app.get('/api/state')
def state():return jsonify(campaign=read('campaign'),draft=read('draft'),sync=read('sync'),scheduler=dict(HEALTH),limits={'interval':INTERVAL,'daily':CAP,'hourly':0,'used24h':len(quota(time.time())[0])},registration=bool(os.getenv('SHEETS_WRITE_URL')))
@app.post('/api/draft')
def draft():
 c=validate(request.json)
 with locked(): save('draft',c)
 return jsonify(ok=True)
@app.post('/api/review')
def review():
 c=validate(request.json);contacts_cache=contacts();rows=selected(contacts_cache,c); emails=set();ids=[]
 for r in rows:
  e=r['Email'].lower()
  if e not in emails:emails.add(e);ids.append(r['ContatoID']+'|'+r['Email'].lower())
 inc=set(tags(c['include']));exc=set(tags(c['exclude']));matched=[r for r in contacts_cache if inc.issubset(set(tags(r.get('Tag','')))) and not exc.intersection(tags(r.get('Tag','')))];audience={'matched':len(matched),'eligible':len(ids),'not_eligible':sum(not eligible(r) for r in matched),'duplicates':len(rows)-len(ids),'blocked':sum(r.get('StatusEmail','ativo')!='ativo' for r in matched),'without_permission':sum(not yes(r.get('PermissaoMarketing')) for r in matched)}
 snap={'campaign':c,'ids':sorted(ids)};t=secrets.token_urlsafe(24)
 with locked():save('review-'+t,{'hash':digest(snap),'expires':time.time()+600,'count':len(ids),'audience':audience})
 return jsonify(count=len(ids),review=t,audience=audience)
@app.post('/api/test')
def testmail():
 c=validate(request.json['campaign']);to=os.environ['TEST_EMAIL'];require(email_ok(to),'TEST_EMAIL invalido')
 with locked():
  previous=read('test');require(time.time()-previous.get('at',0)>=30,'Aguarde 30 segundos entre testes')
  reserve()
  smtp_send(c,{'ContatoID':'teste','Nome':'Contato de teste','Empresa':'Empresa exemplo','Email':to},to=to,test=True)
  save('test',{'at':time.time(),'hash':digest(c)})
 return jsonify(ok=True,to=to)
@app.post('/api/start')
def start():
 c=validate(request.json['campaign']);key=str(request.json.get('review',''));require(re.fullmatch(r'[A-Za-z0-9_-]{20,100}',key),'Revisao invalida')
 with locked():
  old=read('campaign')
  if old.get('review')==key:return jsonify(ok=True,id=old['id'])
  queued=next((x for x in collection('queue') if x.get('review')==key),None)
  if queued:return jsonify(ok=True,id=queued['id'])
  at=at_value(request.json.get('scheduled_for'))
  require(at or old.get('status') not in ('running','scheduled','paused','needs_review'),'Ha uma campanha em operacao; agende esta campanha ou encerre a anterior')
  review=read('review-'+key);require(review.get('expires',0)>time.time(),'Revisao expirada; revise novamente')
  require(read('test').get('hash')==digest(c),'Envie teste desta versao antes de iniciar')
  rows=selected(contacts(),c); unique={}
  for r in rows:unique.setdefault(r['Email'].lower(),r)
  rows=list(unique.values());ids=sorted(r['ContatoID']+'|'+r['Email'].lower() for r in rows)
  require(review['hash']==digest({'campaign':c,'ids':ids}),'Selecao alterada. Revise novamente.')
  require(rows,'Nenhum contato elegivel')
  require(len({r['ContatoID'] for r in rows})==len(rows),'ContatoID duplicado')
  camp={**c,'id':secrets.token_hex(12),'review':key,'status':'scheduled' if at else 'running','scheduled_at':at,'audience':review.get('audience',{}),'created':time.time(),'next_at':0,'recipients':[{'cid':r['ContatoID'],'email':r['Email'],'status':'pending'} for r in rows]}
  if at:
   require(len(collection('queue'))<100,'Limite de 100 campanhas na fila');save('queue-'+camp['id'],camp)
  else:archive(old);save('campaign',camp)
  audit('campaign_started',id=camp['id'],count=len(rows))
 return jsonify(ok=True,id=camp['id'])
@app.post('/api/control')
def control():
 action=request.json.get('action')
 with locked():
  c=read('campaign');require(c,'Sem campanha')
  require(c.get('status') in ('running','paused','needs_review','scheduled'),'Campanha encerrada')
  if action=='pause':
   require(c['status']=='running','Somente campanha em envio pode ser pausada');c['status']='paused'
  elif action=='resume':
   require(c.get('status')=='paused','Somente campanha pausada pode retomar');c['status']='running'
  elif action=='cancel':
   c['status']='cancelled'
   for r in c['recipients']:
    if r['status']=='pending':r['status']='cancelled'
  else:raise Rule('Acao invalida')
  archive(c);save('campaign',c);audit('campaign_control',action=action,id=c['id'])
 return jsonify(ok=True)
@app.post('/api/upload')
def upload():
 f=request.files.get('image');require(f is not None,'Selecione JPEG')
 require(f.filename.lower().endswith(('.jpg','.jpeg','.png','.gif')),'Use JPEG, PNG ou GIF')
 raw=f.read(2*1024*1024+1);require(len(raw)<=2*1024*1024,'Limite de 2 MB')
 try:
  with Image.open(io.BytesIO(raw)) as im:
   fmt=im.format;require(fmt in ('JPEG','PNG','GIF') and im.width*im.height<=16000000,'Formato ou dimensao invalida');buf=io.BytesIO()
   if fmt=='GIF':
    from PIL import ImageSequence
    frames=[];dur=[]
    for frame in ImageSequence.Iterator(im):
     require(len(frames)<60 and (len(frames)+1)*im.width*im.height<=24000000,'GIF excede limite de quadros ou pixels');f2=frame.convert('RGBA');f2.info.clear();f2.thumbnail((1200,1200));frames.append(f2);dur.append(max(20,int(frame.info.get('duration',100))))
    frames[0].save(buf,'GIF',save_all=True,append_images=frames[1:],duration=dur,loop=im.info.get('loop',0),disposal=2)
   else:
    f2=ImageOps.exif_transpose(im).convert('RGBA' if fmt=='PNG' else 'RGB');f2.info.clear();f2.thumbnail((2000,2000));f2.save(buf,fmt,optimize=True)
 except (OSError,ValueError,Image.DecompressionBombError) as e:raise Rule('Imagem invalida') from e
 require(buf.tell()<=4194304,'Imagem processada acima de 4 MB');name=secrets.token_hex(20)+'.'+{'JPEG':'jpg','PNG':'png','GIF':'gif'}[fmt];(MEDIA/name).write_bytes(buf.getvalue())
 return jsonify(url=BASE+'/media/'+name)
@app.get('/media/<name>')
def media(name):
 require(re.fullmatch(r'[a-f0-9]{40}\.(jpg|png|gif)',name),'Arquivo invalido');return send_from_directory(MEDIA,name,max_age=31536000)
@app.route('/unsubscribe',methods=['GET','POST'])
def unsub():
 cid=request.args.get('cid','');t=request.args.get('token','');require(hmac.compare_digest(t,token(cid)),'Link invalido')
 if request.method=='GET':return Response('<!doctype html><meta charset="utf-8"><title>AGMT — Descadastro</title><main style="font:18px Arial;max-width:500px;margin:10vh auto;padding:24px"><h1>Cancelar inscricao</h1><p>Confirme para deixar de receber campanhas de marketing da AGMT.</p><form method="post"><button style="padding:16px">Confirmar descadastro</button></form></main>',mimetype='text/html')
 with locked():
  row=next((r for r in contacts() if r['ContatoID']==cid),None)
  if row:patch(row,{'StatusEmail':'descadastrado','StatusEnvio':'cancelado'})
  c=read('campaign')
  if c:
   for r in c['recipients']:
    if r['cid']==cid and r['status']=='pending':r['status']='cancelled'
   save('campaign',c)
 return Response('Descadastro registrado.',mimetype='text/plain')
@app.get('/api/export')
@app.get('/api/campaigns/<cid>/export')
def export(cid=None):
 c=campaign_by_id(cid) if cid else read('campaign');buf=io.StringIO();w=csv.writer(buf);w.writerow(['ContatoID','Email','Status','Data','Erro'])
 def safe(v):
  v=str(v);return "'"+v if v.startswith(('=','+','-','@')) else v
 for r in c.get('recipients',[]):w.writerow([safe(r.get(k,'')) for k in ('cid','email','status','at','error')])
 return Response('\ufeff'+buf.getvalue(),mimetype='text/csv',headers={'Content-Disposition':'attachment; filename=relatorio.csv'})

@app.post('/internal/sync')
def sync():
 raw=request.json.get('rows',[]);require(isinstance(raw,list) and len(raw)<=5000,'Limite piloto: 5000 linhas')
 require(raw and all(k in raw[0] for k in FIELDS),'Planilha vazia ou cabecalho incompleto; nada alterado')
 with locked():
  existing=contacts();byid={};byemail={}
  for r in existing:
   require(r['ContatoID'] not in byid,'Data Table contem ContatoID duplicado');byid[r['ContatoID']]=r;byemail.setdefault(r['Email'].lower(),set()).add(r['ContatoID'])
  from collections import Counter
  ids=Counter(str(r.get('ContatoID','')).strip() for r in raw);emails=Counter(str(r.get('Email','')).strip().lower() for r in raw)
  result={'at':time.time(),'inserted':0,'updated':0,'rejected':[]};camp=read('campaign')
  for n,row in enumerate(raw,2):
   if not any(str(v).strip() for k,v in row.items() if k in FIELDS):continue
   d={k:str(row.get(k,'')).strip() for k in FIELDS};d['Email']=d['Email'].lower();cid=d['ContatoID'];mail=d['Email']
   reason=''
   if not re.fullmatch(r'[A-Za-z0-9_-]{1,80}',cid):reason='ContatoID invalido'
   elif ids[cid]>1 or emails[mail]>1:reason='ID ou email duplicado na planilha'
   elif not email_ok(mail):reason='Email invalido'
   elif any(d[k].upper() not in ('SIM','NAO') for k in ('Ativo','PermissaoMarketing')):reason='Use SIM ou NAO'
   elif byemail.get(mail,set())-{cid}:reason='Email pertence a outro contato na Data Table'
   if reason:result['rejected'].append({'line':n,'reason':reason});continue
   d['Tag']=', '.join(tags(d['Tag']));d['UltimaSincronizacaoEm']=datetime.now(TZ).isoformat()
   old=byid.get(cid)
   if old:
    changed=old['Email'].lower()!=mail
    if changed and camp:
     for rec in camp['recipients']:
      if rec['cid']==cid and rec['status']=='pending':rec['status']='cancelled';rec['error']='Email alterado no Sheets'
    if not yes(d['Ativo']) and camp:
     for rec in camp['recipients']:
      if rec['cid']==cid and rec['status']=='pending':rec['status']='cancelled'
    patch(old,d);result['updated']+=1
   else:
    bridge('insert',{'data':{**d,'StatusEmail':'ativo','CampanhaAtual':'','StatusEnvio':'','UltimoEnvioEm':'','UltimoErro':''}});result['inserted']+=1
   byemail.setdefault(mail,set()).add(cid)
  if camp:save('campaign',camp)
  save('sync',result);audit('sync',inserted=result['inserted'],updated=result['updated'],rejected=len(result['rejected']))
 return jsonify(result)

def run_tick():
 with locked():
  c=read('campaign');now=time.time()
  if c.get('status') not in ('running','scheduled','paused','needs_review') and allowed(datetime.now(TZ)):
   for z in collection('queue'):
    if z['id']==c.get('id') or read('archive-'+z['id']):(DATA/('queue-'+z['id']+'.json')).unlink(missing_ok=True)
   q=sorted((z for z in collection('queue') if z.get('scheduled_at',0)<=now),key=lambda z:z['scheduled_at'])
   if q:
    archive(c);c=q[0];c['status']='running';save('campaign',c);(DATA/('queue-'+c['id']+'.json')).unlink(missing_ok=True)
  if c.get('status')=='scheduled' and now>=c['scheduled_at']:
   c['status']='running';save('campaign',c)
  if c.get('status')!='running' :return dict(sent=False,reason='Sem campanha ativa')
  # Qualquer processamento interrompido e incerto: nunca repetir automaticamente.
  if any(r['status']=='processing' for r in c['recipients']):
   for r in c['recipients']:
    if r['status']=='processing':r['status']='uncertain'
   c['status']='needs_review';save('campaign',c);return dict(sent=False,reason='Envio interrompido; revisar e cancelar antes de nova campanha')
  in_window=allowed(datetime.now(TZ))
  if not in_window or now<c.get('next_at',0):return dict(sent=False,reason='Fora da janela ou intervalo')
  rec=next((r for r in c['recipients'] if r['status']=='pending'),None)
  if not rec:c['status']='completed';archive(c);save('campaign',c);return dict(sent=False,reason='Concluida')
  if quota(now)[1]>0:return dict(sent=False,reason='Cota ou intervalo SMTP')
  rows=contacts();matches=[r for r in rows if r['ContatoID']==rec['cid']]
  require(len(matches)<=1,'ContatoID duplicado; corrija antes do envio');row=matches[0] if matches else None
  if not row or not eligible(row) or row['Email'].lower()!=rec['email'].lower():
   rec['status']='cancelled';rec['error']='Contato inelegivel ou endereco alterado';save('campaign',c);return dict(sent=False,reason='Contato ignorado')
  try:last=datetime.fromisoformat(row.get('UltimoEnvioEm','')).timestamp()
  except (ValueError,TypeError):last=0
  if now-last<int(os.getenv('CONTACT_INTERVAL_HOURS','48'))*3600:
   rec['status']='cancelled';rec['error']='Intervalo entre campanhas nao respeitado';save('campaign',c);return dict(sent=False,reason=rec['error'])
  patch(row,{'CampanhaAtual':c['id'],'StatusEnvio':'processando'})
  now=reserve();rec['status']='processing';rec['at']=now;c['next_at']=now+INTERVAL;save('campaign',c)
  try:
   msgid=smtp_send(c,row);rec['status']='accepted';rec['message_id']=msgid
   patch(row,{'StatusEnvio':'aceito_smtp','UltimoEnvioEm':datetime.now(TZ).isoformat(),'UltimoErro':''})
  except Exception as e:
   rec['status']='uncertain';rec['error']=type(e).__name__;c['status']='needs_review'
   # Conservador: nenhuma falha SMTP e repetida automaticamente.
   try:patch(row,{'StatusEnvio':'incerto','UltimoErro':type(e).__name__})
   except Exception:pass
  save('campaign',c);audit('smtp_attempt',campaign=c['id'],cid=rec['cid'],status=rec['status'])
 return dict(sent=rec['status']=='accepted',status=rec['status'])

@app.post('/internal/tick')
def tick():
 if MODE=='internal':return jsonify(sent=False,reason='Agendador interno ativo')
 return jsonify(run_tick())

def scheduler():
 delay=1
 while True:
  time.sleep(delay)
  try:
   r=run_tick();reason=r.get('reason') or r.get('status','');HEALTH.update(last_at=time.time(),last_reason=reason,error='');delay=15
   if reason=='Fora da janela ou intervalo':delay=max(1,min(60,read('campaign').get('next_at',0)-time.time() or 60)) if allowed(datetime.now(TZ)) else 60
   elif reason=='Cota ou intervalo SMTP' or r.get('sent'):delay=max(1,min(60,quota(time.time())[1]))
  except Exception as e:
   HEALTH.update(last_at=time.time(),error=type(e).__name__);app.logger.exception('Falha no agendador');delay=60

if MODE=='internal':threading.Thread(target=scheduler,name='agmt-scheduler',daemon=True).start()

if __name__=='__main__':app.run(host='0.0.0.0',port=8000)
