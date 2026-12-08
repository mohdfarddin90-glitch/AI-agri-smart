/**
 * main.js — Application Router, Deep-Link Mode Handling & Shared State Sync
 */

const App = {
  currentView: 'home',

  init() {
    Voice.init();
    Telemetry.init();
    ARAssistant.init();
    CropLibrary.init();
    QRModal.init();

    // Sync AR diagnosis IoT context when telemetry sliders move
    window.addEventListener('agrivision:telemetry', () => {
      if (ARAssistant.lastDiagnosis && ARAssistant.subMode === 'leaf') {
        const hum = Telemetry.state.humidity;
        const moist = Telemetry.state.moisture;
        const iotEl = document.getElementById('ar-iot-correlation');
        if (iotEl) {
          if (moist < 30) {
            iotEl.textContent = `IoT Alert: Low soil moisture (${Math.round(moist)}%) — trigger drip irrigation alongside treatment.`;
          } else if (hum >= 78) {
            iotEl.textContent = `IoT Alert: High humidity (${Math.round(hum)}%) accelerates fungal spore spread!`;
          } else {
            iotEl.textContent = `IoT Context: Moisture ${Math.round(moist)}%, Humidity ${Math.round(hum)}% (normal baseline).`;
          }
        }
      }
    });

    // Re-render active VR instruction text on language switch
    window.addEventListener('agrivision:langchange', () => {
      if (VRSimulator.initialized && VRSimulator.activeModule === 'irrigation') {
        VRSimulator.renderIrrigationSteps();
      }
    });

    // Support direct QR deep-linking (?mode=ar, ?mode=vr, ?mode=telemetry)
    const params = new URLSearchParams(window.location.search);
    const startMode = params.get('mode');
    if (startMode && ['home', 'vr', 'ar', 'telemetry'].includes(startMode)) {
      this.navigate(startMode);
    } else {
      this.navigate('home');
    }
  },

  navigate(viewName) {
    this.currentView = viewName;

    // Toggle visible view section
    document.querySelectorAll('.app-view').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });

    // Update desktop & mobile navbar tab styling
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const isMatch = btn.getAttribute('data-nav') === viewName;
      btn.classList.toggle('text-emerald-100', isMatch);
      btn.classList.toggle('bg-emerald-500/20', isMatch);
      btn.classList.toggle('border', isMatch);
      btn.classList.toggle('border-emerald-400/40', isMatch);
      btn.classList.toggle('text-slate-300', !isMatch);
    });

    // Lazy-init or resize Three.js VR canvas when VR Simulator becomes visible
    if (viewName === 'vr') {
      if (!VRSimulator.initialized) {
        requestAnimationFrame(() => VRSimulator.init());
      } else {
        requestAnimationFrame(() => VRSimulator.onResize());
        setTimeout(() => VRSimulator.onResize(), 80);
      }
    }

    // Re-draw Demo Leaf canvas cleanly when AR view opens
    if (viewName === 'ar' && ARAssistant.inputMode === 'demo') {
      setTimeout(() => ARAssistant.drawDemoLeaf(), 60);
    }

    // Scroll to top smoothly on mobile view transitions
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
window.App = App;
