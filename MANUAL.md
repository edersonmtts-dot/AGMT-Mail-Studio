# AGMT Mail Studio — instalação, configuração e operação

Versão de entrega: MVP 1.0, 25/11/2026.

## 1. Leia primeiro: estado real da entrega

O pacote contém código da interface, backend Python, workflow JSON do n8n, modelo de planilha, definição das colunas e testes. Não é um serviço já instalado nem uma solução certificada no seu servidor.

Foram executados no ambiente de geração: 15 testes unitários das funções de normalização, elegibilidade, personalização e validação; análise sintática Python; análise sintática JavaScript com Node; leitura estrutural do JSON do workflow.

Não foram executados: build Docker, testes HTTP Flask, importação/execução na sua versão do n8n, OAuth Google, envio SMTP real ou renderização nos clientes de e-mail. A biblioteca Flask não está instalada no ambiente de geração; a suíte de integração está incluída para rodar no container. O arquivo RELATORIO-VALIDACAO.json detalha isso. Não há garantia de funcionamento de ponta a ponta sem os testes de instalação abaixo.

Não se usa logotipo oficial nem cores oficiais verificadas da AGMT. A identidade entregue é conceitual: tipografia de sistema, fundo claro, verde-lima e carvão, com wordmark textual AGMT. Ajuste as variáveis CSS no início de public/index.html à identidade oficial, se necessário.

## 2. Arquitetura efetivamente implementada

- Uma página public/index.html com CSS e JavaScript próprios incorporados.
- Backend Flask/Python com sessões, CSRF, validação, uploads, snapshots de campanha e SMTP.
- Uma única Data Table nativa do n8n para todos os contatos.
- Um workflow n8n com três webhooks de acesso à tabela, cron diário de sync e cron de envio individual.
- Google Sheets como fonte cadastral/comercial.
- Arquivos JSON privados para rascunho, campanha atual, revisão, teste e limites globais; não há banco SQL externo.
- Imagens JPEG públicas, com nome aleatório, armazenadas no volume persistente do backend.

Importante: nesta implementação o n8n agenda e orquestra; o SMTP é executado pelo backend Python, não pelo node Send Email. Isso permite que a mesma trava de arquivo cubra leitura, reserva, chamada SMTP e gravação do resultado. A senha SMTP fica no ambiente privado do backend. Se você exigir SMTP pelo node nativo, será necessária outra implementação de claim/ack e trava compartilhada; não basta mover um node no workflow.

O envio NUNCA começa ao importar contatos. Ele depende de teste, revisão e autorização manual na interface. Um tick envia no máximo UM destinatário. O navegador pode ser fechado depois de autorizar.

## 3. Requisitos

- VPS Linux com Docker/Compose ou EasyPanel compatível com Dockerfile.
- Um único container/réplica da aplicação. Não escalar horizontalmente esta versão.
- Volume persistente montado em /data, gravável pelo UID 10001.
- Subdomínio exclusivo com HTTPS, por exemplo mail.seudominio.com.br.
- n8n com Data Tables, nodes Google Sheets, Code, Webhook e HTTP Request.
- Acesso de rede bidirecional: backend -> webhooks n8n e n8n -> endpoints internos do backend.
- Conta SMTP liberada pelo provedor para o uso pretendido.
- Domínio com SPF, DKIM e DMARC configurados e verificados.
- Planilha privada e credencial Google autorizada no n8n.

O workflow foi gerado com identificadores de nodes Schedule Trigger 1.2, Google Sheets 4.5, Data Table 1, Webhook 2, HTTP Request 4.2, Code 2 e Respond to Webhook 1.4. Não foi importado em uma versão real do n8n neste ambiente. Versões diferentes podem migrar parâmetros ou exigir seleção manual; verifique cada node antes de ativar.

Limite de projeto do MVP: até 5.000 contatos. Não é uma afirmação sobre capacidade máxima do n8n. O adaptador lê a tabela completa e o polling deve ser reavaliado antes de aumentar a base.

## 4. Arquivos do pacote

