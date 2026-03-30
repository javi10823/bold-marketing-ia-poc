// ─── BOLD POC · FUNNEL UI ───
// Renderiza el funnel de conversión con tabs por persona.

import { state } from '../state.js';
import { PERSONAS } from '../config.js';

export function buildFunnelGrid() {
  const grid = document.getElementById('funnel-grid');
  if (!grid) return;

  grid.innerHTML = PERSONAS.map(p => {
    const f = state.funnel[p.key];
    const isActive = p.key === state.activeFunnel;
    const leadPct = f.pageviews > 0 ? ((f.leads / f.pageviews) * 100).toFixed(0) : 0;
    const prodPct = f.pageviews > 0 ? ((f.product / f.pageviews) * 100).toFixed(0) : 0;

    const convRate = f.pageviews > 0 && f.leads > 0
      ? ((f.leads / f.pageviews) * 100).toFixed(1)
      : null;

    return `
      <div class="funnel-persona ${isActive ? 'active' : ''}" id="funnel-${p.key}">
        <div class="funnel-step">
          <div class="funnel-step-left">
            <div class="funnel-step-icon" style="background:${p.bg}">👁</div>
            <div class="funnel-step-label">Clicks en el ad</div>
          </div>
          <div>
            <span class="funnel-step-val">${f.pageviews}</span>
            <span class="funnel-step-pct">100%</span>
          </div>
        </div>
        <div class="funnel-arrow">↓</div>
        <div class="funnel-step">
          <div class="funnel-step-left">
            <div class="funnel-step-icon" style="background:${p.bg}">✉️</div>
            <div class="funnel-step-label">Email capturado</div>
          </div>
          <div>
            <span class="funnel-step-val">${f.leads}</span>
            <span class="funnel-step-pct">${leadPct}%</span>
          </div>
        </div>
        ${convRate ? `
        <div class="funnel-conv-rate" style="
          text-align:center;
          font-size:11px;
          color:${p.color};
          background:${p.bg};
          border-radius:6px;
          padding:4px 10px;
          margin:4px 0;
          font-weight:600;
        ">Landing conversion rate: ${convRate}%</div>` : ''}
        <div class="funnel-arrow">↓</div>
        <div class="funnel-step">
          <div class="funnel-step-left">
            <div class="funnel-step-icon" style="background:${p.bg}">🛍</div>
            <div class="funnel-step-label">Llegó al producto</div>
          </div>
          <div>
            <span class="funnel-step-val">${f.product}</span>
            <span class="funnel-step-pct">${prodPct}%</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

export function setFunnelTab(key) {
  state.activeFunnel = key;

  // Update tab buttons
  document.querySelectorAll('.funnel-tab').forEach((tab, i) => {
    tab.classList.toggle('active', PERSONAS[i].key === key);
  });

  // Show active persona panel
  document.querySelectorAll('.funnel-persona').forEach(el => el.classList.remove('active'));
  const active = document.getElementById(`funnel-${key}`);
  if (active) {
    active.classList.add('active');
    active.style.animation = 'none';
    requestAnimationFrame(() => { active.style.animation = 'fadeSlide 0.3s ease'; });
  }
}
