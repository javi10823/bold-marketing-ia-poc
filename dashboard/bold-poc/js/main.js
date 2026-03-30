// ─── BOLD POC · MAIN ───
// Punto de entrada. Orquesta todos los módulos.
// No contiene lógica de negocio — solo inicialización y wiring.

import { state } from './state.js';
import { PERSONAS } from './config.js';
import { startMetaAgent } from './agents/metaAgent.js';
import { updateConnectionBadge, updateSummary, updateWinner, updateTentativeWinner } from './ui/dashboard.js';
import { updatePersonas } from './ui/personas.js';
import { buildFunnelGrid, setFunnelTab } from './ui/funnel.js';
import { buildChart } from './ui/chart.js';
import { addLog } from './ui/log.js';
import { sendMessage, sendSuggestion, clearChat } from './ui/chat.js';

// ─── ESCALAR BUTTON ───
function handleEscalar(personaKey, btn) {
  const leads = state.personas[personaKey]?.leads || 0;
  if (leads === 0) {
    // Sin señal — solo monitorear
    addLog('👁', `Monitoreando ${personaKey}`, 'Sin leads aún — acumulando señal', 'var(--blue-bg)', 'var(--blue)');
    return;
  }
  // Hay señal — confirmar escalado
  addLog('🚀', `Escalar ${personaKey}`, `${leads} leads · señal confirmada`, 'var(--green-bg)', 'var(--green)');
}

// Actualizar estado de botones según leads
function updateActionButtons() {
  ['health', 'exp', 'enth'].forEach(key => {
    const btn = document.getElementById(`btn-escalar-${key}`);
    if (!btn) return;
    const leads = state.personas[key]?.leads || 0;
    if (leads > 0) {
      btn.textContent = '↑ Escalar';
      btn.className = 'action-btn primary';
    } else {
      btn.textContent = 'Monitorear';
      btn.className = 'action-btn secondary';
    }
  });
}

// ─── RENDER CYCLE ───
// Llamado cada vez que el estado cambia
function render() {
  updateSummary();
  updateWinner();
  updateTentativeWinner();
  updatePersonas();
  buildFunnelGrid();
  buildChart();
  updateActionButtons();
}

// ─── THEME ───
let secondsAgo = 0;

function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');

  const icon = document.getElementById('theme-icon');
  if (!icon) return;
  icon.innerHTML = isDark
    ? `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="none" stroke="currentColor" stroke-width="2"/>`
    : `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`;
}

// ─── CAC MODE SELECTOR ───
function setCacMode(mode) {
  state.cacMode = mode;

  document.querySelectorAll('.cac-seg').forEach((btn, i) => {
    btn.classList.toggle('active', ['pageview','lead','product'][i] === mode);
  });

  render();
}

// ─── CHAT TOGGLE ───
let chatOpen = false;

function toggleChat() {
  chatOpen = !chatOpen;
  document.getElementById('chat-window')?.classList.toggle('open', chatOpen);
  document.getElementById('fab-icon-chat')?.classList.toggle('hidden', chatOpen);
  document.getElementById('fab-icon-close')?.classList.toggle('hidden', !chatOpen);

  if (chatOpen) {
    setTimeout(() => document.getElementById('chat-input')?.focus(), 350);
    document.querySelector('.fab-badge')?.remove();
  }
}

// ─── REFRESH ───
function refresh() {
  startMetaAgent(connection => {
    updateConnectionBadge(connection);
    render();
  });
  addLog('↻', 'Refresh manual', 'Pull de Meta Ads API', 'var(--blue-bg)', 'var(--blue)');
}

// ─── INIT ───
async function init() {
  // Expose functions to HTML (no bundler — módulos ES nativos)
  window.toggleTheme    = toggleTheme;
  window.setCacMode     = setCacMode;
  window.toggleChat     = toggleChat;
  window.refresh        = refresh;
  window.sendMessage    = sendMessage;
  window.sendSuggestion = sendSuggestion;
  window.clearChat      = clearChat;
  window.setFunnelTab   = setFunnelTab;
  window.handleEscalar  = handleEscalar;

  // Initial render con estado vacío
  render();

  // Iniciar Meta Agent
  addLog('🚀', 'Bold PoC iniciado', '3 campañas · Meta Ads Agent activo', 'var(--blue-bg)', 'var(--blue)');

  await startMetaAgent(connection => {
    updateConnectionBadge(connection);
    render();
  });

  // Timestamp actualizado cada segundo
  setInterval(() => {
    secondsAgo++;
    const el = document.getElementById('updated-bar');
    if (el) el.textContent = `Última actualización hace ${secondsAgo}s · ${new Date().toLocaleTimeString('es-AR')}`;
  }, 1000);

  // Nav scroll effect
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    if (nav) nav.style.background = window.scrollY > 40
      ? 'rgba(var(--bg-rgb, 0,0,0), 0.97)'
      : 'var(--bg)';
  });
}

window.addEventListener('load', init);
