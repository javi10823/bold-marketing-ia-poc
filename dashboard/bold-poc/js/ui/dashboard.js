// ─── BOLD POC · DASHBOARD UI ───
// Renderiza el resumen general y el winner card.

import { state, getCac, getWinner, getTotals } from '../state.js';
import { CAMPAIGN, PERSONAS } from '../config.js';
import { addLog, showToast } from './log.js';

// Badge de conexión en el nav
export function updateConnectionBadge(connection) {
  const badge = document.getElementById('data-badge');
  if (!badge) return;

  const configs = {
    connecting: { text: '● Conectando...', color: 'var(--text-3)',  bg: 'var(--card-2)',    border: 'var(--border)' },
    real:       { text: '● REAL DATA',     color: 'var(--green)',   bg: 'var(--green-bg)', border: 'rgba(48,209,88,0.2)' },
    active:     { text: '● ACTIVAS · sin datos',  color: 'var(--green)',   bg: 'var(--green-bg)', border: 'rgba(48,209,88,0.2)' },
    review:     { text: '● EN REVISIÓN',   color: 'var(--blue)',    bg: 'var(--blue-bg)',  border: 'rgba(10,132,255,0.2)' },
    offline:    { text: '● SIN CONEXIÓN',  color: 'var(--amber)',   bg: 'var(--amber-bg)', border: 'rgba(255,159,10,0.2)' },
  };

  const cfg = configs[connection] || configs.offline;
  badge.textContent = cfg.text;
  badge.style.color = cfg.color;
  badge.style.background = cfg.bg;
  badge.style.borderColor = cfg.border;

  // Log + toast según estado
  if (connection === 'real') {
    addLog('🔗', 'Meta Agent · datos reales', 'Campañas entregando · datos en vivo', 'var(--green-bg)', 'var(--green)');
    showToast('🔗', 'Datos reales conectados', 'Meta API v19.0 · actualizando c/3min', 'var(--green-bg)');
  } else if (connection === 'active') {
    addLog('✅', 'Campañas ACTIVAS · sin datos aún', 'Meta API no reporta insights hasta ~$5 spend por campaña', 'var(--green-bg)', 'var(--green)');
    showToast('✅', 'Campañas activas', 'Entregando · insights disponibles con más spend', 'var(--green-bg)');
  } else if (connection === 'review') {
    addLog('🔗', 'Meta Agent conectado', 'Campañas en revisión · datos en $0 reales', 'var(--blue-bg)', 'var(--blue)');
    showToast('🕐', 'Campañas en revisión', 'Meta las aprueba en 1-2hs', 'var(--blue-bg)');
  } else if (connection === 'offline') {
    addLog('⚡', 'Meta Agent · sin conexión', 'No se pudo conectar a Meta API', 'var(--amber-bg)', 'var(--amber)');
  }
}

// Actualizar summary strip (4 cards arriba)
export function updateSummary() {
  const { totalSpend, totalLeads, avgCac } = getTotals();

  setEl('s-spend', `$${totalSpend.toFixed(2)}`);
  setEl('s-leads', totalLeads);

  setEl('s-cac', avgCac > 0 ? `$${avgCac}` : '—');
  setEl('s-cac-label', 'CAC Proxy (CPL)');

  // Status global
  const activeCacs = PERSONAS
    .map(p => getCac(p.key))
    .filter(c => c > 0);

  const maxCac = activeCacs.length > 0 ? Math.max(...activeCacs) : 0;
  const statusEl  = document.getElementById('s-status');
  const statusSub = document.getElementById('s-status-sub');

  if (!statusEl) return;

  if (activeCacs.length === 0) {
    statusEl.textContent = '🕐';
    statusEl.style.fontSize = '28px';
    statusEl.style.color = 'var(--blue)';
    statusSub.textContent = 'esperando datos';
    statusSub.className = 'sc-sub';
  } else if (maxCac >= CAMPAIGN.KILL_LINE) {
    statusEl.textContent = '⚠️';
    statusEl.style.fontSize = '28px';
    statusEl.style.color = 'var(--red)';
    statusSub.textContent = 'kill-line cruzado';
    statusSub.className = 'sc-sub danger';
  } else if (maxCac >= CAMPAIGN.KILL_LINE * 0.8) {
    statusEl.textContent = 'ATENCIÓN';
    statusEl.style.fontSize = '18px';
    statusEl.style.color = 'var(--yellow)';
    statusSub.textContent = `max CAC $${maxCac}`;
    statusSub.className = 'sc-sub warn';
  } else {
    statusEl.textContent = '✓ OK';
    statusEl.style.fontSize = '20px';
    statusEl.style.color = 'var(--green)';
    statusSub.textContent = 'todas activas';
    statusSub.className = 'sc-sub up';
  }
}