- public/index.html: interface única responsiva.
- app.py: servidor e regras de negócio.
- requirements.txt: dependências com faixas de versão; para produção reprodutível, fixe versões após homologação e atualize com controle.
- Dockerfile e docker-compose.yml: implantação com volume persistente.
- .env.example: parâmetros sem credenciais reais.
- n8n/workflow-agmt.json: workflow único, entregue inativo.
- sheets-contatos.csv: cabeçalhos e um exemplo inativo.
- data-table-colunas.csv: definição de colunas, não uma base pronta para importar como contatos.
- scripts/generate_secrets.py: gera segredos e hash da senha.
- scripts/check_bridge.py: testa autenticação e operações da Data Table.
- tests/test_core_standalone.py: testes do núcleo sem dependências Flask.
- tests/test_app.py: testes de integração HTTP com dependências e serviços simulados.
- MANUAL.md e manual em PDF: instalação e operação.
- RELATORIO-VALIDACAO.json: o que foi e não foi validado.

## 5. Criar a planilha

Importe sheets-contatos.csv em uma planilha privada. Nomeie a aba como Contatos. Configure as colunas como texto, especialmente ContatoID. Os cabeçalhos devem ser exatamente:

ContatoID, Nome, Email, Empresa, Cargo, Tag, Origem, PermissaoMarketing, EvidenciaPermissao, Ativo, Observacoes

Regras:

- ContatoID: obrigatório e estável; use AGMT-000001 etc. Não use número da linha nem reutilize IDs. Permitidos letras, números, hífen e sublinhado, até 80 caracteres.
- Email: um único endereço por contato. O mesmo endereço não deve aparecer em contatos diferentes.
- Tag: texto separado por vírgulas, como prospect, follow_up, automacao. O sync normaliza caixa, acentos, espaços e repetições. A seleção exige tags completas.
- PermissaoMarketing e Ativo: use exatamente SIM ou NAO. Use validação de dados no Sheets.
- EvidenciaPermissao: registre origem e referência da permissão. O sistema não faz avaliação jurídica nem presume permissão pela tag prospect.
- Não cadastre senha, dados bancários ou observações pessoais desnecessárias.

O exemplo fornecido está inativo e sem permissão de marketing. Substitua-o antes de testar com um endereço seu autorizado.

Excluir uma linha NÃO apaga o registro da Data Table. Para retirar contato, use Ativo=NAO e rode o sync. Alterações no Sheets só valem depois do sync. Para urgência, execute manualmente o ramo diário ou bloqueie o contato diretamente na Data Table. Descadastro pelo e-mail é imediato no backend/tabela, sem depender da planilha.

## 6. Criar a única Data Table

No projeto correto do n8n, crie a tabela agmt_contatos. Crie manualmente as colunas abaixo, todas do tipo String nesta versão. Os valores SIM/NAO e as datas ISO são armazenados como texto. Isso é intencional para simplificar o mapeamento entre Sheets e tabela.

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

A tabela também tem o id interno nativo. Não crie outra coluna chamada id. O adapter de update usa esse identificador interno.

O sync atualiza apenas campos cadastrais e UltimaSincronizacaoEm. NÃO sobrescreve StatusEmail, histórico operacional ou bloqueios. Novos contatos entram com StatusEmail=ativo, mas só são elegíveis com Ativo=SIM e PermissaoMarketing=SIM.

O workflow não cria restrições UNIQUE: duplicidades são prevenidas e detectadas no código. Não execute dois syncs em paralelo ou edite a tabela durante leitura/sync. Confira rejeições após cada importação.

## 7. Preparar o backend

Em Linux, dentro da pasta descompactada:

```sh
cp .env.example .env
docker compose build
docker compose run --rm -it agmt-mail python scripts/generate_secrets.py
```

O comando pede a senha do painel e imprime SECRET_KEY, INTERNAL_SECRET, BRIDGE_SECRET e ADMIN_PASSWORD_HASH. Copie os valores para .env. Guarde a senha em um gerenciador seguro. Não exponha o hash nem o arquivo .env.

