/* ==========================================================================
   Kisan Jal-Mitra | Decision Engine & FastAPI Backend Bridge
   ========================================================================== */

// Sample Monitored Plots from 5,040 FAO WaPOR dataset
const SAMPLE_PARCELS = [
  { id: "FIELD_0001", region: "Punjab Basin", crop: "Cotton", stage: "Seedling", sm: 21.1, temp: 29.0, aeti: 0.73, pcp: 0.04, score: 64.0, cat: "High", priority: "High (Within 48h)", action: "Schedule full irrigation cycle; approaching permanent wilting point." },
  { id: "FIELD_0002", region: "Deccan Plateau", crop: "Sorghum", stage: "Vegetative", sm: 42.1, temp: 34.3, aeti: 1.11, pcp: 0.12, score: 12.5, cat: "Low", priority: "Low (Adequate Moisture)", action: "Optimal moisture levels maintained; no irrigation needed at present." },
  { id: "FIELD_0003", region: "Nile Basin", crop: "Potato", stage: "Tuber Init", sm: 18.6, temp: 35.1, aeti: 0.36, pcp: 0.00, score: 78.4, cat: "Critical", priority: "Critical (Emergency Today)", action: "Trigger emergency irrigation immediately to prevent irreversible yield loss!" },
  { id: "FIELD_0004", region: "Punjab Basin", crop: "Tomato", stage: "Flowering", sm: 40.9, temp: 30.2, aeti: 1.12, pcp: 0.08, score: 14.8, cat: "Low", priority: "Low (Adequate Moisture)", action: "Optimal moisture levels maintained; no irrigation needed at present." },
  { id: "FIELD_0005", region: "Indo-Gangetic", crop: "Wheat", stage: "Crown Root", sm: 19.5, temp: 24.5, aeti: 0.65, pcp: 0.00, score: 58.2, cat: "High", priority: "High (Within 48h)", action: "Schedule irrigation within 48h before root elongation is hindered." },
  { id: "FIELD_0006", region: "Kaveri Basin", crop: "Rice", stage: "Tillering", sm: 48.0, temp: 31.0, aeti: 2.10, pcp: 1.50, score: 8.5, cat: "Low", priority: "Low (Adequate Moisture)", action: "Adequate ponding depth maintained. Defer irrigation until next dekad." },
  { id: "FIELD_0007", region: "Deccan Plateau", crop: "Cotton", stage: "Square", sm: 27.5, temp: 36.0, aeti: 0.95, pcp: 0.02, score: 42.0, cat: "Medium", priority: "Moderate (Monitor 3-5 days)", action: "Soil moisture depleting. Plan a top-up irrigation within 3-5 days." },
  { id: "FIELD_0008", region: "Nile Basin", crop: "Wheat", stage: "Grain Fill", sm: 14.0, temp: 38.0, aeti: 0.40, pcp: 0.00, score: 84.0, cat: "Critical", priority: "Critical (Emergency Today)", action: "Severe thermal & water stress! Irrigate immediately to avert grain abortion." },
  { id: "FIELD_0009", region: "Indo-Gangetic", crop: "Tomato", stage: "Fruit Set", sm: 31.2, temp: 28.0, aeti: 1.05, pcp: 0.10, score: 32.0, cat: "Medium", priority: "Moderate (Monitor 3-5 days)", action: "Monitor field moisture; top-up recommended before flowering transition." },
  { id: "FIELD_0010", region: "Punjab Basin", crop: "Cotton", stage: "Boll Dev", sm: 33.0, temp: 32.5, aeti: 1.20, pcp: 0.05, score: 28.0, cat: "Medium", priority: "Moderate (Monitor 3-5 days)", action: "Adequate vegetative vigor. Inspect soil moisture again in 3 days." },
  { id: "FIELD_0011", region: "Kaveri Basin", crop: "Rice", stage: "Panicle Init", sm: 44.5, temp: 29.5, aeti: 1.80, pcp: 0.80, score: 11.0, cat: "Low", priority: "Low (Adequate Moisture)", action: "Moisture conditions optimal for reproductive phase." },
  { id: "FIELD_0012", region: "Deccan Plateau", crop: "Sorghum", stage: "Grain Fill", sm: 16.2, temp: 37.0, aeti: 0.50, pcp: 0.00, score: 76.5, cat: "Critical", priority: "Critical (Emergency Today)", action: "Water deficit at grain fill risks severe yield penalty. Irrigate now!" }
];

