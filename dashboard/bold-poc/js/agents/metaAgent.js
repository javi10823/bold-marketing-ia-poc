// cache-bust: 1774830000
// ─── BOLD POC · META ADS AGENT ───

import { META, PERSONAS, STATUS_LABELS, CAMPAIGN_IDS } from '../config.js';
import { state } from '../state.js';

export function getStatusLabel(metaStatus) {
  return STATUS_LABELS[metaStatus] || metaStatus || 'Desconocido';
}

export async function fetchCampaigns() {
  console.log('🚀 [MetaAgent] fetchCampaigns START');
  console.log('🔑 [MetaAgent] Token (primeros 20):', META.TOKEN.slice(0,20));
  console.log('📋 [MetaAgent] CAMPAIGN_IDS:', CAMPAIGN_IDS);

  try {
    // 1. Reset state a 0
    ['health', 'exp', 'enth'].forEach(k => {
      state.personas[k].spend    = 0;
      state.personas[k].clicks   = 0;
      state.personas[k].impr     = 0;
      state.personas[k].leads    = 0;
      state.personas[k].cac      = 0;
      state.funnel[k].pageviews  = 0;
      state.funnel[k].leads      = 0;
    });
    console.log('✅ [MetaAgent] State reset to 0');

    // 2. Fetch campañas por IDs exactos
    const ids = Object.values(CAMPAIGN_IDS).join(',');
    const url = `${META.API_URL}?ids=${ids}&fields=id,name,status,effective_status&access_token=${META.TOKEN}`;
    console.log('📡 [MetaAgent] Fetching campaigns URL (sin token):', url.replace(META.TOKEN, 'TOKEN'));

    const res = await fetch(url);
    console.log('📊 [MetaAgent] Campaigns response status:', res.status);

    if (!res.ok) {
      const errText = await res.text();
      console.error('❌ [MetaAgent] Campaigns API error:', res.status, errText);
      return false;
    }

    const data = await res.json();
    console.log('📦 [MetaAgent] Campaigns data:', JSON.stringify(data, null, 2));

    if (data.error) {
      console.error('❌ [MetaAgent] API error in response:', data.error);
      return false;
    }

    if (!Object.keys(data).length) {
      console.warn('⚠️ [MetaAgent] No campaigns found');
      return false;
    }

    // 3. Mapear por ID exacto
    const mapped = {};
    for (const [personaKey, campaignId] of Object.entries(CAMPAIGN_IDS)) {
      const campaign = data[campaignId];
      console.log(`🗺️ [MetaAgent] Mapping ${personaKey} → ${campaignId}:`, campaign ? campaign.name : 'NOT FOUND');
      if (!campaign) continue;
      mapped[personaKey] = {
        id:     campaign.id,
        name:   campaign.name,
        status: campaign.effective_status || campaign.status,
      };
      if (state.personas[personaKey]) {
        state.personas[personaKey].status = mapped[personaKey].status;
      }
    }

    console.log('🗂️ [MetaAgent] Mapped campaigns:', Object.keys(mapped));

    if (!Object.keys(mapped).length) {
      console.warn('⚠️ [MetaAgent] No campaigns matched');
      return false;
    }

    // 4. Insights
    let hasDelivery = false;

    for (const [key, camp] of Object.entries(mapped)) {
      console.log(`🔍 [MetaAgent] Fetching insights for ${key} (${camp.id})`);
      const insights = await fetchInsights(camp.id);
      console.log(`📈 [MetaAgent] ${key} insights result:`, insights);

      if (!insights) {
        console.warn(`⚠️ [MetaAgent] No insights for ${key} — staying at 0`);
        continue;
      }

      state.personas[key].spend   = insights.spend;
      state.personas[key].clicks  = insights.clicks;
      state.personas[key].impr    = insights.impr;
      state.personas[key].leads   = insights.leads;
      state.personas[key].cac     = insights.leads > 0
        ? parseFloat((insights.spend / insights.leads).toFixed(2))
        : 0;

      state.funnel[key].pageviews = insights.clicks;
      state.funnel[key].leads     = insights.leads;

      if (insights.spend > 0 || insights.clicks > 0) hasDelivery = true;
      console.log(`✅ [MetaAgent] ${key} state updated: spend=$${insights.spend} clicks=${insights.clicks}`);

      // Actualizar gráfico diario con datos reales
      // Por ahora distribuimos el spend en D1 (todo acumulado en el día más reciente)
      // En producción se haría una llamada por día
      const keyMap = { health: 'h', exp: 'e', enth: 'en' };
      const chartKey = keyMap[key];
      if (chartKey && state.daily[2]) {
        state.daily[2][chartKey] = insights.spend;
      }
    }

    // 5. Conexión
    state.isRealData = true;
    const anyActive = Object.values(mapped).some(c => c.status === 'ACTIVE');
    if (hasDelivery)    state.connection = 'real';
    else if (anyActive) state.connection = 'active';
    else                state.connection = 'review';

    console.log(`🏁 [MetaAgent] Done. connection=${state.connection} hasDelivery=${hasDelivery}`);
    return true;

  } catch (err) {
    console.error('💥 [MetaAgent] Fetch failed:', err.message, err.stack);
    state.connection = 'offline';
    return false;
  }
}