O hash gerado contém caracteres $. Mantenha o valor entre aspas simples no .env para evitar interpolação do Compose. Faça o mesmo para senhas com $ ou #. O script já imprime a linha do hash com aspas simples.

Complete:

- PUBLIC_URL: URL externa HTTPS exata do backend, sem barra no final. Usada nas imagens e descadastro; deve continuar acessível depois do envio.
- SECRET_KEY: segredo aleatório permanente para sessão e links HMAC. Não troque sem planejar: links de descadastro antigos dependem dele.
- ADMIN_PASSWORD_HASH: hash gerado; nunca a senha em texto.
- INTERNAL_SECRET: segredo para os dois HTTP Requests do n8n chamarem o backend.
- BRIDGE_SECRET: segredo para o backend chamar os três webhooks da Data Table.
- N8N_BRIDGE_URL: exemplo https://n8n.seudominio.com.br/webhook/agmt-bridge. Não incluir /list no final. Use URL de produção /webhook/, não /webhook-test/.
- SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD: fornecidos pelo seu provedor.
- SMTP_FROM: um único e-mail simples autorizado, sem nome entre sinais de menor/maior. Exemplo campanhas@seudominio.com.br.
- SMTP_REPLY_TO: endereço que receberá respostas.
- TEST_EMAIL: caixa única de teste autorizada. A página não escolhe destinatários arbitrários de teste.
- SEND_INTERVAL: intervalo mínimo em segundos; nunca inferior a 60 nesta versão.
- DAILY_LIMIT e HOURLY_LIMIT: tetos globais de tentativas.
- START_HOUR e END_HOUR: janela de segunda a sexta, fuso São Paulo; exemplo 9 e 18. O horário final é exclusivo.
- CONTACT_INTERVAL_HOURS: intervalo mínimo desde o último envio por contato, padrão 48.

TLS: porta 465 usa TLS implícito; demais portas usam STARTTLS obrigatório. Não há opção para ignorar certificado ou enviar senha sem TLS.

Depois:

```sh
docker compose up -d
docker compose logs -f --tail=100
```

O Compose publica apenas em 127.0.0.1:8000. Configure reverse proxy com HTTPS para encaminhar o subdomínio até esse endereço. Não exponha diretamente a porta 8000 à Internet. Não adicione CORS permissivo.

No EasyPanel, crie serviço a partir deste Dockerfile, configure variáveis privadas e domínio HTTPS para a porta 8000, monte volume persistente em /data e mantenha uma réplica. Se o volume existir com outro dono, corrija o UID/GID para 10001 antes de iniciar. Preserve o CMD com um worker e quatro threads. Não use múltiplos workers/réplicas: rate limit de login e outros controles assumem uma instância.

O backend usa filesystem local com flock e substituição atômica. Use volume local Linux, não armazenamento de objetos nem filesystem distribuído sem garantias de flock. Não é um sistema de alta disponibilidade.

## 8. Configurar o workflow n8n

Importe n8n/workflow-agmt.json. Antes de publicar:

### 8.1 Credencial dos webhooks da Data Table

Crie uma credencial Header Auth:

Name: X-AGMT-Bridge
Value: mesmo BRIDGE_SECRET do backend

Selecione-a nos nodes Entrada list, Entrada insert e Entrada update. O nome da credencial no n8n pode ser AGMT Bridge. Nunca coloque o segredo na página HTML.

Os caminhos de produção serão:

/webhook/agmt-bridge/list
/webhook/agmt-bridge/insert
/webhook/agmt-bridge/update

### 8.2 Nodes Data Table

Nos três nodes Data Table, selecione a tabela agmt_contatos do projeto correto. O JSON tem SUBSTITUIR_ID_TABELA como marcador.

Confira manualmente:

- Data Table list: Resource Row, Operation Get, Return All ligado.
- Data Table insert: Resource Row, Operation Insert, mapeamento automático por nome.
- Data Table update: Resource Row, Operation Update, mapeamento automático; condição id Equals com expressão abaixo.

```js
{{ $('Entrada update').first().json.body.row_id }}
```

