// public/interface.js
// AGMT Mail Studio — construtor de e-mails integrado ao backend

const STORAGE_KEY = 'agmt-mail-studio-ui-settings';
let CSRF = '';

const state = {
  blocks: [],
  selectedBlockId: null,
  settings: {
    companyName: '',
    companyCnpj: '',
    companyAddress: '',
    unsubscribeUrl: '',
    legalInfo: '',
    logoLightUrl: '',
    logoDarkUrl: '',
    headerHtml: '',
    footerHtml: '',
    primaryColor: '#2563eb',
    textColor: '#111827',
    backgroundColor: '#ffffff'
  },
  campaign: {
    name: '',
    subject: '',
    text: '',
    include: '',
    exclude: ''
  }
};

const blockTypes = {
  heading: { label: 'Título' },
  text: { label: 'Texto' },
  image: { label: 'Imagem' },
  button: { label: 'Botão' },
  divider: { label: 'Divisor' },
  spacer: { label: 'Espaço' },
  columns: { label: 'Colunas' },
  social: { label: 'Redes sociais' },
  'custom-html': { label: 'HTML personalizado' }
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

function nl2br(value = '') {
  return escapeHtml(value).replace(/\n/g, '<br>');
}

async function getCsrf() {
  if (CSRF) return CSRF;

  const response = await fetch('/api/session', {
    credentials: 'include'
  });

  if (!response.ok) {
    throw new Error('Sessão expirada. Faça login novamente.');
  }

  const data = await response.json();
  CSRF = data.csrf || '';
  return CSRF;
}

async function apiPost(url, payload) {
  const csrf = await getCsrf();

  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF': csrf
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Falha na operação.');
  }

  return data;
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    Object.assign(state.settings, saved.settings || {});
    Object.assign(state.campaign, saved.campaign || {});
  } catch (error) {
    console.warn('Não foi possível carregar as configurações locais.', error);
  }
}

function saveLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    settings: state.settings,
    campaign: state.campaign
  }));
}

function getBlock(id) {
  return state.blocks.find(block => block.id === id) || null;
}

function getSelectedBlock() {
  return getBlock(state.selectedBlockId);
}

function moveBlock(from, to) {
  if (from === to || from < 0 || to < 0) return;
  if (from >= state.blocks.length || to >= state.blocks.length) return;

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

  if (state.selectedBlockId === id) {
    state.selectedBlockId = null;
  }

  renderBlocks();
  renderInspector();
}

function selectBlock(id) {
  state.selectedBlockId = id;
  renderBlocks();
  renderInspector();
}

function addBlock(type) {
  const block = { id: uid(), type };

  if (type === 'heading') {
    Object.assign(block, { text: 'Novo título', level: 'h2', align: 'left' });
  }

  if (type === 'text') {
    Object.assign(block, { text: 'Escreva aqui o conteúdo do e-mail.', align: 'left' });
  }

  if (type === 'image') {
    Object.assign(block, { src: '', alt: '', width: '100%', align: 'center', link: '' });
  }

  if (type === 'button') {
    Object.assign(block, {
      text: 'Clique aqui',
      url: '',
      align: 'center',
      background: state.settings.primaryColor || '#2563eb',
      color: '#ffffff',
      radius: 8
    });
  }

  if (type === 'divider') {
    Object.assign(block, { color: '#e5e7eb', thickness: 1, width: '100%' });
  }

  if (type === 'spacer') {
    Object.assign(block, { height: 32 });
  }

  if (type === 'columns') {
    Object.assign(block, { columns: 2, gap: 16 });
  }

  if (type === 'social') {
    Object.assign(block, { align: 'center', links: [] });
  }

  if (type === 'custom-html') {
    Object.assign(block, { html: '' });
  }

  state.blocks.push(block);
  state.selectedBlockId = block.id;
  renderBlocks();
  renderInspector();
}

function insertHeaderBeforeBlocks() {
  const header = {
    id: uid(),
    type: 'custom-html',
    html: state.settings.headerHtml || buildDefaultHeaderHtml()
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
    html: state.settings.footerHtml || buildDefaultFooterHtml()
  };

  state.blocks.push(footer);
  state.selectedBlockId = footer.id;
  renderBlocks();
  renderInspector();
}