// Seed Audit Database Rows
let auditLogs = [
  { id: "PRED_7FF374C2", field: "FIELD_0042", crop: "Cotton", sm: 18.5, temp: 34.2, score: 64.0, cat: "High", prio: "High (Within 48h)", time: "2026-11-23 21:05:12" },
  { id: "PRED_37F79095", field: "FIELD_0001", crop: "Cotton", sm: 21.1, temp: 29.0, score: 64.0, cat: "High", prio: "High (Within 48h)", time: "2026-11-23 20:30:45" },
  { id: "PRED_88A19001", field: "FIELD_0002", crop: "Sorghum", sm: 42.1, temp: 34.3, score: 12.5, cat: "Low", prio: "Low (Adequate Moisture)", time: "2026-11-23 18:15:20" },
  { id: "PRED_99B23002", field: "FIELD_0003", crop: "Potato", sm: 18.6, temp: 35.1, score: 78.4, cat: "Critical", prio: "Critical (Emergency Today)", time: "2026-11-23 16:45:00" },
  { id: "PRED_24D8D22C", field: "SIM_PARCEL", crop: "Cotton", sm: 18.5, temp: 34.2, score: 64.0, cat: "High", prio: "High (Within 48h)", time: "2026-11-23 14:05:00" },
];

function showToast(message, icon = "✅") {
  const toast = document.getElementById('toastNotification');
  document.getElementById('toastIcon').innerText = icon;
  document.getElementById('toastMessage').innerText = message;
  toast.classList.add('toast-show');
  setTimeout(() => {
    toast.classList.remove('toast-show');
  }, 2500);
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
  const target = document.getElementById(tabId);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.nav-tab-classic').forEach(btn => {
    btn.classList.remove('active');
  });

  const activeBtn = document.getElementById('btn-' + tabId);
  if (activeBtn) {
    activeBtn.classList.add('active');
  }
}

function renderParcels(filterList = null) {
  const grid = document.getElementById('parcelsGrid');
  grid.innerHTML = "";

  const parcels = filterList || SAMPLE_PARCELS;

  parcels.forEach(p => {
    let badgeColor = "badge-low";
    if (p.cat === "Medium") badgeColor = "badge-medium";
    if (p.cat === "High") badgeColor = "badge-high";
    if (p.cat === "Critical") badgeColor = "badge-critical";

    const card = document.createElement('div');
    card.className = "parcel-card";
    card.onclick = () => loadParcelIntoSimulator(p);
    card.innerHTML = `
      <div class="parcel-card-top">
        <span class="parcel-id">${p.id}</span>
        <span class="badge ${badgeColor}">${p.cat.toUpperCase()}</span>
      </div>
      <div>
        <div class="parcel-crop">${p.crop} (${p.stage})</div>
        <div class="parcel-region">${p.region}</div>
      </div>
      <div class="parcel-metrics">
        <div><span>Moisture:</span> <strong>${p.sm}%</strong></div>
        <div><span>Temp:</span> <strong>${p.temp}°C</strong></div>
      </div>
      <div class="parcel-action-text">${p.action}</div>
      <button class="btn-classic-secondary btn-full">
        Load into Simulator →
      </button>
    `;
    grid.appendChild(card);
  });
}

function filterParcels() {
  const crop = document.getElementById('cropFilter').value;
  const search = (document.getElementById('parcelSearch').value || "").toLowerCase();

  let filtered = SAMPLE_PARCELS;
  if (crop !== "ALL") {
    filtered = filtered.filter(p => p.crop.toLowerCase() === crop.toLowerCase());
  }
  if (search.trim() !== "") {
    filtered = filtered.filter(p =>
      p.id.toLowerCase().includes(search) ||
      p.region.toLowerCase().includes(search) ||
      p.crop.toLowerCase().includes(search)
    );
  }
  renderParcels(filtered);
}

function loadParcelIntoSimulator(p) {
  document.getElementById('input_sm').value = p.sm;
  document.getElementById('input_temp').value = p.temp;
  document.getElementById('input_aeti').value = p.aeti;
  document.getElementById('input_pcp').value = p.pcp || 0.05;
  document.getElementById('simCropSelect').value = p.crop;
  onCropChanged();
  runLiveInference();
  showToast(`Loaded ${p.id} into AI Simulator`, "🌾");
  switchTab('tab-simulator');
}

