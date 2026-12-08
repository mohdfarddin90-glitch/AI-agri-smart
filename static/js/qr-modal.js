/**
 * qr-modal.js — Live QR Code Generator Modal for Instant Mobile Testing
 * Uses qrcode.js on the client with automatic fallback to Flask `/api/qr` PNG endpoint.
 */

const QRModal = {
  modalEl: null,
  urlInput: null,
  boxEl: null,

  init() {
    this.modalEl = document.getElementById('qr-modal');
    this.urlInput = document.getElementById('qr-url-input');
    this.boxEl = document.getElementById('qr-canvas-box');

    if (this.urlInput && !this.urlInput.value) {
      this.urlInput.value = window.location.origin + window.location.pathname;
    }

    // Close modal on backdrop click or Escape key
    if (this.modalEl) {
      this.modalEl.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.close();
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modalEl && !this.modalEl.classList.contains('hidden')) {
        this.close();
      }
    });
  },

  open() {
    if (!this.modalEl) return;
    if (this.urlInput && !this.urlInput.value.trim()) {
      this.urlInput.value = window.location.origin + window.location.pathname;
    }
    this.modalEl.classList.remove('hidden');
    this.updateLocalhostBanner();
    this.renderQR();
  },

  close() {
    if (this.modalEl) this.modalEl.classList.add('hidden');
  },

  updateLocalhostBanner() {
    const banner = document.getElementById('qr-localhost-warning');
    if (!banner || !this.urlInput) return;
    const val = this.urlInput.value.toLowerCase();
    const isLocal = val.includes('localhost') || val.includes('127.0.0.1');
    banner.classList.toggle('hidden', !isLocal);
  },

  setModeSuffix(suffix) {
    if (!this.urlInput) return;
    const raw = (this.urlInput.value || window.location.origin).split('?')[0];
    this.urlInput.value = raw + suffix;
    this.renderQR();
  },

  renderQR() {
    if (!this.boxEl || !this.urlInput) return;
    const targetUrl = (this.urlInput.value || window.location.href).trim();
    this.updateLocalhostBanner();

    this.boxEl.innerHTML = '';

    if (typeof QRCode !== 'undefined') {
      try {
        new QRCode(this.boxEl, {
          text: targetUrl,
          width: 200,
          height: 200,
          colorDark: '#064e3b',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.M
        });
        return;
      } catch (_) {
        // Fall through to backend QR endpoint
      }
    }

    // Reliable server-side PNG fallback via /api/qr
    const img = document.createElement('img');
    img.src = `/api/qr?url=${encodeURIComponent(targetUrl)}`;
    img.alt = 'AgriVision XR QR Code';
    img.width = 200;
    img.height = 200;
    this.boxEl.appendChild(img);
  },

  async copyUrl() {
    if (!this.urlInput) return;
    try {
      await navigator.clipboard.writeText(this.urlInput.value);
      const btn = event && event.currentTarget;
      if (btn) {
        const prev = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => (btn.textContent = prev), 1400);
      }
    } catch (_) {
      this.urlInput.select();
      document.execCommand('copy');
    }
  },

  downloadPNG() {
    const targetUrl = (this.urlInput?.value || window.location.href).trim();
    const canvas = this.boxEl?.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'agrivision-xr-qr.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      return;
    }

    // Fallback to backend PNG download
    const link = document.createElement('a');
    link.download = 'agrivision-xr-qr.png';
    link.href = `/api/qr?url=${encodeURIComponent(targetUrl)}`;
    link.click();
  }
};

window.QRModal = QRModal;
