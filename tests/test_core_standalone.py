import ast,unittest,hashlib,hmac,json,re,types,urllib.parse
from pathlib import Path
src=(Path(__file__).resolve().parents[1]/'app.py').read_text()
tree=ast.parse(src)
names={'require','yes','tags','email_ok','eligible','selected','digest','token','render','validate'}
module=ast.Module(body=[n for n in tree.body if isinstance(n,ast.ClassDef) and n.name=='Rule' or isinstance(n,ast.FunctionDef) and n.name in names],type_ignores=[])
from html import escape
ns={'re':re,'hashlib':hashlib,'hmac':hmac,'json':json,'escape':escape,'SECRET':'a'*64,'BASE':'https://example.com','requests':types.SimpleNamespace(utils=types.SimpleNamespace(quote=urllib.parse.quote))}
exec(compile(module,'app-core','exec'),ns)
class CoreTests(unittest.TestCase):
 def setUp(self):self.r={'ContatoID':'A1','Nome':'Joao','Empresa':'ABC','Email':'j@example.com','Tag':'prospect, automacao','Ativo':'SIM','PermissaoMarketing':'SIM','StatusEmail':'ativo'};self.c={'name':'Teste','subject':'Assunto','html':'<p>Ola {{nome}}</p>','include':'prospect'}
 def test_normalize(self):self.assertEqual(ns['tags']('Automação, Follow Up, automacao'),['automacao','follow_up'])
 def test_exact_tag(self):self.r['Tag']='ex_prospect';self.assertEqual(ns['selected']([self.r],self.c),[])
 def test_select(self):self.assertEqual(len(ns['selected']([self.r],self.c)),1)
 def test_exclude(self):self.c['exclude']='automacao';self.assertEqual(ns['selected']([self.r],self.c),[])
 def test_permission(self):self.r['PermissaoMarketing']='NAO';self.assertFalse(ns['eligible'](self.r))
 def test_inactive(self):self.r['Ativo']='NAO';self.assertFalse(ns['eligible'](self.r))
 def test_unsubscribed(self):self.r['StatusEmail']='descadastrado';self.assertFalse(ns['eligible'](self.r))
 def test_bad_email(self):self.r['Email']='a@example.com,b@example.com';self.assertFalse(ns['eligible'](self.r))
 def test_escape(self):self.r['Nome']='<img onerror=alert(1)>';body,url=ns['render'](self.c,self.r);self.assertIn('&lt;img',body);self.assertIn('Cancelar inscricao',body)
 def test_token_stable(self):self.assertEqual(ns['token']('A'),ns['token']('A'));self.assertNotEqual(ns['token']('A'),ns['token']('B'))
 def test_unknown_var(self):self.c['html']='{{senha}}';self.assertRaises(ns['Rule'],ns['validate'],self.c)
 def test_script(self):self.c['html']='<script>x</script>';self.assertRaises(ns['Rule'],ns['validate'],self.c)
 def test_event_handler(self):self.c['html']='<img onerror="a()">';self.assertRaises(ns['Rule'],ns['validate'],self.c)
 def test_subject_injection(self):self.c['subject']='Assunto\nBcc: b@example.com';self.assertRaises(ns['Rule'],ns['validate'],self.c)
 def test_valid(self):self.assertEqual(ns['validate'](self.c)['subject'],'Assunto')
if __name__=='__main__':unittest.main()