function onCropChanged() {
  const select = document.getElementById('simCropSelect');
  const opt = select.options[select.selectedIndex];
  const crit = opt.getAttribute('data-crit') || "35.0";
  document.getElementById('sliderCritLabel').innerText = `Critical Threshold: ${crit}%`;
  runLiveInference();
}

function resetSliders() {
  document.getElementById('input_sm').value = 21.0;
  document.getElementById('input_temp').value = 34.0;
  document.getElementById('input_aeti').value = 0.75;
  document.getElementById('input_pcp').value = 0.05;
  document.getElementById('simCropSelect').value = "Cotton";
  onCropChanged();
  runLiveInference();
  showToast("Reset to normal baseline values", "↺");
}

function applyPreset(type) {
  if (type === 'drought') {
    document.getElementById('input_sm').value = 12.0;
    document.getElementById('input_temp').value = 39.0;
    document.getElementById('input_aeti').value = 0.35;
    document.getElementById('input_pcp').value = 0.0;
    showToast("Severe Drought scenario applied", "🚨");
  } else if (type === 'heatwave') {
    document.getElementById('input_sm').value = 21.0;
    document.getElementById('input_temp').value = 34.0;
    document.getElementById('input_aeti').value = 0.75;
    document.getElementById('input_pcp').value = 0.05;
    showToast("Heatwave Deficit scenario applied", "⚠️");
  } else if (type === 'optimal') {
    document.getElementById('input_sm').value = 42.0;
    document.getElementById('input_temp').value = 27.0;
    document.getElementById('input_aeti').value = 1.15;
    document.getElementById('input_pcp').value = 2.50;
    showToast("Post-Rain Optimal scenario applied", "💧");
  }
  runLiveInference();
}

let liveInferenceTimer = null;
let liveInferenceSeq = 0;

const STAGE_MULTIPLIERS = {
  "Flowering / Reproductive": 1.20,
  "Pod / Grain Filling": 1.15,
  "Vegetative": 1.05,
  "Seedling / Initial": 1.00,
  "Maturity / Harvest": 0.85
};

function updateDerivedToggleBox(sm, crit_sm, crop, growth_stage, baseScore, urgencyScore, stageMult) {
  const boxMargin = document.getElementById('derivedMargin');
  const boxStage = document.getElementById('derivedStage');
  const boxScores = document.getElementById('derivedScores');
  const diff = sm - crit_sm;
  if (boxMargin) {
    const sign = diff >= 0 ? "+" : "";
    const status = diff < 0 ? "Deficit" : "Adequate";
    boxMargin.innerText = `${crop} MAD ${crit_sm.toFixed(0)}% • Margin: ${sign}${diff.toFixed(1)}% (${status})`;
    boxMargin.style.color = diff < 0 ? "#b91c1c" : "#047857";
  }
  if (boxStage) {
    boxStage.innerText = `${growth_stage} (×${stageMult.toFixed(2)})`;
  }
  if (boxScores) {
    if (baseScore !== null && urgencyScore !== null) {
      boxScores.innerText = `Base .pkl: ${baseScore.toFixed(1)} → Urgency: ${urgencyScore.toFixed(1)} / 100`;
    } else {
      boxScores.innerText = `Calculating from .pkl...`;
    }
  }
}