Se a versão local não reconhecer o filtro id importado ou o mapeamento automático, recrie esses campos na interface. Não avance se o update não atualizar só o registro indicado. Os nodes Preparar insert/update devem emitir apenas os campos presentes em body.data. O update parcial NÃO pode zerar campos ausentes. O teste do adaptador abaixo valida essa propriedade.

Os nodes Respond to Webhook retornam array JSON com todos os itens. Não os altere para responder só o primeiro item. O list vazio pode retornar [{}], que o backend ignora.

### 8.3 Credencial de chamada do backend

Crie outra Header Auth:

Name: X-AGMT-Internal
Value: mesmo INTERNAL_SECRET do backend

Selecione nos nodes Executar um envio e Sincronizar contatos. Atualize as URLs:

https://mail.seudominio.com.br/internal/tick
https://mail.seudominio.com.br/internal/sync

Não ative retry automático nesses HTTP Requests. O backend registra estados incertos antes de permitir qualquer nova transmissão. Deixe timeout de 600 segundos como no JSON, sujeito aos limites do seu proxy. Bases grandes podem exigir otimização/paginação; não aumente timeouts sem avaliar.

### 8.4 Google Sheets

No node Ler Google Sheets:

1. Selecione uma credencial Google OAuth2 ou service account com acesso à planilha.
2. Se usar service account, compartilhe a planilha com o e-mail dela.
3. Selecione o documento e a aba Contatos.
4. Operation Get Row(s), sem filtros e sem limite manual de linhas.
5. Confira se os cabeçalhos e SIM/NAO aparecem corretamente no output.

O node Agrupar linhas para sync envia {rows:[...]} para o backend. Não o remova. A sincronização sem linhas ou sem cabeçalhos é recusada, para não danificar a base.

### 8.5 Agendamentos

- Fuso nas configurações do workflow: America/Sao_Paulo.
- Cron sync diário: 07h, todos os dias.
- Cron envio: a cada minuto.

O cron de envio não autoriza campanha: apenas chama um tick. Sem campanha running, não transmite nada. Para alterar o ritmo use SEND_INTERVAL, os tetos e a janela do backend. Com tick a cada minuto, intervalos não múltiplos de 60 serão arredondados na prática para o próximo tick disponível.

Publique/ative o workflow somente depois de preencher os nodes. Nas versões que usam Publish, publicar é necessário para os webhooks de produção responderem.

## 9. Validar o adaptador antes de importar a base

Com backend e workflow acessíveis:

```sh
docker compose exec agmt-mail python scripts/check_bridge.py
```

Deve validar leitura e rejeição de requisição sem autenticação. Para testar escrita e update parcial:

```sh
docker compose exec agmt-mail python scripts/check_bridge.py --write
```

Esse segundo comando cria UM registro de teste com domínio example.com, Ativo=NAO, PermissaoMarketing=NAO e StatusEmail=bloqueado. Não envia e-mail. Ele valida que alterar Nome preserva StatusEmail e Ativo. Você pode apagar manualmente o registro TEST-... depois de conferir. Execute em tabela de homologação ou com ciência desse registro.

Se qualquer teste falhar, não use uma base real. Confira credenciais, mapeamento automático, filtro id e resposta JSON. HTTP 200 sozinho não prova que o update foi correto.

## 10. Primeira sincronização

Execute manualmente o ramo Cron sync diario 07h pelo editor do n8n, ou aguarde o horário após publicar. Não execute o workflow inteiro sem escolher o trigger correto.

Verifique o retorno de Sincronizar contatos:

- inserted: novos contatos.
- updated: contatos encontrados e processados (inclusive sem mudanças cadastrais).
- rejected: linhas não aplicadas e motivo.

Confira ao menos três registros na Data Table. Verifique que um contato descadastrado continua assim após sync.

O sync é serializado com o envio pela trava do backend. Pode acontecer entre mensagens, mas não muda um envio em andamento. Campos cadastrais são atualizados, inclusive vazios; para apagar informação, deixe a célula vazia. Cabeçalho ausente não é equivalente a célula vazia: gera erro.

