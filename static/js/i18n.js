/**
 * i18n.js — Multilingual UI & Web Speech API Vernacular Voice Engine
 * Supports English (en), Hindi (hi), and Kannada (kn).
 */

const TRANSLATIONS = {
  en: {
    brandSubtitle: 'Smart Agriculture WebAR & WebVR',
    navOverview: 'Overview',
    navVR: 'VR Simulator',
    navAR: 'AR Assistant',
    navTelemetry: 'IoT & Voice',
    scanPhoneBtn: 'Scan on Phone (QR)',
    heroBadge: 'Zero-Install WebAR & WebVR • Desktop + Mobile Ready',
    heroTitle: 'AgriVision XR: Smart Agriculture Training & Field Assistance',
    heroDesc:
      'Train farmers in interactive 3D WebVR environments, diagnose crop diseases & tractor maintenance with live smartphone WebAR HUD overlays, and monitor real-time IoT soil telemetry with English, Hindi, and Kannada voice guidance.',
    launchVR: 'Launch VR Training',
    launchAR: 'Open AR Field Scanner',
    mobileDemoBtn: 'Demo on Smartphone (QR)',
    liveStatusTitle: 'Live Field Snapshot',
    cardVRTitle: '1. VR Farm Training Simulator',
    cardVRDesc:
      'Interactive 3D farm supporting laptop WASD/mouse and mobile gyroscope or VR Cardboard split-screen. Master Drip Irrigation, Pesticide Calibration, and Crop Disease ID.',
    cardARTitle: '2. AR Field Assistant',
    cardARDesc:
      'Live smartphone camera overlay with Demo Sample Leaf Mode for indoor demos. Displays 3D AR bounding boxes, dosage per liter, animated arrows & tractor/pump hotspots.',
    cardTelTitle: '3. Live IoT Telemetry & Voice',
    cardTelDesc:
      'Simulate real-time Soil Moisture, NPK, Temp, Humidity, and pH with live sliders to trigger dynamic AR alerts and listen to multilingual Web Speech guidance.',
    vrHeading: 'VR Farm Training Simulator',
    arHeading: 'Mobile WebAR Field Assistant',
    telHeading: 'Live Field IoT Telemetry & Vernacular Voice Assistant',
    speakBtn: 'Speak',
    langName: 'English'
  },
  hi: {
    brandSubtitle: 'स्मार्ट कृषि WebAR और WebVR',
    navOverview: 'डैशबोर्ड',
    navVR: 'VR प्रशिक्षण',
    navAR: 'AR फील्ड सहायक',
    navTelemetry: 'IoT और आवाज़',
    scanPhoneBtn: 'फोन पर स्कैन करें (QR)',
    heroBadge: 'बिना ऐप इंस्टॉल WebAR और WebVR • लैपटॉप + मोबाइल तैयार',
    heroTitle: 'AgriVision XR: स्मार्ट कृषि प्रशिक्षण एवं फील्ड सहायता प्रणाली',
    heroDesc:
      'इंटरैक्टिव 3D WebVR में सिंचाई और कीटनाशक छिड़काव का अभ्यास करें, मोबाइल WebAR कैमरे से फसल रोग की पहचान करें और हिंदी, कन्नड़ व अंग्रेजी में लाइव IoT सलाह सुनें।',
    launchVR: 'VR प्रशिक्षण शुरू करें',
    launchAR: 'AR स्कैनर खोलें',
    mobileDemoBtn: 'स्मार्टफोन पर डेमो (QR)',
    liveStatusTitle: 'लाइव खेत स्थिति',
    cardVRTitle: '1. VR फार्म प्रशिक्षण सिम्युलेटर',
    cardVRDesc:
      'लैपटॉप माउस/WASD और मोबाइल जायरोस्कोप/VR कार्डबोर्ड के साथ 3D खेत में ड्रिप सिंचाई, कीटनाशक मात्रा और फसल रोग पहचान सीखें।',
    cardARTitle: '2. AR फील्ड सहायक',
    cardARDesc:
      'लाइव स्मार्टफोन कैमरा और डेमो लीफ मोड के साथ 3D AR बाउंडिंग बॉक्स, प्रति लीटर दवा की मात्रा और ट्रैक्टर/पंप रखरखाव देखें।',
    cardTelTitle: '3. लाइव IoT टेलीमेट्री और आवाज़',
    cardTelDesc:
      'मिट्टी की नमी, NPK, तापमान, आर्द्रता और pH स्लाइडर बदलकर तुरंत AR अलर्ट और हिंदी/कन्नड़/अंग्रेजी वॉइस गाइडेंस सुनें।',
    vrHeading: 'VR फार्म प्रशिक्षण सिम्युलेटर',
    arHeading: 'मोबाइल WebAR फील्ड सहायक',
    telHeading: 'लाइव IoT टेलीमेट्री और बहुभाषी वॉइस सहायक',
    speakBtn: 'सुनें',
    langName: 'हिंदी (Hindi)'
  },
  kn: {
    brandSubtitle: 'ಸ್ಮಾರ್ಟ್ ಕೃಷಿ WebAR ಮತ್ತು WebVR',
    navOverview: 'ಮುಖಪುಟ',
    navVR: 'VR ತರಬೇತಿ',
    navAR: 'AR ಕ್ಷೇತ್ರ ಸಹಾಯಕ',
    navTelemetry: 'IoT ಮತ್ತು ಧ್ವನಿ',
    scanPhoneBtn: 'ಫೋನ್‌ನಲ್ಲಿ ಸ್ಕ್ಯಾನ್ (QR)',
    heroBadge: 'ಇನ್‌ಸ್ಟಾಲ್ ರಹಿತ WebAR & WebVR • ಲ್ಯಾಪ್‌ಟಾಪ್ + ಮೊಬೈಲ್ ಸಿದ್ಧ',
    heroTitle: 'AgriVision XR: ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ತರಬೇತಿ ಮತ್ತು ಕ್ಷೇತ್ರ ಸಹಾಯ ವ್ಯವಸ್ಥೆ',
    heroDesc:
      '3D WebVR ಪರಿಸರದಲ್ಲಿ ಹನಿ ನೀರಾವರಿ ಮತ್ತು ಸಿಂಪಡಣೆ ತರಬೇತಿ ಪಡೆಯಿರಿ, ಸ್ಮಾರ್ಟ್‌ಫೋನ್ WebAR ಕ್ಯಾಮೆರಾದಿಂದ ಬೆಳೆ ರೋಗಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ ಮತ್ತು ಕನ್ನಡ, ಹಿಂದಿ ಹಾಗೂ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ.',
    launchVR: 'VR ತರಬೇತಿ ಪ್ರಾರಂಭಿಸಿ',
    launchAR: 'AR ಸ್ಕ್ಯಾನರ್ ತೆರೆಯಿರಿ',
    mobileDemoBtn: 'ಮೊಬೈಲ್‌ನಲ್ಲಿ ಡೆಮೊ (QR)',
    liveStatusTitle: 'ಲೈವ್ ಕ್ಷೇತ್ರ ಸ್ಥಿತಿ',
    cardVRTitle: '1. VR ಕೃಷಿ ತರಬೇತಿ ಸಿಮ್ಯುಲೇಟರ್',
    cardVRDesc:
      'ಲ್ಯಾಪ್‌ಟಾಪ್ WASD/ಮೌಸ್ ಮತ್ತು ಮೊಬೈಲ್ ಗೈರೊಸ್ಕೋಪ್/VR ಕಾರ್ಡ್‌ಬೋರ್ಡ್ ಮೂಲಕ ಹನಿ ನೀರಾವರಿ, ಔಷಧ ಮಾಪನ ಮತ್ತು ಬೆಳೆ ರೋಗ ಪತ್ತೆ ಕಲಿಯಿರಿ.',
    cardARTitle: '2. AR ಕ್ಷೇತ್ರ ಸಹಾಯಕ',
    cardARDesc:
      'ಲೈವ್ ಕ್ಯಾಮೆರಾ ಮತ್ತು ಡೆಮೊ ಎಲೆ ಮೋಡ್ ಮೂಲಕ 3D AR ಬೌಂಡಿಂಗ್ ಬಾಕ್ಸ್, ಪ್ರತಿ ಲೀಟರ್ ಪ್ರಮಾಣ ಮತ್ತು ಟ್ರ್ಯಾಕ್ಟರ್/ಪಂಪ್ ನಿರ್ವಹಣೆ ನೋಡಿ.',
    cardTelTitle: '3. ಲೈವ್ IoT ಟೆಲಿಮೆಟ್ರಿ ಮತ್ತು ಧ್ವನಿ',
    cardTelDesc:
      'ಮಣ್ಣಿನ ತೇವಾಂಶ, NPK, ತಾಪಮಾನ, ಆರ್ದ್ರತೆ ಮತ್ತು pH ಸ್ಲೈಡರ್‌ಗಳನ್ನು ಬದಲಾಯಿಸಿ ತಕ್ಷಣದ AR ಎಚ್ಚರಿಕೆ ಮತ್ತು ಕನ್ನಡ ಧ್ವನಿ ಸಲಹೆ ಪಡೆಯಿರಿ.',
    vrHeading: 'VR ಕೃಷಿ ತರಬೇತಿ ಸಿಮ್ಯುಲೇಟರ್',
    arHeading: 'ಮೊಬೈಲ್ WebAR ಕ್ಷೇತ್ರ ಸಹಾಯಕ',
    telHeading: 'ಲೈವ್ IoT ಟೆಲಿಮೆಟ್ರಿ ಮತ್ತು ಬಹುಭಾಷಾ ಧ್ವನಿ ಸಹಾಯಕ',
    speakBtn: 'ಕೇಳಿ',
    langName: 'ಕನ್ನಡ (Kannada)'
  }
};