function buildDefaultHeaderHtml() {
  const company = escapeHtml(state.settings.companyName || 'Sua Empresa');
  const logoLight = escapeHtml(state.settings.logoLightUrl || '');

  return `
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#ffffff;border-bottom:1px solid #e5e7eb;">
      <tr>
        <td align="center" style="padding:24px 16px;">
          ${logoLight
            ? `<img src="${logoLight}" alt="${company}" width="160" style="display:block;margin:0 auto;max-width:160px;height:auto;" />`
            : `<span style="font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:700;color:#111827;">${company}</span>`}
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

    return block.link
      ? `<a href="${escapeHtml(block.link)}">${image}</a>`
      : image;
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
    const gap = Number(block.gap || 16);
    const cells = Array.from({ length: count }, () => `
      <td style="padding:0 ${gap / 2}px;vertical-align:top;">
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
        <button type="button" data-action="suggest-header">Usar modelo de cabeçalho</button>
        <button type="button" data-action="suggest-footer">Usar modelo de rodapé</button>
      </div>
    `;
  }

  return '<p class="inspector-note">Este tipo de bloco não possui propriedades editáveis.</p>';
}

function ensureBuilderButtons() {
  const canvas = document.getElementById('email-canvas');
  if (!canvas || document.getElementById('agmt-builder-actions')) return;

  const toolbar = document.createElement('div');
  toolbar.id = 'agmt-builder-actions';
  toolbar.className = 'agmt-builder-actions';

  toolbar.innerHTML = `
    <button type="button" data-action="insert-header" class="agmt-button">Inserir cabeçalho padrão</button>
    <button type="button" data-action="insert-footer" class="agmt-button">Inserir rodapé padrão</button>
  `;

  canvas.parentNode.insertBefore(toolbar, canvas);
}

function renderSettingsSection() {
  const container = document.getElementById('agmt-company-settings');
  if (!container) return;

  const settings = state.settings;

  container.innerHTML = `
    <p class="settings-note">Cadastre os dados da empresa e os modelos padrão de cabeçalho e rodapé.</p>

    <div class="settings-grid">
      <label>Nome da empresa<input type="text" data-setting="companyName" value="${escapeHtml(settings.companyName || '')}" /></label>
      <label>CNPJ<input type="text" data-setting="companyCnpj" value="${escapeHtml(settings.companyCnpj || '')}" /></label>
      <label>Endereço<input type="text" data-setting="companyAddress" value="${escapeHtml(settings.companyAddress || '')}" /></label>
      <label>URL de descadastro<input type="url" data-setting="unsubscribeUrl" value="${escapeHtml(settings.unsubscribeUrl || '')}" /></label>
      <label>Logo versão light<input type="url" data-setting="logoLightUrl" value="${escapeHtml(settings.logoLightUrl || '')}" /></label>
      <label>Logo versão dark<input type="url" data-setting="logoDarkUrl" value="${escapeHtml(settings.logoDarkUrl || '')}" /></label>
    </div>

    <label style="display:block;margin-top:12px;">Informações legais
      <textarea data-setting="legalInfo" rows="3">${escapeHtml(settings.legalInfo || '')}</textarea>
    </label>

    <div class="settings-block">
      <label>Cabeçalho padrão (HTML)
        <textarea data-setting="headerHtml" rows="8">${escapeHtml(settings.headerHtml || '')}</textarea>
      </label>
      <div class="settings-actions">
        <button type="button" data-action="apply-header-template">Aplicar modelo prévio</button>
        <button type="button" data-action="preview-header">Pré-visualizar</button>
      </div>
    </div>

    <div class="settings-block">
      <label>Rodapé padrão (HTML)
        <textarea data-setting="footerHtml" rows="8">${escapeHtml(settings.footerHtml || '')}</textarea>
      </label>
      <div class="settings-actions">
        <button type="button" data-action="apply-footer-template">Aplicar modelo prévio</button>
        <button type="button" data-action="preview-footer">Pré-visualizar</button>
      </div>
    </div>

    <div class="settings-actions">
      <button type="button" data-action="save-settings">Salvar configurações</button>
      <button type="button" data-action="save-company">Salvar dados no servidor</button>
    </div>
  `;
}

function renderCampaignMeta() {
  const name = document.getElementById('campaign-name');
  const subject = document.getElementById('campaign-subject');

  if (name) name.value = state.campaign.name || '';
  if (subject) subject.value = state.campaign.subject || '';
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

function updateCampaignField(field, value) {
  state.campaign[field] = value;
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

function downloadHtml() {
  const blob = new Blob([exportHtml()], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'email-agmt.html';
  link.click();
  URL.revokeObjectURL(url);
}

async function saveCompany() {
  try {
    await apiPost('/api/company', {
      name: state.settings.companyName,
      website: '',
      instagram: '',
      facebook: '',
      linkedin: '',
      youtube: '',
      x: '',
      replyTo: '',
      address: state.settings.companyAddress
    });

    saveLocal();
    alert('Dados da empresa salvos no servidor.');
  } catch (error) {
    alert(error.message);
  }
}

async function saveDraft() {
  try {
    if (!state.campaign.name.trim()) {
      throw new Error('Informe o nome da campanha.');
    }

    if (!state.campaign.subject.trim()) {
      throw new Error('Informe o assunto do e-mail.');
    }

    await apiPost('/api/draft', {
      name: state.campaign.name,
      subject: state.campaign.subject,
      html: exportHtml(),
      text: state.campaign.text || '',
      include: state.campaign.include || '',
      exclude: state.campaign.exclude || ''
    });

    saveLocal();
    alert('Rascunho salvo no servidor.');
  } catch (error) {
    alert(error.message);
  }
}

function bindEvents() {
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;
    const type = button.dataset.type;

    if (action === 'add-block') addBlock(type);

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

    if (action === 'apply-header-template') {
      state.settings.headerHtml = buildDefaultHeaderHtml();
      saveLocal();
      renderSettingsSection();
    }

    if (action === 'apply-footer-template') {
      state.settings.footerHtml = buildDefaultFooterHtml();
      saveLocal();
      renderSettingsSection();
    }

    if (action === 'save-settings') {
      saveLocal();
      alert('Configurações salvas neste navegador.');
    }

    if (action === 'save-company') saveCompany();
    if (action === 'save-draft') saveDraft();
    if (action === 'export-html') downloadHtml();

    if (action === 'preview-header') {
      const preview = window.open('', '_blank');
      if (preview) {
        preview.document.write(state.settings.headerHtml || buildDefaultHeaderHtml());
        preview.document.close();
      }
    }

    if (action === 'preview-footer') {
      const preview = window.open('', '_blank');
      if (preview) {
        preview.document.write(state.settings.footerHtml || buildDefaultFooterHtml());
        preview.document.close();
      }
    }

    if (action === 'suggest-header') {
      const block = getSelectedBlock();
      if (block) {
        block.html = state.settings.headerHtml || buildDefaultHeaderHtml();
        renderBlocks();
        renderInspector();
      }
    }

    if (action === 'suggest-footer') {
      const block = getSelectedBlock();
      if (block) {
        block.html = state.settings.footerHtml || buildDefaultFooterHtml();
        renderBlocks();
        renderInspector();
      }
    }
  });

  document.addEventListener('input', event => {
    const field = event.target.dataset.field;
    const setting = event.target.dataset.setting;
    const campaignField = event.target.dataset.campaign;

    if (field && state.selectedBlockId) {
      updateBlockField(state.selectedBlockId, field, event.target.value);
    }

    if (setting) {
      updateSetting(setting, event.target.value);
      saveLocal();
    }

    if (campaignField) {
      updateCampaignField(campaignField, event.target.value);
      saveLocal();
    }
  });
}

function init() {
  loadSettings();
  ensureBuilderButtons();
  bindEvents();
  renderBlocks();
  renderInspector();
  renderSettingsSection();
  renderCampaignMeta();
}

document.addEventListener('DOMContentLoaded', init);