Se o e-mail de um contato pendente mudar, a pendência é cancelada para revisão, sem remover bloqueios. Se Ativo passar a NAO, a pendência é cancelada. Registros ausentes na planilha permanecem na tabela.

## 11. Criar e enviar uma campanha

1. Abra o subdomínio HTTPS e entre com a senha administrativa.
2. Em E-mail, preencha nome interno e assunto.
3. Use o template estruturado ou importe um arquivo .html. Importar não reconstrói automaticamente os campos do template. Gerar template substitui o código.
4. Configure preheader, título, mensagem e botão. A mensagem estruturada é texto; a formatação avançada pode ser feita no HTML. A toolbar aplica tags ao trecho selecionado.
5. Envie um JPEG de até 2 MB e no máximo 16 megapixels. O servidor reprocessa, remove metadados e reduz a dimensão máxima para 2.000 pixels. Depois gere o template ou use Inserir banner. Upload sozinho não altera o HTML existente.
6. Use {{nome}}, {{empresa}} ou {{email}} para personalizar. Campos ausentes ficam vazios. Outras variáveis são rejeitadas. O rodapé de descadastro é acrescentado pelo servidor mesmo que o HTML já contenha um link próprio.
7. Complete a alternativa de texto simples com o conteúdo principal. O rodapé HTML é automático; cabeçalhos de descadastro também são incluídos no SMTP.
8. Confira desktop e mobile. A prévia usa sandbox e bloqueia scripts/formulários; imagens remotas ainda podem ser carregadas. Não importe HTML não confiável sem revisão.
9. Clique Salvar rascunho. Há um único rascunho compartilhado nesta versão.
10. Em Contatos, use Atualizar visualização para consultar a Data Table. Isso NÃO executa o sync do Sheets.
11. Configure tags obrigatórias e tags excluídas. Todos os termos de inclusão devem estar presentes; qualquer termo de exclusão bloqueia. A busca por nome/empresa é só visual, não seleciona destinatários.
12. Em Revisar e enviar, clique Enviar teste. O destino é TEST_EMAIL do servidor. Há espera mínima de 30 segundos entre testes bem-sucedidos. Confira a caixa real, links, mobile e spam.
13. Clique Calcular destinatários. A revisão vale 10 minutos. Ela verifica elegibilidade e deduplica endereços. A checagem de intervalo desde o último envio ocorre novamente no tick, portanto contatos podem ser cancelados nessa etapa.
14. Marque a confirmação de elegibilidade e clique Autorizar início do envio. Confirme o diálogo. O servidor exige teste do mesmo conteúdo e revisão compatível. Alterar o conteúdo ou os filtros depois do teste exige novo teste.
15. Em Acompanhamento, confira contadores e resultados. A atualização automática ocorre a cada 15 segundos quando essa aba está aberta. O backend continua operando se fechar a página.
16. Antes da próxima campanha, exporte o CSV. Há só uma campanha atual; iniciar outra sobrescreve esse documento, não cria um arquivo histórico completo de campanhas.

A seleção de IDs e endereços é congelada na autorização. Novos contatos/tags posteriores não entram na campanha. Descadastro, inatividade, mudança de endereço e intervalo mínimo são revalidados antes de cada mensagem. O estado atual das tags não resegmenta uma seleção já autorizada.

## 12. Ritmo, limites e estados

SEND_INTERVAL=60 significa intervalo mínimo de 60 segundos entre inícios de tentativas, sujeito ao tick. Uma execução lenta pode aumentar o intervalo. Nunca há intenção de enviar lote: o tick processa no máximo um contato.

Os tetos diário e por hora contam tentativas registradas, não só sucessos. O contador é global e persistido em history.json por uma janela de dois dias. Não é zerado ao iniciar nova campanha.

Estados do documento de campanha:

- running: liberada e aguardando ticks.
- paused: não envia; pode retomar.
- completed: não há pendências, concluída no tick seguinte.
- cancelled: pendências canceladas.
- needs_review: resultado incerto; não avança automaticamente.

