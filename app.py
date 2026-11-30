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
 body=c['html']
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
 m=EmailMessage(); m['From']=os.environ['SMTP_FROM'];m['To']=to or r['Email'];m['Subject']=('[TESTE] ' if test else '')+c['subject']
 m['Reply-To']=os.getenv('SMTP_REPLY_TO',os.environ['SMTP_FROM'])
 m['List-Unsubscribe']='<'+url+'>';m['List-Unsubscribe-Post']='List-Unsubscribe=One-Click'
 from email.utils import make_msgid
 m['Message-ID']=make_msgid(domain=os.environ['SMTP_FROM'].split('@')[-1].strip('>'))
 m.set_content(c.get('text','') or 'Versao HTML disponivel neste e-mail.');m.add_alternative(body,subtype='html')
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

WINDOW=86400
INTERVAL=30
CAP=100

def quota(now):
 history=sorted(t for t in read('history',[]) if t>now-WINDOW)
 wait=max([0]+([history[-1]+INTERVAL-now] if history else [])+([history[-CAP]+WINDOW-now] if len(history)>=CAP else []))
 return history,wait

def reserve():
 now=time.time();history,wait=quota(now)
 require(wait<=0,'Aguarde a liberacao da cota ou do intervalo SMTP')
 save('history',history+[now]);return now

