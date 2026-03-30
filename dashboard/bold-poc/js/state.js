// ─── BOLD POC · STATE ───
// Estado global de la aplicación.
// Todos los módulos importan de acá — una sola fuente de verdad.

import { PERSONAS } from './config.js';

// Estado de métricas por persona
// Se inicializa en cero — el agente lo llena con datos reales
function makePersonaState() {
  const s = {};
  PERSONAS.forEach(p => {
    s[p.key] = {
      spend:   0,
      clicks:  0,
      impr:    0,
      leads:   0,
      cac:     0,
      status:  null, // viene de Meta API
    };
  });
  return s;
}

// Estado del funnel de conversión
function makeFunnelState() {
  const f = {};
  PERSONAS.forEach(p => {
    f[p.key] = {
      pageviews: 0,
      leads:     0,
      product:   0,
    };
  });
  return f;
}

// Datos históricos para el gráfico de spend (últimos 3 días)
// Se actualizan cuando el agente trae datos reales
const INITIAL_DAILY = [
  { h: 0, e: 0, en: 0 },
  { h: 0, e: 0, en: 0 },
  { h: 0, e: 0, en: 0 },
];

export const state = {
  personas:     makePersonaState(),
  funnel:       makeFunnelState(),
  daily:        INITIAL_DAILY,
  isRealData:   false,
  cacMode:      'lead',        // 'pageview' | 'lead' | 'product'
  activeFunnel: 'health',      // tab activo del funnel
  connection:   'connecting',  // 'connecting' | 'real' | 'review' | 'offline'
  chatHistory:  [],
};

// Helper: CAC calculado según el modo activo
export function getCac(personaKey) {
  const d = state.personas[personaKey];
  const f = state.funnel[personaKey];
  const spend = d.spend;

  if (state.cacMode === 'pageview') {
    return f.pageviews > 0 ? parseFloat((spend / f.pageviews).toFixed(2)) : 0;
  } else if (state.cacMode === 'lead') {
    return d.leads > 0 ? parseFloat((spend / d.leads).toFixed(2)) : 0;
  } else {
    return f.product > 0 ? parseFloat((spend / f.product).toFixed(2)) : 0;
  }
}

// Helper: persona con el CAC más bajo
export function getWinner() {
  return [...PERSONAS].sort((a, b) => {
    const cacA = getCac(a.key);
    const cacB = getCac(b.key);
    // Si ambos son 0, mantener orden original
    if (cacA === 0 && cacB === 0) return 0;
    if (cacA === 0) return 1;
    if (cacB === 0) return -1;
    return cacA - cacB;
  })[0];
}

// Helper: totales generales
export function getTotals() {
  const personas = Object.values(state.personas);
  const totalSpend = personas.reduce((s, p) => s + p.spend, 0);
  const totalLeads = personas.reduce((s, p) => s + p.leads, 0);

  const totalEvents = state.cacMode === 'pageview'
    ? Object.values(state.funnel).reduce((s, f) => s + f.pageviews, 0)
    : state.cacMode === 'lead'
    ? totalLeads
    : Object.values(state.funnel).reduce((s, f) => s + f.product, 0);

  const avgCac = totalEvents > 0 ? parseFloat((totalSpend / totalEvents).toFixed(2)) : 0;

  return { totalSpend, totalLeads, avgCac };
}
