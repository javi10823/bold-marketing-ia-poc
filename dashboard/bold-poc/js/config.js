// cache-bust: 1774825521
// ─── BOLD POC · CONFIG ───
// Todas las constantes del proyecto en un solo lugar.
// En producción esto va en variables de entorno en el backend.

export const META = {
  TOKEN:      'EAARf7x1pAXoBREOj2PJf9gH62Tk5t1woSaU8437zyvLBxAByo81f1bs8onlhzJ7dH9Vx3nDJ0EfAY6ZCc2NFrYNyFY7aO9QaUvsiX1mxlTiTWo3yorx8jTwRW9S01ZCJYaYI5ZCqZAaZBzwsF1mjZBp0OXN4FbgP038C9EOZBgkG81ntnYUiZBpT0IVWuJyaZC4OZC41AZCwLskjk1cP3ryLq32oeJmt5E9kQkfd9dUfOZAaKMUUEQ7AZA9yx2xRHDeo2TKaVOQv3XGhVRiOVsJthOApD3AZDZD',
  AD_ACCOUNT: '565072304213518',
  API_URL:    'https://graph.facebook.com/v19.0',
  REFRESH_MS: 3 * 60 * 1000, // 3 minutos
};

export const CAMPAIGN = {
  KILL_LINE:    18,    // USD — CAC máximo permitido
  DAILY_BUDGET: 5,     // USD por persona
  CURRENCY:     'USD',
};

export const PERSONAS = [
  {
    key:   'health',
    name:  'Health-Conscious',
    label: 'Persona 1',
    desc:  'Wellness · Fitness · Nutrición',
    color: 'var(--green)',
    bg:    'var(--green-bg)',
    dot:   '🟢',
    keywords: ['boldcoffee-health.netlify.app'],
    landing: 'https://boldcoffee-health.netlify.app',
  },
  {
    key:   'exp',
    name:  'Experiential',
    label: 'Persona 2',
    desc:  'Lifestyle · Viajes · Premium',
    color: 'var(--amber)',
    bg:    'var(--amber-bg)',
    dot:   '🟡',
    keywords: ['boldcoffee-experiential.netlify.app'],
    landing: 'https://boldcoffee-experiential.netlify.app',
  },
  {
    key:   'enth',
    name:  'Enthusiast',
    label: 'Persona 3',
    desc:  'Barista · Specialty · Craft',
    color: 'var(--blue)',
    bg:    'var(--blue-bg)',
    dot:   '🔵',
    keywords: ['boldcoffee-enthusiast.netlify.app'],
    landing: 'https://boldcoffee-enthusiast.netlify.app',
  },
];

// IDs exactos de las campañas del PoC en Meta
// Esto evita que el agente sume datos de otras campañas activas de la cuenta
export const CAMPAIGN_IDS = {
  health: '120242433940040297',
  exp:    '120242434283700297',
  enth:   '120242434306030297',
};

export const STATUS_LABELS = {
  ACTIVE:          'Activo',
  IN_PROCESS:      'En revisión',
  PENDING_REVIEW:  'En revisión',
  DISAPPROVED:     'Rechazado',
  PAUSED:          'Pausado',
  CAMPAIGN_PAUSED: 'Pausado',
  ARCHIVED:        'Archivado',
  WITH_ISSUES:     'Con problemas',
};