const I18n = {
  lang: 'en',

  setLanguage(newLang) {
    if (!TRANSLATIONS[newLang]) return;
    this.lang = newLang;

    // Update all DOM elements with data-i18n
    const dict = TRANSLATIONS[newLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    // Update language toggle button styling across navbar & voice studio
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const btnLang = btn.getAttribute('data-lang-btn');
      const isActive = btnLang === newLang;
      if (btn.classList.contains('btn-ag-glass')) {
        btn.classList.toggle('active', isActive);
      } else {
        btn.classList.toggle('bg-emerald-500', isActive);
        btn.classList.toggle('text-emerald-950', isActive);
        btn.classList.toggle('text-slate-300', !isActive);
      }
    });

    const homeLangEl = document.getElementById('home-stat-lang');
    const voiceBadgeEl = document.getElementById('voice-lang-badge');
    if (homeLangEl) homeLangEl.textContent = dict.langName;
    if (voiceBadgeEl) voiceBadgeEl.textContent = dict.langName;

    // Notify listeners (AR / VR / Telemetry) so dynamic cards re-localize if needed
    window.dispatchEvent(new CustomEvent('agrivision:langchange', { detail: { lang: newLang } }));
  },

  t(key) {
    return (TRANSLATIONS[this.lang] && TRANSLATIONS[this.lang][key]) || TRANSLATIONS.en[key] || key;
  }
};

