// ─── BOLD POC · CHART UI ───
import { state } from '../state.js';

export function buildChart() {
  const area = document.getElementById('bar-chart');
  if (!area) return;

  area.innerHTML = '';

  const CHART_H = 90;

  const daily = [
    { h: 0, e: 0, en: 0 },
    { h: 0, e: 0, en: 0 },
    {
      h:  state.personas.health.spend,
      e:  state.personas.exp.spend,
      en: state.personas.enth.spend,
    },
  ];

  const allVals = daily.flatMap(d => [d.h, d.e, d.en]);
  const max = Math.max(...allVals, 0.01);

  const personas = [
    { key: 'h',  color: '#30d158', name: 'Health'       },
    { key: 'e',  color: '#ffd60a', name: 'Experiential' },
    { key: 'en', color: '#0a84ff', name: 'Enthusiast'   },
  ];

  daily.forEach((day, i) => {
    const col = document.createElement('div');
    col.style.cssText = 'flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;';

    const barsWrap = document.createElement('div');
    barsWrap.style.cssText = `width:100%;height:${CHART_H}px;display:flex;align-items:flex-end;justify-content:center;gap:3px;`;

    personas.forEach(p => {
      const val = day[p.key];
      const h = val > 0 ? Math.max((val / max) * CHART_H, 6) : 0;

      const barWrap = document.createElement('div');
      barWrap.style.cssText = 'position:relative;width:28%;display:flex;align-items:flex-end;';

      const bar = document.createElement('div');
      bar.style.cssText = `
        width:100%;
        height:${h}px;
        background:${p.color};
        border-radius:3px 3px 0 0;
        opacity:0.85;
        transition:height 0.8s cubic-bezier(.22,1,.36,1), opacity 0.2s;
        cursor:${val > 0 ? 'pointer' : 'default'};
      `;

      if (val > 0) {
        // Tooltip
        const tip = document.createElement('div');
        tip.style.cssText = `
          position:absolute;
          bottom:calc(100% + 6px);
          left:50%;
          transform:translateX(-50%);
          background:var(--card);
          border:1px solid var(--border);
          border-radius:6px;
          padding:5px 9px;
          font-size:11px;
          font-weight:600;
          color:var(--text);
          white-space:nowrap;
          pointer-events:none;
          opacity:0;
          transition:opacity 0.15s;
          z-index:10;
          box-shadow:0 4px 12px rgba(0,0,0,0.3);
        `;
        tip.innerHTML = `<span style="color:${p.color}">${p.name}</span><br>$${val.toFixed(2)} USD`;

        bar.addEventListener('mouseenter', () => {
          bar.style.opacity = '1';
          tip.style.opacity = '1';
        });
        bar.addEventListener('mouseleave', () => {
          bar.style.opacity = '0.85';
          tip.style.opacity = '0';
        });

        barWrap.appendChild(tip);
      }

      barWrap.appendChild(bar);
      barsWrap.appendChild(barWrap);
    });

    const label = document.createElement('div');
    label.style.cssText = 'font-size:10px;color:#888;text-align:center;margin-top:4px;';
    label.textContent = `D${i + 1}`;

    col.appendChild(barsWrap);
    col.appendChild(label);
    area.appendChild(col);
  });
}