function applyPredictionToUI(score, cat, prio, act, modelUsed) {
  const scoreEl = document.getElementById('simScore');
  const barEl = document.getElementById('simBar');
  const badgeEl = document.getElementById('simBadge');
  const prioEl = document.getElementById('simPriority');
  const actEl = document.getElementById('simAction');
  const volEl = document.getElementById('simWaterVol');
  const modelEl = document.getElementById('simModelLabel');

  scoreEl.innerText = score.toFixed(1);
  barEl.style.width = Math.min(100, Math.max(0, score)) + '%';

  if (score < 25) {
    badgeEl.innerText = (cat || "LOW") + " STRESS";
    badgeEl.className = "badge badge-low";
    scoreEl.className = "score-number score-low";
    barEl.className = "progress-fill fill-low";
    volEl.innerText = "0 mm (Defer Irrigation)";
  } else if (score < 45) {
    badgeEl.innerText = (cat || "MEDIUM") + " STRESS";
    badgeEl.className = "badge badge-medium";
    scoreEl.className = "score-number score-medium";
    barEl.className = "progress-fill fill-medium";
    volEl.innerText = "~20 mm / hectare";
  } else if (score < 70) {
    badgeEl.innerText = (cat || "HIGH") + " STRESS";
    badgeEl.className = "badge badge-high";
    scoreEl.className = "score-number score-high";
    barEl.className = "progress-fill fill-high";
    volEl.innerText = "~35 mm / hectare";
  } else {
    badgeEl.innerText = "CRITICAL EMERGENCY";
    badgeEl.className = "badge badge-critical";
    scoreEl.className = "score-number score-critical";
    barEl.className = "progress-fill fill-critical";
    volEl.innerText = "~50 mm / hectare";
  }

  prioEl.innerText = "Priority: " + prio;
  actEl.innerText = act;
  if (modelEl && modelUsed) {
    modelEl.innerText = modelUsed;
  }
}

function runLiveInference() {
  const sm = parseFloat(document.getElementById('input_sm').value);
  const temp = parseFloat(document.getElementById('input_temp').value);
  const aeti = parseFloat(document.getElementById('input_aeti').value);
  const pcp = parseFloat(document.getElementById('input_pcp').value);

  const select = document.getElementById('simCropSelect');
  const crop = select.value;
  const crit_sm = parseFloat(select.options[select.selectedIndex].getAttribute('data-crit') || 32.0);
  const stageEl = document.getElementById('simGrowthStage');
  const growth_stage = stageEl ? stageEl.value : "Vegetative";
  const stageMult = STAGE_MULTIPLIERS[growth_stage] || 1.0;

  document.getElementById('label_sm').innerText = sm.toFixed(1) + '%';
  document.getElementById('label_temp').innerText = temp.toFixed(1) + '°C';
  document.getElementById('label_aeti').innerText = aeti.toFixed(2) + ' mm';
  document.getElementById('label_pcp').innerText = pcp.toFixed(2) + ' mm';
  updateDerivedToggleBox(sm, crit_sm, crop, growth_stage, null, null, stageMult);

  const user = getCurrentUser();
  const fieldId = (user && user.assigned_field_id) ? user.assigned_field_id : "SIM_PARCEL_01";

  clearTimeout(liveInferenceTimer);
  const seq = ++liveInferenceSeq;
  liveInferenceTimer = setTimeout(async () => {
    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          field_id: fieldId,
          crop_type: crop,
          growth_stage: growth_stage,
          soil_moisture_pct: sm,
          temperature_c: temp,
          humidity_pct: 55.0,
          rainfall_mm: pcp * 10.0,
          wapor_pcp_mm_day: pcp,
          wapor_aeti_mm_day: aeti,
          wapor_npp_gc_m2_day: 2.10,
          crop_critical_sm: crit_sm,
          save: false
        })
      });
      if (res.ok && seq === liveInferenceSeq) {
        const data = await res.json();
        const baseScore = typeof data.stress_risk_score === 'number' ? data.stress_risk_score : 0;
        const urgency = typeof data.urgency_score === 'number' ? data.urgency_score : baseScore;
        const mult = typeof data.stage_multiplier === 'number' ? data.stage_multiplier : stageMult;
        updateDerivedToggleBox(sm, crit_sm, crop, growth_stage, baseScore, urgency, mult);
        applyPredictionToUI(
          urgency,
          data.stress_risk_category.toUpperCase(),
          data.irrigation_priority,
          data.recommended_action,
          data.model_used
        );
        return;
      }
    } catch (err) {
      console.warn("Live API preview unavailable; using offline fallback", err);
    }

    if (seq !== liveInferenceSeq) return;
    const deficit = Math.max(0, 1.0 - (sm / crit_sm));
    const tempPenalty = Math.max(0, (temp - 30.0) * 1.5);
    const etPenalty = Math.max(0, (aeti - pcp) * 4.0);
    const baseScore = Math.min(100.0, Math.max(0.0, (deficit * 70.0) + tempPenalty + etPenalty));
    const urgency = Math.min(100.0, baseScore * stageMult);
    updateDerivedToggleBox(sm, crit_sm, crop, growth_stage, baseScore, urgency, stageMult);
    let cat = "LOW", prio = "Low (Adequate Moisture)", act = "Optimal moisture maintained.";
    if (urgency >= 70) { cat = "CRITICAL"; prio = "Critical (Immediate Action Required)"; act = "Trigger emergency irrigation immediately."; }
    else if (urgency >= 45) { cat = "HIGH"; prio = "High (Within 48h)"; act = "Schedule full irrigation cycle within 48h."; }
    else if (urgency >= 25) { cat = "MEDIUM"; prio = "Moderate (Monitor 3-5 days)"; act = "Monitor soil depletion; plan top-up irrigation."; }
    applyPredictionToUI(urgency, cat, prio, act, "Offline Agronomic Fallback");
  }, 50);
}

