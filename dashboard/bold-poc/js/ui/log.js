// ─── BOLD POC · LOG & TOAST ───
// Activity feed y notificaciones toast.

let toastTimer;

export function addLog(icon, title, sub, iconBg, iconColor) {
  const list = document.getElementById('log-list');
  if (!list) return;

  const time = new Date().toLocaleTimeString('es-AR', {
    hour: '2-digit', minute: '2-digit'
  });

  const item = document.createElement('div');
  item.className = 'log-item';
  item.innerHTML = `
    <div class="log-icon" style="background:${iconBg || 'var(--card-2)'}">
      <span style="color:${iconColor || 'var(--text-2)'}">${icon}</span>
    </div>
    <div class="log-body">
      <div class="log-text">${title}</div>
      <div class="log-time">${sub} · ${time}</div>
    </div>
  `;

  list.insertBefore(item, list.firstChild);
  while (list.children.length > 6) list.removeChild(list.lastChild);
}

export function showToast(icon, title, sub, bg) {
  clearTimeout(toastTimer);

  const t = document.getElementById('toast');
  if (!t) return;

  document.getElementById('t-icon').textContent = icon;
  document.getElementById('t-icon-wrap').style.background = bg || 'var(--card-2)';
  document.getElementById('t-title').textContent = title;
  document.getElementById('t-sub').textContent = sub;

  t.classList.add('visible');
  toastTimer = setTimeout(() => t.classList.remove('visible'), 4000);
}