/**
 * Web Speech API Vernacular Voice Engine
 * Picks the best available voice for en-IN/en-US, hi-IN, or kn-IN.
 */
const Voice = {
  isSpeaking: false,
  voices: [],

  init() {
    if (!('speechSynthesis' in window)) return;
    const loadVoices = () => {
      this.voices = window.speechSynthesis.getVoices() || [];
    };
    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  },

  speak(text, forcedLang) {
    const langCode = forcedLang || I18n.lang || 'en';
    const transcriptBox = document.getElementById('voice-transcript-box');
    if (transcriptBox && text) {
      transcriptBox.textContent = text;
    }

    if (!('speechSynthesis' in window) || !text) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);

    const localeMap = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' };
    const targetLocale = localeMap[langCode] || 'en-US';
    utterance.lang = targetLocale;
    utterance.rate = 0.98;
    utterance.pitch = 1.0;

    // Match best local TTS voice if installed
    const voices = this.voices.length ? this.voices : window.speechSynthesis.getVoices();
    const exactVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langCode.toLowerCase()));
    if (exactVoice) {
      utterance.voice = exactVoice;
    }

    const stopBtn = document.getElementById('global-stop-voice-btn');
    utterance.onstart = () => {
      this.isSpeaking = true;
      if (stopBtn) stopBtn.classList.remove('hidden');
    };
    utterance.onend = () => {
      this.isSpeaking = false;
      if (stopBtn) stopBtn.classList.add('hidden');
    };
    utterance.onerror = () => {
      this.isSpeaking = false;
      if (stopBtn) stopBtn.classList.add('hidden');
    };

    window.speechSynthesis.speak(utterance);
  },

  stop() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isSpeaking = false;
    const stopBtn = document.getElementById('global-stop-voice-btn');
    if (stopBtn) stopBtn.classList.add('hidden');
  }
};

window.I18n = I18n;
window.Voice = Voice;