async function savePredictionToDatabase() {
  const sm = parseFloat(document.getElementById('input_sm').value);
  const temp = parseFloat(document.getElementById('input_temp').value);
  const aeti = parseFloat(document.getElementById('input_aeti').value);
  const pcp = parseFloat(document.getElementById('input_pcp').value);
  const select = document.getElementById('simCropSelect');
  const crop = select.value;
  const crit_sm = parseFloat(select.options[select.selectedIndex].getAttribute('data-crit') || 35.0);
  const user = getCurrentUser();
  const fieldId = (user && user.assigned_field_id) ? user.assigned_field_id : "SIM_PARCEL";

  let score = parseFloat(document.getElementById('simScore').innerText);
  let prio = document.getElementById('simPriority').innerText.replace('Priority: ', '');
  let badge = document.getElementById('simBadge').innerText;
  const btnText = document.getElementById('saveBtnText');

  btnText.innerText = "Saving to SQL...";

  let newId = "PRED_" + Math.random().toString(16).substring(2, 10).toUpperCase();
  let now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  // Attempt live POST to FastAPI /api/predict (save: true)
  const stageEl = document.getElementById('simGrowthStage');
  const growth_stage = stageEl ? stageEl.value : "Vegetative";
  try {
    const payload = {
      field_id: fieldId,
      crop_type: crop,
      growth_stage: growth_stage,
      soil_moisture_pct: sm,
      temperature_c: temp,
      humidity_pct: 55.0,
      rainfall_mm: pcp * 10.0,
      wapor_pcp_mm_day: pcp,
      wapor_aeti_mm_day: aeti,
      wapor_npp_gc_m2_day: 2.10,
      crop_critical_sm: crit_sm,
      save: true
    };

    const res = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      newId = data.prediction_id || newId;
      now = data.timestamp || now;
      if (typeof data.stress_risk_score === 'number') {
        score = data.stress_risk_score;
        badge = data.stress_risk_category || badge;
        prio = data.irrigation_priority || prio;
        applyPredictionToUI(score, badge.toUpperCase(), prio, data.recommended_action || "", data.model_used);
      }
    }
  } catch (err) {
    console.warn("API offline; logged client-side", err);
  }

  auditLogs.unshift({
    id: newId,
    field: fieldId,
    crop: crop,
    sm: sm,
    temp: temp,
    score: score,
    cat: badge,
    prio: prio,
    time: now
  });

  renderAuditLogs();
  btnText.innerText = "Saved to Database!";
  showToast(`Record ${newId} logged successfully`, "💾");
  setTimeout(() => { btnText.innerText = "Save Record to Database"; }, 2000);
  switchTab('tab-audit');
}

async function fetchHistoryFromBackend() {
  try {
    const res = await fetch('/api/history?limit=15', { headers: { 'Accept': 'application/json' } });
    if (res.ok) {
      const data = await res.json();
      if (data.history) {
        auditLogs = data.history.map(row => ({
          id: row.prediction_id,
          field: row.field_id,
          crop: row.crop_type,
          sm: row.soil_moisture_pct,
          temp: row.temperature_c,
          score: row.stress_risk_score,
          cat: row.stress_risk_category,
          prio: row.irrigation_priority,
          time: row.timestamp
        }));
        renderAuditLogs();
        document.getElementById('auditDbBadge').innerText = `Backend: ${data.database_backend || 'SQL'}`;
        showToast("Database records synchronized", "🔄");
        return;
      }
    }
  } catch (e) {
    console.warn("Could not sync history from backend", e);
  }
  renderAuditLogs();
}

