import os,tempfile,unittest,sys
from pathlib import Path
from unittest.mock import patch
os.environ.setdefault('SECRET_KEY','a'*64)
os.environ.setdefault('INTERNAL_SECRET','b'*64)
os.environ.setdefault('BRIDGE_SECRET','c'*64)
os.environ.setdefault('ADMIN_PASSWORD_HASH','unused')
os.environ.setdefault('TEST_EMAIL','teste@example.com')
os.environ.setdefault('SMTP_FROM','agmt@example.com')
os.environ.setdefault('DATA_DIR',tempfile.mkdtemp())
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import app as m
from werkzeug.security import generate_password_hash
class Tests(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();m.DATA=Path(self.tmp.name);m.MEDIA=m.DATA/'media';m.MEDIA.mkdir()
  m.app.config.update(TESTING=True);m.failures.clear();self.client=m.app.test_client()
  self.row={'id':1,'ContatoID':'AGMT-1','Nome':'Joao','Email':'joao@example.com','Empresa':'Empresa','Tag':'prospect, automacao','Ativo':'SIM','PermissaoMarketing':'SIM','StatusEmail':'ativo'}
  self.c={'name':'Campanha','subject':'Teste','html':'<p>Ola {{nome}}</p>','text':'Ola','include':'prospect','exclude':''}
  self.patcher=patch.object(m,'contacts',return_value=[self.row]);self.patcher.start()
  self.p2=patch.object(m,'patch',return_value={});self.update=self.p2.start()
  self.p3=patch.object(m,'smtp_send',return_value='<id@example.com>');self.smtp=self.p3.start()
  with self.client.session_transaction() as ses:ses['auth']=True;ses['csrf']='csrf'
  self.h={'X-CSRF':'csrf'};self.internal={'X-AGMT-Internal':os.environ['INTERNAL_SECRET']}
 def tearDown(self):self.patcher.stop();self.p2.stop();self.p3.stop();self.tmp.cleanup()
 def post(self,path,data):return self.client.post('/api/'+path,json=data,headers=self.h)
 def authorize(self):
  self.assertEqual(self.post('test',{'campaign':self.c}).status_code,200)
  review=self.post('review',self.c).json['review'];resp=self.post('start',{'campaign':self.c,'review':review});self.assertEqual(resp.status_code,200);return review
 def test_tags(self):self.assertEqual(m.tags('Prospect, Automação, prospect'),['automacao','prospect'])
 def test_exact_tags(self):self.row['Tag']='ex_prospect';self.assertEqual(m.selected([self.row],self.c),[])
 def test_suppression(self):self.row['StatusEmail']='descadastrado';self.assertEqual(m.selected([self.row],self.c),[])
 def test_no_permission(self):self.row['PermissaoMarketing']='NAO';self.assertEqual(m.selected([self.row],self.c),[])
 def test_csrf(self):self.assertEqual(self.client.post('/api/draft',json=self.c).status_code,400)
 def test_internal_auth(self):self.assertEqual(self.client.post('/internal/tick',json={}).status_code,400)
 def test_unsafe_html(self):c={**self.c,'html':'<script>alert(1)</script>'};self.assertEqual(self.post('draft',c).status_code,400)
 def test_unknown_variable(self):c={**self.c,'html':'<p>{{senha}}</p>'};self.assertEqual(self.post('draft',c).status_code,400)
 def test_escape(self):html,_=m.render(self.c,{**self.row,'Nome':'<script>'});self.assertIn('&lt;script&gt;',html)
 def test_no_auto_send(self):r=self.client.post('/internal/tick',headers=self.internal);self.assertEqual(r.status_code,200);self.smtp.assert_not_called()
 def test_test_required(self):rev=self.post('review',self.c).json['review'];self.assertEqual(self.post('start',{'campaign':self.c,'review':rev}).status_code,400)
 def test_double_start_idempotent(self):rev=self.authorize();first=m.read('campaign')['id'];self.assertEqual(self.post('start',{'campaign':self.c,'review':rev}).json['id'],first)
 def test_changed_draft_requires_test(self):self.authorize();self.post('control',{'action':'cancel'});self.c['subject']='Mudou';rev=self.post('review',self.c).json['review'];self.assertEqual(self.post('start',{'campaign':self.c,'review':rev}).status_code,400)
 def test_sync_preserves_block(self):
  self.row['StatusEmail']='descadastrado';row={k:'' for k in m.FIELDS};row.update({k:v for k,v in self.row.items() if k in row})
  res=self.client.post('/internal/sync',json={'rows':[row]},headers=self.internal);self.assertEqual(res.status_code,200);self.assertNotIn('StatusEmail',self.update.call_args.args[1])
 def test_sync_duplicates_rejected(self):
  row={k:'' for k in m.FIELDS};row.update({k:v for k,v in self.row.items() if k in row})
  res=self.client.post('/internal/sync',json={'rows':[row,row]},headers=self.internal);self.assertEqual(len(res.json['rejected']),2);self.update.assert_not_called()
 def test_unsubscribe_get_no_change(self):
  url='/unsubscribe?cid=AGMT-1&token='+m.token('AGMT-1');self.assertEqual(self.client.get(url).status_code,200);self.update.assert_not_called();self.assertEqual(self.client.post(url).status_code,200);self.assertEqual(self.update.call_args.args[1]['StatusEmail'],'descadastrado')
 def test_bad_upload(self):
  import io
  r=self.client.post('/api/upload',data={'image':(io.BytesIO(b'not-jpeg'),'x.txt')},headers=self.h);self.assertEqual(r.status_code,400)
 def test_uncertain_stops_campaign(self):
  self.authorize();c=m.read('campaign');c['recipients'][0]['status']='processing';m.save('campaign',c)
  self.client.post('/internal/tick',headers=self.internal);self.assertEqual(m.read('campaign')['status'],'needs_review')
 def test_pause_resume(self):self.authorize();self.post('control',{'action':'pause'});self.assertEqual(m.read('campaign')['status'],'paused');self.post('control',{'action':'resume'});self.assertEqual(m.read('campaign')['status'],'running')
 def test_tick_one_only(self):
  from datetime import datetime
  class Wednesday(datetime):
   @classmethod
   def now(cls,tz=None):return cls(2026,11,25,10,0,tzinfo=tz)
  self.authorize();c=m.read('campaign');c['recipients'].append({'cid':'AGMT-2','email':'other@example.com','status':'pending'});m.save('campaign',c)
  self.smtp.reset_mock()
  with patch.object(m,'datetime',Wednesday):res=self.client.post('/internal/tick',headers=self.internal)
  self.assertTrue(res.json['sent']);self.assertEqual(self.smtp.call_count,1);self.assertEqual(m.read('campaign')['recipients'][1]['status'],'pending')
 def test_interval_prevents_second_send(self):
  self.authorize();c=m.read('campaign');c['next_at']=m.time.time()+9999;m.save('campaign',c);self.smtp.reset_mock();self.client.post('/internal/tick',headers=self.internal);self.smtp.assert_not_called()
if __name__=='__main__':unittest.main()
