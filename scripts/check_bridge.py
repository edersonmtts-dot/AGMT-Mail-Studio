"""Executar no container: python scripts/check_bridge.py [--write]
--write cria UM contato de teste inativo; nunca envia email.
"""
import os,sys,requests,secrets
base=os.environ['N8N_BRIDGE_URL'].rstrip('/')
headers={'X-AGMT-Bridge':os.environ['BRIDGE_SECRET']}
def call(action,payload):
 r=requests.post(base+'/'+action,json=payload,headers=headers,timeout=90);r.raise_for_status();d=r.json()
 if not isinstance(d,list):raise RuntimeError('Resposta precisa ser array JSON: '+action)
 return d
rows=call('list',{});print('list OK; linhas:',len([r for r in rows if r.get('ContatoID')]))
r=requests.post(base+'/list',json={},timeout=30)
if r.status_code<400:raise RuntimeError('FALHA: webhook list aceitou requisicao sem autenticacao')
print('Autenticacao obrigatoria OK')
if '--write' in sys.argv:
 cid='TEST-'+secrets.token_hex(8)
 call('insert',{'data':{'ContatoID':cid,'Nome':'Teste adaptador','Email':cid.lower()+'@example.com','Ativo':'NAO','PermissaoMarketing':'NAO','StatusEmail':'bloqueado'}})
 row=next(r for r in call('list',{}) if r.get('ContatoID')==cid)
 call('update',{'row_id':row['id'],'data':{'Nome':'Teste atualizado'}})
 row=next(r for r in call('list',{}) if r.get('ContatoID')==cid)
 assert row['Nome']=='Teste atualizado' and row['StatusEmail']=='bloqueado' and row['Ativo']=='NAO','Update perdeu valores ou nao atualizou'
 print('insert/update parcial OK. Registro de teste inativo:',cid)