async function fetchInsights(campaignId) {
  const url = `${META.API_URL}/${campaignId}/insights?fields=spend,clicks,impressions,actions&since=2026-03-01&until=2026-03-31&access_token=${META.TOKEN}`;
  console.log(`   📡 [Insights] URL (sin token):`, url.replace(META.TOKEN, 'TOKEN'));

  try {
    const res = await fetch(url);
    console.log(`   📊 [Insights] Status for ${campaignId}:`, res.status);

    if (!res.ok) {
      const errBody = await res.text();
      console.warn(`   ⚠️ [Insights] ${campaignId} failed ${res.status}:`, errBody);
      return null;
    }

    const data = await res.json();
    console.log(`   📦 [Insights] Raw data for ${campaignId}:`, JSON.stringify(data));

    const ins = data.data?.[0];
    if (!ins) {
      console.warn(`   ⚠️ [Insights] No data array for ${campaignId}`);
      return null;
    }

    const leads = (ins.actions || [])
      .filter(a => ['lead','offsite_conversion.fb_pixel_lead','onsite_conversion.lead_grouped'].includes(a.action_type))
      .reduce((sum, a) => sum + parseInt(a.value || 0), 0);

    const result = {
      spend:  parseFloat(ins.spend  || 0),
      clicks: parseInt(ins.clicks   || 0),
      impr:   parseInt(ins.impressions || 0),
      leads,
    };
    console.log(`   ✅ [Insights] Parsed for ${campaignId}:`, result);
    return result;

  } catch (err) {
    console.error(`   💥 [Insights] Error for ${campaignId}:`, err.message);
    return null;
  }
}

// Fetch spend por día para el gráfico
async function fetchDailySpend() {
  const days = [];
  for (let i = 2; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }

  const keyMap = { health: 'h', exp: 'e', enth: 'en' };

  for (let dayIdx = 0; dayIdx < days.length; dayIdx++) {
    const date = days[dayIdx];
    for (const [personaKey, campaignId] of Object.entries(CAMPAIGN_IDS)) {
      try {
        const res = await fetch(
          `${META.API_URL}/${campaignId}/insights` +
          `?fields=spend` +
          `&since=${date}&until=${date}` +
          `&access_token=${META.TOKEN}`
        );
        if (!res.ok) continue;
        const data = await res.json();
        const spend = parseFloat(data.data?.[0]?.spend || 0);
        const chartKey = keyMap[personaKey];
        if (chartKey && state.daily[dayIdx] !== undefined) {
          state.daily[dayIdx][chartKey] = spend;
        }
      } catch { /* silent */ }
    }
  }
  console.log('[MetaAgent] Daily spend updated:', state.daily);
}

export async function startMetaAgent(onUpdate) {
  console.log('🟢 [MetaAgent] startMetaAgent called');
  state.connection = 'connecting';
  onUpdate?.('connecting');

  const success = await fetchCampaigns();

  if (!success) {
    state.connection = 'offline';
    onUpdate?.('offline');
    return;
  }

  onUpdate?.(state.connection);

  setInterval(async () => {
    console.log('🔄 [MetaAgent] Auto-refresh triggered');
    await fetchCampaigns();
    onUpdate?.(state.connection);
  }, META.REFRESH_MS);
}