async function clearPredictionHistory() {
  if (!confirm("Are you sure you want to clear all saved predictions from the database?")) {
    return;
  }
  try {
    const res = await fetch('/api/clear-history', {
      method: 'POST',
      headers: { 'Accept': 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      auditLogs = [];
      renderAuditLogs();
      showToast(data.message || "All predictions cleared!", "🗑️");
      return;
    }
  } catch (e) {
    console.warn("API offline; cleared local view", e);
  }
  auditLogs = [];
  renderAuditLogs();
  showToast("Prediction list cleared!", "🗑️");
}

async function deletePredictionRow(predId) {
  try {
    const res = await fetch(`/api/history/${encodeURIComponent(predId)}`, { method: 'DELETE' });
    if (res.ok) {
      auditLogs = auditLogs.filter(r => r.id !== predId);
      renderAuditLogs();
      showToast(`Deleted prediction ${predId}`, "🗑️");
      return;
    }
  } catch (e) {
    console.warn("Delete failed", e);
  }
}

async function fetchSavedFieldsAndRanking() {
  try {
    const [fRes, rRes] = await Promise.all([
      fetch('/api/saved-fields?limit=50', { headers: { 'Accept': 'application/json' } }),
      fetch('/api/priority-ranking?limit=15', { headers: { 'Accept': 'application/json' } })
    ]);
    if (fRes.ok) {
      const fData = await fRes.json();
      const tbody = document.getElementById('savedFieldsTableBody');
      if (tbody && fData.fields) {
        tbody.innerHTML = "";
        fData.fields.forEach(f => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td style="font-weight:700; color:#047857;">${f.field_id}</td>
            <td>${f.crop_type || '-'}</td>
            <td>${f.growth_stage || 'Vegetative'}</td>
            <td>${f.soil_moisture_pct ?? '-'}%</td>
            <td>${f.crop_critical_sm ?? '-'}%</td>
            <td>
              <button onclick="editSavedField('${f.field_id}', ${f.soil_moisture_pct ?? 25})" class="btn-classic-secondary" style="padding:2px 6px; font-size:10px;">Edit</button>
              <button onclick="deleteSavedField('${f.field_id}')" class="btn-classic-secondary" style="padding:2px 6px; font-size:10px; color:#b91c1c;">Delete</button>
            </td>
          `;
          tbody.appendChild(tr);
        });
      }
    }
    if (rRes.ok) {
      const rData = await rRes.json();
      const rtbody = document.getElementById('rankingTableBody');
      if (rtbody && rData.ranked_fields) {
        rtbody.innerHTML = "";
        rData.ranked_fields.forEach(r => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td style="font-weight:700;">#${r.rank}</td>
            <td style="font-weight:700; color:#047857;">${r.field_id}</td>
            <td>${r.crop_type}</td>
            <td>${r.growth_stage} (×${r.stage_multiplier})</td>
            <td>${r.soil_moisture_pct}%</td>
            <td style="font-weight:700;">${r.urgency_score}</td>
            <td><span class="badge badge-neutral" style="font-size:10px;">${r.stress_risk_category}</span></td>
          `;
          rtbody.appendChild(tr);
        });
      }
    }
  } catch (e) {
    console.warn("Could not fetch saved fields / ranking", e);
  }
}

async function editSavedField(fieldId, currentSm) {
  const newSmStr = prompt(`Update Soil Moisture (%) for ${fieldId}:`, currentSm);
  if (newSmStr === null) return;
  const newSm = parseFloat(newSmStr);
  if (isNaN(newSm) || newSm < 0 || newSm > 100) {
    showToast("Invalid soil moisture (must be 0–100%)", "⚠️");
    return;
  }
  try {
    const res = await fetch(`/api/fields/${encodeURIComponent(fieldId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ soil_moisture_pct: newSm })
    });
    if (res.ok) {
      showToast(`Updated ${fieldId} moisture to ${newSm}%`, "✅");
      fetchSavedFieldsAndRanking();
    }
  } catch (e) {
    console.warn("Update failed", e);
  }
}

async function deleteSavedField(fieldId) {
  if (!confirm(`Delete field ${fieldId} and its linked predictions?`)) return;
  try {
    const res = await fetch(`/api/fields/${encodeURIComponent(fieldId)}`, { method: 'DELETE' });
    if (res.ok) {
      showToast(`Deleted field ${fieldId}`, "🗑️");
      fetchSavedFieldsAndRanking();
      fetchHistoryFromBackend();
    }
  } catch (e) {
    console.warn("Delete field failed", e);
  }
}

function renderAuditLogs() {
  const tbody = document.getElementById('auditTableBody');
  tbody.innerHTML = "";
  auditLogs.forEach(log => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight:700; color:#047857;">${log.id}</td>
      <td>${log.field}</td>
      <td style="font-weight:600;">${log.crop}</td>
      <td>${log.sm}%</td>
      <td>${log.temp}°C</td>
      <td style="font-weight:700;">${log.score}</td>
      <td><span class="badge badge-neutral" style="font-size:10px;">${log.cat}</span></td>
      <td>${log.prio}</td>
      <td style="color:#64748b;">${log.time}</td>
      <td><button onclick="deletePredictionRow('${log.id}')" class="btn-classic-secondary" style="padding:2px 6px; font-size:10px; color:#b91c1c;">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function toggleSlipModal(show) {
  const modal = document.getElementById('slipModal');
  if (show) modal.classList.remove('hidden');
  else modal.classList.add('hidden');
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem('kjm_user');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function logoutUser() {
  localStorage.removeItem('kjm_user');
  localStorage.removeItem('kjm_token');
  window.location.href = 'login.html';
}

function openSlipModalCurrent() {
  const sm = document.getElementById('input_sm').value;
  const score = parseFloat(document.getElementById('simScore').innerText);
  const prio = document.getElementById('simPriority').innerText;
  const act = document.getElementById('simAction').innerText;
  const crop = document.getElementById('simCropSelect').value;
  const vol = document.getElementById('simWaterVol').innerText;
  const user = getCurrentUser();
  const plotLabel = (user && user.role === 'farmer' && user.assigned_field_id)
    ? `${user.assigned_field_id} • ${user.full_name} (${crop})`
    : `CUSTOM_PLOT (${crop})`;

  document.getElementById('slipModalSm').innerText = sm + '%';
  document.getElementById('slipModalPlot').innerText = plotLabel;
  document.getElementById('slipModalPriority').innerText = prio.replace('Priority: ', '');
  document.getElementById('slipModalDetail').innerText = act;
  document.getElementById('slipModalWater').innerText = vol;

  const box = document.getElementById('slipModalBox');
  if (score < 25) {
    box.className = "slip-box slip-box-low";
  } else if (score < 45) {
    box.className = "slip-box slip-box-medium";
  } else if (score < 70) {
    box.className = "slip-box slip-box-high";
  } else {
    box.className = "slip-box slip-box-critical";
  }

  toggleSlipModal(true);
}

// Health check on load
async function checkBackendHealth() {
  try {
    const res = await fetch('/api/model-info', { headers: { 'Accept': 'application/json' } });
    if (res.ok) {
      const d = await res.json();
      console.log("Backend healthy:", d);
    }
  } catch (err) {
    console.warn("Operating in client standalone mode");
  }
}

// Initialize on window load
window.onload = function() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return;
  }

  const badgeNameEl = document.getElementById('userSessionName');
  if (badgeNameEl) {
    badgeNameEl.innerText = `${user.full_name} (${user.assigned_field_id || 'FIELD_0001'})`;
  }

  renderParcels();
  if (user.role === 'farmer' && user.assigned_field_id) {
    const ownParcel = SAMPLE_PARCELS.find(p => p.id === user.assigned_field_id);
    if (ownParcel) {
      document.getElementById('input_sm').value = ownParcel.sm;
      document.getElementById('input_temp').value = ownParcel.temp;
      document.getElementById('input_aeti').value = ownParcel.aeti;
      document.getElementById('input_pcp').value = ownParcel.pcp || 0.05;
      document.getElementById('simCropSelect').value = ownParcel.crop;
      onCropChanged();
    }
  }
  runLiveInference();
  renderAuditLogs();
  checkBackendHealth();
  fetchHistoryFromBackend();
  fetchSavedFieldsAndRanking();
  showToast(`Welcome, ${user.full_name}!`, "👋");
};