// Actualizar card de ganador tentativo por CTR
export function updateTentativeWinner() {
  const card = document.getElementById('tentative-card');
  if (!card) return;

  const PERSONAS_MAP = [
    { key: 'health', name: 'Health-Conscious', desc: 'Wellness · Fitness · Nutrición', color: 'var(--green)', bg: 'var(--green-bg)' },
    { key: 'exp',    name: 'Experiential',     desc: 'Lifestyle · Viajes · Premium',  color: 'var(--amber)', bg: 'var(--amber-bg)' },
    { key: 'enth',   name: 'Enthusiast',        desc: 'Barista · Specialty · Craft',   color: 'var(--blue)',  bg: 'var(--blue-bg)' },
  ];

  // Calcular CTR por persona
  const ranked = PERSONAS_MAP.map(p => {
    const d = state.personas[p.key];
    const ctr = d.impr > 0 ? (d.clicks / d.impr) * 100 : 0;
    const cpc = d.clicks > 0 ? d.spend / d.clicks : 0;
    return { ...p, ctr, cpc, spend: d.spend, clicks: d.clicks };
  }).filter(p => p.clicks > 0)
    .sort((a, b) => b.ctr - a.ctr);

  if (!ranked.length) {
    card.style.display = 'none';
    return;
  }

  card.style.display = 'block';
  const winner = ranked[0];

  const nameEl  = document.getElementById('t-name');
  const descEl  = document.getElementById('t-desc');
  const ctrEl   = document.getElementById('t-ctr');
  const cpcEl   = document.getElementById('t-cpc');
  const noteEl  = document.getElementById('t-note');

  if (nameEl)  nameEl.textContent = winner.name.toUpperCase();
  if (descEl)  descEl.textContent = winner.desc;
  if (ctrEl)   { ctrEl.textContent = `${winner.ctr.toFixed(2)}%`; ctrEl.style.color = winner.color; }
  if (cpcEl)   cpcEl.textContent = `CPC $${winner.cpc.toFixed(2)}`;
  if (noteEl)  noteEl.textContent = `Mayor engagement · pendiente confirmación por leads`;

  // Badge color
  const badge = document.getElementById('t-badge');
  if (badge) { badge.style.background = winner.bg; badge.style.color = winner.color; }
}

// Actualizar winner card
export function updateWinner() {
  const { totalLeads } = getTotals();
  const MIN_LEADS = 3; // mínimo para declarar ganador

  const nameEl = document.getElementById('w-name');
  const descEl = document.getElementById('w-desc');
  const cacEl  = document.getElementById('w-cac');
  const badge  = document.querySelector('.winner-badge');

  if (totalLeads < MIN_LEADS) {
    // Señal insuficiente
    if (nameEl) nameEl.textContent = 'SEÑAL INSUFICIENTE';
    if (descEl) descEl.textContent = `${totalLeads} lead${totalLeads !== 1 ? 's' : ''} · necesitás ${MIN_LEADS} para declarar ganador`;
    if (cacEl)  cacEl.textContent = '—';
    if (badge)  { badge.textContent = 'Acumulando datos'; badge.style.background = 'var(--blue-bg)'; badge.style.color = 'var(--blue)'; }
    document.querySelectorAll('.persona-card').forEach(c => c.classList.remove('is-winner'));
    return;
  }

  const winner = getWinner();
  const winnerCac = getCac(winner.key);
  if (nameEl) nameEl.textContent = winner.name.toUpperCase();
  if (descEl) descEl.textContent = winner.desc;
  if (cacEl)  cacEl.textContent = winnerCac > 0 ? `$${winnerCac.toFixed(2)}` : '—';
  if (badge)  { badge.textContent = '★ Señal temprana'; badge.style.background = ''; badge.style.color = ''; }

  document.querySelectorAll('.persona-card').forEach(c => c.classList.remove('is-winner'));
  document.getElementById(`card-${winner.key}`)?.classList.add('is-winner');
}

// Helper
function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
