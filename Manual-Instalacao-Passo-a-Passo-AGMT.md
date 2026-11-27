# AGMT Mail Studio — Instalação passo a passo

## ETAPA 1 — Criar o endereço

1. Acesse o DNS do domínio (Cloudflare).
2. Crie um registro do tipo A.
3. Nome: mail
4. Destino: IP da sua VPS Hostinger (o mesmo IP usado pelo n8n/EasyPanel).
5. Salve. O endereço será: https://mail.agmt.com.br (ajuste para o seu domínio).

## ETAPA 2 — Gerar senhas e segredos

1. Acesse a VPS por SSH.
2. Copie e execute o comando abaixo. Ele pede a senha que você usará para entrar no painel:

```
docker run --rm -it python:3.12-slim sh -c "pip install -q werkzeug && python -c \"import secrets,getpass;from werkzeug.security import generate_password_hash as g;print('SECRET_KEY='+secrets.token_hex(32));print('INTERNAL_SECRET='+secrets.token_hex(32));print('BRIDGE_SECRET='+secrets.token_hex(32));print('ADMIN_PASSWORD_HASH='+g(getpass.getpass('Senha do painel: ')))\""
```

3. Copie as 4 linhas geradas para um bloco de notas seguro.
4. Não perca a SECRET_KEY.

## ETAPA 3 — Subir o app no EasyPanel

1. Abra o EasyPanel.
2. Entre no projeto desejado ou crie um projeto chamado agmt.
3. Clique em + Service > App.
4. Nome do serviço: agmt-mail
5. Em Source, escolha Upload (ou GitHub privado) e envie a pasta/arquivos do pacote. O Dockerfile deve ficar na raiz.
6. Em Build, selecione Dockerfile.
7. Em Environment, cole o bloco abaixo e substitua os valores:

```
PUBLIC_URL=https://mail.agmt.com.br
SECRET_KEY=(linha gerada na etapa 2)
ADMIN_PASSWORD_HASH='(hash gerado na etapa 2, mantendo as aspas simples)'
INTERNAL_SECRET=(linha gerada na etapa 2)
BRIDGE_SECRET=(linha gerada na etapa 2)
N8N_BRIDGE_URL=https://SEU-N8N/webhook/agmt-bridge
SMTP_HOST=(servidor SMTP do seu provedor)
SMTP_PORT=587
SMTP_USER=(usuário SMTP)
SMTP_PASSWORD=(senha SMTP)
SMTP_FROM=campanhas@seudominio.com.br
SMTP_REPLY_TO=contato@seudominio.com.br
TEST_EMAIL=(seu e-mail para receber testes)
SEND_INTERVAL=60
DAILY_LIMIT=50
HOURLY_LIMIT=20
START_HOUR=9
END_HOUR=18
CONTACT_INTERVAL_HOURS=48
```

8. Em Storage/Mounts, adicione um Volume: nome agmt_mail_data, caminho /data.
9. Em Domains, adicione mail.agmt.com.br, HTTPS ativo, porta 8000.
10. Clique em Deploy.
11. Aguarde o log finalizar e abra o endereço. Deve aparecer a tela de login.

Se o log indicar permissão negada em /data, ajuste a permissão do volume para o usuário 10001 ou recrie o volume e faça novo deploy.

## ETAPA 4 — Criar a Data Table no n8n

1. No n8n, abra Data tables.
2. Crie a tabela agmt_contatos.
3. Crie estas colunas, todas como String (texto):

```
ContatoID
Nome
Email
Empresa
Cargo
Tag
Origem
PermissaoMarketing
EvidenciaPermissao
Ativo
Observacoes
StatusEmail
CampanhaAtual
StatusEnvio
UltimoEnvioEm
UltimaSincronizacaoEm
UltimoErro
```

4. Não crie coluna chamada id. O n8n já cria uma automaticamente.

## ETAPA 5 — Criar a planilha

1. No Google Sheets, importe sheets-contatos.csv.
2. Renomeie a aba para Contatos.
3. Deixe o cabeçalho exatamente assim:

```
ContatoID, Nome, Email, Empresa, Cargo, Tag, Origem, PermissaoMarketing, EvidenciaPermissao, Ativo, Observacoes
```

4. Apague a linha de exemplo.
5. Para o primeiro teste, cadastre somente o seu próprio e-mail:
- ContatoID: AGMT-000001
- Tag: teste
- PermissaoMarketing: SIM
- Ativo: SIM

