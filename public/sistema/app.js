'use strict';
(function () {
const KEY = 'obrafacil-gestao-v1', UIKEY = 'obrafacil-ui-v1';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const TODAY = iso(new Date());
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T12:00:00'));
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const brl = n => (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fdate = s => isDate(s) ? s.split('-').reverse().join('/') : '';
const pct = n => Math.round(Number(n) || 0) + '%';
const numf = (n, d = 0) => (Number(n) || 0).toLocaleString('pt-BR', { maximumFractionDigits: d });
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const plural = (n, a, b) => numf(n) + ' ' + (n === 1 ? a : b);
const sum = (list, f) => list.reduce((s, x) => s + num(typeof f === 'function' ? f(x) : x[f]), 0);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

const P = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h4M8 18h8"/>',
  notebook: '<path d="M2 6h4M2 10h4M2 14h4M2 18h4"/><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9.5 8h5M9.5 12H16M9.5 16H14"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  package: '<path d="M11 21.7a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7z"/><path d="M12 22V12M3.3 7 12 12l8.7-5M7.5 4.3l9 5.1"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 13h4M10 17h4"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/>',
  plus: '<path d="M5 12h14M12 5v14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z"/><path d="M12 9v4M12 17h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5Z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.6a1 1 0 0 0-.2-.6l-3.5-4.4A1 1 0 0 0 17.5 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>',
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>', camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>'
};
const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

const COLS = ['obras', 'tarefas', 'custos', 'diarios', 'medicoes', 'materiais', 'equipe', 'presencas', 'documentos'];
const LABEL = { obras: 'obra', tarefas: 'tarefa', custos: 'lançamento de custo', diarios: 'diário', medicoes: 'medição', materiais: 'material', equipe: 'profissional', presencas: 'registro de presença', documentos: 'documento' };
const emptyDb = () => { const d = { version: 1, lastBackup: '', snooze: '' }; COLS.forEach(c => d[c] = []); return d; };

/* ---------- Example data ---------- */
function seed() {
  const d = n => addDays(TODAY, n), db = emptyDb();
  const OB = [
    { id: 'ob-res', nome: 'Residencial Villa Serena', cliente: 'Mariana e Rafael Costa', endereco: 'Rua das Acácias, 128, Jardim Botânico, Campinas/SP', tipo: 'Residencial', area: 280, inicio: d(-120), fim: d(64), contrato: 950000, responsavel: 'Eng. Lucas Almeida', img: 'img/residencial.jpg',
      t: [['Fundação', 'Sapatas e vigas baldrame', -120, -90, 100, 160000, 'Carlos Santos'], ['Estrutura e alvenaria', 'Pilares, lajes e alvenaria', -89, -40, 100, 210000, 'Carlos Santos'], ['Instalações', 'Elétrica e hidráulica', -39, 10, 70, 150000, 'Pedro Lima'], ['Revestimentos', 'Reboco e contrapiso', -10, 40, 30, 170000, 'João Ribeiro'], ['Acabamentos', 'Pisos, louças e pintura', 20, 64, 0, 130000, 'João Ribeiro']],
      c: [155000, 205000, 92000, 40000],
      e: [['Carlos Santos', 'Mestre de obras', 'Funcionário', 320], ['João Ribeiro', 'Pedreiro', 'Funcionário', 230], ['Pedro Lima', 'Eletricista', 'Terceiro', 280], ['Ana Souza', 'Servente', 'Funcionário', 160]],
      m: [['Cimento CP II 50 kg', 'saco', 62, 20, 38.9, 'Construmax'], ['Bloco cerâmico 14x19x29', 'un.', 1800, 500, 2.9, 'Cerâmica Paulista'], ['Cabo flexível 2,5 mm²', 'm', 320, 100, 4.6, 'Elétrica Central'], ['Argamassa AC II', 'saco', 40, 15, 27.5, 'Construmax']],
      doc: [['Projeto arquitetônico executivo', 'Projeto', 300], ['ART de execução', 'ART', 180], ['Alvará de construção', 'Alvará', 95], ['Contrato de empreitada', 'Contrato', 240]], dia: [0, -1, -2] },
    { id: 'ob-com', nome: 'Centro Comercial Horizonte', cliente: 'Horizonte Empreendimentos Ltda.', endereco: 'Av. Norte Sul, 850, Cambuí, Campinas/SP', tipo: 'Comercial', area: 640, inicio: d(-160), fim: d(42), contrato: 1350000, responsavel: 'Eng. Ana Martins', img: 'img/comercial.jpg',
      t: [['Fundação', 'Estacas e blocos', -160, -125, 100, 240000, 'Marcos Silva'], ['Estrutura', 'Estrutura de concreto', -124, -70, 100, 330000, 'Marcos Silva'], ['Instalações', 'Elétrica, hidráulica e incêndio', -69, -5, 100, 250000, 'Bruno Ferreira'], ['Fachada', 'Fachada e esquadrias', -30, 20, 70, 220000, 'André Souza'], ['Acabamentos', 'Pisos e forros', 0, 42, 20, 160000, 'André Souza']],
      c: [238000, 335000, 262000, 180000, 95000],
      e: [['Marcos Silva', 'Encarregado', 'Funcionário', 340], ['André Souza', 'Pedreiro', 'Funcionário', 240], ['Bruno Ferreira', 'Eletricista', 'Terceiro', 300], ['Rita Gomes', 'Servente', 'Funcionário', 160]],
      m: [['Cimento CP II 50 kg', 'saco', 8, 20, 38.9, 'Construmax'], ['Vidro temperado 8 mm', 'm²', 45, 10, 210, 'Vidraçaria Campinas'], ['Perfil de alumínio', 'barra', 60, 20, 96, 'Alumínio Forte'], ['Placa de forro mineral', 'm²', 120, 40, 58, 'Forros Brasil']],
      doc: [['Projeto estrutural', 'Projeto', 400], ['ART de execução', 'ART', 200], ['Alvará de construção', 'Alvará', 12], ['Contrato de empreitada global', 'Contrato', 260]], dia: [0, -1, -2] },
    { id: 'ob-ref', nome: 'Reforma Apartamento 402', cliente: 'Fernanda Oliveira', endereco: 'Rua Maria Monteiro, 402, Cambuí, Campinas/SP', tipo: 'Reforma', area: 95, inicio: d(-60), fim: d(8), contrato: 190000, responsavel: 'Eng. Lucas Almeida', img: 'img/reforma.jpg',
      t: [['Demolição', 'Remoção de revestimentos', -60, -50, 100, 15000, 'José Oliveira'], ['Elétrica', 'Nova fiação e quadro', -49, -3, 80, 45000, 'Paulo Costa'], ['Hidráulica', 'Troca de tubulações', -40, -10, 100, 35000, 'José Oliveira'], ['Revestimentos', 'Porcelanato e azulejos', -15, 5, 60, 50000, 'Thiago Dias'], ['Pintura', 'Massa e pintura', 0, 8, 10, 25000, 'Thiago Dias']],
      c: [14500, 38000, 33000, 30000],
      e: [['José Oliveira', 'Encarregado', 'Funcionário', 300], ['Paulo Costa', 'Eletricista', 'Terceiro', 280], ['Thiago Dias', 'Pintor', 'Terceiro', 250]],
      m: [['Porcelanato 90x90', 'm²', 38, 10, 119, 'Casa do Piso'], ['Massa corrida', 'lata', 4, 6, 64, 'Tintas Campinas'], ['Tinta acrílica fosca', 'lata', 9, 4, 389, 'Tintas Campinas'], ['Cabo flexível 2,5 mm²', 'm', 160, 50, 4.6, 'Elétrica Central']],
      doc: [['Projeto de interiores', 'Projeto', 200], ['ART de reforma', 'ART', 25], ['Contrato de reforma', 'Contrato', 120]], dia: [-1, -2] }
  ];
  const services = {
    'ob-res': ['Execução das instalações elétricas do pavimento superior e conferência dos pontos de iluminação.', 'Reboco interno da sala e cozinha. Contrapiso do pavimento térreo.', 'Passagem de tubulações hidráulicas nos banheiros.'],
    'ob-com': ['Montagem das esquadrias da fachada norte e recebimento de vidros temperados.', 'Instalação do forro mineral no térreo e regularização do piso.', 'Revisão das instalações de incêndio e limpeza do canteiro.'],
    'ob-ref': ['Assentamento de porcelanato na sala e regularização das paredes para pintura.', 'Troca do quadro elétrico e passagem de cabos nos quartos.']
  };
  const occ = { 'ob-res': 'Sem ocorrências. Serviços conforme o planejamento.', 'ob-com': 'Cimento abaixo do estoque mínimo. Pedido de reposição feito ao fornecedor.', 'ob-ref': 'Entrega de cabos atrasada. Elétrica ficou fora do prazo previsto.' };
  OB.forEach(o => {
    const { t, c, e, m, doc, dia, ...obra } = o; obra.ex = true; db.obras.push(obra);
    t.forEach((x, i) => db.tarefas.push({ id: o.id + '-t' + i, obraId: o.id, etapa: x[0], nome: x[1], inicio: d(x[2]), fim: d(x[3]), progresso: x[4], orcado: x[5], responsavel: x[6], ex: true }));
    c.forEach((v, i) => { const tk = db.tarefas.find(x => x.id === o.id + '-t' + i); const half = Math.round(v / 2);
      [[half, i % 2 ? 'Mão de obra' : 'Material'], [v - half, i % 2 ? 'Material' : 'Mão de obra']].forEach(([val, cat], k) => db.custos.push({ id: o.id + '-c' + i + k, obraId: o.id, tarefaId: tk.id, data: k === 0 ? addDays(tk.inicio, 3) : (tk.fim < TODAY ? tk.fim : d(-2)), descricao: `${tk.etapa}: ${cat === 'Material' ? 'materiais' : 'mão de obra'}`, categoria: cat, valor: val, ex: true })); });
    e.forEach((x, i) => { const id = o.id + '-e' + i; db.equipe.push({ id, obraId: o.id, nome: x[0], funcao: x[1], vinculo: x[2], diaria: x[3], telefone: '(19) 9' + (8100 + i * 37 + o.nome.length) + '-' + (4300 + i * 111), ex: true });
      [0, -1, -2, -3, -4].forEach(n => { if (n === -1 && i === 2) return; db.presencas.push({ id: id + 'p' + (-n), obraId: o.id, membroId: id, data: d(n), horas: i === 3 && n === 0 ? 4 : 8, ex: true }); }); });
    m.forEach((x, i) => db.materiais.push({ id: o.id + '-m' + i, obraId: o.id, nome: x[0], unidade: x[1], estoque: x[2], minimo: x[3], custoUnit: x[4], fornecedor: x[5], telefone: '(19) 3' + (200 + i * 13) + '-' + (5500 + i * 7), status: i === 0 ? 'Pedido' : 'Entregue', quantidade: x[3] * 3, entrega: i === 0 ? d(2) : d(-6 - i), ex: true }));
    doc.forEach((x, i) => db.documentos.push({ id: o.id + '-d' + i, obraId: o.id, nome: x[0], tipo: x[1], vencimento: d(x[2]), arquivo: '', arquivoNome: '', ex: true }));
    dia.forEach((n, i) => db.diarios.push({ id: o.id + '-r' + i, obraId: o.id, data: d(n), climaManha: i ? 'Parcialmente nublado' : 'Ensolarado', climaTarde: i === 1 ? 'Chuvoso' : 'Ensolarado', equipe: db.equipe.filter(x => x.obraId === o.id).map(x => x.id), servicos: services[o.id][i] || services[o.id][0], ocorrencias: i === 0 ? occ[o.id] : 'Sem ocorrências.', fotos: [], assinante: obra.responsavel, assinatura: '', ex: true }));
    db.medicoes.push({ id: o.id + '-md0', obraId: o.id, inicio: d(-60), fim: d(-31), descricao: '1ª medição do período', valor: Math.round(o.contrato * 0.18), ex: true });
    db.medicoes.push({ id: o.id + '-md1', obraId: o.id, inicio: d(-30), fim: d(-1), descricao: '2ª medição do período', valor: Math.round(o.contrato * 0.16), ex: true });
  });
  return db;
}

/* ---------- Storage ---------- */
function validDb(d) {
  if (!d || typeof d !== 'object' || d.version !== 1) return false;
  if (!COLS.every(c => Array.isArray(d[c]) && d[c].every(r => r && typeof r === 'object' && typeof r.id === 'string'))) return false;
  const ids = new Set(d.obras.map(o => o.id));
  return COLS.filter(c => c !== 'obras').every(c => d[c].every(r => ids.has(r.obraId))) && d.obras.every(o => isDate(o.inicio) && isDate(o.fim));
}
function persist(d) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); return true; }
  catch (e) { toast('Não foi possível salvar no navegador. O espaço pode ter acabado: remova fotos ou arquivos grandes e faça um backup.', false, true); return false; }
}
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { storageBlocked = true; }
  if (raw) { try { const d = JSON.parse(raw); if (validDb(d)) return d; } catch (e) {}
    try { localStorage.setItem(KEY + '-recuperacao', raw); } catch (e) {}
    setTimeout(() => toast('Os dados salvos estavam danificados. Uma cópia foi guardada e os exemplos foram carregados.', false, true), 300); }
  const d = seed(); persist(d); return d;
}
let storageBlocked = false;
let db = load();
let ui = {}; try { ui = JSON.parse(localStorage.getItem(UIKEY) || '{}') || {}; } catch (e) { ui = {}; }
const saveUi = () => { try { localStorage.setItem(UIKEY, JSON.stringify(ui)); } catch (e) {} };
let undoSnap = null;
function commit(mut, msg) {
  const before = JSON.stringify(db), next = JSON.parse(before);
  mut(next);
  if (!persist(next)) return false;
  undoSnap = before; db = next; render(); toast(msg || 'Alterações salvas.', true); return true;
}
function undo() {
  if (!undoSnap) return; const d = JSON.parse(undoSnap);
  if (persist(d)) { db = d; undoSnap = null; render(); toast('Alteração desfeita.'); }
}
function removeRec(d, col, id) {
  d[col] = d[col].filter(r => r.id !== id);
  if (col === 'obras') COLS.forEach(c => { if (c !== 'obras') d[c] = d[c].filter(r => r.obraId !== id); });
  if (col === 'tarefas') d.custos.forEach(c => { if (c.tarefaId === id) c.tarefaId = ''; });
  if (col === 'equipe') { d.presencas = d.presencas.filter(p => p.membroId !== id); d.diarios.forEach(x => x.equipe = x.equipe.filter(m => m !== id)); }
}

