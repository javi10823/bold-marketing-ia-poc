// ─── BOLD POC · PERSONAS UI ───
// Renderiza y actualiza las 3 cards de buyer personas.

import { state, getCac } from '../state.js';
import { CAMPAIGN, PERSONAS } from '../config.js';
import { getStatusLabel } from '../agents/metaAgent.js';

export function updatePersonas() {
  PERSONAS.forEach(p => updatePersonaCard(p));
}

function updatePersonaCard(persona) {
  const key = persona.key;
  const d   = state.personas[key];
  const modeCac = getCac(key);
  const pct     = Math.min((modeCac / CAMPAIGN.KILL_LINE) * 100, 100);
  const diff    = (CAMPAIGN.KILL_LINE - modeCac).toFixed(2);

  // CAC value
  const cacEl = document.getElementById(`cac-${key}`);
  if (cacEl) {
    cacEl.textContent = modeCac > 0 ? `$${modeCac.toFixed(2)}` : '—';
    cacEl.className = 'persona-cac-value ' + cacColorClass(pct);
  }

  // Kill-line bar
  const bar    = document.getElementById(`kl-bar-${key}`);
  const pctEl  = document.getElementById(`kl-pct-${key}`);
  const diffEl = document.getElementById(`kl-diff-${key}`);

  if (bar) {
    bar.style.width = `${pct.toFixed(0)}%`;
    bar.className   = `kl-fill ${pct < 40 ? 'green' : pct < 75 ? 'yellow' : 'red'}`;
  }

  if (pctEl) {
    pctEl.textContent = `${pct.toFixed(0)}%`;
    pctEl.style.color = pct < 40 ? 'var(--green)' : pct < 75 ? 'var(--yellow)' : 'var(--red)';
  }

  if (diffEl) {
    const modeLabel = { pageview: 'por visita', lead: 'por email', product: 'por producto' }[state.cacMode];
    diffEl.textContent = modeCac > 0 ? `$${diff} margen · ${modeLabel}` : `sin datos aún`;
  }

  // Stats
  const cpc = d.clicks > 0 ? (d.spend / d.clicks).toFixed(2) : '—';
  const ctr = d.impr > 0 ? ((d.clicks / d.impr) * 100).toFixed(2) : '—';

  setEl(`spend-${key}`,  `$${d.spend.toFixed(2)}`);
  setEl(`impr-${key}`,   d.impr >= 1000 ? `${(d.impr/1000).toFixed(1)}K` : `${d.impr}`);
  setEl(`clicks-${key}`, d.clicks);
  setEl(`leads-${key}`,  d.leads);
  setEl(`cpc-${key}`,    cpc !== '—' ? `$${cpc}` : '—');
  setEl(`ctr-${key}`,    ctr !== '—' ? `${ctr}%` : '—');

  // Landing conversion rate = leads / clicks
  const lcr = d.clicks > 0 && d.leads > 0
    ? ((d.leads / d.clicks) * 100).toFixed(1) + '%'
    : '—';
  setEl(`lcr-${key}`, lcr);

  // Status pill
  const pill = document.getElementById(`pill-${key}`);
  if (pill && d.status) {
    const label    = getStatusLabel(d.status);
    const isActive = d.status === 'ACTIVE';
    const isReview = ['IN_PROCESS','PENDING_REVIEW'].includes(d.status);
    pill.className = `status-pill ${isActive ? 'active' : isReview ? 'warning' : 'danger'}`;
    pill.innerHTML = `<div class="status-pill-dot"></div>${label}`;
  }

  // Sparkline
  buildSparkline(key, persona.color);
}

function buildSparkline(key, color) {
  const el = document.getElementById(`spark-${key}`);
  if (!el) return;

  // Valores fijos por ahora — cuando haya historial real se reemplaza
  const vals = [1,2,3,2,4,3,5,4,6,5,7,6];
  const max   = Math.max(...vals);

  el.innerHTML = vals.map(v => `
    <div class="spark-bar" style="
      height:${(v/max)*100}%;
      background:${color};
      border-radius:3px;
      opacity:0.7;
    "></div>
  `).join('');
}

function cacColorClass(pct) {
  if (pct < 40)  return 'cac-green';
  if (pct < 75)  return 'cac-yellow';
  return 'cac-red';
}

function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