Estados individuais do relatório: pending, processing, accepted, uncertain, cancelled. A Data Table usa equivalentes em português para os estados que espelha: processando, aceito_smtp, incerto e cancelado. A fila/snapshot completa fica no documento privado da campanha; a tabela não representa histórico de todas as campanhas.

Aceito SMTP NÃO significa entregue nem lido. O MVP não monitora IMAP, bounces, reclamações, aberturas ou cliques. Revise a caixa de retorno e os relatórios do provedor. Endereços inválidos conhecidos devem ser bloqueados em StatusEmail. Não prometa taxas de entrega baseadas nesses contadores.

Qualquer exceção na operação de envio é tratada conservadoramente como incerta e pausa para revisão. Não há retry automático, mesmo para falhas possivelmente temporárias. Consulte o provedor, exporte o relatório, cancele a campanha e crie uma nova seleção apenas dos contatos que comprovadamente não foram transmitidos. Nunca simplesmente repita toda a lista.

Pausar espera a operação em andamento liberar a trava; não interrompe nem recolhe mensagem já transmitida. O sync também pode aguardar essa trava.

## 13. Segurança e descadastro

- Login único, senha com hash, sessão HttpOnly/SameSite Strict e Secure quando PUBLIC_URL é HTTPS.
- CSRF nas ações da interface, segredos distintos na comunicação com n8n.
- Não há segredo no JavaScript. Não publique .env, /data, backups nem logs privados.
- Rate limit de login global em memória (10 falhas/15 min). Complementar no reverse proxy; reiniciar o container limpa esse limitador. Esta versão não oferece MFA nem usuários separados.
- A prévia não executa scripts e o backend recusa elementos/comportamentos perigosos comuns. Isso não substitui um sanitizador completo para conteúdo arbitrário: ferramenta interna com editor confiável, não um serviço público de HTML.
- Somente JPEG real; arquivo reprocessado com nome aleatório; /media não executa código.
- Relatório CSV neutraliza prefixos comuns de fórmulas.
- Descadastro: GET mostra confirmação, POST efetiva. Inclui List-Unsubscribe e List-Unsubscribe-Post no MIME para suporte a um clique onde aceito pelo destinatário. Esses cabeçalhos não garantem exibição do botão pelo provedor.
- O link usa HMAC do ContatoID e SECRET_KEY. Não exige login. Proteja e preserve a chave; trocar a chave invalida links antigos.
- Descadastro bloqueia marketing globalmente na base AGMT. Alterar PermissaoMarketing no Sheets não remove StatusEmail=descadastrado.
- Dados são gravados sem criptografia própria em /data. Use disco/backup protegidos, permissões adequadas e política de retenção. Logs e snapshots contêm dados pessoais.

A ferramenta é para contatos com origem e uso legítimos documentados. Tag prospect não autoriza disparo, e pausas não transformam uma lista comprada em base adequada. Avalie LGPD e regras do provedor com o responsável pelo tratamento de dados. Não há parecer jurídico embutido.

## 14. Testes de homologação

No container, execute:

```sh
docker compose exec agmt-mail python -m unittest discover -s tests -v
```

A suíte HTTP usa contatos e SMTP simulados. Passar nela não substitui os testes reais abaixo. A suíte standalone também pode rodar isolada:

```sh
python tests/test_core_standalone.py -v
```

Checklist antes de usar uma base real:

- [ ] Credenciais e placeholder da tabela/planilha/URLs substituídos.
- [ ] List sem autenticação recusado; insert e update parcial testados.
- [ ] Sync cria e atualiza sem duplicar e sem apagar bloqueios.
- [ ] Planilha com ID/e-mail duplicado gera rejeição e não sobrescreve contatos conflitantes.
- [ ] Login HTTPS, sessão, logout e rejeição CSRF conferidos.
- [ ] Upload JPEG carrega pela URL pública; falso JPEG é recusado.
- [ ] Teste real chega a TEST_EMAIL; links e imagens funcionam em pelo menos desktop e mobile.
- [ ] SPF/DKIM/DMARC conferidos no provedor e no original da mensagem recebida.
- [ ] Campanha de 2 ou 3 endereços próprios autorizados é aprovada e escoada um por tick.
- [ ] Clicar duas vezes em autorizar não duplica a campanha.
- [ ] Segundo tick imediato não transmite outra mensagem antes do intervalo.
- [ ] Pausa/retomada/cancelamento funcionam, sem reiniciar destinatários já aceitos.
- [ ] Descadastro cancela pendência e permanece após sync.
- [ ] Timeout/falha simulado gera needs_review e não causa reenvio automático.
- [ ] Reinício com processing pendente exige revisão, não reenvio.
- [ ] Limites por hora/dia respeitados entre campanhas.
- [ ] Backup e restauração testados, preservando SECRET_KEY.