def schedule_value(raw):
 if not raw:return 0
 require(isinstance(raw,str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}',raw),'Data ou hora invalida')
 try:d=datetime.fromisoformat(raw).replace(tzinfo=TZ)
 except ValueError:raise Rule('Data ou hora invalida')
 require(d.timestamp()>time.time(),'Escolha uma data futura')
 require(d.weekday()<5 and int(os.getenv('START_HOUR','9'))<=d.hour<int(os.getenv('END_HOUR','18')),'Escolha um horario dentro da janela de envio')
 return d.timestamp()

def archive(c):
 if c and c.get('status') in ('completed','cancelled') and re.fullmatch('[a-f0-9]{24}',c.get('id','')):
  c.setdefault('finished',time.time());save('archive-'+c['id'],c)

def summary(c):
 from collections import Counter
 r=c.get('recipients',[]);counts=dict(Counter(x['status'] for x in r));errors=dict(Counter(x['error'] for x in r if x.get('error')))
 return {**{k:c.get(k) for k in ('id','name','subject','status','created','scheduled_at','finished')},'total':len(r),'counts':counts,'errors':errors}

@app.get('/api/campaigns')
def campaigns():
 current=read('campaign');items={}
 for p in DATA.glob('archive-*.json'):
  c=read(p.stem);items[c['id']]=summary(c)
 if current:items[current['id']]=summary(current)
 return jsonify(sorted(items.values(),key=lambda x:x['created'] or 0,reverse=True)[:100])

def get_campaign(cid):
 require(re.fullmatch('[a-f0-9]{24}',cid),'ID invalido');c=read('campaign')
 if c.get('id')!=cid:c=read('archive-'+cid)
 require(c,'Campanha nao encontrada');return c

@app.get('/api/campaigns/<cid>')
def campaign_detail(cid):
 c=get_campaign(cid);return jsonify(summary=summary(c),recipients=c['recipients'],template={k:c.get(k,'') for k in ('name','subject','html','text')})

@app.post('/api/reschedule')
def reschedule():
 with locked():
  c=read('campaign');require(c.get('status')=='scheduled','Somente campanha agendada pode ser reagendada')
  at=schedule_value(request.json.get('scheduled_for'));require(at,'Informe data e hora');c['scheduled_at']=at;save('campaign',c)
 return jsonify(ok=True)

@app.get('/api/templates')
def templates():
 return jsonify(sorted((read(p.stem) for p in DATA.glob('template-*.json')),key=lambda t:t['updated'],reverse=True))

@app.post('/api/templates')
def template_save():
 d=request.json;c=validate(d['campaign']);cid=d.get('id') or secrets.token_hex(12)
 require(isinstance(cid,str) and re.fullmatch('[a-f0-9]{24}',cid),'ID invalido')
 with locked():
  old=read('template-'+cid);require(old or sum(1 for _ in DATA.glob('template-*.json'))<100,'Limite de 100 modelos')
  c.pop('include');c.pop('exclude');save('template-'+cid,{**c,'id':cid,'updated':time.time()})
 return jsonify(id=cid)

@app.delete('/api/templates/<cid>')
def template_delete(cid):
 require(re.fullmatch('[a-f0-9]{24}',cid),'ID invalido')
 with locked():(DATA/('template-'+cid+'.json')).unlink(missing_ok=True)
 return jsonify(ok=True)

@app.before_request
def protect():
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
 app.logger.exception('Falha de operacao')
 return jsonify(error='Falha no servidor. Consulte os logs privados; a operacao pode exigir revisao.'),500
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
def state():return jsonify(campaign=read('campaign'),draft=read('draft'),sync=read('sync'),limits={'interval':INTERVAL,'daily':CAP,'hourly':0,'used24h':len(quota(time.time())[0])})
@app.post('/api/draft')
def draft():
 c=validate(request.json)
 with locked(): save('draft',c)
 return jsonify(ok=True)
@app.post('/api/review')
def review():
 c=validate(request.json);rows=selected(contacts(),c); emails=set();ids=[]
 for r in rows:
  e=r['Email'].lower()
  if e not in emails:emails.add(e);ids.append(r['ContatoID']+'|'+r['Email'].lower())
 snap={'campaign':c,'ids':sorted(ids)};t=secrets.token_urlsafe(24)
 with locked():save('review-'+t,{'hash':digest(snap),'expires':time.time()+600,'count':len(ids)})
 return jsonify(count=len(ids),review=t)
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
  require(old.get('status') not in ('running','scheduled','paused','needs_review'),'Conclua ou cancele a campanha anterior')
  review=read('review-'+key);require(review.get('expires',0)>time.time(),'Revisao expirada; revise novamente')
  require(read('test').get('hash')==digest(c),'Envie teste desta versao antes de iniciar')
  rows=selected(contacts(),c); unique={}
  for r in rows:unique.setdefault(r['Email'].lower(),r)
  rows=list(unique.values());ids=sorted(r['ContatoID']+'|'+r['Email'].lower() for r in rows)
  require(review['hash']==digest({'campaign':c,'ids':ids}),'Selecao alterada. Revise novamente.')
  require(rows,'Nenhum contato elegivel')
  require(len({r['ContatoID'] for r in rows})==len(rows),'ContatoID duplicado')
  at=schedule_value(request.json.get('scheduled_for'));archive(old)
  camp={**c,'id':secrets.token_hex(12),'review':key,'status':'scheduled' if at else 'running','scheduled_at':at,'created':time.time(),'next_at':0,'recipients':[{'cid':r['ContatoID'],'email':r['Email'],'status':'pending'} for r in rows]}
  save('campaign',camp);audit('campaign_started',id=camp['id'],count=len(rows))
 return jsonify(ok=True,id=camp['id'])
@app.post('/api/control')
def control():
 action=request.json.get('action')
 with locked():
  c=read('campaign');require(c,'Sem campanha')
  require(c.get('status') in ('running','paused','scheduled','needs_review'),'Campanha encerrada')
  if action=='pause':
   require(c.get('status')=='running','Somente campanha em envio pode ser pausada');c['status']='paused'
  elif action=='resume':
   require(c.get('status')=='paused','Somente campanha pausada pode retomar');c['status']='running'
  elif action=='cancel':
   c['status']='cancelled'
   for r in c['recipients']:
    if r['status']=='pending':r['status']='cancelled'
  else:raise Rule('Acao invalida')
  save('campaign',c);archive(c);audit('campaign_control',action=action,id=c['id'])
 return jsonify(ok=True)
@app.post('/api/upload')
def upload():
 f=request.files.get('image');require(f is not None,'Selecione JPEG, PNG ou GIF')
 raw=f.read(2*1024*1024+1);require(len(raw)<=2*1024*1024,'Limite de 2 MB')
 from PIL import ImageSequence, UnidentifiedImageError
 try:
  with Image.open(io.BytesIO(raw)) as im:
   fmt=im.format;extensions={'JPEG':'jpg','PNG':'png','GIF':'gif'}
   require(fmt in extensions,'Formato nao suportado');require(im.width*im.height<=16000000,'Imagem acima de 16 megapixels')
   dest=io.BytesIO()
   if fmt=='GIF':
    require(im.n_frames<=60 and im.n_frames*im.width*im.height<=24000000,'GIF excede limite de quadros ou pixels')
    frames=[];dur=[]
    for frame in ImageSequence.Iterator(im):
     copy=frame.convert('RGBA');copy.info.clear();copy.thumbnail((1200,1200));frames.append(copy);dur.append(max(20,int(frame.info.get('duration',100))))
    frames[0].save(dest,'GIF',save_all=True,append_images=frames[1:],duration=dur,loop=im.info.get('loop',0),disposal=2)
   else:
    canvas=ImageOps.exif_transpose(im).convert('RGBA' if fmt=='PNG' else 'RGB');canvas.info.clear();canvas.thumbnail((2000,2000));canvas.save(dest,fmt,optimize=True)
 except (UnidentifiedImageError,OSError,Image.DecompressionBombError) as e:raise Rule('Imagem invalida') from e
 require(dest.tell()<=4*1024*1024,'Imagem processada excede 4 MB')
 name=secrets.token_hex(20)+'.'+extensions[fmt];(MEDIA/name).write_bytes(dest.getvalue())
 return jsonify(url=BASE+'/media/'+name)
@app.get('/media/<name>')
def media(name):
 require(re.fullmatch(r'[a-f0-9]{40}\.(jpg|png|gif)',name),'Arquivo invalido')
 return send_from_directory(MEDIA,name,max_age=31536000)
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
  audit('unsubscribe',cid=cid)
 return Response('Descadastro registrado.',mimetype='text/plain')
@app.get('/api/export')
@app.get('/api/campaigns/<cid>/export')
def export(cid=None):
 c=get_campaign(cid) if cid else read('campaign');buf=io.StringIO();w=csv.writer(buf);w.writerow(['ContatoID','Email','Status','Data','Erro'])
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
  if c.get('status')=='scheduled' and now>=c['scheduled_at']:
   c['status']='running';save('campaign',c)
  if c.get('status')!='running':return dict(sent=False,reason='Sem campanha ativa')
  # Qualquer processamento interrompido e incerto: nunca repetir automaticamente.
  if any(r['status']=='processing' for r in c['recipients']):
   for r in c['recipients']:
    if r['status']=='processing':r['status']='uncertain'
   c['status']='needs_review';save('campaign',c);return dict(sent=False,reason='Envio interrompido; revisar e cancelar antes de nova campanha')
  current=datetime.now(TZ);allowed=current.weekday()<5 and int(os.getenv('START_HOUR','9'))<=current.hour<int(os.getenv('END_HOUR','18'))
  if not allowed or now<c.get('next_at',0):return dict(sent=False,reason='Fora da janela ou intervalo')
  rec=next((r for r in c['recipients'] if r['status']=='pending'),None)
  if not rec:c['status']='completed';archive(c);save('campaign',c);return dict(sent=False,reason='Concluida')
  if quota(now)[1]>0:return dict(sent=False,reason='Limite ou intervalo atingido')
  rows=contacts();matches=[r for r in rows if r['ContatoID']==rec['cid']]
  require(len(matches)<=1,'ContatoID duplicado; corrija antes do envio');row=matches[0] if matches else None
  if not row or not eligible(row) or row['Email'].lower()!=rec['email'].lower():
   rec['status']='cancelled';rec['error']='Contato inelegivel ou endereco alterado';save('campaign',c);return dict(sent=False,reason='Contato ignorado')
  try:last=datetime.fromisoformat(row.get('UltimoEnvioEm','')).timestamp()
  except (ValueError,TypeError):last=0
  if now-last<int(os.getenv('CONTACT_INTERVAL_HOURS','48'))*3600:
   rec['status']='cancelled';rec['error']='Intervalo entre campanhas nao respeitado';save('campaign',c);return dict(sent=False,reason=rec['error'])
  patch(row,{'CampanhaAtual':c['id'],'StatusEnvio':'processando'})
  at=reserve();rec['status']='processing';rec['at']=at;c['next_at']=at+INTERVAL;save('campaign',c)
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
 if os.getenv('SCHEDULER','off')=='internal':return jsonify(sent=False,reason='Agendador interno ativo')
 return jsonify(run_tick())

def scheduler():
 delay=5
 while True:
  time.sleep(delay)
  try:
   c=read('campaign');now=time.time()
   if c.get('status') not in ('running','scheduled'):delay=15;continue
   if c.get('scheduled_at',0)>now:delay=min(15,max(1,c['scheduled_at']-now));continue
   result=run_tick();now=time.time();c=read('campaign');delay=max(1,min(300,max(c.get('next_at',0)-now,quota(now)[1]))) if c.get('status')=='running' else 15
   if result.get('reason')=='Fora da janela ou intervalo' and c.get('next_at',0)<=now:delay=max(60,delay)
  except Exception:
   app.logger.exception('Falha no agendador');delay=min(300,max(30,delay*2))

if os.getenv('SCHEDULER','off')=='internal':
 threading.Thread(target=scheduler,name='agmt-scheduler',daemon=True).start()

if __name__=='__main__' :app.run(host='0.0.0.0',port=8000)
