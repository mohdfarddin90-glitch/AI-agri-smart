# AgriVision XR: AR/VR-Based Smart Agriculture Training and Field Assistance System

A responsive, zero-install full-stack WebAR / WebVR agriculture web application built with **HTML5, Tailwind CSS, ES6+ JavaScript, Three.js, WebRTC, Web Speech API**, and a **Python Flask** backend.

## Features

1. **Landing Dashboard & Live QR Code Modal**
   - Quick-launch cards for VR Training, AR Field Assistant, and Live IoT Telemetry.
   - Built-in **Scan on Phone (QR Code)** modal powered by `qrcode.js` (with server-side `/api/qr` PNG fallback), deep-link presets (`?mode=ar`, `?mode=vr`), and one-click PNG download.
2. **Module 1: Browser-Based VR Farm Training Simulator (`Three.js`)**
   - Works on laptop (Mouse drag + Scroll + WASD/Arrow keys) and mobile (Touch drag + On-screen D-Pad + Mobile Gyroscope + VR Cardboard Split-Screen Stereo).
   - **3 Interactive Modules** with guided steps & live completion score (`0–300`):
     - *Precision Drip Irrigation Setup* (animated water-flow & drip particles)
     - *Safe Pesticide Calibration & Spraying* (crop dosage + PSI calibration + 3D mist spray particles)
     - *Crop Disease Identification Quiz* (Tomato, Paddy, Cotton 3D plants with procedural leaf symptom textures)
3. **Module 2: Mobile WebAR Field Assistant**
   - Live smartphone rear camera (`navigator.mediaDevices.getUserMedia`) + built-in **Demo Sample Leaf Mode** + custom leaf photo upload.
   - Real-time AI/AR HUD overlay with floating 3D-style bounding boxes, animated 3D arrows, organic & chemical treatments, and exact dosages per liter.
   - **AR Equipment Maintenance Mode** for Tractor & Centrifugal Water Pump with pulsing interactive hotspots.
4. **Module 3: Live Field Telemetry & Vernacular Voice Assistant**
   - Interactive sliders for Soil Moisture, NPK, Temperature, Humidity, and Soil pH that dynamically update AR & field alerts.
   - Multi-language Text-to-Speech via browser **Web Speech API** in **English, Hindi, and Kannada**.

## Quick Start (Local)

```bash
pip install -r requirements.txt
python app.py
```

Open `http://localhost:5000` in your browser.

## Deployment (Render / Vercel)

- **Render**: Includes `Procfile` and `render.yaml` (`gunicorn app:app`).
- **Vercel**: Includes `vercel.json` routing all paths to `app.py`.
- **Mobile Camera HTTPS Tip**: Mobile browsers require `https://` for `getUserMedia` camera access. Once deployed to Render or Vercel, scan the QR code from the navbar to open the AR Field Assistant directly on any smartphone.
