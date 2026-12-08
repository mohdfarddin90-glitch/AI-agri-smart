/**
 * telemetry.js — Live Simulated IoT Soil & Microclimate Telemetry Engine
 * Drives interactive presentation sliders, evaluates dynamic AR/field alerts,
 * syncs with Flask /api/telemetry, and generates localized EN/HI/KN voice summaries.
 */

const Telemetry = {
  state: {
    moisture: 48,
    nitrogen: 68,
    phosphorus: 42,
    potassium: 55,
    temperature: 28,
    humidity: 64,
    ph: 6.5
  },
  alerts: [],
  streamTimer: null,

  init() {
    this.syncSlidersFromState();
    this.evaluateAndBroadcast();
  },

  syncSlidersFromState() {
    const keys = ['moisture', 'nitrogen', 'phosphorus', 'potassium', 'temperature', 'humidity', 'ph'];
    keys.forEach((k) => {
      const slider = document.getElementById(`slider-${k}`);
      if (slider) slider.value = this.state[k];
    });
    this.updateLabels();
  },

  updateLabels() {
    const s = this.state;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('val-moisture', `${Math.round(s.moisture)}%`);
    set('val-ph', Number(s.ph).toFixed(1));
    set('val-temperature', `${Math.round(s.temperature)}°C`);
    set('val-humidity', `${Math.round(s.humidity)}%`);
    set('val-nitrogen', `${Math.round(s.nitrogen)}`);
    set('val-phosphorus', `${Math.round(s.phosphorus)}`);
    set('val-potassium', `${Math.round(s.potassium)}`);

    // Update Home Snapshot & AR HUD Top Bar
    set('home-stat-moisture', `${Math.round(s.moisture)}%`);
    set('home-stat-climate', `${Math.round(s.temperature)}°C • ${Math.round(s.humidity)}%`);
    set('ar-hud-telemetry', `Moisture: ${Math.round(s.moisture)}% | RH: ${Math.round(s.humidity)}% | pH: ${Number(s.ph).toFixed(1)}`);
  },

  onSliderChange() {
    const read = (k) => {
      const el = document.getElementById(`slider-${k}`);
      return el ? parseFloat(el.value) : this.state[k];
    };
    this.state = {
      moisture: read('moisture'),
      nitrogen: read('nitrogen'),
      phosphorus: read('phosphorus'),
      potassium: read('potassium'),
      temperature: read('temperature'),
      humidity: read('humidity'),
      ph: read('ph')
    };
    this.updateLabels();
    this.evaluateAndBroadcast();
  },

  applyPreset(preset) {
    if (preset === 'optimal') {
      this.state = { moisture: 52, nitrogen: 74, phosphorus: 46, potassium: 60, temperature: 27, humidity: 60, ph: 6.6 };
    } else if (preset === 'drought') {
      this.state = { moisture: 18, nitrogen: 36, phosphorus: 28, potassium: 34, temperature: 39, humidity: 26, ph: 7.4 };
    } else if (preset === 'fungal') {
      this.state = { moisture: 82, nitrogen: 85, phosphorus: 40, potassium: 50, temperature: 25, humidity: 88, ph: 6.1 };
    }
    this.syncSlidersFromState();
    this.evaluateAndBroadcast();
  },

  toggleStream() {
    const btn = document.getElementById('tel-stream-btn');
    if (this.streamTimer) {
      clearInterval(this.streamTimer);
      this.streamTimer = null;
      if (btn) {
        btn.textContent = '⚡ Live Stream: Off';
        btn.classList.remove('active');
      }
      return;
    }

    if (btn) {
      btn.textContent = '⚡ Live Stream: On';
      btn.classList.add('active');
    }

    this.streamTimer = setInterval(() => {
      const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
      this.state.moisture = clamp(this.state.moisture + (Math.random() - 0.5) * 3, 10, 92);
      this.state.humidity = clamp(this.state.humidity + (Math.random() - 0.5) * 3, 20, 95);
      this.state.temperature = clamp(this.state.temperature + (Math.random() - 0.5) * 1.2, 14, 45);
      this.syncSlidersFromState();
      this.evaluateAndBroadcast();
    }, 2400);
  },

  computeLocalAlerts() {
    const s = this.state;
    const alerts = [];
    if (s.moisture < 30) {
      alerts.push({
        level: 'critical',
        title: 'Low Soil Moisture Alert',
        message: `Soil moisture is critically low (${Math.round(s.moisture)}%). Activate drip irrigation for 25 mins.`
      });
    } else if (s.moisture > 80) {
      alerts.push({
        level: 'warning',
        title: 'Waterlogging Risk',
        message: `Soil moisture at ${Math.round(s.moisture)}%. Pause irrigation to protect root aeration.`
      });
    }

    if (s.humidity >= 78 && s.temperature >= 20 && s.temperature <= 32) {
      alerts.push({
        level: 'warning',
        title: 'High Fungal Blight Risk',
        message: `High humidity (${Math.round(s.humidity)}%) favors Early Blight & Paddy Blast spores.`
      });
    }

    if (s.nitrogen < 40 || s.phosphorus < 25 || s.potassium < 35) {
      alerts.push({
        level: 'warning',
        title: 'NPK Nutrient Deficit',
        message: `Low NPK (${Math.round(s.nitrogen)}/${Math.round(s.phosphorus)}/${Math.round(s.potassium)}). Apply balanced fertigation.`
      });
    }

    if (s.ph < 5.5 || s.ph > 7.8) {
      alerts.push({
        level: 'warning',
        title: 'Soil pH Imbalance',
        message: `Soil pH is ${s.ph.toFixed(1)}. Target 6.0–7.2 for optimal nutrient uptake.`
      });
    }

    if (alerts.length === 0) {
      alerts.push({
        level: 'optimal',
        title: 'Optimal Agronomic Zone',
        message: 'Moisture, NPK, temperature, humidity, and pH are within healthy crop thresholds.'
      });
    }
    return alerts;
  },

  async evaluateAndBroadcast() {
    // Immediate local UI responsiveness
    this.alerts = this.computeLocalAlerts();
    this.renderAlerts();

    // Sync with Flask backend /api/telemetry without blocking sliders
    try {
      const resp = await fetch('/api/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.state)
      });
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data.alerts) && data.alerts.length) {
          this.alerts = data.alerts;
          this.renderAlerts();
        }
      }
    } catch (_) {
      // Keep local evaluation if offline
    }

    window.dispatchEvent(
      new CustomEvent('agrivision:telemetry', {
        detail: { telemetry: this.state, alerts: this.alerts }
      })
    );
  },

  renderAlerts() {
    const listEl = document.getElementById('tel-alerts-list');
    const homePill = document.getElementById('home-alert-pill');
    const arBadge = document.getElementById('ar-hud-alert-badge');

    const primary = this.alerts[0];
    if (homePill && primary) {
      homePill.textContent = `${primary.title}: ${primary.message}`;
      homePill.className =
        primary.level === 'critical'
          ? 'p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200'
          : primary.level === 'warning'
            ? 'p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200'
            : 'p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-200';
    }

    if (arBadge && primary) {
      arBadge.textContent = primary.level === 'optimal' ? 'IoT Sync: Optimal' : `AR Alert: ${primary.title}`;
      arBadge.className =
        primary.level === 'critical'
          ? 'px-3 py-1 rounded-full bg-rose-950/90 border border-rose-400/60 text-xs font-semibold text-rose-200 backdrop-blur'
          : primary.level === 'warning'
            ? 'px-3 py-1 rounded-full bg-amber-950/90 border border-amber-400/60 text-xs font-semibold text-amber-200 backdrop-blur'
            : 'px-3 py-1 rounded-full bg-emerald-950/85 border border-emerald-400/40 text-xs font-semibold text-emerald-300 backdrop-blur';
    }

    if (!listEl) return;
    listEl.innerHTML = this.alerts
      .map((a) => {
        const cls =
          a.level === 'critical'
            ? 'bg-rose-500/15 border-rose-400/40 text-rose-100'
            : a.level === 'warning'
              ? 'bg-amber-500/15 border-amber-400/40 text-amber-100'
              : 'bg-emerald-500/12 border-emerald-400/35 text-emerald-100';
        const icon = a.level === 'critical' ? '🔴' : a.level === 'warning' ? '🟠' : '🟢';
        return `
          <div class="p-3 rounded-xl border ${cls}">
            <div class="text-xs font-bold flex items-center gap-1.5">${icon} ${a.title}</div>
            <div class="text-xs opacity-90 mt-1 leading-relaxed">${a.message}</div>
          </div>
        `;
      })
      .join('');
  },

  speakTelemetryReport() {
    const s = this.state;
    const primary = this.alerts[0] || { title: 'Optimal', message: 'Field conditions look good.' };
    const lang = I18n.lang;

    let text = '';
    if (lang === 'hi') {
      const alertHi =
        s.moisture < 30
          ? 'मिट्टी में नमी कम है, कृपया 25 मिनट के लिए ड्रिप सिंचाई चालू करें।'
          : s.humidity >= 78
            ? 'उच्च आर्द्रता के कारण फफूंद रोग का खतरा है, निवारक छिड़काव करें।'
            : 'सभी सेंसर मान सामान्य सीमा में हैं।';
      text = `खेत की लाइव रिपोर्ट: मिट्टी की नमी ${Math.round(s.moisture)} प्रतिशत, तापमान ${Math.round(s.temperature)} डिग्री सेल्सियस, आर्द्रता ${Math.round(s.humidity)} प्रतिशत और मिट्टी का पीएच ${s.ph.toFixed(1)} है। ${alertHi}`;
    } else if (lang === 'kn') {
      const alertKn =
        s.moisture < 30
          ? 'ಮಣ್ಣಿನ ತೇವಾಂಶ ಕಡಿಮೆಯಾಗಿದೆ, ದಯವಿಟ್ಟು 25 ನಿಮಿಷಗಳ ಕಾಲ ಹನಿ ನೀರಾವರಿ ಪ್ರಾರಂಭಿಸಿ.'
          : s.humidity >= 78
            ? 'ಹೆಚ್ಚಿನ ಆರ್ದ್ರತೆಯಿಂದ ಶಿಲೀಂಧ್ರ ರೋಗದ ಅಪಾಯವಿದೆ, ಮುನ್ನೆಚ್ಚರಿಕೆ ಸಿಂಪಡಣೆ ಮಾಡಿ.'
            : 'ಎಲ್ಲಾ ಮಣ್ಣಿನ ಅಂಶಗಳು ಉತ್ತಮ ಸ್ಥಿತಿಯಲ್ಲಿವೆ.';
      text = `ಲೈವ್ ಕ್ಷೇತ್ರ ವರದಿ: ಮಣ್ಣಿನ ತೇವಾಂಶ ಶೇಕಡಾ ${Math.round(s.moisture)}, ತಾಪಮಾನ ${Math.round(s.temperature)} ಡಿಗ್ರಿ, ಆರ್ದ್ರತೆ ಶೇಕಡಾ ${Math.round(s.humidity)} ಮತ್ತು ಮಣ್ಣಿನ ಪಿಎಚ್ ${s.ph.toFixed(1)} ಇದೆ. ${alertKn}`;
    } else {
      text = `Live Field Report: Soil moisture is ${Math.round(s.moisture)} percent, temperature is ${Math.round(s.temperature)} degrees Celsius, humidity is ${Math.round(s.humidity)} percent, and soil pH is ${s.ph.toFixed(1)}. ${primary.title}. ${primary.message}`;
    }

    Voice.speak(text, lang);
  }
};

window.Telemetry = Telemetry;