/* ---------- Calculations (shared by every screen) ---------- */
const obraById = id => db.obras.find(o => o.id === id);
const obraName = id => obraById(id)?.nome || '';
const dur = t => Math.max(1, diff(t.inicio, t.fim) + 1);
const plannedPct = t => TODAY < t.inicio ? 0 : TODAY >= t.fim ? 100 : (diff(t.inicio, TODAY) + 1) / dur(t) * 100;
function taskState(t) {
  if (num(t.progresso) >= 100) return ['Concluída', 'ok'];
  if (t.fim < TODAY) return ['Atrasada', 'bad'];
  if (t.inicio > TODAY && !num(t.progresso)) return ['Não iniciada', 'neutral'];
  if (plannedPct(t) - num(t.progresso) > 15) return ['Atenção', 'warn'];
  return ['Em andamento', 'info'];
}
function metrics(o) {
  const ts = db.tarefas.filter(t => t.obraId === o.id), W = sum(ts, dur);
  const fisico = W ? sum(ts, t => num(t.progresso) * dur(t)) / W : 0;
  const previsto = W ? sum(ts, t => plannedPct(t) * dur(t)) / W : 0;
  const orcado = sum(ts, 'orcado'), gasto = sum(db.custos.filter(c => c.obraId === o.id), 'valor');
  const financeiro = num(o.contrato) ? gasto / num(o.contrato) * 100 : 0;
  const usoOrc = orcado ? gasto / orcado * 100 : 0;
  const atrasadas = ts.filter(t => num(t.progresso) < 100 && t.fim < TODAY);
  const faltas = db.materiais.filter(m => m.obraId === o.id && num(m.estoque) < num(m.minimo));
  const prazo = diff(TODAY, o.fim), vencida = prazo < 0 && fisico < 100;
  const medido = sum(db.medicoes.filter(m => m.obraId === o.id), 'valor');
  let status = 'No prazo';
  if (atrasadas.length || vencida || usoOrc > 100) status = 'Atrasado';
  else if (usoOrc >= 90 || faltas.length || previsto - fisico > 10) status = 'Atenção';
  return { ts, fisico, previsto, orcado, gasto, financeiro, usoOrc, atrasadas, faltas, prazo, status, medido, diarioHoje: db.diarios.some(x => x.obraId === o.id && x.data === TODAY) };
}
function docState(d) { const n = diff(TODAY, d.vencimento); return n < 0 ? ['Vencido há ' + plural(-n, 'dia', 'dias'), 'bad'] : n <= 30 ? ['Vence em ' + plural(n, 'dia', 'dias'), 'warn'] : ['Válido', 'ok']; }
function alertsFor(obras) {
  const out = [];
  obras.forEach(o => { const m = metrics(o);
    m.atrasadas.forEach(t => out.push({ k: 'danger', t: 'Tarefa atrasada: ' + t.nome, s: `${o.nome} · ${plural(diff(t.fim, TODAY), 'dia', 'dias')} de atraso · ${pct(t.progresso)} concluído`, go: ['cronograma', o.id] }));
    if (m.usoOrc >= 90) out.push({ k: m.usoOrc > 100 ? 'danger' : 'warning', t: m.usoOrc > 100 ? 'Orçamento estourado' : 'Orçamento acima de 90%', s: `${o.nome} · ${pct(m.usoOrc)} do orçado (${brl(m.gasto)} de ${brl(m.orcado)})`, go: ['orcamento', o.id] });
    m.faltas.forEach(x => out.push({ k: 'warning', t: 'Material em falta: ' + x.nome, s: `${o.nome} · estoque ${numf(x.estoque, 2)} ${x.unidade}, mínimo ${numf(x.minimo, 2)}`, go: ['materiais', o.id] }));
    db.documentos.filter(d => d.obraId === o.id && diff(TODAY, d.vencimento) <= 30).forEach(d => out.push({ k: d.vencimento < TODAY ? 'danger' : 'warning', t: (d.vencimento < TODAY ? 'Documento vencido: ' : 'Documento a vencer: ') + d.nome, s: `${o.nome} · ${docState(d)[0]}`, go: ['documentos', o.id] }));
  });
  return out.sort((a, b) => (a.k === 'danger' ? 0 : 1) - (b.k === 'danger' ? 0 : 1));
}
function labor(obraId, list) {
  const ps = list.filter(p => !obraId || p.obraId === obraId);
  const custo = sum(ps, p => num(db.equipe.find(m => m.id === p.membroId)?.diaria) * Math.min(1, num(p.horas) / 8));
  return { horas: sum(ps, 'horas'), dias: ps.length, custo };
}
function stageRows(o) {
  const ts = db.tarefas.filter(t => t.obraId === o.id), map = new Map();
  ts.forEach(t => { const r = map.get(t.etapa) || { etapa: t.etapa, previsto: 0, realizado: 0, ids: [] }; r.previsto += num(t.orcado); r.ids.push(t.id); map.set(t.etapa, r); });
  const rows = [...map.values()];
  rows.forEach(r => r.realizado = sum(db.custos.filter(c => r.ids.includes(c.tarefaId)), 'valor'));
  const sem = sum(db.custos.filter(c => c.obraId === o.id && !ts.some(t => t.id === c.tarefaId)), 'valor');
  if (sem) rows.push({ etapa: 'Sem etapa vinculada', previsto: 0, realizado: sem, ids: [] });
  return rows;
}

/* ---------- Filters ---------- */
const F = { obra: '', status: '', resp: '', de: '', ate: '', q: '' };
const inP = d => (!F.de || d >= F.de) && (!F.ate || d <= F.ate);
const textOf = r => Object.entries(r).filter(([k, v]) => !['id', 'obraId', 'img', 'arquivo', 'fotos', 'assinatura', 'equipe'].includes(k) && typeof v !== 'object').map(([, v]) => v).join(' ');
const matchQ = (r, extra = '') => !F.q || norm(textOf(r) + ' ' + extra + ' ' + obraName(r.obraId)).includes(norm(F.q));
function obraIds() {
  return new Set(db.obras.filter(o => (!F.obra || o.id === F.obra) && (!F.status || metrics(o).status === F.status) && (!F.resp || o.responsavel === F.resp || db.tarefas.some(t => t.obraId === o.id && t.responsavel === F.resp))).map(o => o.id));
}
const obrasVis = () => { const ids = obraIds(); return db.obras.filter(o => ids.has(o.id) && (!F.ate || o.inicio <= F.ate) && (!F.de || o.fim >= F.de) && (!F.q || matchQ(o) || db.tarefas.some(t => t.obraId === o.id && matchQ(t)))); };
function rowsOf(col, dateKey, extra) { const ids = obraIds(); return db[col].filter(r => ids.has(r.obraId) && (!dateKey || inP(r[dateKey])) && matchQ(r, extra ? extra(r) : '')); }
const tasksVis = () => { const ids = obraIds(); return db.tarefas.filter(t => ids.has(t.obraId) && (!F.resp || t.responsavel === F.resp || obraById(t.obraId).responsavel === F.resp) && (!F.ate || t.inicio <= F.ate) && (!F.de || t.fim >= F.de) && matchQ(t)); };
const memberName = id => db.equipe.find(m => m.id === id)?.nome || 'Profissional removido';