Use janela e tetos baixos na homologação. Não teste com prospects reais.

## 15. Backup e manutenção

Faça backup da única Data Table pelos mecanismos de backup da instância n8n, junto das credenciais/chave de criptografia do n8n. Faça backup separado do volume /data e do .env protegido. Preserve /data/media para imagens de e-mails antigos continuarem acessíveis.

Antes de backup consistente dos arquivos de campanha, pause o cron e aguarde transmissões em andamento; não copie durante escrita sem um snapshot consistente. Não restaure um estado antigo e retome envio automaticamente: compare o relatório com o provedor para evitar duplicidade.

O arquivo audit.jsonl cresce ao longo do uso. Defina retenção e rotação com backup. O volume contém apenas a campanha atual, rascunho e revisões; limpe review-*.json expirados periodicamente em manutenção com o serviço parado. Não remova arquivos de trava ou estado durante envio.

Configure limpeza das execuções do n8n. O workflow já solicita não guardar execuções bem-sucedidas, mas erros podem conter dados pessoais. Restrinja acesso aos projetos e logs e estabeleça retenção compatível com a operação.

Atualize dependências e imagens de forma controlada após testes. Não rode o Flask development server em produção. Não use múltiplas réplicas para tentar escalar este MVP.

## 16. Problemas comuns

- 404 nos webhooks: workflow não publicado, URL /webhook-test/ usada ou path diferente.
- 401/403 no adapter: Header Auth não selecionada ou BRIDGE_SECRET diferente.
- Sync 400: cabeçalho incompleto, planilha vazia, SIM/NAO incorreto ou ID duplicado.
- Update perde dados: pare imediatamente; refaça mapeamento automático e teste update parcial antes de continuar.
- Campanha autorizada não envia: confira status running, hora/dia, cron ativo, limites, next_at e intervalo por contato.
- Mensagem incerta: não tente de novo automaticamente; consulte SMTP e revise relatório.
- Banner não aparece no e-mail: confira PUBLIC_URL, HTTPS e acesso público sem login ao arquivo /media; clientes podem bloquear imagens por política própria.
- Alteração no Sheets não aparece: Atualizar visualização não sincroniza; execute o ramo de sync ou aguarde 07h.
- Hash de senha não funciona: confira aspas simples no .env e caracteres $ preservados.
- Limites de proxy: operações seriais de sync podem durar mais que timeout. Reduza base piloto e otimize antes de aumentar tempo/carga.

## 17. Fora do escopo desta versão

Sem editor visual completo tipo drag-and-drop; sem múltiplos usuários; sem biblioteca de múltiplos rascunhos; sem múltiplas campanhas ativas; sem envio transacional/cobrança; sem analytics de entrega, abertura e clique; sem webhook de bounce; sem listas dinâmicas com lógica OR configurável; sem seleção manual por checkbox de destinatário; sem garantia anti-spam; sem histórico permanente de campanhas antigas; sem alta disponibilidade.

O fluxo implementado é de marketing com seleção AND de tags e exclusões. Para cobrança/avisos contratuais ou prospecção com outra base legal, planeje finalidade, permissões e templates separados antes de adaptar.

## 18. Documentação de apoio

Data Table: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.datatable/rows/
Google Sheets: https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.googlesheets/
Schedule Trigger: https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.scheduletrigger/
Google, diretrizes para remetentes: https://support.google.com/a/answer/81126