## ETAPA 6 — Importar e configurar o workflow no n8n

1. Em Workflows, clique em Import from file e escolha workflow-agmt.json.
2. Crie a credencial Header Auth chamada AGMT Bridge:
- Name: X-AGMT-Bridge
- Value: BRIDGE_SECRET da etapa 2
3. Nos 3 nodes Entrada list, Entrada insert e Entrada update, selecione AGMT Bridge.
4. Crie a credencial Header Auth chamada AGMT Internal:
- Name: X-AGMT-Internal
- Value: INTERNAL_SECRET da etapa 2
5. Nos nodes Executar um envio e Sincronizar contatos, selecione AGMT Internal.
6. Nesses 2 nodes, troque a URL para o seu domínio:
- https://mail.agmt.com.br/internal/tick
- https://mail.agmt.com.br/internal/sync
7. Nos 3 nodes Data Table, selecione a tabela agmt_contatos.
8. No node Data Table update, confira a condição: coluna id igual a:

```
{{ $('Entrada update').first().json.body.row_id }}
```

9. No node Ler Google Sheets, selecione sua credencial Google, a planilha e a aba Contatos.
10. Nas configurações do workflow, selecione o fuso America/Sao_Paulo.
11. Publique/ative o workflow.

## ETAPA 7 — Ligar o app ao n8n

1. Abra um node Webhook publicado e copie a URL de produção. Ela termina em /webhook/agmt-bridge/list.
2. Remova o final /list.
3. No EasyPanel, atualize N8N_BRIDGE_URL com o resultado. Exemplo:

```
https://SEU-N8N/webhook/agmt-bridge
```

4. Salve e clique em Deploy novamente.

## ETAPA 8 — Testar a conexão

1. No EasyPanel, abra o Console do serviço agmt-mail.
2. Execute:

```
python scripts/check_bridge.py
```

3. Deve aparecer: list OK e Autenticacao obrigatoria OK.
4. Execute o teste de escrita:

```
python scripts/check_bridge.py --write
```

5. Deve aparecer: insert/update parcial OK.
6. Se falhar, não prossiga. Revise as credenciais e a tabela selecionada nos nodes.

## ETAPA 9 — Primeira sincronização

1. No n8n, abra o workflow.
2. Clique no node Cron sync diario 07h.
3. Execute apenas esse ramo.
4. Abra a Data Table e confira se seu contato apareceu.
5. Se houver rejeições, corrija a planilha e execute novamente.

## ETAPA 10 — Primeiro teste de campanha

1. Abra https://mail.agmt.com.br e faça login.
2. Preencha nome da campanha e assunto.
3. Escreva a mensagem, o botão e envie um banner JPEG.
4. Clique em Gerar template no editor.
5. Confira a prévia.
6. Clique em Salvar rascunho.
7. Abra a aba Contatos e informe a tag: teste
8. Abra Revisar e enviar.
9. Clique em Enviar teste e confira a caixa de entrada e o spam.
10. Clique em Calcular destinatários. Deve mostrar 1 contato.
11. Marque a confirmação e clique em Autorizar início do envio.
12. Aguarde o próximo ciclo do cron.
13. Abra Acompanhamento e confirme o status Aceito SMTP.
14. Abra o e-mail recebido e teste o link de descadastro.

## ETAPA 11 — Liberar para uso real

1. Cadastre contatos reais no Google Sheets, com origem e permissão registradas.
2. Aguarde o sync diário das 07h ou execute o ramo manualmente.
3. Comece com poucos contatos e mantenha os limites iniciais.
4. Em cada campanha, sempre: teste, calcule destinatários, autorize.
5. Depois de concluir, exporte o relatório CSV antes de iniciar outra campanha.

## PROBLEMAS FREQUENTES

1. Tela não abre: confira o domínio, a porta 8000 e o log do serviço.
2. Erro 404 no n8n: workflow não publicado ou URL de teste usada no lugar da URL de produção.
3. Erro 401/403 no n8n: credencial ou segredo diferente do cadastrado no EasyPanel.
4. Contato não aparece: confira o cabeçalho da planilha e execute o sync novamente.
5. Campanha parada: confira se está running, o horário permitido (segunda a sexta, 9h-18h), os limites e se o cron está ativo.
6. Status incerto: não reenvie automaticamente. Confira o provedor SMTP e cancele a campanha antes de criar outra.
