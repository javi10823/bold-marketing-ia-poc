// ─── BOLD POC · CHIEF OF STAFF CHAT ───
// Chat con Claude API usando contexto real de las campañas.

import { state, getCac, getTotals, getWinner } from '../state.js';
import { CAMPAIGN, PERSONAS } from '../config.js';

function buildSystemPrompt() {
  const { totalSpend, totalLeads, avgCac } = getTotals();
  const winner = getWinner();

  const personaLines = PERSONAS.map(p => {
    const d = state.personas[p.key];
    const cac = getCac(p.key);
    return `- ${p.name}: CAC $${cac || 0} | Spend $${d.spend.toFixed(0)} | Leads ${d.leads} | Clicks ${d.clicks} | Status: ${d.status || 'desconocido'}`;
  }).join('\n');

  return `Sos el Chief of Staff de Bold Coffee, una marca de café de especialidad que está corriendo un PoC de campañas en Meta Ads para testear 3 buyer personas.

DATOS EN TIEMPO REAL:
${personaLines}
- Kill-line: $${CAMPAIGN.KILL_LINE} CAC
- Budget: $${CAMPAIGN.DAILY_BUDGET}/día por persona
- Winner actual: ${winner.name} con CAC $${getCac(winner.key) || '—'}
- Total spend: $${totalSpend.toFixed(0)} | Total leads: ${totalLeads}
- Conexión: ${state.connection}

Tu rol: responder de forma directa, ejecutiva y concisa en español rioplatense. Máximo 3-4 líneas. Sos el asistente que interpreta los datos y da recomendaciones accionables. Nunca digas que sos una IA.`;
}

export async function sendMessage() {
  const input = document.getElementById('chat-input');
  const msg   = input?.value.trim();
  if (!msg) return;

  input.value = '';
  hideSuggestions();
  appendMsg('user', msg);

  const btn = document.getElementById('send-btn');
  if (btn) btn.disabled = true;

  const typingId = appendTyping();
  state.chatHistory.push({ role: 'user', content: msg });

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system:     buildSystemPrompt(),
        messages:   state.chatHistory,
      }),
    });

    removeTyping(typingId);
    const data  = await res.json();
    const reply = data.content?.[0]?.text || 'No pude procesar eso.';

    state.chatHistory.push({ role: 'assistant', content: reply });
    appendMsg('assistant', reply);

  } catch {
    removeTyping(typingId);
    appendMsg('assistant', 'Error de conexión con el agente.');
  }

  if (btn) btn.disabled = false;
  input?.focus();
}

export function sendSuggestion(btn) {
  const input = document.getElementById('chat-input');
  if (input) input.value = btn.textContent;
  sendMessage();
}

export function clearChat() {
  state.chatHistory = [];
  const messages = document.getElementById('chat-messages');
  if (messages) {
    messages.innerHTML = `
      <div class="chat-msg assistant">
        <div class="msg-bubble">Chat reiniciado. ¿En qué te puedo ayudar?</div>
        <div class="msg-time">Ahora</div>
      </div>
    `;
  }
  showSuggestions();
}

function appendMsg(role, text) {
  const messages = document.getElementById('chat-messages');
  if (!messages) return;

  const time = new Date().toLocaleTimeString('es-AR', {
    hour: '2-digit', minute: '2-digit'
  });

  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;
  div.innerHTML = `
    <div class="msg-bubble">${text.replace(/\n/g, '<br>')}</div>
    <div class="msg-time">${time}</div>
  `;

  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function appendTyping() {
  const messages = document.getElementById('chat-messages');
  const id = 'typing-' + Date.now();
  const div = document.createElement('div');
  div.className = 'chat-msg assistant';
  div.id = id;
  div.innerHTML = `
    <div class="msg-bubble" style="padding:14px 16px;">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  messages?.appendChild(div);
  messages && (messages.scrollTop = messages.scrollHeight);
  return id;
}

function removeTyping(id) {
  document.getElementById(id)?.remove();
}

function hideSuggestions() {
  const s = document.getElementById('suggestions');
  if (s) s.style.display = 'none';
}

function showSuggestions() {
  const s = document.getElementById('suggestions');
  if (s) s.style.display = 'flex';
}