/* ---------- Actions registry ---------- */
const A = new Map(); let an = 0;
const act = fn => { const k = 'a' + (++an); A.set(k, fn); return `data-a="${k}"`; };
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el && A.has(el.dataset.a)) { e.preventDefault(); A.get(el.dataset.a)(el, e); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#modal').classList.contains('open')) closeModal(); else if ($('#drawer').classList.contains('open')) closeDrawer(); return; }
  const el = e.target.closest('[data-a]');
  if (el && (e.key === 'Enter' || e.key === ' ') && !['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) { e.preventDefault(); el.click(); }
});

/* ---------- UI primitives ---------- */
function toast(msg, undoable, error) {
  const el = document.createElement('div'); el.className = 'toast' + (error ? ' error' : ''); el.setAttribute('role', error ? 'alert' : 'status');
  el.innerHTML = `<p>${esc(msg)}</p>${undoable && undoSnap ? '<button type="button">Desfazer</button>' : ''}<button type="button" aria-label="Fechar aviso" style="background:transparent;color:#fff;min-width:36px">✕</button>`;
  const bs = $$('button', el); if (undoable && undoSnap) bs[0].onclick = () => { el.remove(); undo(); };
  bs[bs.length - 1].onclick = () => el.remove();
  const box = $('#toasts'); box.appendChild(el); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => el.remove(), undoable ? 9000 : 6000);
}
const pill = (label, cls) => `<span class="pill ${cls}"><i></i>${esc(label)}</span>`;
const ST = { 'No prazo': 'ok', 'Atenção': 'warn', 'Atrasado': 'bad' };
const statusPill = s => pill(s, ST[s]);
const bar = (v, cls = '') => `<div class="bar ${cls}" role="progressbar" aria-valuenow="${Math.round(v)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${clamp(v, 0, 100)}%"></i></div>`;
const empty = (msg, label, fn, ic = 'alert') => `<div class="empty">${icon(ic)}<p>${esc(msg)}</p>${label ? `<button class="btn primary" type="button" ${act(fn)}>${icon('plus')}${esc(label)}</button>` : ''}</div>`;
function table(cols, list, onRow, emptyHtml, foot) {
  if (!list.length) return emptyHtml || empty('Nenhum registro encontrado com os filtros atuais. Ajuste a busca ou limpe os filtros.');
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${cols.map(c => `<th class="${c.n ? 'num' : ''}">${esc(c.h)}</th>`).join('')}</tr></thead><tbody>${list.map(r => `<tr ${onRow ? act(() => onRow(r)) + ' tabindex="0" class="clickable"' : ''}>${cols.map(c => `<td data-label="${esc(c.h)}" class="${c.n ? 'num' : ''}${c.acts ? ' acts' : ''}">${c.f(r)}</td>`).join('')}</tr>`).join('')}</tbody>${foot ? `<tfoot><tr>${foot.map((f, i) => `<td data-label="${esc(cols[i]?.h || '')}" class="${cols[i]?.n ? 'num' : ''}">${f}</td>`).join('')}</tr></tfoot>` : ''}</table></div>`;
}
const rowActs = (col, r, back) => `<span class="row-acts"><button type="button" class="icon-btn" aria-label="Editar ${esc(LABEL[col])}" ${act(() => openForm(col, r, {}, back))}>${icon('edit')}</button><button type="button" class="icon-btn del" aria-label="Excluir ${esc(LABEL[col])}" ${act(() => askDelete(col, r, back))}>${icon('trash')}</button></span>`;
const ACTS = (col, back) => ({ h: 'Ações', acts: 1, f: r => rowActs(col, r, back) });

let drawerRefresh = null, lastFocus = null;
function drawer(title, body, opts = {}) {
  const el = $('#drawer'); if (!el.classList.contains('open')) lastFocus = document.activeElement;
  el.innerHTML = `<div class="overlay" ${act(closeDrawer)}></div><aside class="panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title"><header><div class="stack" style="gap:6px;min-width:0">${opts.kicker ? `<p class="kicker">${esc(opts.kicker)}</p>` : ''}<h2 id="drawer-title">${title}</h2></div><button type="button" class="icon-btn" aria-label="Fechar painel" ${act(closeDrawer)}>${icon('x')}</button></header><div class="panel-body">${body}</div></aside>`;
  el.classList.add('open'); document.body.classList.add('lock');
  drawerRefresh = opts.refresh || null; opts.mount && opts.mount($('.panel', el));
  if (!opts.keepFocus) requestAnimationFrame(() => ($('.panel-body input:not([type=hidden]),.panel-body select,.panel-body textarea', el) || $('.panel header .icon-btn', el)).focus());
}
function closeDrawer() { const el = $('#drawer'); el.classList.remove('open'); document.body.classList.remove('lock'); drawerRefresh = null; setTimeout(() => { if (!el.classList.contains('open')) el.innerHTML = ''; }, 250); lastFocus && lastFocus.focus && lastFocus.focus(); }
function confirmBox(title, text, okLabel, fn, danger = true) {
  const m = $('#modal');
  m.innerHTML = `<div class="overlay" ${act(closeModal)}></div><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-d"><h2 id="dlg-t">${esc(title)}</h2><p id="dlg-d">${esc(text)}</p><div class="dialog-acts"><button type="button" class="btn outline" ${act(closeModal)}>Cancelar</button><button type="button" class="btn ${danger ? 'danger' : 'primary'}" ${act(() => { closeModal(); fn(); })}>${esc(okLabel)}</button></div></div>`;
  m.classList.add('open'); $('.btn.outline', m).focus();
}
function closeModal() { const m = $('#modal'); m.classList.remove('open'); m.innerHTML = ''; }
function askDelete(col, r, back) {
  const name = r.nome || r.descricao || (col === 'diarios' ? 'diário de ' + fdate(r.data) : col === 'presencas' ? memberName(r.membroId) + ' em ' + fdate(r.data) : col === 'medicoes' ? r.descricao : '');
  const extra = col === 'obras' ? ' Todas as tarefas, custos, diários, materiais, equipe e documentos desta obra também serão excluídos.' : '';
  confirmBox(`Excluir ${LABEL[col]}?`, `"${name}" será excluído.${extra} Você poderá desfazer logo em seguida.`, 'Excluir', () => {
    if (col === 'obras') closeDrawer();
    commit(d => removeRec(d, col, r.id), `${LABEL[col][0].toUpperCase() + LABEL[col].slice(1)} excluído.`) && back && back();
  });
}
function download(content, name, type) {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function csv(rows) {
  if (!rows.length) return '\uFEFF';
  const keys = Object.keys(rows[0]), q = v => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  return '\uFEFF' + [keys.map(q).join(';'), ...rows.map(r => keys.map(k => q(r[k])).join(';'))].join('\r\n');
}
const money2 = n => (Number(n) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ---------- Forms ---------- */
const CLIMA = ['Ensolarado', 'Parcialmente nublado', 'Nublado', 'Chuvoso', 'Tempestade'];
const FORMS = {
  obras: [['nome', 'Nome da obra', 'text', 1, 'full'], ['cliente', 'Cliente', 'text', 1], ['tipo', 'Tipo', 'select', 1, '', ['Residencial', 'Comercial', 'Reforma', 'Industrial', 'Outro']], ['endereco', 'Endereço', 'text', 1, 'full'], ['area', 'Área (m²)', 'number', 1], ['contrato', 'Valor contratado (R$)', 'number', 1], ['inicio', 'Data de início', 'date', 1], ['fim', 'Término previsto', 'date', 1], ['responsavel', 'Responsável técnico', 'text', 1, 'full']],
  tarefas: [['obraId', 'Obra', 'obra', 1, 'full'], ['etapa', 'Etapa', 'etapa', 1], ['nome', 'Tarefa', 'text', 1], ['inicio', 'Início', 'date', 1], ['fim', 'Fim', 'date', 1], ['responsavel', 'Responsável', 'text', 1], ['progresso', '% concluído', 'number', 1], ['orcado', 'Valor orçado (R$)', 'number', 1, 'full']],
  custos: [['obraId', 'Obra', 'obra', 1, 'full'], ['tarefaId', 'Etapa ou tarefa', 'tarefa', 0, 'full'], ['descricao', 'Descrição', 'text', 1, 'full'], ['categoria', 'Categoria', 'select', 1, '', ['Material', 'Mão de obra', 'Equipamento', 'Serviços de terceiros', 'Outros']], ['data', 'Data', 'date', 1], ['valor', 'Valor (R$)', 'number', 1, 'full']],
  medicoes: [['obraId', 'Obra', 'obra', 1, 'full'], ['descricao', 'Descrição', 'text', 1, 'full'], ['inicio', 'Período: início', 'date', 1], ['fim', 'Período: fim', 'date', 1], ['valor', 'Valor medido (R$)', 'number', 1, 'full']],
  materiais: [['obraId', 'Obra', 'obra', 1, 'full'], ['nome', 'Material', 'text', 1], ['unidade', 'Unidade', 'text', 1], ['estoque', 'Estoque no canteiro', 'number', 1], ['minimo', 'Estoque mínimo', 'number', 1], ['custoUnit', 'Custo unitário (R$)', 'number', 1], ['status', 'Situação da compra', 'select', 1, '', ['Solicitado', 'Pedido', 'Entregue']], ['quantidade', 'Quantidade solicitada', 'number', 1], ['entrega', 'Previsão de entrega', 'date', 1], ['fornecedor', 'Fornecedor', 'text', 1], ['telefone', 'Telefone do fornecedor', 'tel', 0]],
  equipe: [['obraId', 'Obra', 'obra', 1, 'full'], ['nome', 'Nome', 'text', 1, 'full'], ['funcao', 'Função', 'text', 1], ['vinculo', 'Vínculo', 'select', 1, '', ['Funcionário', 'Terceiro']], ['diaria', 'Diária (R$)', 'number', 1], ['telefone', 'Telefone', 'tel', 0]],
  presencas: [['obraId', 'Obra', 'obra', 1, 'full'], ['membroId', 'Profissional', 'membro', 1, 'full'], ['data', 'Data', 'date', 1], ['horas', 'Horas trabalhadas', 'number', 1]],
  documentos: [['obraId', 'Obra', 'obra', 1, 'full'], ['nome', 'Nome do documento', 'text', 1, 'full'], ['tipo', 'Tipo', 'select', 1, '', ['Projeto', 'Alvará', 'ART', 'Contrato', 'Licença', 'Outro']], ['vencimento', 'Vencimento', 'date', 1], ['arquivo', 'Arquivo (PDF ou imagem, até 2 MB)', 'file', 0, 'full']]
};
function fieldHtml([k, label, type, req, cls, opts], rec) {
  const v = rec[k] ?? '', id = 'f-' + k; let input;
  const r = req ? ' required aria-required="true"' : '';
  if (type === 'select') input = `<select id="${id}" name="${k}"${r}>${opts.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  else if (type === 'obra') input = `<select id="${id}" name="${k}" data-obra${r}>${db.obras.map(o => `<option value="${esc(o.id)}" ${o.id === v ? 'selected' : ''}>${esc(o.nome)}</option>`).join('')}</select>`;
  else if (type === 'tarefa' || type === 'membro') input = `<select id="${id}" name="${k}" data-dep="${type}" data-val="${esc(v)}"${r}></select>`;
  else if (type === 'etapa') input = `<input id="${id}" name="${k}" list="etapas-list" value="${esc(v)}"${r} maxlength="120"><datalist id="etapas-list">${[...new Set(db.tarefas.map(t => t.etapa))].map(e => `<option value="${esc(e)}">`).join('')}</datalist>`;
  else if (type === 'textarea') input = `<textarea id="${id}" name="${k}"${r} maxlength="4000">${esc(v)}</textarea>`;
  else if (type === 'file') input = `<input id="${id}" name="${k}" type="file" accept="application/pdf,image/png,image/jpeg,image/webp">${rec.arquivoNome ? `<small class="muted small">Arquivo atual: ${esc(rec.arquivoNome)}</small>` : ''}`;
  else input = `<input id="${id}" name="${k}" type="${type}" value="${esc(v)}"${r} ${type === 'number' ? `inputmode="decimal" step="0.01" min="0"${k === 'progresso' ? ' max="100" step="1"' : ''}${k === 'horas' ? ' max="24" step="0.5"' : ''}` : 'maxlength="200"'}>`;
  return `<label class="field ${cls || ''}" for="${id}"><span>${esc(label)}${req ? ' *' : ''}</span>${input}<small class="err-msg" hidden></small></label>`;
}
function fillDeps(form) {
  const obraSel = $('[data-obra]', form); if (!obraSel) return;
  const fill = () => $$('[data-dep]', form).forEach(s => {
    const cur = s.value || s.dataset.val, oid = obraSel.value;
    const list = s.dataset.dep === 'tarefa' ? db.tarefas.filter(t => t.obraId === oid).map(t => [t.id, `${t.etapa}: ${t.nome}`]) : db.equipe.filter(m => m.obraId === oid).map(m => [m.id, `${m.nome} (${m.funcao})`]);
    s.innerHTML = (s.dataset.dep === 'tarefa' ? '<option value="">Sem etapa vinculada</option>' : list.length ? '' : '<option value="">Cadastre um profissional nesta obra</option>') + list.map(([id, n]) => `<option value="${esc(id)}" ${id === cur ? 'selected' : ''}>${esc(n)}</option>`).join('');
  });
  obraSel.addEventListener('change', () => { $$('[data-dep]', form).forEach(s => { s.dataset.val = ''; s.value = ''; }); fill(); }); fill();
}
function setErr(form, k, msg) { const f = $(`[name="${k}"]`, form)?.closest('.field'); if (!f) return; f.classList.add('err'); const m = $('.err-msg', f); m.hidden = false; m.textContent = msg; }
function validate(col, v) {
  const errs = {};
  FORMS[col].forEach(([k, label, type, req]) => {
    if (type === 'file') return;
    const val = v[k];
    if (req && (val === '' || val === undefined || val === null)) errs[k] = 'Campo obrigatório.';
    else if (type === 'number' && val !== '' && (!Number.isFinite(Number(val)) || Number(val) < 0)) errs[k] = 'Informe um número igual ou maior que zero.';
    else if (type === 'date' && val && !isDate(val)) errs[k] = 'Data inválida.';
  });
  if (v.progresso !== undefined && num(v.progresso) > 100) errs.progresso = 'Use um valor entre 0 e 100.';
  if (v.horas !== undefined && num(v.horas) > 24) errs.horas = 'Use no máximo 24 horas.';
  if (v.inicio && v.fim && isDate(v.inicio) && isDate(v.fim) && v.fim < v.inicio) errs.fim = 'Deve ser igual ou posterior ao início.';
  if (col === 'presencas' && v.membroId && v.data && db.presencas.some(p => p.id !== v.id && p.membroId === v.membroId && p.data === v.data)) errs.data = 'Esse profissional já tem presença registrada nesta data.';
  return errs;
}
const readFile = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
function needObra() { if (!db.obras.length) { toast('Cadastre uma obra primeiro.'); openForm('obras'); return true; } return false; }
const defaultObra = () => F.obra || [...obraIds()][0] || db.obras[0]?.id || '';
function openForm(col, rec, defaults = {}, back) {
  if (col !== 'obras' && needObra()) return;
  const isNew = !rec, base = rec ? { ...rec } : { obraId: defaultObra(), data: TODAY, inicio: TODAY, fim: addDays(TODAY, 30), entrega: addDays(TODAY, 7), vencimento: addDays(TODAY, 365), progresso: 0, horas: 8, status: 'Solicitado', ...defaults };
  if (col === 'diarios') return openDiario(rec, base, back);
  const title = `${isNew ? 'Novo' : 'Editar'} ${LABEL[col]}`;
  drawer(esc(title), `<form class="form-grid" novalidate>${FORMS[col].map(f => fieldHtml(f, base)).join('')}<div class="form-acts full"><button type="button" class="btn outline" ${act(back || closeDrawer)}>Cancelar</button><button type="submit" class="btn primary">${icon('check')}Salvar</button></div></form>`, { kicker: isNew ? 'Cadastro' : 'Edição',
    mount: p => { const form = $('form', p); fillDeps(form);
      form.addEventListener('submit', async e => {
        e.preventDefault(); $$('.field.err', form).forEach(f => { f.classList.remove('err'); $('.err-msg', f).hidden = true; });
        const fd = new FormData(form), v = { ...base };
        FORMS[col].forEach(([k, , type]) => { if (type === 'file') return; const raw = String(fd.get(k) ?? '').trim(); v[k] = type === 'number' ? (raw === '' ? '' : Number(raw.replace(',', '.'))) : raw; });
        const errs = validate(col, v); const keys = Object.keys(errs);
        if (keys.length) { keys.forEach(k => setErr(form, k, errs[k])); $(`[name="${keys[0]}"]`, form)?.focus(); return; }
        const file = fd.get('arquivo');
        if (file && file.size) {
          if (file.size > 2 * 1024 * 1024) { setErr(form, 'arquivo', 'Arquivo acima de 2 MB.'); return; }
          if (!/^(application\/pdf|image\/(png|jpeg|webp))$/.test(file.type)) { setErr(form, 'arquivo', 'Envie PDF, PNG, JPG ou WEBP.'); return; }
          v.arquivo = await readFile(file); v.arquivoNome = file.name.slice(0, 120);
        }
        if (isNew) { v.id = uid(); v.ex = false; if (col === 'obras') v.img = ''; }
        const ok = commit(d => { if (isNew) d[col].push(v); else { const i = d[col].findIndex(r => r.id === v.id); if (i >= 0) d[col][i] = v; } }, `${LABEL[col][0].toUpperCase() + LABEL[col].slice(1)} ${isNew ? 'cadastrado' : 'atualizado'}.`);
        if (ok) { if (back) back(); else if (col === 'obras' && isNew) openObra(v.id); else closeDrawer(); }
      });
    } });
}
function resizeImage(file) {
  return new Promise((res, rej) => { const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, 1100 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); }; img.src = url; });
}
function openDiario(rec, base, back) {
  if (needObra()) return;
  const isNew = !rec; const v = { equipe: [], fotos: [], climaManha: 'Ensolarado', climaTarde: 'Ensolarado', servicos: '', ocorrencias: '', assinante: '', assinatura: '', ...base };
  if (isNew && !v.assinante) v.assinante = obraById(v.obraId)?.responsavel || '';
  let fotos = v.fotos.map(f => ({ ...f })), sigData = v.assinatura, drawn = false;
  const crewHtml = oid => { const ms = db.equipe.filter(m => m.obraId === oid); return ms.length ? `<div class="check-grid">${ms.map(m => `<label class="check"><input type="checkbox" name="equipe" value="${esc(m.id)}" ${(isNew || v.equipe.includes(m.id)) && (!isNew || db.presencas.some(p => p.membroId === m.id && p.data === v.data) || !db.presencas.some(p => p.obraId === oid && p.data === v.data)) ? 'checked' : ''}><span>${esc(m.nome)}<br><small class="muted">${esc(m.funcao)}</small></span></label>`).join('')}</div>` : '<p class="muted">Nenhum profissional cadastrado nesta obra. Cadastre em Equipe.</p>'; };
  const sel = (k, lab) => `<label class="field" for="f-${k}"><span>${lab} *</span><select id="f-${k}" name="${k}">${CLIMA.map(c => `<option ${c === v[k] ? 'selected' : ''}>${c}</option>`).join('')}</select></label>`;
  drawer(isNew ? 'Registrar <span class="hl">diário</span>' : 'Editar diário', `<form class="form-grid" novalidate>
    <label class="field full" for="f-obraId"><span>Obra *</span><select id="f-obraId" name="obraId">${db.obras.map(o => `<option value="${esc(o.id)}" ${o.id === v.obraId ? 'selected' : ''}>${esc(o.nome)}</option>`).join('')}</select></label>
    <label class="field full" for="f-data"><span>Data *</span><input id="f-data" type="date" name="data" value="${esc(v.data)}" required><small class="err-msg" hidden></small></label>
    ${sel('climaManha', 'Clima: manhã')}${sel('climaTarde', 'Clima: tarde')}
    <div class="field full"><span>Equipe presente</span><div id="crew">${crewHtml(v.obraId)}</div></div>
    <label class="field full" for="f-servicos"><span>Serviços executados *</span><textarea id="f-servicos" name="servicos" maxlength="4000" placeholder="Ex.: reboco da fachada norte, concretagem da laje do 2º pavimento">${esc(v.servicos)}</textarea><small class="err-msg" hidden></small></label>
    <label class="field full" for="f-ocorrencias"><span>Ocorrências</span><textarea id="f-ocorrencias" name="ocorrencias" maxlength="4000" placeholder="Atrasos, acidentes, visitas, entregas, chuva">${esc(v.ocorrencias)}</textarea></label>
    <div class="field full"><span>Fotos com legenda (até 6)</span><div class="photos" id="photo-list"></div><label class="btn outline" style="margin-top:6px;width:max-content">${icon('camera')}Adicionar fotos<input type="file" accept="image/*" multiple hidden id="photo-input"></label></div>
    <label class="field full" for="f-assinante"><span>Responsável que assina *</span><input id="f-assinante" name="assinante" value="${esc(v.assinante)}" maxlength="120"><small class="err-msg" hidden></small></label>
    <div class="field full"><span>Assinatura *</span><canvas class="sig-pad" id="sig" aria-label="Área para assinar com o dedo ou mouse"></canvas><div class="row" style="justify-content:space-between"><small class="muted small">Assine com o dedo ou o mouse.</small><button type="button" class="btn ghost sm" id="sig-clear">Limpar assinatura</button></div><small class="err-msg" hidden id="sig-err"></small></div>
    <div class="form-acts full"><button type="button" class="btn outline" ${act(back || closeDrawer)}>Cancelar</button><button type="submit" class="btn primary">${icon('check')}Salvar diário</button></div></form>`, { kicker: 'Diário de obra (RDO)',
    mount: p => {
      const form = $('form', p), list = $('#photo-list', p);
      const drawPhotos = () => { list.innerHTML = fotos.map((f, i) => `<div class="photo"><img src="${esc(f.url)}" alt="${esc(f.legenda || 'Foto do canteiro')}"><input aria-label="Legenda da foto ${i + 1}" data-i="${i}" value="${esc(f.legenda)}" placeholder="Legenda" maxlength="160"><button type="button" class="btn ghost sm" data-rm="${i}" style="width:100%">Remover</button></div>`).join(''); };
      drawPhotos();
      list.addEventListener('input', e => { if (e.target.dataset.i) fotos[+e.target.dataset.i].legenda = e.target.value; });
      list.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { fotos.splice(+b.dataset.rm, 1); drawPhotos(); } });
      $('#photo-input', p).addEventListener('change', async e => { for (const f of [...e.target.files].slice(0, 6 - fotos.length)) { if (!f.type.startsWith('image/')) continue; try { fotos.push({ url: await resizeImage(f), legenda: '' }); } catch (err) { toast('Não foi possível ler uma das fotos.', false, true); } } e.target.value = ''; drawPhotos(); });
      $('#f-obraId', p).addEventListener('change', e => { $('#crew', p).innerHTML = crewHtml(e.target.value); const o = obraById(e.target.value); if (o && isNew) $('#f-assinante', p).value = o.responsavel; });
      const c = $('#sig', p), ctx = c.getContext('2d');
      const setup = () => { const r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; c.width = r.width * dpr; c.height = r.height * dpr; ctx.scale(dpr, dpr); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.strokeStyle = '#04132B'; if (sigData) { const im = new Image(); im.onload = () => ctx.drawImage(im, 0, 0, r.width, r.height); im.src = sigData; } };
      requestAnimationFrame(setup);
      let down = false; const pos = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      c.addEventListener('pointerdown', e => { down = true; drawn = true; c.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...pos(e)); });
      c.addEventListener('pointermove', e => { if (!down) return; ctx.lineTo(...pos(e)); ctx.stroke(); });
      c.addEventListener('pointerup', () => { down = false; });
      $('#sig-clear', p).addEventListener('click', () => { ctx.clearRect(0, 0, c.width, c.height); sigData = ''; drawn = false; });
      form.addEventListener('submit', e => {
        e.preventDefault(); $$('.err-msg', form).forEach(m => m.hidden = true); $$('.field.err', form).forEach(f => f.classList.remove('err'));
        const fd = new FormData(form), x = { ...v, obraId: fd.get('obraId'), data: fd.get('data'), climaManha: fd.get('climaManha'), climaTarde: fd.get('climaTarde'), equipe: fd.getAll('equipe'), servicos: String(fd.get('servicos')).trim(), ocorrencias: String(fd.get('ocorrencias')).trim(), assinante: String(fd.get('assinante')).trim(), fotos: fotos.map(f => ({ url: f.url, legenda: (f.legenda || '').trim() })) };
        let bad = false;
        if (!isDate(x.data)) { setErr(form, 'data', 'Informe a data.'); bad = true; }
        if (!x.servicos) { setErr(form, 'servicos', 'Descreva os serviços executados.'); bad = true; }
        if (!x.assinante) { setErr(form, 'assinante', 'Informe quem assina.'); bad = true; }
        if (drawn) x.assinatura = c.toDataURL('image/png'); else x.assinatura = sigData;
        if (!x.assinatura && isNew) { const m = $('#sig-err', p); m.hidden = false; m.textContent = 'Assine o diário para concluir.'; bad = true; }
        if (bad) { $('.field.err input,.field.err textarea', form)?.focus(); return; }
        if (isNew) { x.id = uid(); x.ex = false; }
        const ok = commit(d => {
          if (isNew) d.diarios.push(x); else { const i = d.diarios.findIndex(r => r.id === x.id); d.diarios[i] = x; }
          x.equipe.forEach(mid => { if (!d.presencas.some(pr => pr.membroId === mid && pr.data === x.data)) d.presencas.push({ id: uid(), obraId: x.obraId, membroId: mid, data: x.data, horas: 8, ex: false }); });
        }, isNew ? 'Diário registrado. A presença da equipe também foi lançada.' : 'Diário atualizado.');
        if (ok) { back ? back() : openDiarioView(x.id); }
      });
    } });
}

/* ---------- Detail panels ---------- */
function obraImg(o, cls = 'hero-img') { return o.img ? `<img class="${cls}" src="${esc(o.img)}" alt="Foto da obra ${esc(o.nome)}" loading="lazy" width="1100" height="733">` : ''; }
function openObra(id, tab = 'resumo') {
  const o = obraById(id); if (!o) return closeDrawer();
  const m = metrics(o), back = () => openObra(id, tab);
  const tabs = [['resumo', 'Resumo'], ['cronograma', 'Cronograma'], ['diario', 'Diário'], ['custos', 'Custos'], ['materiais', 'Materiais'], ['equipe', 'Equipe'], ['documentos', 'Documentos']];
  const sub = col => db[col].filter(r => r.obraId === id);
  const add = (col, label) => `<div class="row" style="justify-content:flex-end;margin-bottom:12px"><button type="button" class="btn outline sm" ${act(() => openForm(col, null, { obraId: id }, back))}>${icon('plus')}${label}</button></div>`;
  let body = '';
  if (tab === 'resumo') {
    body = `${obraImg(o)}<div class="info-grid">${[['Cliente', o.cliente], ['Tipo', o.tipo], ['Endereço', o.endereco], ['Área', numf(o.area, 2) + ' m²'], ['Início', fdate(o.inicio)], ['Término previsto', fdate(o.fim)], ['Valor contratado', brl(o.contrato)], ['Responsável técnico', o.responsavel]].map(([k, val]) => `<div><p class="label">${k}</p><p class="v">${esc(val)}</p></div>`).join('')}</div>
    <div class="stat-grid"><div class="card stat"><p class="label">Avanço físico</p><p class="v">${pct(m.fisico)}</p>${bar(m.fisico)}<p class="muted small">Previsto hoje: ${pct(m.previsto)}</p></div><div class="card stat"><p class="label">Avanço financeiro</p><p class="v">${pct(m.financeiro)}</p>${bar(m.financeiro, 'cyan')}<p class="muted small">${brl(m.gasto)} gastos</p></div><div class="card stat"><p class="label">Prazo restante</p><p class="v ${m.prazo < 0 ? 'txt-bad' : ''}">${m.prazo < 0 ? 'Vencido' : plural(m.prazo, 'dia', 'dias')}</p></div><div class="card stat"><p class="label">Orçamento usado</p><p class="v ${m.usoOrc > 100 ? 'txt-bad' : m.usoOrc >= 90 ? 'txt-warn' : ''}">${pct(m.usoOrc)}</p><p class="muted small">de ${brl(m.orcado)}</p></div></div>
    <h3 style="margin:22px 0 10px">Alertas da obra</h3>${alertsHtml(alertsFor([o]), 'Nenhum alerta para esta obra.')}
    <div class="row" style="margin-top:20px"><button type="button" class="btn outline" ${act(() => openForm('obras', o, {}, back))}>${icon('edit')}Editar obra</button><button type="button" class="btn outline" ${act(() => askDelete('obras', o))}>${icon('trash')}Excluir obra</button></div>`;
  } else if (tab === 'cronograma') body = add('tarefas', 'Nova tarefa') + table([{ h: 'Tarefa', f: t => `<span class="cell-title">${esc(t.nome)}</span><br><span class="cell-sub">${esc(t.etapa)}</span>` }, { h: 'Período', f: t => `${fdate(t.inicio)} a ${fdate(t.fim)}` }, { h: 'Concluído', n: 1, f: t => pct(t.progresso) }, { h: 'Situação', f: t => pill(...taskState(t)) }, ACTS('tarefas', back)], sub('tarefas').sort((a, b) => a.inicio.localeCompare(b.inicio)), null, empty('Nenhuma tarefa nesta obra. Cadastre a primeira etapa do cronograma.'));
  else if (tab === 'diario') body = `<div class="row" style="justify-content:flex-end;margin-bottom:12px"><button type="button" class="btn outline sm" ${act(() => openDiario(null, { obraId: id, data: TODAY }, back))}>${icon('plus')}Registrar diário</button></div>` + table([{ h: 'Data', f: r => fdate(r.data) }, { h: 'Clima', f: r => `${esc(r.climaManha)} / ${esc(r.climaTarde)}` }, { h: 'Serviços', f: r => esc(r.servicos.slice(0, 90)) + (r.servicos.length > 90 ? '...' : '') }], sub('diarios').sort((a, b) => b.data.localeCompare(a.data)), r => openDiarioView(r.id, back), empty('Nenhum diário nesta obra. Registre o primeiro.'));
  else if (tab === 'custos') body = add('custos', 'Lançar custo') + table([{ h: 'Data', f: r => fdate(r.data) }, { h: 'Descrição', f: r => esc(r.descricao) }, { h: 'Valor', n: 1, f: r => brl(r.valor) }, ACTS('custos', back)], sub('custos').sort((a, b) => b.data.localeCompare(a.data)), null, empty('Nenhum custo lançado nesta obra.'), ['Total', '', brl(m.gasto), '']);
  else if (tab === 'materiais') body = add('materiais', 'Novo material') + table([{ h: 'Material', f: r => esc(r.nome) }, { h: 'Estoque', n: 1, f: r => `<span class="${num(r.estoque) < num(r.minimo) ? 'txt-bad' : ''}">${numf(r.estoque, 2)} ${esc(r.unidade)}</span>` }, { h: 'Situação', f: r => pill(r.status, r.status === 'Entregue' ? 'ok' : 'info') }, ACTS('materiais', back)], sub('materiais'), null, empty('Nenhum material cadastrado nesta obra.'));
  else if (tab === 'equipe') body = add('equipe', 'Novo profissional') + table([{ h: 'Nome', f: r => `<span class="cell-title">${esc(r.nome)}</span><br><span class="cell-sub">${esc(r.funcao)} · ${esc(r.vinculo)}</span>` }, { h: 'Diária', n: 1, f: r => brl(r.diaria) }, { h: 'Horas', n: 1, f: r => numf(labor(null, db.presencas.filter(p => p.membroId === r.id)).horas, 1) + ' h' }, ACTS('equipe', back)], sub('equipe'), null, empty('Nenhum profissional nesta obra.'));
  else body = add('documentos', 'Novo documento') + table([{ h: 'Documento', f: r => `<span class="cell-title">${esc(r.nome)}</span><br><span class="cell-sub">${esc(r.tipo)}</span>` }, { h: 'Vencimento', f: r => fdate(r.vencimento) }, { h: 'Situação', f: r => pill(...docState(r)) }, ACTS('documentos', back)], sub('documentos'), null, empty('Nenhum documento nesta obra.'));
  drawer(esc(o.nome), `<div class="row" style="margin-bottom:14px">${statusPill(m.status)}<span class="muted small">${esc(o.tipo)} · ${esc(o.responsavel)}</span></div><div class="tabs" role="tablist" aria-label="Seções da obra">${tabs.map(([k, l]) => `<button type="button" class="tab" role="tab" aria-selected="${k === tab}" ${act(() => openObra(id, k))}>${l}</button>`).join('')}</div><div role="tabpanel">${body}</div>`, { kicker: 'Página da obra', refresh: () => obraById(id) ? openObra(id, tab) : closeDrawer(), keepFocus: $('#drawer').classList.contains('open') });
}
function diarioDoc(r) {
  const o = obraById(r.obraId) || {};
  return `<div class="info-grid"><div><p class="label">Obra</p><p class="v">${esc(o.nome)}</p></div><div><p class="label">Data</p><p class="v">${fdate(r.data)}</p></div><div><p class="label">Clima manhã</p><p class="v">${esc(r.climaManha)}</p></div><div><p class="label">Clima tarde</p><p class="v">${esc(r.climaTarde)}</p></div></div>
  <div class="p-block"><p class="label">Equipe presente (${r.equipe.length})</p><ul class="diamonds" style="margin-top:8px">${r.equipe.map(id => { const m = db.equipe.find(x => x.id === id); return `<li>${esc(m ? m.nome + ', ' + m.funcao : 'Profissional removido')}</li>`; }).join('') || '<li>Nenhum profissional marcado</li>'}</ul></div>
  <div class="p-block" style="margin-top:16px"><p class="label">Serviços executados</p><p style="margin-top:6px;white-space:pre-wrap">${esc(r.servicos)}</p></div>
  <div class="p-block" style="margin-top:16px"><p class="label">Ocorrências</p><p style="margin-top:6px;white-space:pre-wrap">${esc(r.ocorrencias || 'Sem ocorrências.')}</p></div>
  ${r.fotos.length ? `<div class="p-block" style="margin-top:16px"><p class="label">Fotos</p><div class="photos" style="margin-top:8px">${r.fotos.map(f => `<figure class="photo" style="margin:0"><img src="${esc(f.url)}" alt="${esc(f.legenda || 'Foto do canteiro')}"><figcaption class="cap">${esc(f.legenda || 'Sem legenda')}</figcaption></figure>`).join('')}</div></div>` : ''}
  <div class="p-block" style="margin-top:20px"><p class="label">Assinatura do responsável</p>${r.assinatura ? `<img class="sig-img" src="${esc(r.assinatura)}" alt="Assinatura de ${esc(r.assinante)}">` : ''}<p style="margin-top:6px">${esc(r.assinante)}</p></div>`;
}
function openDiarioView(id, back) {
  const r = db.diarios.find(x => x.id === id); if (!r) return closeDrawer();
  drawer(`Diário de <span class="hl">${fdate(r.data)}</span>`, diarioDoc(r) + `<div class="row" style="margin-top:22px"><button type="button" class="btn primary" ${act(() => printDiario(r))}>${icon('printer')}Imprimir ou salvar PDF</button><button type="button" class="btn outline" ${act(() => openDiario(r, { ...r }, () => openDiarioView(id, back)))}>${icon('edit')}Editar</button><button type="button" class="btn outline" ${act(() => askDelete('diarios', r, back))}>${icon('trash')}Excluir</button>${back ? `<button type="button" class="btn ghost" ${act(back)}>Voltar à obra</button>` : ''}</div>`, { kicker: obraName(r.obraId), refresh: () => db.diarios.some(x => x.id === id) ? openDiarioView(id, back) : (back ? back() : closeDrawer()), keepFocus: false });
}
function printDiario(r) {
  const o = obraById(r.obraId) || {};
  $('#print-area').innerHTML = `<p class="kicker">Relatório diário de obra (RDO)</p><h1>${esc(o.nome)}</h1><p class="muted">${esc(o.endereco)} · Cliente: ${esc(o.cliente)} · Responsável técnico: ${esc(o.responsavel)}</p>${diarioDoc(r)}<p class="muted small" style="margin-top:24px">Emitido pelo ObraFácil em ${fdate(TODAY)}.</p>`;
  document.body.classList.add('printing'); setTimeout(() => window.print(), 50);
}
window.addEventListener('afterprint', () => document.body.classList.remove('printing'));

/* ---------- Views ---------- */
const VIEWS = {
  painel: { label: 'Painel geral', short: 'Painel', ic: 'dashboard', k: 'Visão do dia · ' + fdate(TODAY), t: ['Painel', 'geral'], sub: 'Situação de cada obra em um só lugar: prazo, custo e o que precisa de atenção hoje.', cta: ['Registrar diário', () => openForm('diarios')] },
  obras: { label: 'Obras', short: 'Obras', ic: 'building', k: 'Carteira de obras', t: ['Suas', 'obras'], sub: 'Cadastro completo de cada obra, com página própria e abas.', cta: ['Nova obra', () => openForm('obras')] },
  cronograma: { label: 'Cronograma', short: 'Prazos', ic: 'calendar', k: 'Planejamento', t: ['Cronograma', 'das obras'], sub: 'Etapas e tarefas com responsável e avanço. Atrasos são marcados automaticamente.', cta: ['Nova tarefa', () => openForm('tarefas')] },
  diario: { label: 'Diário de obra', short: 'Diário', ic: 'notebook', k: 'RDO', t: ['Diário de', 'obra'], sub: 'O que aconteceu no canteiro, com clima, equipe, fotos e assinatura.', cta: ['Registrar diário', () => openForm('diarios')] },
  orcamento: { label: 'Orçamento e medições', short: 'Orçamento', ic: 'wallet', k: 'Custos', t: ['Orçamento e', 'medições'], sub: 'Previsto x realizado por etapa, medições por período e curva de gastos.', cta: ['Lançar custo', () => openForm('custos')] },
  materiais: { label: 'Compras e materiais', short: 'Materiais', ic: 'package', k: 'Suprimentos', t: ['Compras e', 'materiais'], sub: 'Solicitações, pedidos, entregas e estoque no canteiro com alerta de mínimo.', cta: ['Novo material', () => openForm('materiais')] },
  equipe: { label: 'Equipe', short: 'Equipe', ic: 'users', k: 'Pessoas', t: ['Equipe', 'em campo'], sub: 'Funcionários e terceiros, diárias, presença e horas por obra.', cta: ['Registrar presença', () => openPresenca()] },
  documentos: { label: 'Documentos', short: 'Documentos', ic: 'file', k: 'Regularidade', t: ['Documentos', 'da obra'], sub: 'Projetos, alvarás, ARTs e contratos com vencimento e alerta.', cta: ['Novo documento', () => openForm('documentos')] },
  relatorios: { label: 'Relatórios', short: 'Relatórios', ic: 'chart', k: 'Análise', t: ['Relatórios', 'gerenciais'], sub: 'Avanço por obra, custo por etapa e produtividade. Exporte em CSV ou imprima.', cta: ['Imprimir relatório', () => window.print(), 'printer'] },
  dados: { label: 'Backup e dados', short: 'Dados', ic: 'database', k: 'Segurança dos dados', t: ['Backup e', 'dados'], sub: 'Os dados ficam salvos neste navegador. Faça backup semanal em arquivo.', cta: ['Baixar backup', () => doBackup(), 'download'] }
};
const MOBILE = ['painel', 'obras', 'cronograma', 'diario'];
let view = 'painel', cronoMode = ui.crono || 'lista';
function alertsHtml(list, none) {
  if (!list.length) return `<div class="empty" style="padding:24px">${icon('check')}<p>${esc(none)}</p></div>`;
  return `<ul class="alert-list">${list.map(a => `<li><button type="button" class="alert-item ${a.k}" ${act(() => { F.obra = a.go[1]; go(a.go[0]); })}><span class="dot"></span><span><strong>${esc(a.t)}</strong><span>${esc(a.s)}</span></span></button></li>`).join('')}</ul>`;
}
function obraCard(o) {
  const m = metrics(o);
  return `<article class="card obra-card clickable" ${act(() => openObra(o.id))} tabindex="0" aria-label="Abrir ${esc(o.nome)}">
    <div class="obra-img">${o.img ? obraImg(o, '') : `<div class="noimg">${icon('building')}</div>`}<span class="pill-wrap">${statusPill(m.status).replace('class="pill', 'class="pill')}</span></div>
    <div class="obra-body"><div><p class="kicker">${esc(o.tipo)} · ${numf(o.area, 2)} m²</p><h3 style="margin-top:6px">${esc(o.nome)}</h3><p class="muted small" style="margin-top:4px">${esc(o.cliente)}</p></div>
    <div class="stat-grid"><div class="stat"><p class="label">Físico</p><p class="v">${pct(m.fisico)}</p>${bar(m.fisico)}</div><div class="stat"><p class="label">Financeiro</p><p class="v">${pct(m.financeiro)}</p>${bar(m.financeiro, 'cyan')}</div></div>
    <div class="meta-row"><span>Prazo restante <strong class="${m.prazo < 0 ? 'txt-bad' : ''}">${m.prazo < 0 ? 'vencido há ' + plural(-m.prazo, 'dia', 'dias') : plural(m.prazo, 'dia', 'dias')}</strong></span><span>Término <strong>${fdate(o.fim)}</strong></span></div>
    <div class="meta-row"><span>Gasto <strong>${brl(m.gasto)}</strong></span><span>Contrato <strong>${brl(o.contrato)}</strong></span></div>
    <div class="today-line">${m.diarioHoje ? icon('check') + '<span>Diário de hoje registrado</span>' : icon('notebook') + '<span class="txt-warn">Diário de hoje pendente</span>'}</div></div></article>`;
}
function vPainel() {
  if (!db.obras.length) return `<div class="section"><div class="inner">${empty('Nenhuma obra cadastrada. Cadastre a primeira para acompanhar prazo, custo e equipe.', 'Cadastrar obra', () => openForm('obras'), 'building')}</div></div>`;
  const obs = obrasVis(), ms = obs.map(metrics), al = alertsFor(obs);
  const contr = sum(obs, 'contrato'), gasto = sum(ms, 'gasto'), fis = obs.length ? sum(ms, 'fisico') / obs.length : 0;
  const crit = ms.filter(m => m.status === 'Atrasado').length, att = ms.filter(m => m.status === 'Atenção').length;
  return `<div class="section"><div class="inner kpis">
    <div class="card kpi"><p class="label">Obras ativas</p><p class="value">${obs.length}</p><p class="hint"><span class="txt-bad">${crit} atrasada${crit === 1 ? '' : 's'}</span> · <span class="txt-warn">${att} em atenção</span></p></div>
    <div class="card kpi"><p class="label">Avanço físico médio</p><p class="value">${pct(fis)}</p>${bar(fis)}</div>
    <div class="card kpi"><p class="label">Total contratado</p><p class="value">${brl(contr)}</p></div>
    <div class="card kpi"><p class="label">Total realizado</p><p class="value">${brl(gasto)}</p><p class="hint">${pct(contr ? gasto / contr * 100 : 0)} do contratado</p></div>
    <div class="card kpi"><p class="label">Diários hoje</p><p class="value">${ms.filter(m => m.diarioHoje).length} de ${obs.length}</p></div></div></div>
    <div class="section ice"><div class="inner two-col"><div><div class="section-head"><h2>Obras <span class="hl">em andamento</span></h2><span class="muted small">Toque em uma obra para ver detalhes</span></div>${obs.length ? `<div class="grid">${obs.map(obraCard).join('')}</div>` : empty('Nenhuma obra encontrada com esses filtros. Limpe os filtros para ver todas.')}</div>
    <aside class="card corner" aria-labelledby="alerts-t"><p class="kicker">Hoje</p><h2 id="alerts-t" style="margin-top:6px">Alertas <span class="hl">do dia</span></h2><p class="muted small" style="margin-top:6px">${plural(al.length, 'alerta', 'alertas')} entre tarefas atrasadas, orçamento, materiais e documentos.</p>${alertsHtml(al, 'Nenhum alerta hoje. Tudo dentro do planejado.')}</aside></div></div>`;
}
function vObras() {
  const obs = obrasVis();
  if (!db.obras.length) return `<div class="section"><div class="inner">${empty('Nenhuma obra cadastrada. Cadastre a primeira.', 'Cadastrar obra', () => openForm('obras'), 'building')}</div></div>`;
  return `<div class="section ice"><div class="inner">${table([
    { h: 'Obra', f: o => `<span class="cell-title">${esc(o.nome)}</span><br><span class="cell-sub">${esc(o.cliente)}</span>` }, { h: 'Tipo', f: o => esc(o.tipo) }, { h: 'Área', n: 1, f: o => numf(o.area, 2) + ' m²' },
    { h: 'Período', f: o => `${fdate(o.inicio)} a ${fdate(o.fim)}` }, { h: 'Contrato', n: 1, f: o => brl(o.contrato) }, { h: 'Responsável', f: o => esc(o.responsavel) },
    { h: 'Físico', n: 1, f: o => pct(metrics(o).fisico) }, { h: 'Status', f: o => statusPill(metrics(o).status) }], obs, o => openObra(o.id))}</div></div>`;
}
function vCronograma() {
  const ts = tasksVis(), obs = db.obras.filter(o => ts.some(t => t.obraId === o.id));
  const seg = `<div class="seg" role="group" aria-label="Modo de visualização"><button type="button" aria-pressed="${cronoMode === 'lista'}" ${act(() => { cronoMode = ui.crono = 'lista'; saveUi(); renderView(); })}>Lista</button><button type="button" aria-pressed="${cronoMode === 'gantt'}" ${act(() => { cronoMode = ui.crono = 'gantt'; saveUi(); renderView(); })}>Gantt</button></div>`;
  const late = ts.filter(t => taskState(t)[0] === 'Atrasada').length;
  let html = `<div class="section"><div class="inner section-head"><p class="muted">${plural(ts.length, 'tarefa', 'tarefas')} · <span class="${late ? 'txt-bad' : ''}">${plural(late, 'atrasada', 'atrasadas')}</span></p>${seg}</div></div><div class="section ice" style="padding-top:0"><div class="inner stack">`;
  if (!ts.length) return html + empty('Nenhuma tarefa encontrada. Cadastre a primeira etapa do cronograma.', 'Nova tarefa', () => openForm('tarefas'), 'calendar') + '</div></div>';
  obs.forEach(o => {
    const list = ts.filter(t => t.obraId === o.id).sort((a, b) => a.inicio.localeCompare(b.inicio)), m = metrics(o);
    html += `<section class="card"><div class="section-head"><div><p class="kicker">${esc(o.tipo)}</p><h3 style="margin-top:4px">${esc(o.nome)}</h3></div><div class="row">${statusPill(m.status)}<span class="muted small">Físico ${pct(m.fisico)} · previsto ${pct(m.previsto)}</span></div></div>`;
    if (cronoMode === 'lista') html += table([{ h: 'Tarefa', f: t => `<span class="cell-title">${esc(t.nome)}</span><br><span class="cell-sub">${esc(t.etapa)}</span>` }, { h: 'Início', f: t => fdate(t.inicio) }, { h: 'Fim', f: t => fdate(t.fim) }, { h: 'Responsável', f: t => esc(t.responsavel) }, { h: '% concluído', f: t => `<div style="min-width:110px">${pct(t.progresso)}${bar(t.progresso, taskState(t)[1] === 'bad' ? 'bad' : taskState(t)[1] === 'ok' ? 'ok' : '')}</div>` }, { h: 'Situação', f: t => pill(...taskState(t)) }, ACTS('tarefas')], list, t => openForm('tarefas', t));
    else {
      const min = list.reduce((a, t) => t.inicio < a ? t.inicio : a, list[0].inicio), max = list.reduce((a, t) => t.fim > a ? t.fim : a, list[0].fim), span = Math.max(1, diff(min, max) + 1);
      const tp = clamp(diff(min, TODAY) / span * 100, 0, 100), showT = TODAY >= min && TODAY <= max;
      html += `<div class="gantt"><div class="g-scale"><span></span><div><span>${fdate(min)}</span><span>${showT ? 'Linha ciano: hoje' : ''}</span><span>${fdate(max)}</span></div></div>${list.map(t => { const st = taskState(t)[0]; const l = diff(min, t.inicio) / span * 100, w = dur(t) / span * 100;
        return `<div class="g-row clickable" ${act(() => openForm('tarefas', t))} tabindex="0" role="button" aria-label="${esc(t.nome)}, ${fdate(t.inicio)} a ${fdate(t.fim)}, ${pct(t.progresso)}, ${st}" style="cursor:pointer"><div class="g-label"><p class="cell-title">${esc(t.nome)}</p><p class="cell-sub">${esc(t.responsavel)} · ${pct(t.progresso)} · <span class="${st === 'Atrasada' ? 'txt-bad' : ''}">${st}</span></p></div><div class="g-track"><div class="g-bar ${st === 'Atrasada' ? 'late' : st === 'Concluída' ? 'done' : ''}" style="left:${l}%;width:${w}%"><i style="width:${clamp(num(t.progresso), 0, 100)}%"></i></div>${showT ? `<span class="g-today" style="left:${tp}%"></span>` : ''}</div></div>`; }).join('')}</div>`;
    }
    html += '</section>';
  });
  return html + '</div></div>';
}
function vDiario() {
  const obs = obrasVis(), list = rowsOf('diarios', 'data', r => r.equipe.map(memberName).join(' ')).sort((a, b) => b.data.localeCompare(a.data));
  const pend = obs.filter(o => !db.diarios.some(d => d.obraId === o.id && d.data === TODAY));
  const hoje = db.diarios.filter(d => d.data === TODAY && obs.some(o => o.id === d.obraId));
  return `<div class="section"><div class="inner"><div class="section-head"><h2>Hoje, <span class="hl">${fdate(TODAY)}</span></h2><span class="muted small">${hoje.length} de ${obs.length} obras com diário</span></div>
    ${!obs.length ? empty('Nenhuma obra para registrar diário. Cadastre uma obra primeiro.', 'Cadastrar obra', () => openForm('obras'), 'building') : `<div class="grid">${hoje.map(d => `<article class="card clickable" ${act(() => openDiarioView(d.id))} tabindex="0"><p class="kicker">${esc(obraName(d.obraId))}</p><p style="margin-top:8px">${esc(d.servicos.slice(0, 140))}${d.servicos.length > 140 ? '...' : ''}</p><p class="muted small" style="margin-top:10px">${esc(d.climaManha)} / ${esc(d.climaTarde)} · ${plural(d.equipe.length, 'pessoa', 'pessoas')} · ${plural(d.fotos.length, 'foto', 'fotos')}</p></article>`).join('')}${pend.map(o => `<div class="empty" style="padding:24px">${icon('notebook')}<p><strong>${esc(o.nome)}</strong><br>Nenhum diário hoje. Registre o primeiro.</p><button type="button" class="btn outline sm" ${act(() => openDiario(null, { obraId: o.id, data: TODAY }))}>${icon('plus')}Registrar para esta obra</button></div>`).join('')}</div>`}</div></div>
    <div class="section ice"><div class="inner"><div class="section-head"><h2>Histórico</h2><span class="muted small">${plural(list.length, 'registro', 'registros')}</span></div>${table([{ h: 'Data', f: r => `<span class="cell-title">${fdate(r.data)}</span>` }, { h: 'Obra', f: r => esc(obraName(r.obraId)) }, { h: 'Clima', f: r => `${esc(r.climaManha)} / ${esc(r.climaTarde)}` }, { h: 'Equipe', n: 1, f: r => r.equipe.length }, { h: 'Serviços', f: r => esc(r.servicos.slice(0, 80)) + (r.servicos.length > 80 ? '...' : '') }, { h: 'Fotos', n: 1, f: r => r.fotos.length }], list, r => openDiarioView(r.id), empty('Nenhum diário encontrado no período. Registre o primeiro.', 'Registrar diário', () => openForm('diarios'), 'notebook'))}</div></div>`;
}
function curveSvg(o) {
  const ts = db.tarefas.filter(t => t.obraId === o.id), cs = db.custos.filter(c => c.obraId === o.id);
  const start = o.inicio, end = o.fim, span = Math.max(1, diff(start, end)), pts = 12;
  const dates = Array.from({ length: pts + 1 }, (_, i) => addDays(start, Math.round(span * i / pts)));
  const planned = dt => sum(ts, t => num(t.orcado) * clamp((diff(t.inicio, dt) + 1) / dur(t), 0, 1));
  const actual = dt => sum(cs.filter(c => c.data <= dt), 'valor');
  const maxV = Math.max(1, planned(end), actual(end), num(o.contrato) * 0);
  const W = 600, H = 220, x = dt => clamp(diff(start, dt) / span, 0, 1) * W, y = v => H - 10 - v / maxV * (H - 24);
  const pl = dates.map(d => `${x(d).toFixed(1)},${y(planned(d)).toFixed(1)}`).join(' ');
  const ad = dates.filter(d => d <= TODAY).concat(TODAY >= start && TODAY <= end ? [TODAY] : []);
  const al = ad.map(d => `${x(d).toFixed(1)},${y(actual(d)).toFixed(1)}`).join(' ');
  const grid = [0.25, 0.5, 0.75, 1].map(f => `<line x1="0" x2="${W}" y1="${y(maxV * f)}" y2="${y(maxV * f)}" stroke="#E4E8EC" stroke-width="1"/>`).join('');
  return `<div class="curve"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Curva de gastos: previsto ${brl(planned(TODAY < end ? TODAY : end))} e realizado ${brl(actual(TODAY))} até hoje">${grid}<polyline points="${pl}" fill="none" stroke="#47C7EB" stroke-width="2.5" stroke-dasharray="6 5"/><polyline points="${al}" fill="none" stroke="#0F61FF" stroke-width="3"/>${TODAY >= start && TODAY <= end ? `<line x1="${x(TODAY)}" x2="${x(TODAY)}" y1="0" y2="${H}" stroke="#04132B" stroke-opacity=".25" stroke-dasharray="3 4"/>` : ''}</svg>
  <div class="legend"><span><i style="background:#47C7EB"></i>Previsto acumulado</span><span><i style="background:#0F61FF"></i>Realizado acumulado</span><span>${fdate(start)} a ${fdate(end)} · máximo ${brl(maxV)}</span></div></div>`;
}
function vOrcamento() {
  const obs = obrasVis();
  if (!obs.length) return `<div class="section"><div class="inner">${empty('Nenhuma obra encontrada. Cadastre uma obra ou limpe os filtros.', 'Cadastrar obra', () => openForm('obras'), 'wallet')}</div></div>`;
  const custos = rowsOf('custos', 'data', r => obraById(r.obraId) ? (db.tarefas.find(t => t.id === r.tarefaId)?.etapa || '') : '').sort((a, b) => b.data.localeCompare(a.data));
  const meds = rowsOf('medicoes', 'fim').sort((a, b) => b.fim.localeCompare(a.fim));
  return `<div class="section"><div class="inner stack">${obs.map(o => { const m = metrics(o), rows = stageRows(o);
    return `<section class="card"><div class="section-head"><div><p class="kicker">${esc(o.tipo)}</p><h3 style="margin-top:4px">${esc(o.nome)}</h3></div>${statusPill(m.status)}</div>
    <div class="kpis" style="margin-bottom:18px">${[['Orçado', brl(m.orcado)], ['Realizado', brl(m.gasto)], ['Saldo', `<span class="${m.orcado - m.gasto < 0 ? 'txt-bad' : ''}">${brl(m.orcado - m.gasto)}</span>`], ['Uso do orçamento', `<span class="${m.usoOrc > 100 ? 'txt-bad' : m.usoOrc >= 90 ? 'txt-warn' : ''}">${pct(m.usoOrc)}</span>`], ['Medido', brl(m.medido)]].map(([k, v]) => `<div><p class="label">${k}</p><p class="value" style="font-size:22px;font-weight:800;color:var(--navy)">${v}</p></div>`).join('')}</div>
    <div class="two-col" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)"><div>${table([{ h: 'Etapa', f: r => esc(r.etapa) }, { h: 'Previsto', n: 1, f: r => brl(r.previsto) }, { h: 'Realizado', n: 1, f: r => brl(r.realizado) }, { h: '%', n: 1, f: r => { const p = r.previsto ? r.realizado / r.previsto * 100 : 0; return `<span class="${p > 100 ? 'txt-bad' : p >= 90 ? 'txt-warn' : ''}">${r.previsto ? pct(p) : 'Sem previsão'}</span>`; } }], rows, null, empty('Cadastre tarefas com valor orçado para ver o orçamento por etapa.'), ['Total', brl(m.orcado), brl(m.gasto), pct(m.usoOrc)])}</div><div><p class="label" style="margin-bottom:8px">Curva de gastos</p>${curveSvg(o)}</div></div></section>`; }).join('')}</div></div>
    <div class="section ice"><div class="inner"><div class="section-head"><h2>Custos <span class="hl">lançados</span></h2><span class="muted small">${plural(custos.length, 'lançamento', 'lançamentos')} · ${brl(sum(custos, 'valor'))} no filtro</span></div>${table([{ h: 'Data', f: r => fdate(r.data) }, { h: 'Obra', f: r => esc(obraName(r.obraId)) }, { h: 'Descrição', f: r => `<span class="cell-title">${esc(r.descricao)}</span><br><span class="cell-sub">${esc(db.tarefas.find(t => t.id === r.tarefaId)?.etapa || 'Sem etapa vinculada')} · ${esc(r.categoria)}</span>` }, { h: 'Valor', n: 1, f: r => brl(r.valor) }, ACTS('custos')], custos, r => openForm('custos', r), empty('Nenhum custo lançado no período. Lance o primeiro.', 'Lançar custo', () => openForm('custos'), 'wallet'))}</div></div>
    <div class="section"><div class="inner"><div class="section-head"><h2>Medições <span class="hl">por período</span></h2><button type="button" class="btn outline" ${act(() => openForm('medicoes'))}>${icon('plus')}Nova medição</button></div>${table([{ h: 'Período', f: r => `${fdate(r.inicio)} a ${fdate(r.fim)}` }, { h: 'Obra', f: r => esc(obraName(r.obraId)) }, { h: 'Descrição', f: r => esc(r.descricao) }, { h: 'Valor medido', n: 1, f: r => brl(r.valor) }, { h: '% do contrato', n: 1, f: r => pct(num(r.valor) / Math.max(1, num(obraById(r.obraId)?.contrato)) * 100) }, ACTS('medicoes')], meds, r => openForm('medicoes', r), empty('Nenhuma medição no período. Registre a primeira medição.'))}</div></div>`;
}
function advanceMaterial(r) {
  if (r.status === 'Solicitado') commit(d => { d.materiais.find(x => x.id === r.id).status = 'Pedido'; }, `Pedido de ${r.nome} registrado.`);
  else if (r.status === 'Pedido') commit(d => { const x = d.materiais.find(y => y.id === r.id); x.status = 'Entregue'; x.estoque = num(x.estoque) + num(x.quantidade); x.entrega = TODAY; }, `Entrega confirmada: ${numf(r.quantidade, 2)} ${r.unidade} somados ao estoque.`);
}
function vMateriais() {
  const list = rowsOf('materiais', null).sort((a, b) => (num(a.estoque) < num(a.minimo) ? 0 : 1) - (num(b.estoque) < num(b.minimo) ? 0 : 1));
  const low = list.filter(m => num(m.estoque) < num(m.minimo)), open = list.filter(m => m.status !== 'Entregue');
  const sup = new Map(); list.forEach(m => { const s = sup.get(m.fornecedor) || { n: m.fornecedor, tel: m.telefone, itens: 0, valor: 0 }; s.itens++; s.valor += num(m.quantidade) * num(m.custoUnit); sup.set(m.fornecedor, s); });
  return `<div class="section"><div class="inner kpis">${[['Itens', list.length], ['Abaixo do mínimo', `<span class="${low.length ? 'txt-bad' : ''}">${low.length}</span>`], ['Compras em aberto', open.length], ['Valor em estoque', brl(sum(list, m => num(m.estoque) * num(m.custoUnit)))]].map(([k, v]) => `<div class="card kpi"><p class="label">${k}</p><p class="value">${v}</p></div>`).join('')}</div></div>
  <div class="section ice"><div class="inner">${table([{ h: 'Material', f: r => `<span class="cell-title">${esc(r.nome)}</span><br><span class="cell-sub">${esc(obraName(r.obraId))}</span>` }, { h: 'Estoque', n: 1, f: r => `<span class="${num(r.estoque) < num(r.minimo) ? 'txt-bad' : ''}">${numf(r.estoque, 2)} ${esc(r.unidade)}</span><br><span class="cell-sub">mínimo ${numf(r.minimo, 2)}</span>` }, { h: 'Situação', f: r => num(r.estoque) < num(r.minimo) ? pill('Estoque baixo', 'bad') : pill(r.status, r.status === 'Entregue' ? 'ok' : 'info') }, { h: 'Compra', f: r => `${numf(r.quantidade, 2)} ${esc(r.unidade)} · ${brl(num(r.quantidade) * num(r.custoUnit))}<br><span class="cell-sub">${r.status === 'Entregue' ? 'Entregue em ' : 'Previsão '}${fdate(r.entrega)}${r.status !== 'Entregue' && r.entrega < TODAY ? ' · <span class="txt-bad">atrasada</span>' : ''}</span>` }, { h: 'Fornecedor', f: r => esc(r.fornecedor) }, { h: 'Ações', acts: 1, f: r => `${r.status !== 'Entregue' ? `<button type="button" class="btn outline sm" ${act(() => advanceMaterial(r))}>${r.status === 'Solicitado' ? 'Marcar pedido' : 'Confirmar entrega'}</button>` : ''}${rowActs('materiais', r)}` }], list, r => openForm('materiais', r), empty('Nenhum material cadastrado. Cadastre o primeiro para controlar o estoque.', 'Novo material', () => openForm('materiais'), 'package'))}</div></div>
  <div class="section"><div class="inner"><h2 style="margin-bottom:14px">Fornecedores</h2>${sup.size ? `<div class="grid">${[...sup.values()].map(s => `<div class="card"><ul class="diamonds"><li><strong>${esc(s.n)}</strong></li><li>${plural(s.itens, 'item', 'itens')} · ${brl(s.valor)} em compras</li>${s.tel ? `<li><a href="tel:${esc(s.tel.replace(/[^\d+]/g, ''))}">${esc(s.tel)}</a></li>` : ''}</ul></div>`).join('')}</div>` : empty('Os fornecedores aparecem aqui quando você cadastra materiais.')}</div></div>`;
}
function openPresenca() {
  if (needObra()) return;
  let oid = defaultObra();
  const crew = () => { const ms = db.equipe.filter(m => m.obraId === oid); return ms.length ? `<div class="check-grid" style="grid-template-columns:1fr">${ms.map(m => `<label class="check"><input type="checkbox" name="m" value="${esc(m.id)}" checked><span>${esc(m.nome)}<br><small class="muted">${esc(m.funcao)}</small></span><input class="hours" type="number" min="0" max="24" step="0.5" value="8" aria-label="Horas de ${esc(m.nome)}" data-h="${esc(m.id)}"></label>`).join('')}</div>` : `<div class="empty" style="padding:20px"><p>Nenhum profissional nesta obra.</p><button type="button" class="btn outline sm" ${act(() => openForm('equipe', null, { obraId: oid }))}>${icon('plus')}Cadastrar profissional</button></div>`; };
  drawer('Registrar <span class="hl">presença</span>', `<form class="form-grid" novalidate><label class="field full" for="p-obra"><span>Obra *</span><select id="p-obra">${db.obras.map(o => `<option value="${esc(o.id)}" ${o.id === oid ? 'selected' : ''}>${esc(o.nome)}</option>`).join('')}</select></label><label class="field full" for="p-data"><span>Data *</span><input id="p-data" type="date" value="${TODAY}" required></label><div class="field full"><span>Quem trabalhou e quantas horas</span><div id="p-crew">${crew()}</div></div><div class="form-acts full"><button type="button" class="btn outline" ${act(closeDrawer)}>Cancelar</button><button type="submit" class="btn primary">${icon('check')}Salvar presença</button></div></form>`, { kicker: 'Equipe',
    mount: p => { $('#p-obra', p).addEventListener('change', e => { oid = e.target.value; $('#p-crew', p).innerHTML = crew(); });
      $('form', p).addEventListener('submit', e => { e.preventDefault(); const data = $('#p-data', p).value; if (!isDate(data)) { toast('Informe uma data válida.', false, true); return; }
        const sel = $$('input[name=m]:checked', p).map(i => ({ id: i.value, h: clamp(num($(`[data-h="${i.value}"]`, p).value), 0, 24) }));
        if (!sel.length) { toast('Marque pelo menos um profissional.', false, true); return; }
        if (commit(d => sel.forEach(s => { const ex = d.presencas.find(x => x.membroId === s.id && x.data === data); if (ex) ex.horas = s.h; else d.presencas.push({ id: uid(), obraId: oid, membroId: s.id, data, horas: s.h, ex: false }); }), `Presença de ${plural(sel.length, 'profissional', 'profissionais')} registrada.`)) closeDrawer(); }); } });
}
function vEquipe() {
  const pres = rowsOf('presencas', 'data', r => memberName(r.membroId)), ids = obraIds();
  const mem = db.equipe.filter(m => ids.has(m.obraId) && (matchQ(m) || pres.some(p => p.membroId === m.id && F.q)));
  const presAll = db.presencas.filter(p => ids.has(p.obraId) && inP(p.data));
  const L = labor(null, presAll);
  return `<div class="section"><div class="inner kpis">${[['Profissionais', mem.length], ['Presentes hoje', new Set(db.presencas.filter(p => p.data === TODAY && ids.has(p.obraId)).map(p => p.membroId)).size], ['Horas no período', numf(L.horas, 1) + ' h'], ['Custo de mão de obra', brl(L.custo)]].map(([k, v]) => `<div class="card kpi"><p class="label">${k}</p><p class="value">${v}</p></div>`).join('')}</div></div>
  <div class="section ice"><div class="inner"><div class="section-head"><h2>Funcionários <span class="hl">e terceiros</span></h2><button type="button" class="btn outline" ${act(() => openForm('equipe'))}>${icon('plus')}Novo profissional</button></div>${table([{ h: 'Nome', f: r => `<span class="cell-title">${esc(r.nome)}</span><br><span class="cell-sub">${esc(r.funcao)}</span>` }, { h: 'Vínculo', f: r => pill(r.vinculo, r.vinculo === 'Terceiro' ? 'neutral' : 'info') }, { h: 'Obra', f: r => esc(obraName(r.obraId)) }, { h: 'Diária', n: 1, f: r => brl(r.diaria) }, { h: 'Dias', n: 1, f: r => labor(null, presAll.filter(p => p.membroId === r.id)).dias }, { h: 'Horas', n: 1, f: r => numf(labor(null, presAll.filter(p => p.membroId === r.id)).horas, 1) + ' h' }, { h: 'Custo', n: 1, f: r => brl(labor(null, presAll.filter(p => p.membroId === r.id)).custo) }, ACTS('equipe')], mem, r => openForm('equipe', r), empty('Nenhum profissional cadastrado. Cadastre a equipe da obra.', 'Novo profissional', () => openForm('equipe'), 'users'))}</div></div>
  <div class="section"><div class="inner"><div class="section-head"><h2>Presenças</h2><span class="muted small">${plural(pres.length, 'registro', 'registros')}</span></div>${table([{ h: 'Data', f: r => fdate(r.data) }, { h: 'Profissional', f: r => esc(memberName(r.membroId)) }, { h: 'Obra', f: r => esc(obraName(r.obraId)) }, { h: 'Horas', n: 1, f: r => numf(r.horas, 1) + ' h' }, ACTS('presencas')], pres.sort((a, b) => b.data.localeCompare(a.data)).slice(0, 200), r => openForm('presencas', r), empty('Nenhuma presença no período. Registre a presença de hoje.', 'Registrar presença', openPresenca, 'users'))}</div></div>`;
}
function vDocumentos() {
  const list = rowsOf('documentos', null).sort((a, b) => a.vencimento.localeCompare(b.vencimento));
  return `<div class="section"><div class="inner kpis">${[['Documentos', list.length], ['Vencidos', `<span class="txt-bad">${list.filter(d => d.vencimento < TODAY).length}</span>`], ['Vencem em 30 dias', `<span class="txt-warn">${list.filter(d => d.vencimento >= TODAY && diff(TODAY, d.vencimento) <= 30).length}</span>`], ['Com arquivo anexo', list.filter(d => d.arquivo).length]].map(([k, v]) => `<div class="card kpi"><p class="label">${k}</p><p class="value">${v}</p></div>`).join('')}</div></div>
  <div class="section ice"><div class="inner">${table([{ h: 'Documento', f: r => `<span class="cell-title">${esc(r.nome)}</span><br><span class="cell-sub">${esc(r.tipo)}</span>` }, { h: 'Obra', f: r => esc(obraName(r.obraId)) }, { h: 'Vencimento', f: r => fdate(r.vencimento) }, { h: 'Situação', f: r => pill(...docState(r)) }, { h: 'Arquivo', f: r => r.arquivo ? `<a class="btn ghost sm" href="${esc(r.arquivo)}" download="${esc(r.arquivoNome || 'documento')}" onclick="event.stopPropagation()">${icon('download')}Baixar</a>` : '<span class="muted">Sem anexo</span>' }, ACTS('documentos')], list, r => openForm('documentos', r), empty('Nenhum documento cadastrado. Cadastre projetos, alvarás, ARTs e contratos.', 'Novo documento', () => openForm('documentos'), 'file'))}</div></div>`;
}
function reportData() {
  const obs = obrasVis(), ids = new Set(obs.map(o => o.id));
  const avanco = obs.map(o => { const m = metrics(o); return { Obra: o.nome, Tipo: o.tipo, Responsável: o.responsavel, 'Físico (%)': Math.round(m.fisico), 'Previsto (%)': Math.round(m.previsto), 'Financeiro (%)': Math.round(m.financeiro), 'Gasto (R$)': money2(m.gasto), 'Contrato (R$)': money2(o.contrato), 'Prazo restante (dias)': m.prazo, Término: fdate(o.fim), Status: m.status }; });
  const etapas = obs.flatMap(o => stageRows(o).map(r => ({ Obra: o.nome, Etapa: r.etapa, 'Previsto (R$)': money2(r.previsto), 'Realizado (R$)': money2(r.realizado), 'Diferença (R$)': money2(r.previsto - r.realizado), 'Uso (%)': r.previsto ? Math.round(r.realizado / r.previsto * 100) : '' })));
  const pres = db.presencas.filter(p => ids.has(p.obraId) && inP(p.data));
  const prod = obs.map(o => { const L = labor(o.id, pres), m = metrics(o); return { Obra: o.nome, 'Dias trabalhados': L.dias, 'Horas': numf(L.horas, 1), 'Custo mão de obra (R$)': money2(L.custo), 'Diários registrados': db.diarios.filter(d => d.obraId === o.id && inP(d.data)).length, 'Físico (%)': Math.round(m.fisico), 'Avanço por 100 h (p.p.)': L.horas ? numf(m.fisico / L.horas * 100, 2) : '0' }; });
  return { avanco, etapas, prod };
}
function vRelatorios() {
  const R = reportData(), csvBtn = (rows, name) => `<button type="button" class="btn outline no-print" ${act(() => { download(csv(rows), `obrafacil-${name}-${TODAY}.csv`, 'text/csv;charset=utf-8'); toast('Arquivo CSV baixado.'); })}>${icon('download')}Exportar CSV</button>`;
  const t = rows => rows.length ? table(Object.keys(rows[0]).map(k => ({ h: k, n: /\(|Dias|Horas|registrados/.test(k), f: r => esc(r[k]) })), rows) : empty('Nenhum dado para os filtros atuais.');
  return `<div class="section"><div class="inner"><div class="section-head"><h2>Avanço <span class="hl">por obra</span></h2>${csvBtn(R.avanco, 'avanco-por-obra')}</div>${t(R.avanco)}</div></div>
  <div class="section ice"><div class="inner"><div class="section-head"><h2>Custo <span class="hl">por etapa</span></h2>${csvBtn(R.etapas, 'custo-por-etapa')}</div>${t(R.etapas)}</div></div>
  <div class="section"><div class="inner"><div class="section-head"><h2><span class="hl">Produtividade</span></h2>${csvBtn(R.prod, 'produtividade')}</div><p class="muted" style="margin-bottom:12px">Horas e custo de mão de obra consideram o período filtrado. Custo = diária x horas / 8, limitado a uma diária por dia.</p>${t(R.prod)}</div></div>`;
}
function doBackup() {
  download(JSON.stringify(db, null, 1), `obrafacil-backup-${TODAY}.json`, 'application/json');
  db.lastBackup = TODAY; persist(db); render(); toast('Backup baixado. Guarde o arquivo em local seguro.');
}
function vDados() {
  let size = 0; try { size = (localStorage.getItem(KEY) || '').length; } catch (e) {}
  const exCount = COLS.reduce((s, c) => s + db[c].filter(r => r.ex).length, 0);
  return `<div class="section"><div class="inner grid">
    <div class="card corner"><p class="kicker">Backup</p><h2 style="margin:6px 0 10px">Cópia de <span class="hl">segurança</span></h2><p class="muted">Último backup: <strong>${db.lastBackup ? fdate(db.lastBackup) : 'nunca feito'}</strong>. O sistema lembra você a cada 7 dias.</p><div class="row" style="margin-top:16px"><button type="button" class="btn outline" ${act(() => $('#restore-input').click())}>${icon('upload')}Restaurar de arquivo</button></div></div>
    <div class="card"><p class="kicker">Exemplos</p><h2 style="margin:6px 0 10px">Dados de exemplo</h2><p class="muted">${exCount ? `${plural(exCount, 'registro de exemplo', 'registros de exemplo')} nas obras residencial, comercial e reforma.` : 'Os exemplos foram removidos.'}</p><div class="row" style="margin-top:16px">${exCount ? `<button type="button" class="btn outline" ${act(() => confirmBox('Limpar exemplos?', 'As 3 obras de exemplo e tudo vinculado a elas serão removidos. Seus próprios cadastros ficam. Você poderá desfazer logo em seguida.', 'Limpar exemplos', () => commit(d => { const keep = new Set(d.obras.filter(o => !o.ex).map(o => o.id)); COLS.forEach(c => d[c] = d[c].filter(r => !r.ex && (c === 'obras' || keep.has(r.obraId)))); d.custos.forEach(c => { if (c.tarefaId && !d.tarefas.some(t => t.id === c.tarefaId)) c.tarefaId = ''; }); d.diarios.forEach(x => x.equipe = x.equipe.filter(id => d.equipe.some(m => m.id === id))); d.presencas = d.presencas.filter(p => d.equipe.some(m => m.id === p.membroId)); }, 'Exemplos removidos.')))}>${icon('trash')}Limpar exemplos</button>` : `<button type="button" class="btn outline" ${act(() => commit(d => { const s = seed(); COLS.forEach(c => s[c].forEach(r => { if (!d[c].some(x => x.id === r.id)) d[c].push(r); })); }, 'Exemplos carregados novamente.'))}>${icon('plus')}Carregar exemplos</button>`}</div></div>
    <div class="card"><p class="kicker">Armazenamento</p><h2 style="margin:6px 0 10px">Neste navegador</h2><ul class="diamonds"><li>Uso aproximado: ${numf(size * 2 / 1024, 0)} KB de cerca de 5.000 KB</li><li>Fotos e anexos ocupam mais espaço. Prefira PDFs leves.</li><li>Outro navegador ou aparelho não vê estes dados sem restaurar o backup.</li></ul></div></div></div>`;
}
const RENDER = { painel: vPainel, obras: vObras, cronograma: vCronograma, diario: vDiario, orcamento: vOrcamento, materiais: vMateriais, equipe: vEquipe, documentos: vDocumentos, relatorios: vRelatorios, dados: vDados };

/* ---------- Shell ---------- */
function go(v) { if (!VIEWS[v]) v = 'painel'; if (location.hash !== '#' + v) location.hash = v; else { view = v; render(); } closeDrawer(); }
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); view = VIEWS[v] ? v : 'painel'; render(); window.scrollTo(0, 0); $('#view').focus({ preventScroll: true }); });
function renderNav() {
  const alertN = alertsFor(db.obras).length;
  $('#side-nav').innerHTML = Object.entries(VIEWS).map(([k, v]) => `<a href="#${k}" class="nav-item ${k === view ? 'active' : ''}" ${k === view ? 'aria-current="page"' : ''} title="${esc(v.label)}">${icon(v.ic)}<span>${esc(v.label)}</span>${k === 'painel' && alertN ? `<b class="count" aria-label="${alertN} alertas">${alertN}</b>` : ''}</a>`).join('');
  $('#bottom-nav').innerHTML = MOBILE.map(k => `<button type="button" class="${k === view ? 'active' : ''}" ${k === view ? 'aria-current="page"' : ''} ${act(() => go(k))}>${icon(VIEWS[k].ic)}<span>${VIEWS[k].short}</span>${k === 'painel' && alertN ? '<i class="badge" aria-hidden="true"></i>' : ''}</button>`).join('') + `<button type="button" class="${!MOBILE.includes(view) ? 'active' : ''}" ${act(openMore)}>${icon('more')}<span>Mais</span></button>`;
  $('#collapse-btn').innerHTML = `${icon('panel')}<span>${ui.mini ? 'Expandir' : 'Recolher menu'}</span>`;
  $('#collapse-btn').setAttribute('aria-label', ui.mini ? 'Expandir menu' : 'Recolher menu');
  $('#app').classList.toggle('mini', !!ui.mini);
  $('#top-actions').innerHTML = `<button type="button" class="btn outline" ${act(doBackup)} title="Baixar backup">${icon('download')}<span>Backup</span></button>`;
}
function openMore() {
  drawer('Mais <span class="hl">módulos</span>', `<div class="more-list">${Object.entries(VIEWS).filter(([k]) => !MOBILE.includes(k)).map(([k, v]) => `<button type="button" class="nav-item ${k === view ? 'active' : ''}" style="border:1px solid var(--border)" ${act(() => go(k))}>${icon(v.ic)}<span>${esc(v.label)}</span></button>`).join('')}</div>`, { kicker: 'Navegação' });
}
function renderBanner() {
  const due = !db.lastBackup || diff(db.lastBackup, TODAY) >= 7;
  $('#banner').innerHTML = due && db.snooze !== TODAY ? `<div class="banner" role="status">${icon('alert')}<p><strong>Lembrete semanal de backup.</strong> ${db.lastBackup ? 'Último backup em ' + fdate(db.lastBackup) + '.' : 'Nenhum backup feito ainda.'} Os dados ficam só neste navegador.</p><button type="button" class="btn primary sm" ${act(doBackup)}>Fazer backup agora</button><button type="button" class="btn ghost sm" ${act(() => { db.snooze = TODAY; persist(db); renderBanner(); })}>Lembrar amanhã</button></div>` : '';
}
function renderHead() {
  const v = VIEWS[view];
  $('#page-head').innerHTML = `<div class="head-inner"><div class="titles"><p class="kicker">${esc(v.k)}</p><h1>${esc(v.t[0])} <span class="hl">${esc(v.t[1])}</span></h1><p class="sub">${esc(v.sub)}</p></div><button type="button" class="btn primary cta" ${act(v.cta[1])}>${icon(v.cta[2] || 'plus')}${v.cta[2] ? '' : '+ '}${esc(v.cta[0])}</button></div>`.replace(icon('plus') + '+ ', icon('plus'));
  document.title = `${v.label} | ObraFácil`;
}
let filtersOpen = window.matchMedia('(min-width: 861px)').matches;
function renderFilters() {
  if (view === 'dados') { $('#filters').innerHTML = ''; $('#filters').hidden = true; return; } $('#filters').hidden = false;
  const resp = [...new Set([...db.obras.map(o => o.responsavel), ...db.tarefas.map(t => t.responsavel)])].filter(Boolean).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  if (F.obra && !obraById(F.obra)) F.obra = '';
  const n = ['obra', 'status', 'resp', 'de', 'ate'].filter(k => F[k]).length;
  const sel = (k, label, opts) => `<label class="field" for="flt-${k}"><span>${label}</span><select id="flt-${k}" data-f="${k}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${F[k] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  $('#filters').innerHTML = `<details ${filtersOpen ? 'open' : ''}><summary>${icon('filter')}Filtros${n ? ` (${n} ativo${n > 1 ? 's' : ''})` : ''}</summary><div class="filter-grid">
    ${sel('obra', 'Obra', [['', 'Todas as obras'], ...db.obras.map(o => [o.id, o.nome])])}${sel('status', 'Status', [['', 'Todos'], ['No prazo', 'No prazo'], ['Atenção', 'Atenção'], ['Atrasado', 'Atrasado']])}${sel('resp', 'Responsável', [['', 'Todos'], ...resp.map(r => [r, r])])}
    <label class="field" for="flt-de"><span>De</span><input id="flt-de" type="date" data-f="de" value="${esc(F.de)}"></label><label class="field" for="flt-ate"><span>Até</span><input id="flt-ate" type="date" data-f="ate" value="${esc(F.ate)}"></label>
    <button type="button" class="btn ghost" ${n || F.q ? '' : 'disabled'} ${act(() => { Object.keys(F).forEach(k => F[k] = ''); $('#global-search').value = ''; render(); })}>Limpar filtros</button></div></details>`;
  $('#filters details').addEventListener('toggle', e => filtersOpen = e.target.open);
}
function renderView() { $('#view').innerHTML = RENDER[view](); }
function render() { renderNav(); renderBanner(); renderHead(); renderFilters(); renderView(); if (drawerRefresh && $('#drawer').classList.contains('open')) { const f = drawerRefresh; f(); } }
document.addEventListener('change', e => { const k = e.target.dataset.f; if (k) { F[k] = e.target.value; if (F.de && F.ate && F.de > F.ate) { toast('A data inicial é posterior à final. Ajuste o período.', false, true); } renderNav(); renderHead(); renderFilters(); renderView(); } });
let qt; $('#global-search').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { F.q = e.target.value.trim().slice(0, 100); renderView(); renderFilters(); }, 150); });
$('#collapse-btn').addEventListener('click', () => { ui.mini = !ui.mini; saveUi(); renderNav(); });
$('#restore-input').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  if (f.size > 25 * 1024 * 1024) { toast('Arquivo grande demais para restaurar.', false, true); return; }
  try { const d = JSON.parse(await f.text()); if (!validDb(d)) throw new Error('inválido');
    confirmBox('Restaurar backup?', `O arquivo tem ${plural(d.obras.length, 'obra', 'obras')}. Os dados atuais serão substituídos. Você poderá desfazer logo em seguida.`, 'Restaurar', () => commit(x => { COLS.forEach(c => x[c] = d[c]); x.lastBackup = d.lastBackup || ''; }, 'Backup restaurado.'), false);
  } catch (err) { toast('Arquivo inválido. Escolha um backup JSON gerado pelo ObraFácil.', false, true); }
});
window.ObraFacil = { metrics: o => metrics(o), alerts: () => alertsFor(db.obras), db: () => db, reportData };
if (storageBlocked) setTimeout(() => toast('Este navegador bloqueou o armazenamento local. Os dados não serão salvos.', false, true), 300);
view = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'painel';
render();
})();
