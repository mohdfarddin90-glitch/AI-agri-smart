/**
 * vr-simulator.js — Eye-Level Dense Realistic Indian Farm 3D & WebVR Simulator
 * -----------------------------------------------------------------------------
 * Upgraded Three.js Engine:
 * - Ground/crop eye-level default camera (y ≈ 2.2) looking across lush raised
 *   crop beds toward the ribbed blue water tank, orchard trees, rural bunds,
 *   and seamless atmospheric horizon (FogExp2 + Sky Dome Shader).
 * - Dense, lush 3D crop rows rendered via THREE.InstancedMesh (hundreds of
 *   curved leaf blades, stems, and hanging fruits/vegetables/panicles at 60 FPS).
 * - Orchard border trees (Mango, Banana, Pomegranate) + distant treeline silhouettes.
 * - Photorealistic loamy soil, wet dark mud patches around every drip emitter,
 *   and glistening water puddles (roughness: 0.12, metalness: 0.1).
 * - Seamless 200+ Crop & Leaf Library integration via `loadCropVariety(cropEntry)`.
 */

const VRSimulator = {
  initialized: false,
  scene: null,
  camera: null,
  renderer: null,
  stereoCamL: null,
  stereoCamR: null,
  container: null,
  raycaster: null,
  pointer: null,

  // Eye-level camera framing inside the Indian khet (camera y ≈ 2.2)
  target: { x: -0.35, y: 0.85, z: -0.7 },
  spherical: { radius: 5.4, theta: 0.34, phi: 1.31 },
  isDragging: false,
  dragMoved: false,
  lastPointer: { x: 0, y: 0 },
  keysPressed: {},
  gyroEnabled: false,
  stereoEnabled: false,
  baseOrientation: null,

  // Module & Scoring State
  activeModule: 'irrigation',
  scores: { irrigation: 0, pesticide: 0, disease: 0 },
  activeLibraryCrop: null,

  // Interactive 3D groups & meshes
  interactables: [],
  moduleGroups: { irrigation: null, pesticide: null, disease: null },
  irrigationCropLayer: null,
  pesticideCropLayer: null,
  irrigationState: { step: 0, waterActive: false },
  dripParticles: null,
  sprayParticles: null,
  sprayActiveTimer: 0,
  sprayerBoomGroup: null,
  soilBedMeshes: [],
  wetFurrowMeshes: [],
  wetPuddleMeshes: [],
  swayingFoliage: [],
  pulseRing: null,
  valveHandleGroup: null,
  filterHousingMesh: null,
  irrigationSensorLed: null,
  lateralPipes: [],

  // Disease Quiz State
  quizCurrentCrop: null,
  quizSolved: {},

  guidanceText: {
    irrigation: {
      en: [
        'Step 1: Click the glowing red PVC Ball Valve on the ribbed blue water tank to open water supply.',
        'Step 2: Click the metallic Sand/Disc Pressure Filter housing to regulate mainline drip pressure.',
        'Step 3: Click the black HDPE Drip Lateral Pipes along the raised soil beds to engage emitters.',
        'Step 4: Click the IoT Soil Moisture Probe to calibrate and start precision root-zone irrigation!',
        'Precision Drip Irrigation active! Water droplets and glistening soil puddles are hydrating crop roots.'
      ],
      hi: [
        'चरण 1: पानी की आपूर्ति खोलने के लिए नीले टैंक पर लगे लाल पीवीसी बॉल वाल्व पर क्लिक करें।',
        'चरण 2: दबाव नियंत्रित करने के लिए मेटैलिक प्रेशर फ़िल्टर पर क्लिक करें।',
        'चरण 3: मिट्टी की क्यारियों पर बिछी काली ड्रिप पाइप लाइन पर क्लिक करें।',
        'चरण 4: सिंचाई शुरू करने के लिए IoT मिट्टी नमी सेंसर प्रोब पर क्लिक करें।',
        'ड्रिप सिंचाई सक्रिय! पानी की बूंदें और नमी फसलों की जड़ों तक पहुंच रही हैं।'
      ],
      kn: [
        'ಹಂತ 1: ನೀರಿನ ಸರಬರಾಜು ತೆರೆಯಲು ನೀಲಿ ಟ್ಯಾಂಕ್ ಮೇಲಿನ ಕೆಂಪು ಪಿವಿಸಿ ಬಾಲ್ ವಾಲ್ವ್ ಕ್ಲಿಕ್ ಮಾಡಿ.',
        'ಹಂತ 2: ಒತ್ತಡ ನಿಯಂತ್ರಿಸಲು ಲೋಹದ ಪ್ರೆಶರ್ ಫಿಲ್ಟರ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ.',
        'ಹಂತ 3: ಮಣ್ಣಿನ ಸಾಲುಗಳ ಮೇಲಿರುವ ಕಪ್ಪು ಡ್ರಿಪ್ ಪೈಪ್‌ಗಳ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ.',
        'ಹಂತ 4: ಹನಿ ನೀರಾವರಿ ಪ್ರಾರಂಭಿಸಲು IoT ಮಣ್ಣಿನ ತೇವಾಂಶ ಸೆನ್ಸಾರ್ ಕ್ಲಿಕ್ ಮಾಡಿ.',
        'ಹನಿ ನೀರಾವರಿ ಸಕ್ರಿಯವಾಗಿದೆ! ನೀರಿನ ಹನಿಗಳು ಬೆಳೆ ಬೇರುಗಳಿಗೆ ತಲುಪುತ್ತಿವೆ.'
      ]
    }
  },

  // =========================================================================
  // PROCEDURAL CANVAS TEXTURE FACTORY (100% offline-ready)
  // =========================================================================
  createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  },

  createSoilTextures(isWet = false) {
    const size = 512;
    const diffC = this.createCanvas(size, size);
    const bumpC = this.createCanvas(size, size);
    const roughC = this.createCanvas(size, size);
    const dCtx = diffC.getContext('2d');
    const bCtx = bumpC.getContext('2d');
    const rCtx = roughC.getContext('2d');

    dCtx.fillStyle = isWet ? '#26170d' : '#5e3f29';
    dCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = isWet ? '#2f2f2f' : '#e2e2e2';
    rCtx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 16) {
      const shade = Math.sin((x / size) * Math.PI * 12) * 14;
      dCtx.fillStyle = isWet
        ? `rgba(18, 10, 5, ${0.2 + Math.abs(shade) / 85})`
        : `rgba(48, 30, 18, ${0.14 + Math.abs(shade) / 100})`;
      dCtx.fillRect(x, 0, 8, size);

      bCtx.fillStyle = shade > 0 ? 'rgba(215,215,215,0.22)' : 'rgba(52,52,52,0.22)';
      bCtx.fillRect(x, 0, 8, size);
    }

    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 0.8 + Math.random() * 2.8;
      const dark = Math.random() > 0.45;
      dCtx.fillStyle = isWet
        ? dark ? 'rgba(15, 8, 4, 0.48)' : 'rgba(72, 46, 28, 0.35)'
        : dark ? 'rgba(42, 26, 15, 0.44)' : 'rgba(130, 95, 64, 0.34)';
      dCtx.beginPath();
      dCtx.arc(x, y, r, 0, Math.PI * 2);
      dCtx.fill();

      bCtx.fillStyle = dark ? 'rgba(40,40,40,0.45)' : 'rgba(225,225,225,0.45)';
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }

    const map = new THREE.CanvasTexture(diffC);
    const bumpMap = new THREE.CanvasTexture(bumpC);
    const roughnessMap = new THREE.CanvasTexture(roughC);
    [map, bumpMap, roughnessMap].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(1.5, 4);
    });
    map.encoding = THREE.sRGBEncoding;
    return { map, bumpMap, roughnessMap };
  },

  createGrassTextures() {
    const size = 512;
    const c = this.createCanvas(size, size);
    const b = this.createCanvas(size, size);
    const ctx = c.getContext('2d');
    const bCtx = b.getContext('2d');

    ctx.fillStyle = '#3c612a';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#7a7a7a';
    bCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 7000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 3 + Math.random() * 9;
      const angle = (Math.random() - 0.5) * 0.85;
      const tone = Math.random();
      ctx.strokeStyle = tone < 0.33 ? '#4f7a38' : tone < 0.66 ? '#2e4c20' : '#6b9144';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sin(angle) * len, y - Math.cos(angle) * len);
      ctx.stroke();

      bCtx.strokeStyle = tone > 0.5 ? '#c8c8c8' : '#555555';
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x + Math.sin(angle) * len, y - Math.cos(angle) * len);
      bCtx.stroke();
    }

    const map = new THREE.CanvasTexture(c);
    const bumpMap = new THREE.CanvasTexture(b);
    [map, bumpMap].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(30, 30);
    });
    map.encoding = THREE.sRGBEncoding;
    return { map, bumpMap };
  },

  createWoodTexture() {
    const c = this.createCanvas(256, 256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#6d4c33';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = `rgba(42, 24, 12, ${0.12 + Math.random() * 0.16})`;
      ctx.fillRect(0, y, 256, 1 + Math.random() * 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  },

  createTankRibsBump() {
    const c = this.createCanvas(256, 256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 24; y < 236; y += 26) {
      const grad = ctx.createLinearGradient(0, y - 8, 0, y + 8);
      grad.addColorStop(0, '#444444');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(1, '#444444');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y - 8, 256, 16);
    }
    return new THREE.CanvasTexture(c);
  },

  createPressureGaugeTexture() {
    const c = this.createCanvas(128, 128);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 10;
    ctx.strokeStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(64, 64, 46, Math.PI * 0.8, Math.PI * 1.65);
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(64, 64, 46, Math.PI * 1.65, Math.PI * 2.15);
    ctx.stroke();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(82, 34);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(64, 64, 7, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  },

  createLeafTexture({ base = '#2e7d32', tip = '#52a33a', vein = '#a7d98f', lesionType = 'none' }) {
    const c = this.createCanvas(256, 256);
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 256, 0, 0);
    grad.addColorStop(0, base);
    grad.addColorStop(1, tip);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.04)';
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 6, 6);
    }

    ctx.strokeStyle = vein;
    ctx.globalAlpha = 0.58;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 252);
    ctx.lineTo(128, 8);
    ctx.stroke();

    ctx.lineWidth = 2;
    for (let y = 38; y < 228; y += 30) {
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(175, y - 14, 232, y - 34);
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(81, y - 14, 24, y - 34);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (lesionType === 'early_blight') {
      [
        { x: 86, y: 110, r: 22 },
        { x: 170, y: 155, r: 26 },
        { x: 105, y: 195, r: 18 },
        { x: 158, y: 78, r: 17 }
      ].forEach((s) => {
        const hg = ctx.createRadialGradient(s.x, s.y, s.r * 0.4, s.x, s.y, s.r + 11);
        hg.addColorStop(0, 'rgba(234, 179, 8, 0.85)');
        hg.addColorStop(1, 'rgba(234, 179, 8, 0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r + 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#4a2511';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 0.6, 0, Math.PI * 2);
        ctx.stroke();
      });
    } else if (lesionType === 'rice_blast') {
      [
        { x: 108, y: 74, w: 30, h: 52 },
        { x: 152, y: 136, w: 34, h: 60 },
        { x: 116, y: 194, w: 28, h: 48 }
      ].forEach((d) => {
        ctx.fillStyle = '#7c2d12';
        ctx.beginPath();
        ctx.moveTo(d.x, d.y - d.h / 2);
        ctx.lineTo(d.x + d.w / 2, d.y);
        ctx.lineTo(d.x, d.y + d.h / 2);
        ctx.lineTo(d.x - d.w / 2, d.y);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#d1d5db';
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, d.w * 0.24, d.h * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (lesionType === 'bacterial_blight') {
      [
        { x: 80, y: 92, s: 28 },
        { x: 162, y: 118, s: 32 },
        { x: 110, y: 174, s: 26 },
        { x: 168, y: 196, s: 24 }
      ].forEach((a) => {
        ctx.fillStyle = 'rgba(190, 242, 100, 0.55)';
        ctx.fillRect(a.x - 4, a.y - 4, a.s + 8, a.s + 8);
        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(a.x + a.s, a.y - a.s * 0.25);
        ctx.lineTo(a.x + a.s * 0.82, a.y + a.s * 0.85);
        ctx.lineTo(a.x - a.s * 0.15, a.y + a.s * 0.65);
        ctx.closePath();
        ctx.fill();
      });
    } else if (lesionType === 'chlorosis') {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
      ctx.fillRect(0, 0, 256, 256);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  },

  createDropletSpriteTexture() {
    const c = this.createCanvas(64, 64);
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(224, 242, 254, 1)');
    g.addColorStop(0.5, 'rgba(56, 189, 248, 0.85)');
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  },

  createSoftGlowRingTexture() {
    const c = this.createCanvas(256, 256);
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 64, 128, 128, 124);
    g.addColorStop(0, 'rgba(255, 251, 235, 0)');
    g.addColorStop(0.62, 'rgba(255, 237, 179, 0.18)');
    g.addColorStop(0.8, 'rgba(253, 224, 71, 0.85)');
    g.addColorStop(0.92, 'rgba(255, 251, 235, 0.3)');
    g.addColorStop(1, 'rgba(255, 251, 235, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  },

  // =========================================================================
  // CURVED 3D LEAF GEOMETRY & INSTANCED DENSE INDIAN KHET FIELD BUILDER
  // =========================================================================
  createCurvedLeafGeo(length = 0.56, width = 0.24, arch = 0.16) {
    const geo = new THREE.PlaneGeometry(width, length, 4, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      const y = pos.getY(i);
      const t = (y + length / 2) / length;
      const taper = Math.sin(Math.pow(t, 0.72) * Math.PI);
      x *= taper;
      const zArch = -arch * Math.pow(t, 1.7) + Math.abs(x) * 0.24;
      pos.setX(i, x);
      pos.setY(i, t * length);
      pos.setZ(i, zArch);
    }
    geo.computeVertexNormals();
    return geo;
  },

  buildCurvedStem(points, radiusBottom = 0.035, colorHex = 0x2d5a27) {
    const curve = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(curve, 10, radiusBottom, 7, false);
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.75 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  },

  /**
   * Builds a dense, lush crop canopy across the 3 raised beds using THREE.InstancedMesh
   * so rows look thick and realistic at 60 FPS, dynamically shaped/colored for any
   * of the 200+ crops from crops_database.js!
   */
  buildDenseCropFieldGroup(cropEntry) {
    const group = new THREE.Group();
    const cfg = cropEntry
      ? cropEntry.proceduralLeafConfig
      : {
          leafShape: 'compound',
          baseColor: '#256b22',
          tipColor: '#52a33a',
          veinColor: '#bbf7d0',
          fruitType: 'tomato',
          fruitColor: '#dc2626',
          lesionType: 'none'
        };

    const isBlade = cfg.leafShape === 'blade' || cfg.leafShape === 'lance';
    const leafGeo = this.createCurvedLeafGeo(
      isBlade ? 0.78 : 0.52,
      isBlade ? 0.13 : 0.3,
      isBlade ? 0.26 : 0.16
    );
    const leafTex = this.createLeafTexture({
      base: cfg.baseColor,
      tip: cfg.tipColor,
      vein: cfg.veinColor,
      lesionType: cfg.lesionType
    });
    const leafMat = new THREE.MeshStandardMaterial({
      map: leafTex,
      side: THREE.DoubleSide,
      roughness: 0.46,
      metalness: 0.03
    });

    // 3 beds * 11 clusters per bed = 33 dense plants * 18 leaves = 594 instanced leaves
    const bedXs = [-2.4, 0, 2.4];
    const zSteps = 11;
    const leavesPerPlant = 18;
    const totalPlants = bedXs.length * zSteps;
    const totalLeaves = totalPlants * leavesPerPlant;

    const leafInst = new THREE.InstancedMesh(leafGeo, leafMat, totalLeaves);
    leafInst.castShadow = true;
    leafInst.receiveShadow = true;

    const stemGeo = new THREE.CylinderGeometry(0.022, 0.036, isBlade ? 0.55 : 0.85, 6);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x2d5a24, roughness: 0.8 });
    const stemInst = new THREE.InstancedMesh(stemGeo, stemMat, totalPlants);
    stemInst.castShadow = true;

    const dummy = new THREE.Object3D();
    const colorTmp = new THREE.Color();
    let leafIdx = 0;
    let stemIdx = 0;

    const plantLocations = [];
    bedXs.forEach((bx) => {
      for (let zi = 0; zi < zSteps; zi++) {
        const z = -2.65 + zi * 0.58;
        const sideOffset = (zi % 2 === 0 ? 0.26 : -0.26) + (Math.random() - 0.5) * 0.1;
        const px = bx + sideOffset;
        const py = 0.28;
        plantLocations.push({ x: px, y: py, z });

        // Stem instance
        dummy.position.set(px, py + (isBlade ? 0.26 : 0.42), z);
        dummy.rotation.set((Math.random() - 0.5) * 0.12, Math.random() * Math.PI, (Math.random() - 0.5) * 0.12);
        const sScale = 0.85 + Math.random() * 0.35;
        dummy.scale.set(sScale, sScale, sScale);
        dummy.updateMatrix();
        stemInst.setMatrixAt(stemIdx++, dummy.matrix);

        // Bushy cluster of curved leaves
        for (let l = 0; l < leavesPerPlant; l++) {
          const tier = l / leavesPerPlant;
          const angle = l * 2.39996 + zi; // golden angle phyllotaxis
          const heightOff = isBlade ? 0.06 + tier * 0.25 : 0.16 + tier * 0.65;
          dummy.position.set(
            px + Math.cos(angle) * 0.06,
            py + heightOff,
            z + Math.sin(angle) * 0.06
          );
          dummy.rotation.set(
            0.38 + (1 - tier) * 0.58 + (Math.random() - 0.5) * 0.18,
            angle,
            (Math.random() - 0.5) * 0.15
          );
          const ls = 0.72 + Math.random() * 0.45;
          dummy.scale.set(ls, ls, ls);
          dummy.updateMatrix();
          leafInst.setMatrixAt(leafIdx, dummy.matrix);

          // Natural organic chlorophyll tint variation per leaf
          colorTmp.setHex(0xffffff);
          colorTmp.offsetHSL((Math.random() - 0.5) * 0.03, 0, (Math.random() - 0.5) * 0.12);
          leafInst.setColorAt(leafIdx, colorTmp);
          leafIdx++;
        }
      }
    });

    leafInst.instanceMatrix.needsUpdate = true;
    if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
    stemInst.instanceMatrix.needsUpdate = true;
    group.add(stemInst, leafInst);

    // Add Hanging 3D Fruits / Vegetables / Grain Panicles via InstancedMesh
    if (cfg.fruitType && cfg.fruitType !== 'none') {
      let fruitGeo;
      if (cfg.fruitType === 'panicle' || cfg.fruitType === 'chilli') {
        fruitGeo = new THREE.ConeGeometry(0.038, 0.22, 7);
      } else if (cfg.fruitType === 'brinjal' || cfg.fruitType === 'mango') {
        fruitGeo = new THREE.SphereGeometry(0.075, 10, 8);
        fruitGeo.scale(0.85, 1.35, 0.85);
      } else {
        fruitGeo = new THREE.SphereGeometry(0.065, 10, 8);
      }

      const fruitMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(cfg.fruitColor || '#dc2626'),
        roughness: cfg.fruitType === 'cotton' ? 0.92 : 0.24,
        metalness: 0.04
      });

      const fruitsPerPlant = 4;
      const fruitInst = new THREE.InstancedMesh(fruitGeo, fruitMat, plantLocations.length * fruitsPerPlant);
      fruitInst.castShadow = true;
      let fIdx = 0;

      plantLocations.forEach((p, idx) => {
        for (let k = 0; k < fruitsPerPlant; k++) {
          const a = k * 1.65 + idx * 0.5;
          const r = 0.16 + (k % 2) * 0.06;
          dummy.position.set(
            p.x + Math.cos(a) * r,
            p.y + (isBlade ? 0.72 : 0.44 + (k % 3) * 0.16),
            p.z + Math.sin(a) * r
          );
          if (cfg.fruitType === 'panicle') {
            dummy.rotation.set(0.55, a, 0.25);
          } else if (cfg.fruitType === 'chilli') {
            dummy.rotation.set(Math.PI + 0.15, a, 0);
          } else {
            dummy.rotation.set(0, a, 0);
          }
          const fs = 0.85 + Math.random() * 0.35;
          dummy.scale.set(fs, fs, fs);
          dummy.updateMatrix();
          fruitInst.setMatrixAt(fIdx, dummy.matrix);

          // Mix a few unripe green tomatoes/chillies naturally
          if ((cfg.fruitType === 'tomato' || cfg.fruitType === 'chilli') && k === 0) {
            colorTmp.setHex(0x65a30d);
          } else {
            colorTmp.setHex(0xffffff);
          }
          fruitInst.setColorAt(fIdx, colorTmp);
          fIdx++;
        }
      });

      fruitInst.instanceMatrix.needsUpdate = true;
      if (fruitInst.instanceColor) fruitInst.instanceColor.needsUpdate = true;
      group.add(fruitInst);
    }

    this.swayingFoliage.push({ mesh: group, phase: Math.random() * Math.PI * 2, amp: 0.012 });
    return group;
  },

  // Individual High-Detail Plants for Module 1C Quiz Specimens
  buildTomatoPlant({ diseased = false, compact = false } = {}) {
    const group = new THREE.Group();
    const scale = compact ? 0.75 : 1.08;
    const leafTex = this.createLeafTexture({
      base: '#1e5b26',
      tip: '#409139',
      vein: '#9bd87e',
      lesionType: diseased ? 'early_blight' : 'none'
    });
    const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, side: THREE.DoubleSide, roughness: 0.48 });

    group.add(
      this.buildCurvedStem(
        [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.03, 0.38 * scale, 0.02),
          new THREE.Vector3(-0.02, 0.78 * scale, -0.02),
          new THREE.Vector3(0.02, 1.15 * scale, 0.01)
        ],
        0.042 * scale,
        0x2f6827
      )
    );

    const leafGeo = this.createCurvedLeafGeo(0.58 * scale, 0.36 * scale, 0.16 * scale);
    const levels = compact ? 7 : 12;
    for (let i = 0; i < levels; i++) {
      const h = (0.25 + (i / levels) * 0.82) * scale;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(0, h, 0);
      leaf.rotation.y = i * 2.39;
      leaf.rotation.x = 0.72 + (i % 2) * 0.22;
      leaf.castShadow = true;
      group.add(leaf);
    }

    for (let f = 0; f < 6; f++) {
      const angle = f * 1.2 + 0.4;
      const isRipe = f % 3 !== 0;
      const fruit = new THREE.Mesh(
        new THREE.SphereGeometry(0.072 * scale, 12, 10),
        new THREE.MeshStandardMaterial({ color: isRipe ? 0xdc2626 : 0x65a30d, roughness: 0.22 })
      );
      fruit.position.set(Math.cos(angle) * 0.21 * scale, (0.45 + (f % 3) * 0.2) * scale, Math.sin(angle) * 0.21 * scale);
      fruit.castShadow = true;
      group.add(fruit);
    }
    return group;
  },

  buildPaddyClump({ diseased = false, compact = false } = {}) {
    const group = new THREE.Group();
    const scale = compact ? 0.8 : 1.1;
    const leafTex = this.createLeafTexture({
      base: '#2b6a1e',
      tip: '#69a832',
      vein: '#bfe086',
      lesionType: diseased ? 'rice_blast' : 'none'
    });
    const bladeMat = new THREE.MeshStandardMaterial({ map: leafTex, side: THREE.DoubleSide, roughness: 0.45 });
    const panicleMat = new THREE.MeshStandardMaterial({ color: 0xd4b24c, roughness: 0.65 });

    const bladeGeo = this.createCurvedLeafGeo(0.98 * scale, 0.12 * scale, 0.34 * scale);
    const stalkCount = compact ? 14 : 22;
    for (let i = 0; i < stalkCount; i++) {
      const a = (i / stalkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.position.set((Math.random() - 0.5) * 0.14, 0.02, (Math.random() - 0.5) * 0.14);
      blade.rotation.y = a;
      blade.rotation.x = 0.28 + Math.random() * 0.42;
      blade.castShadow = true;
      group.add(blade);

      if (i % 2 === 0) {
        const panicle = new THREE.Mesh(new THREE.ConeGeometry(0.034 * scale, 0.25 * scale, 6), panicleMat);
        panicle.position.set(Math.sin(a) * 0.25 * scale, 0.8 * scale + Math.random() * 0.12, Math.cos(a) * 0.25 * scale);
        panicle.rotation.z = -Math.sin(a) * 0.55;
        panicle.rotation.x = Math.cos(a) * 0.55;
        panicle.castShadow = true;
        group.add(panicle);
      }
    }

    this.swayingFoliage.push({ mesh: group, phase: Math.random() * Math.PI * 2, amp: 0.032 });
    return group;
  },

  buildCottonPlant({ diseased = false, compact = false } = {}) {
    const group = new THREE.Group();
    const scale = compact ? 0.78 : 1.05;
    const leafTex = this.createLeafTexture({
      base: '#195729',
      tip: '#39843e',
      vein: '#9bd28c',
      lesionType: diseased ? 'bacterial_blight' : 'none'
    });
    const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, side: THREE.DoubleSide, roughness: 0.52 });

    group.add(
      this.buildCurvedStem(
        [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.02, 0.45 * scale, 0.03), new THREE.Vector3(0.03, 0.95 * scale, -0.02)],
        0.045 * scale,
        0x4b5320
      )
    );

    const lobeGeo = this.createCurvedLeafGeo(0.5 * scale, 0.38 * scale, 0.13 * scale);
    const leafCount = compact ? 8 : 12;
    for (let i = 0; i < leafCount; i++) {
      const h = (0.28 + (i / leafCount) * 0.68) * scale;
      const leaf = new THREE.Mesh(lobeGeo, leafMat);
      leaf.position.set(0, h, 0);
      leaf.rotation.y = i * 2.2;
      leaf.rotation.x = 0.78 + (i % 2) * 0.2;
      leaf.castShadow = true;
      group.add(leaf);
    }

    const bollMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
    const bractMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.85 });
    for (let b = 0; b < 5; b++) {
      const a = b * 1.45 + 0.3;
      const bollGroup = new THREE.Group();
      bollGroup.position.set(Math.cos(a) * 0.23 * scale, (0.48 + (b % 3) * 0.14) * scale, Math.sin(a) * 0.23 * scale);
      const bract = new THREE.Mesh(new THREE.ConeGeometry(0.068 * scale, 0.075 * scale, 5), bractMat);
      bract.rotation.x = Math.PI;
      bollGroup.add(bract);

      for (let p = 0; p < 3; p++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.056 * scale, 9, 8), bollMat);
        const pa = (p / 3) * Math.PI * 2;
        puff.position.set(Math.cos(pa) * 0.03 * scale, 0.03 * scale, Math.sin(pa) * 0.03 * scale);
        puff.castShadow = true;
        bollGroup.add(puff);
      }
      group.add(bollGroup);
    }
    return group;
  },

  // =========================================================================
  // INITIALIZATION & NATURAL DAYLIGHT INDIAN KHET ENVIRONMENT
  // =========================================================================
  init() {
    if (this.initialized) return;
    this.container = document.getElementById('vr-canvas-container');
    if (!this.container) return;

    if (typeof THREE === 'undefined') {
      const statusEl = document.getElementById('vr-webgl-status');
      if (statusEl) statusEl.textContent = '3D Engine: Loading Three.js...';
      setTimeout(() => this.init(), 300);
      return;
    }

    this.initialized = true;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xd2e5ec, 0.012);

    this.camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 220);
    this.stereoCamL = new THREE.PerspectiveCamera(58, (width / 2) / height, 0.1, 220);
    this.stereoCamR = new THREE.PerspectiveCamera(58, (width / 2) / height, 0.1, 220);

    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(width, height);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.05;
      this.renderer.outputEncoding = THREE.sRGBEncoding;

      this.container.insertBefore(this.renderer.domElement, this.container.firstChild);
      const statusEl = document.getElementById('vr-webgl-status');
      if (statusEl) statusEl.textContent = '3D Engine: WebGL High-Fidelity Active';
    } catch (err) {
      const statusEl = document.getElementById('vr-webgl-status');
      if (statusEl) statusEl.textContent = 'WebGL unavailable on this browser.';
      return;
    }

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.buildDaylightSkyAndLighting();
    this.buildFarmEnvironment();
    this.buildIrrigationModule();
    this.buildPesticideModule();
    this.buildDiseaseQuizModule();
    this.buildHighlightRing();

    // Load first crop variety if user picked one before opening VR
    if (this.activeLibraryCrop) {
      this.loadCropVariety(this.activeLibraryCrop);
    }

    this.bindEvents();
    this.selectModule('irrigation');
    this.updateCameraPosition();
    this.animate();
  },

  buildDaylightSkyAndLighting() {
    const skyGeo = new THREE.SphereGeometry(115, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x377ec2) },
        midColor: { value: new THREE.Color(0x9bd0ec) },
        bottomColor: { value: new THREE.Color(0xdbeaf0) },
        sunDir: { value: new THREE.Vector3(0.55, 0.42, 0.44).normalize() }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        uniform vec3 sunDir;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 sky = mix(bottomColor, midColor, smoothstep(0.0, 0.26, h));
          sky = mix(sky, topColor, smoothstep(0.22, 0.85, h));
          float sunDot = max(dot(dir, sunDir), 0.0);
          sky += vec3(1.0, 0.94, 0.78) * pow(sunDot, 22.0) * 0.35;
          sky += vec3(1.0, 0.98, 0.9) * smoothstep(0.996, 0.9995, sunDot) * 0.9;
          gl_FragColor = vec4(sky, 1.0);
        }
      `
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    this.scene.add(new THREE.HemisphereLight(0xbbe6ff, 0x3b4d2b, 0.78));

    const sun = new THREE.DirectionalLight(0xfff4dd, 1.55);
    sun.position.set(14, 18, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 52;
    const d = 14;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0004;
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0xbce0fd, 0.35);
    fill.position.set(-10, 8, -9);
    this.scene.add(fill);
  },

  buildFarmEnvironment() {
    // Seamless 240x240 Meadow Terrain extending past atmospheric fog horizon
    const grassTex = this.createGrassTextures();
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshStandardMaterial({
        map: grassTex.map,
        bumpMap: grassTex.bumpMap,
        bumpScale: 0.08,
        roughness: 0.92
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    this.drySoilTex = this.createSoilTextures(false);
    this.wetSoilTex = this.createSoilTextures(true);

    // Cultivated Khet Soil Apron
    const apron = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 11.5),
      new THREE.MeshStandardMaterial({
        map: this.drySoilTex.map,
        bumpMap: this.drySoilTex.bumpMap,
        bumpScale: 0.05,
        roughnessMap: this.drySoilTex.roughnessMap,
        roughness: 0.92
      })
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, 0.015, 0.2);
    apron.receiveShadow = true;
    this.scene.add(apron);

    // Rural Earthen Field Bunds (Medh) around the plot
    const bundMat = new THREE.MeshStandardMaterial({
      map: this.drySoilTex.map,
      bumpMap: this.drySoilTex.bumpMap,
      bumpScale: 0.1,
      roughness: 0.94
    });
    [
      { x: 0, z: -6.2, w: 13.5, d: 0.9 },
      { x: 0, z: 6.2, w: 13.5, d: 0.9 },
      { x: -6.4, z: 0, w: 0.9, d: 13.3 },
      { x: 6.4, z: 0, w: 0.9, d: 13.3 }
    ].forEach((b) => {
      const bund = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.26, b.d), bundMat);
      bund.position.set(b.x, 0.13, b.z);
      bund.receiveShadow = true;
      bund.castShadow = true;
      this.scene.add(bund);
    });

    // Raised Agricultural Soil Beds + Damp Furrow Strips + Emitter Water Puddles
    this.soilBedMeshes = [];
    this.wetFurrowMeshes = [];
    this.wetPuddleMeshes = [];

    const puddleMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a4c,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.0
    });

    for (let i = -1; i <= 1; i++) {
      const bedMat = new THREE.MeshStandardMaterial({
        map: this.drySoilTex.map,
        bumpMap: this.drySoilTex.bumpMap,
        bumpScale: 0.1,
        roughnessMap: this.drySoilTex.roughnessMap,
        roughness: 0.9
      });
      const bed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 7.6), bedMat);
      bed.position.set(i * 2.4, 0.14, 0.4);
      bed.receiveShadow = true;
      bed.castShadow = true;
      this.scene.add(bed);
      this.soilBedMeshes.push(bed);

      const wetMat = new THREE.MeshStandardMaterial({
        map: this.wetSoilTex.map,
        bumpMap: this.wetSoilTex.bumpMap,
        bumpScale: 0.07,
        roughness: 0.28,
        metalness: 0.06,
        transparent: true,
        opacity: 0.0
      });
      const wetStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 7.3), wetMat);
      wetStrip.rotation.x = -Math.PI / 2;
      wetStrip.position.set(i * 2.4, 0.286, 0.4);
      wetStrip.receiveShadow = true;
      this.scene.add(wetStrip);
      this.wetFurrowMeshes.push(wetStrip);

      // Glistening water puddles around each emitter
      for (let z = -2.4; z <= 3.0; z += 1.35) {
        const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), puddleMat);
        puddle.rotation.x = -Math.PI / 2;
        puddle.position.set(i * 2.4, 0.29, z);
        this.scene.add(puddle);
        this.wetPuddleMeshes.push(puddle);
      }
    }

    // Wooden Farm Perimeter Fencing
    const woodMat = new THREE.MeshStandardMaterial({ map: this.createWoodTexture(), roughness: 0.88 });
    [
      { x1: -7.5, z1: -6.8, x2: 7.5, z2: -6.8 },
      { x1: -7.5, z1: 6.8, x2: 7.5, z2: 6.8 },
      { x1: -7.5, z1: -6.8, x2: -7.5, z2: 6.8 },
      { x1: 7.5, z1: -6.8, x2: 7.5, z2: 6.8 }
    ].forEach((seg) => {
      const dx = seg.x2 - seg.x1;
      const dz = seg.z2 - seg.z1;
      const len = Math.hypot(dx, dz);
      for (let k = 0; k <= 5; k++) {
        const t = k / 5;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.05, 8), woodMat);
        post.position.set(seg.x1 + dx * t, 0.52, seg.z1 + dz * t);
        post.castShadow = true;
        this.scene.add(post);
      }
      [0.42, 0.82].forEach((ry) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.04), woodMat);
        rail.position.set((seg.x1 + seg.x2) / 2, ry, (seg.z1 + seg.z2) / 2);
        rail.rotation.y = Math.atan2(dx, dz) + Math.PI / 2;
        rail.castShadow = true;
        this.scene.add(rail);
      });
    });

    // Orchard Border Trees (Mango, Banana & Pomegranate along farm edge) + Distant Horizon Trees
    this.buildOrchardBorderTrees();

    // Solar IoT Weather Mast
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 3.3, 12),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.35 })
    );
    pole.position.set(5.8, 1.65, -4.6);
    pole.castShadow = true;
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.06, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x0f2d52, metalness: 0.78, roughness: 0.18 })
    );
    panel.position.set(5.8, 3.32, -4.6);
    panel.rotation.x = 0.42;
    panel.castShadow = true;
    this.scene.add(pole, panel);
  },

  buildOrchardBorderTrees() {
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4d3422, roughness: 0.92 });
    const mangoLeafMat = new THREE.MeshStandardMaterial({ color: 0x1e5e24, roughness: 0.8 });
    const pomegranateLeafMat = new THREE.MeshStandardMaterial({ color: 0x266b28, roughness: 0.78 });
    const bananaLeafMat = new THREE.MeshStandardMaterial({ color: 0x3b852a, side: THREE.DoubleSide, roughness: 0.5 });

    // Mango & Pomegranate Orchard Trees with hanging fruits along border
    const orchardSpecs = [
      { x: -9.5, z: -8.5, type: 'mango', fruitColor: 0xf59e0b },
      { x: 9.2, z: -8.8, type: 'mango', fruitColor: 0xfb923c },
      { x: -9.8, z: 3.5, type: 'pomegranate', fruitColor: 0xdc2626 },
      { x: 9.5, z: 4.0, type: 'pomegranate', fruitColor: 0xef4444 }
    ];
    orchardSpecs.forEach((o) => {
      const g = new THREE.Group();
      g.position.set(o.x, 0, o.z);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.3, 8), trunkMat);
      trunk.position.y = 1.15;
      trunk.castShadow = true;
      const crown = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.55, 1),
        o.type === 'mango' ? mangoLeafMat : pomegranateLeafMat
      );
      crown.position.y = 2.95;
      crown.castShadow = true;
      g.add(trunk, crown);

      const fMat = new THREE.MeshStandardMaterial({ color: o.fruitColor, roughness: 0.3 });
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), fMat);
        fruit.position.set(Math.cos(a) * 1.15, 2.35 + (k % 2) * 0.3, Math.sin(a) * 1.15);
        g.add(fruit);
      }
      this.scene.add(g);
    });

    // Banana Trees with sweeping broad fronds
    const bananaCoords = [
      [-9.2, -3.5], [-9.4, -1.2], [9.2, -2.5]
    ];
    const frondGeo = this.createCurvedLeafGeo(1.85, 0.56, 0.52);
    bananaCoords.forEach(([bx, bz]) => {
      const bg = new THREE.Group();
      bg.position.set(bx, 0, bz);
      const pseudoStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.2, 2.1, 10),
        new THREE.MeshStandardMaterial({ color: 0x4d7c2b, roughness: 0.75 })
      );
      pseudoStem.position.y = 1.05;
      pseudoStem.castShadow = true;
      bg.add(pseudoStem);
      for (let f = 0; f < 7; f++) {
        const frond = new THREE.Mesh(frondGeo, bananaLeafMat);
        frond.position.y = 2.05;
        frond.rotation.y = (f / 7) * Math.PI * 2;
        frond.rotation.x = 0.68;
        frond.castShadow = true;
        bg.add(frond);
      }
      this.scene.add(bg);
    });

    // Distant Horizon Treeline Ring (eliminates empty edge feeling)
    const distantMat = new THREE.MeshStandardMaterial({ color: 0x264c23, roughness: 0.92 });
    const distantCoords = [
      [-18, -18], [-10, -21], [0, -24], [11, -20], [19, -15],
      [-21, 0], [21, 1], [-17, 15], [0, 22], [18, 16]
    ];
    distantCoords.forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.6, 8), trunkMat);
      trunk.position.set(tx, 1.3, tz);
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2, 1), distantMat);
      crown.position.set(tx, 3.4, tz);
      this.scene.add(trunk, crown);
    });
  },

  buildHighlightRing() {
    const tex = this.createSoftGlowRingTexture();
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    this.pulseRing = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), mat);
    this.pulseRing.rotation.x = -Math.PI / 2;
    this.pulseRing.visible = false;
    this.scene.add(this.pulseRing);
  },

  // =========================================================================
  // MODULE 1A: PRECISION DRIP IRRIGATION + DENSE INSTANCED CROP FIELD
  // =========================================================================
  buildIrrigationModule() {
    const group = new THREE.Group();
    this.moduleGroups.irrigation = group;
    this.scene.add(group);

    // Concrete Pad + Ribbed Blue HDPE Water Tank
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.16, 2.3),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 })
    );
    pad.position.set(-4.6, 0.08, -3.2);
    pad.receiveShadow = true;
    group.add(pad);

    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.98, 2.1, 28),
      new THREE.MeshStandardMaterial({
        color: 0x0369a1,
        bumpMap: this.createTankRibsBump(),
        bumpScale: 0.06,
        roughness: 0.36,
        metalness: 0.08
      })
    );
    tank.position.set(-4.6, 1.21, -3.2);
    tank.castShadow = true;
    tank.receiveShadow = true;
    group.add(tank);

    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.34, 0.14, 20),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    lid.position.set(-4.6, 2.32, -3.2);
    lid.castShadow = true;
    group.add(lid);

    const flange = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.25, 16),
      new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.72, roughness: 0.32 })
    );
    flange.rotation.z = Math.PI / 2;
    flange.position.set(-3.62, 0.56, -3.2);
    group.add(flange);

    // Step 1: PVC Ball Valve with Red Handle
    const valveBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.36, 16),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 })
    );
    valveBody.rotation.z = Math.PI / 2;
    valveBody.position.set(-3.35, 0.56, -3.2);
    valveBody.userData = { interactId: 'irrigation_valve', module: 'irrigation' };
    group.add(valveBody);

    const handleGroup = new THREE.Group();
    handleGroup.position.set(-3.35, 0.72, -3.2);
    const redHandle = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.06, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x3f0a0a, roughness: 0.35 })
    );
    redHandle.position.x = 0.08;
    redHandle.castShadow = true;
    redHandle.userData = { interactId: 'irrigation_valve', module: 'irrigation' };
    handleGroup.add(redHandle);
    group.add(handleGroup);
    this.valveHandleGroup = handleGroup;
    this.interactables.push(valveBody, redHandle);

    // Step 2: Metallic Sand/Disc Pressure Filter + Gauge
    const filterMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.78, 24),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.76, roughness: 0.28 })
    );
    filterMesh.position.set(-2.25, 0.62, -3.2);
    filterMesh.castShadow = true;
    filterMesh.userData = { interactId: 'irrigation_filter', module: 'irrigation' };
    group.add(filterMesh);
    this.filterHousingMesh = filterMesh;

    const filterClamp = new THREE.Mesh(
      new THREE.TorusGeometry(0.245, 0.025, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.4 })
    );
    filterClamp.rotation.x = Math.PI / 2;
    filterClamp.position.set(-2.25, 0.94, -3.2);
    group.add(filterClamp);

    const gaugeBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 })
    );
    gaugeBody.position.set(-2.25, 1.1, -3.2);
    gaugeBody.rotation.x = Math.PI / 2;
    const gaugeFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.095, 20),
      new THREE.MeshBasicMaterial({ map: this.createPressureGaugeTexture() })
    );
    gaugeFace.position.set(-2.25, 1.1, -3.165);
    gaugeBody.userData = { interactId: 'irrigation_filter', module: 'irrigation' };
    group.add(gaugeBody, gaugeFace);
    this.interactables.push(filterMesh, gaugeBody);

    // Matte Black HDPE Mainline Pipe
    const hdpeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.08 });
    const mainlineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.18, 0.56, -3.2),
      new THREE.Vector3(-2.45, 0.56, -3.2),
      new THREE.Vector3(-2.0, 0.32, -3.2),
      new THREE.Vector3(2.45, 0.32, -3.2)
    ]);
    const mainline = new THREE.Mesh(new THREE.TubeGeometry(mainlineCurve, 24, 0.065, 12, false), hdpeMat);
    mainline.castShadow = true;
    group.add(mainline);

    // Step 3: Lateral Drip Tubes + Emitters
    this.lateralPipes = [];
    for (let i = -1; i <= 1; i++) {
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, 7.2, 12),
        new THREE.MeshStandardMaterial({ color: 0x27323f, roughness: 0.68 })
      );
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(i * 2.4, 0.31, 0.4);
      pipe.castShadow = true;
      pipe.userData = { interactId: 'irrigation_pipes', module: 'irrigation' };
      group.add(pipe);
      this.lateralPipes.push(pipe);
      this.interactables.push(pipe);

      for (let z = -2.4; z <= 3.0; z += 1.35) {
        const emitter = new THREE.Mesh(
          new THREE.CylinderGeometry(0.052, 0.052, 0.07, 10),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 })
        );
        emitter.rotation.x = Math.PI / 2;
        emitter.position.set(i * 2.4, 0.31, z);
        emitter.userData = { interactId: 'irrigation_pipes', module: 'irrigation' };
        group.add(emitter);
        this.interactables.push(emitter);
      }
    }

    // Dense InstancedMesh Crop Rows
    this.irrigationCropLayer = this.buildDenseCropFieldGroup(this.activeLibraryCrop);
    group.add(this.irrigationCropLayer);

    // Step 4: IoT Soil Moisture Probe Sensor
    const probeSpike = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.02, 0.72, 12),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.25 })
    );
    probeSpike.position.set(0.42, 0.58, 2.2);
    const probeCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.16, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    probeCap.position.set(0.42, 0.96, 2.2);
    const probeLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.2 })
    );
    probeLed.position.set(0.42, 1.06, 2.25);

    [probeSpike, probeCap, probeLed].forEach((m) => {
      m.castShadow = true;
      m.userData = { interactId: 'irrigation_sensor', module: 'irrigation' };
      this.interactables.push(m);
    });
    group.add(probeSpike, probeCap, probeLed);
    this.irrigationSensorLed = probeLed;

    // Animated Translucent Water Droplets
    const count = 270;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const row = (i % 3) - 1;
      positions[i * 3] = row * 2.4 + (Math.random() - 0.5) * 0.1;
      positions[i * 3 + 1] = 0.2 + Math.random() * 0.15;
      positions[i * 3 + 2] = -2.6 + Math.random() * 6.0;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      map: this.createDropletSpriteTexture(),
      size: 0.16,
      transparent: true,
      opacity: 0.88,
      depthWrite: false
    });
    this.dripParticles = new THREE.Points(pGeo, pMat);
    this.dripParticles.visible = false;
    group.add(this.dripParticles);
  },

  // =========================================================================
  // MODULE 1B: SAFE PESTICIDE CALIBRATION & SPRAYING
  // =========================================================================
  buildPesticideModule() {
    const group = new THREE.Group();
    this.moduleGroups.pesticide = group;
    this.scene.add(group);

    this.pesticideCropLayer = this.buildDenseCropFieldGroup(this.activeLibraryCrop);
    group.add(this.pesticideCropLayer);

    const boomGroup = new THREE.Group();
    const aluminumMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.78, roughness: 0.26 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.75, roughness: 0.3 });

    const mainBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 6.2, 12), aluminumMat);
    mainBar.rotation.z = Math.PI / 2;
    mainBar.position.y = 2.05;
    mainBar.castShadow = true;
    boomGroup.add(mainBar);

    [-2.4, 0, 2.4].forEach((x) => {
      const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 14), brassMat);
      nozzle.rotation.x = Math.PI;
      nozzle.position.set(x, 1.9, 0);
      nozzle.userData = { interactId: 'pesticide_boom', module: 'pesticide' };
      boomGroup.add(nozzle);
      this.interactables.push(nozzle);
    });

    boomGroup.position.set(0, 0, -1.8);
    group.add(boomGroup);
    this.sprayerBoomGroup = boomGroup;

    const mistCount = 360;
    const mistPos = new Float32Array(mistCount * 3);
    for (let i = 0; i < mistCount; i++) {
      const nozzleX = ((i % 3) - 1) * 2.4;
      const t = Math.random();
      mistPos[i * 3] = nozzleX + (Math.random() - 0.5) * (0.2 + t * 1.15);
      mistPos[i * 3 + 1] = 1.85 - t * 1.45;
      mistPos[i * 3 + 2] = (Math.random() - 0.5) * (0.2 + t * 1.1);
    }
    const mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    const mMat = new THREE.PointsMaterial({
      map: this.createDropletSpriteTexture(),
      color: 0xd1fae5,
      size: 0.16,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    this.sprayParticles = new THREE.Points(mGeo, mMat);
    this.sprayParticles.visible = false;
    boomGroup.add(this.sprayParticles);
  },

  // =========================================================================
  // MODULE 1C: CROP DISEASE IDENTIFICATION QUIZ
  // =========================================================================
  buildDiseaseQuizModule() {
    const group = new THREE.Group();
    this.moduleGroups.disease = group;
    this.scene.add(group);

    const specimens = [
      { id: 'tomato', x: -2.4, builder: () => this.buildTomatoPlant({ diseased: true, compact: false }) },
      { id: 'paddy', x: 0, builder: () => this.buildPaddyClump({ diseased: true, compact: false }) },
      { id: 'cotton', x: 2.4, builder: () => this.buildCottonPlant({ diseased: true, compact: false }) }
    ];

    const ringTex = this.createSoftGlowRingTexture();
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });

    specimens.forEach((spec) => {
      const plotGroup = new THREE.Group();
      plotGroup.position.set(spec.x, 0.28, 0.5);

      const plant = spec.builder();
      plant.traverse((child) => {
        if (child.isMesh) {
          child.userData = { interactId: `quiz_${spec.id}`, crop: spec.id, module: 'disease' };
          this.interactables.push(child);
        }
      });
      plotGroup.add(plant);

      const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), ringMat);
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.025;
      halo.userData = { interactId: `quiz_${spec.id}`, crop: spec.id, module: 'disease' };
      plotGroup.add(halo);
      this.interactables.push(halo);

      group.add(plotGroup);
    });
  },

  /**
   * Dynamically rebuilds the dense InstancedMesh field plot to render any
   * of the 200+ crops, leaves, fruits, vegetables, or rice varieties!
   */
  loadCropVariety(cropEntry) {
    if (!cropEntry) return;
    this.activeLibraryCrop = cropEntry;

    const badge = document.getElementById('vr-hud-mode-badge');
    if (badge) {
      badge.textContent = `Field Plot: ${cropEntry.name}`;
    }

    if (!this.initialized) return;

    if (this.irrigationCropLayer && this.moduleGroups.irrigation) {
      this.moduleGroups.irrigation.remove(this.irrigationCropLayer);
    }
    this.irrigationCropLayer = this.buildDenseCropFieldGroup(cropEntry);
    if (this.moduleGroups.irrigation) {
      this.moduleGroups.irrigation.add(this.irrigationCropLayer);
    }

    if (this.pesticideCropLayer && this.moduleGroups.pesticide) {
      this.moduleGroups.pesticide.remove(this.pesticideCropLayer);
    }
    this.pesticideCropLayer = this.buildDenseCropFieldGroup(cropEntry);
    if (this.moduleGroups.pesticide) {
      this.moduleGroups.pesticide.add(this.pesticideCropLayer);
    }

    this.show3DToast(`3D Field Updated: ${cropEntry.name} (${cropEntry.category})`);
    this.setInstructionText(
      `Loaded ${cropEntry.name} (${cropEntry.localName.hi} / ${cropEntry.localName.kn}). Ideal pH: ${cropEntry.idealSoilPH} • Treatment: ${cropEntry.organicTreatment}.`
    );
  },

  // =========================================================================
  // MODULE SWITCHING & INTERACTIVE LOGIC (1A, 1B, 1C)
  // =========================================================================
  selectModule(mod) {
    this.activeModule = mod;
    Object.keys(this.moduleGroups).forEach((k) => {
      if (this.moduleGroups[k]) {
        this.moduleGroups[k].visible = k === mod;
      }
    });

    document.querySelectorAll('.vr-mod-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-vr-mod') === mod);
    });

    ['irrigation', 'pesticide', 'disease'].forEach((k) => {
      const panel = document.getElementById(`vr-ui-${k}`);
      if (panel) panel.classList.toggle('hidden', k !== mod);
    });

    const badge = document.getElementById('vr-hud-mode-badge');
    const title = document.getElementById('vr-panel-title');

    if (mod === 'irrigation') {
      if (badge) {
        badge.textContent = this.activeLibraryCrop
          ? `Field Plot: ${this.activeLibraryCrop.name}`
          : 'Precision Drip Irrigation Lab';
      }
      if (title) title.textContent = 'Precision Drip Irrigation';
      this.renderIrrigationSteps();
      this.updatePulseRingPosition();
    } else if (mod === 'pesticide') {
      if (badge) badge.textContent = 'Safe Pesticide Calibration';
      if (title) title.textContent = 'Safe Pesticide Calibration';
      if (this.pulseRing) this.pulseRing.visible = false;
      this.updateCalibrationPreview();
    } else if (mod === 'disease') {
      if (badge) badge.textContent = 'Crop Disease ID Quiz';
      if (title) title.textContent = 'Crop Disease Identification';
      if (this.pulseRing) this.pulseRing.visible = false;
      this.setInstructionText('Click any 3D crop specimen (Tomato, Paddy, or Cotton) to inspect leaf lesions and diagnose.');
    }
  },

  setInstructionText(text) {
    const el = document.getElementById('vr-panel-instruction');
    if (el) el.textContent = text;
  },

  show3DToast(msg) {
    const toast = document.getElementById('vr-3d-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.add('hidden'), 3600);
  },

  // --- Module 1A: Drip Irrigation ---
  renderIrrigationSteps() {
    const steps = [
      { id: 0, label: '1. Open Red PVC Ball Valve' },
      { id: 1, label: '2. Calibrate Metallic Pressure Filter' },
      { id: 2, label: '3. Engage HDPE Drip Lateral Pipes' },
      { id: 3, label: '4. Activate IoT Moisture Probe' }
    ];
    const currentStep = this.irrigationState.step;
    const container = document.getElementById('vr-irrigation-steps');
    if (container) {
      container.innerHTML = steps
        .map((s, idx) => {
          const done = currentStep > idx;
          const active = currentStep === idx;
          const cls = done
            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
            : active
              ? 'bg-sky-500/20 border-sky-400/60 text-white'
              : 'bg-black/35 border-white/10 text-slate-400';
          return `<div class="p-2.5 rounded-xl border ${cls} flex items-center justify-between text-xs font-semibold">
            <span>${s.label}</span>
            <span>${done ? '✅' : active ? '👉 Click 3D' : '⏳'}</span>
          </div>`;
        })
        .join('');
    }

    const lang = I18n.lang || 'en';
    const textArr = this.guidanceText.irrigation[lang] || this.guidanceText.irrigation.en;
    this.setInstructionText(textArr[Math.min(currentStep, 4)]);
  },

  updatePulseRingPosition() {
    if (!this.pulseRing || this.activeModule !== 'irrigation') return;
    const step = this.irrigationState.step;
    const coords = [
      { x: -3.35, y: 0.04, z: -3.2 },
      { x: -2.25, y: 0.04, z: -3.2 },
      { x: 0, y: 0.31, z: 0.4 },
      { x: 0.42, y: 0.31, z: 2.2 }
    ];
    if (step >= coords.length) {
      this.pulseRing.visible = false;
      return;
    }
    this.pulseRing.position.set(coords[step].x, coords[step].y, coords[step].z);
    this.pulseRing.visible = true;
  },

  handleIrrigationClick(interactId) {
    const step = this.irrigationState.step;
    const expected = ['irrigation_valve', 'irrigation_filter', 'irrigation_pipes', 'irrigation_sensor'][step];
    if (interactId !== expected) {
      this.show3DToast('Follow the soft amber halo target for the active assembly step.');
      return;
    }

    if (step === 0 && this.valveHandleGroup) {
      this.valveHandleGroup.rotation.y = Math.PI / 2;
      this.show3DToast('PVC Ball Valve opened! Water pressurized to filter.');
    } else if (step === 1 && this.filterHousingMesh) {
      this.filterHousingMesh.material.color.setHex(0x6ee7b7);
      this.show3DToast('Disc Filter calibrated to 1.4 bar!');
    } else if (step === 2) {
      this.lateralPipes.forEach((p) => {
        p.material.color.setHex(0x0ea5e9);
      });
      this.show3DToast('HDPE Lateral Drip Lines pressurized!');
    } else if (step === 3) {
      this.irrigationState.waterActive = true;
      if (this.dripParticles) this.dripParticles.visible = true;
      if (this.irrigationSensorLed) {
        this.irrigationSensorLed.material.color.setHex(0x34d399);
        this.irrigationSensorLed.material.emissive.setHex(0x10b981);
      }
      this.wetFurrowMeshes.forEach((w) => {
        w.material.opacity = 0.9;
      });
      this.wetPuddleMeshes.forEach((p) => {
        p.material.opacity = 0.78;
      });
      this.show3DToast('Irrigation Active! Water droplets & glistening puddles hydrating roots.');
    }

    this.irrigationState.step += 1;
    this.scores.irrigation = Math.min(100, this.irrigationState.step * 25);
    this.updateScoreUI();
    this.renderIrrigationSteps();
    this.updatePulseRingPosition();
  },

  resetModule(mod) {
    if (mod === 'irrigation') {
      this.irrigationState = { step: 0, waterActive: false };
      if (this.dripParticles) this.dripParticles.visible = false;
      if (this.valveHandleGroup) this.valveHandleGroup.rotation.y = 0;
      if (this.filterHousingMesh) this.filterHousingMesh.material.color.setHex(0x94a3b8);
      if (this.irrigationSensorLed) {
        this.irrigationSensorLed.material.color.setHex(0x38bdf8);
        this.irrigationSensorLed.material.emissive.setHex(0x0284c7);
      }
      this.lateralPipes.forEach((p) => p.material.color.setHex(0x27323f));
      this.wetFurrowMeshes.forEach((w) => {
        w.material.opacity = 0.0;
      });
      this.wetPuddleMeshes.forEach((p) => {
        p.material.opacity = 0.0;
      });
      this.scores.irrigation = 0;
      this.updateScoreUI();
      this.renderIrrigationSteps();
      this.updatePulseRingPosition();
    }
  },

  // --- Module 1B: Pesticide Calibration ---
  getCalibrationTargets() {
    return {
      tomato: { dose: 2.5, psi: 40, name: 'Tomato' },
      paddy: { dose: 1.5, psi: 35, name: 'Paddy Rice' },
      cotton: { dose: 3.0, psi: 45, name: 'Cotton' }
    };
  },

  updateCalibrationPreview() {
    const crop = document.getElementById('vr-spray-crop')?.value || 'tomato';
    const dose = parseFloat(document.getElementById('vr-dosage-slider')?.value || 2.0);
    const psi = parseFloat(document.getElementById('vr-psi-slider')?.value || 35);

    const doseEl = document.getElementById('vr-dosage-val');
    const psiEl = document.getElementById('vr-psi-val');
    if (doseEl) doseEl.textContent = `${dose.toFixed(1)} ml/L`;
    if (psiEl) psiEl.textContent = `${psi} PSI`;

    const target = this.getCalibrationTargets()[crop];
    const doseDiff = Math.abs(dose - target.dose);
    const psiDiff = Math.abs(psi - target.psi);

    const badge = document.getElementById('vr-calibration-badge');
    if (badge) {
      if (doseDiff <= 0.5 && psiDiff <= 5) {
        badge.className = 'p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-xs text-emerald-200 font-semibold';
        badge.textContent = `Optimal Precision Zone for ${target.name}! Zero chemical runoff.`;
      } else if (dose > target.dose + 0.5 || psi > target.psi + 10) {
        badge.className = 'p-2.5 rounded-xl bg-rose-500/20 border border-rose-400/50 text-xs text-rose-200 font-semibold';
        badge.textContent = `Warning: Over-spray risk! Reduce toward ${target.dose} ml/L and ${target.psi} PSI.`;
      } else {
        badge.className = 'p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200';
        badge.textContent = `Target for ${target.name}: ${target.dose} ml/L at ${target.psi} PSI.`;
      }
    }

    this.setInstructionText(`Calibrate sprayer for ${target.name}: target ${target.dose} ml/L at ${target.psi} PSI, then trigger Test Spray.`);
  },

  triggerTestSpray() {
    if (this.activeModule !== 'pesticide') this.selectModule('pesticide');
    const crop = document.getElementById('vr-spray-crop')?.value || 'tomato';
    const dose = parseFloat(document.getElementById('vr-dosage-slider')?.value || 2.0);
    const psi = parseFloat(document.getElementById('vr-psi-slider')?.value || 35);
    const target = this.getCalibrationTargets()[crop];

    const dosePenalty = Math.abs(dose - target.dose) * 24;
    const psiPenalty = Math.abs(psi - target.psi) * 1.5;
    const earned = Math.max(25, Math.round(100 - dosePenalty - psiPenalty));

    this.scores.pesticide = Math.max(this.scores.pesticide, earned);
    this.updateScoreUI();

    this.sprayActiveTimer = 3.2;
    if (this.sprayParticles) this.sprayParticles.visible = true;
    if (this.sprayerBoomGroup) this.sprayerBoomGroup.position.z = -2.2;

    if (earned >= 85) {
      this.show3DToast(`Precision Spray Score: ${earned}/100! Uniform coverage achieved.`);
    } else {
      this.show3DToast(`Spray Score: ${earned}/100. Adjust closer to ${target.dose} ml/L & ${target.psi} PSI.`);
    }
  },

  // --- Module 1C: Crop Disease Quiz ---
  focusQuizPlant(cropId) {
    if (this.activeModule !== 'disease') this.selectModule('disease');
    this.quizCurrentCrop = cropId;

    const xMap = { tomato: -2.4, paddy: 0, cotton: 2.4 };
    this.target = { x: xMap[cropId] || 0, y: 0.85, z: 0.5 };
    this.spherical.radius = 3.3;
    this.spherical.phi = 1.25;
    this.updateCameraPosition();

    const quizBank = {
      tomato: {
        question: 'Tomato Plot: Concentric brown target-like rings with yellow halos on compound leaves. Identify:',
        correct: 0,
        options: [
          'Early Blight (Alternaria solani) — Spray Mancozeb 2.5 g/L',
          'Powdery Mildew — Flood field with nitrogen',
          'Healthy Crop — No treatment needed'
        ]
      },
      paddy: {
        question: 'Paddy Plot: Diamond-shaped brown lesions with gray centers on arching rice blades. Identify:',
        correct: 1,
        options: [
          'Zinc Deficiency — Apply Calcium Sulfate',
          'Paddy Leaf Blast (Magnaporthe oryzae) — Apply Tricyclazole 0.6 g/L',
          'Cotton Wilt — Prune upper shoots'
        ]
      },
      cotton: {
        question: 'Cotton Plot: Angular, dark water-soaked lesions along palmate leaf veins. Identify:',
        correct: 2,
        options: [
          'Root-Knot Nematode — Increase overhead watering',
          'Tomato Mosaic Virus — Apply 50 ml Urea',
          'Bacterial Blight — Copper Oxychloride 2.5 g/L + Streptocycline'
        ]
      }
    };

    const item = quizBank[cropId];
    const qEl = document.getElementById('vr-quiz-question');
    const optEl = document.getElementById('vr-quiz-options');
    const fbEl = document.getElementById('vr-quiz-feedback');
    if (fbEl) fbEl.classList.add('hidden');
    if (qEl) qEl.textContent = item.question;
    if (optEl) {
      optEl.innerHTML = item.options
        .map(
          (opt, idx) =>
            `<label onclick="VRSimulator.answerQuiz('${cropId}', ${idx}, ${item.correct})" class="flex items-start gap-2 w-full text-left p-2.5 rounded-xl bg-black/45 hover:bg-emerald-500/20 border border-white/15 hover:border-emerald-400/50 text-xs text-slate-100 cursor-pointer transition">
              <input type="radio" name="vr-quiz-radio" class="mt-0.5 accent-emerald-400" />
              <span>${opt}</span>
            </label>`
        )
        .join('');
    }
    this.setInstructionText(item.question);
  },

  answerQuiz(cropId, chosenIdx, correctIdx) {
    const fbEl = document.getElementById('vr-quiz-feedback');
    const isCorrect = chosenIdx === correctIdx;
    if (isCorrect) {
      this.quizSolved[cropId] = true;
      const solvedCount = Object.keys(this.quizSolved).length;
      this.scores.disease = Math.min(100, Math.round((solvedCount / 3) * 100));
      this.updateScoreUI();
      this.show3DToast(`Correct diagnosis for ${cropId.toUpperCase()}! (${solvedCount}/3 plots solved)`);
      if (fbEl) {
        fbEl.className = 'text-xs p-2.5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200';
        fbEl.textContent = '✅ Correct! Accurate diagnosis & dosage selected.';
        fbEl.classList.remove('hidden');
      }
    } else {
      this.show3DToast('Incorrect diagnosis — inspect the curved leaf lesions and try again.');
      if (fbEl) {
        fbEl.className = 'text-xs p-2.5 rounded-lg bg-rose-500/20 border border-rose-400/50 text-rose-200';
        fbEl.textContent = '❌ Not quite! Inspect the lesion pattern and retry.';
        fbEl.classList.remove('hidden');
      }
    }
  },

  updateScoreUI() {
    const total = this.scores.irrigation + this.scores.pesticide + this.scores.disease;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('vr-total-score', total);
    set('home-stat-vrscore', `${total} / 300`);
    set('vr-score-irrigation', `${this.scores.irrigation}/100`);
    set('vr-score-pesticide', `${this.scores.pesticide}/100`);
    set('vr-score-disease', `${this.scores.disease}/100`);
  },

  speakCurrentGuidance() {
    const el = document.getElementById('vr-panel-instruction');
    const text = el ? el.textContent : 'Welcome to AgriVision VR training.';
    Voice.speak(text, I18n.lang);
  },

  // =========================================================================
  // CAMERA, GYROSCOPE, VR CARDBOARD STEREO & INPUT CONTROLS
  // =========================================================================
  updateCameraPosition() {
    if (!this.camera) return;
    const { radius, theta, phi } = this.spherical;
    const sinPhi = Math.sin(phi);
    this.camera.position.set(
      this.target.x + radius * sinPhi * Math.sin(theta),
      Math.max(0.65, this.target.y + radius * Math.cos(phi)),
      this.target.z + radius * sinPhi * Math.cos(theta)
    );
    this.camera.lookAt(this.target.x, this.target.y, this.target.z);
  },

  resetCamera() {
    this.target = { x: -0.35, y: 0.85, z: -0.7 };
    this.spherical = { radius: 5.4, theta: 0.34, phi: 1.31 };
    this.updateCameraPosition();
  },

  moveStep(dx, dz) {
    const speed = 0.55;
    this.target.x = Math.max(-7, Math.min(7, this.target.x + dx * speed));
    this.target.z = Math.max(-7, Math.min(7, this.target.z + dz * speed));
    this.updateCameraPosition();
  },

  async toggleGyro() {
    const stateEl = document.getElementById('vr-gyro-state');
    const btn = document.getElementById('vr-gyro-btn');
    if (this.gyroEnabled) {
      this.gyroEnabled = false;
      this.baseOrientation = null;
      if (stateEl) stateEl.textContent = 'Off';
      if (btn) btn.classList.remove('active');
      return;
    }

    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') {
          this.show3DToast('Gyroscope permission denied.');
          return;
        }
      } catch (_) {
        this.show3DToast('Gyroscope unavailable on this device.');
        return;
      }
    }

    this.gyroEnabled = true;
    this.baseOrientation = null;
    if (stateEl) stateEl.textContent = 'On';
    if (btn) btn.classList.add('active');
    this.show3DToast('Mobile Gyroscope look enabled! Tilt or rotate your phone.');
  },

  toggleStereo() {
    this.stereoEnabled = !this.stereoEnabled;
    const stateEl = document.getElementById('vr-stereo-state');
    const btn = document.getElementById('vr-stereo-btn');
    const divider = document.getElementById('vr-stereo-divider');

    if (stateEl) stateEl.textContent = this.stereoEnabled ? 'On' : 'Off';
    if (btn) btn.classList.toggle('active', this.stereoEnabled);
    if (divider) divider.classList.toggle('hidden', !this.stereoEnabled);
  },

  bindEvents() {
    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.dragMoved = true;

      this.spherical.theta -= dx * 0.008;
      this.spherical.phi = Math.max(0.25, Math.min(1.45, this.spherical.phi - dy * 0.007));
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.updateCameraPosition();
    });

    window.addEventListener('pointerup', (e) => {
      if (this.isDragging && !this.dragMoved && e.target === dom) {
        this.handleCanvasClick(e);
      }
      this.isDragging = false;
    });

    dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.spherical.radius = Math.max(2.4, Math.min(18, this.spherical.radius + e.deltaY * 0.008));
        this.updateCameraPosition();
      },
      { passive: false }
    );

    window.addEventListener('keydown', (e) => {
      this.keysPressed[e.key.toLowerCase()] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keysPressed[e.key.toLowerCase()] = false;
    });

    window.addEventListener('deviceorientation', (e) => {
      if (!this.gyroEnabled || e.alpha === null) return;
      if (!this.baseOrientation) {
        this.baseOrientation = { alpha: e.alpha, beta: e.beta || 45 };
      }
      const dAlpha = ((e.alpha - this.baseOrientation.alpha) * Math.PI) / 180;
      const dBeta = (((e.beta || 45) - this.baseOrientation.beta) * Math.PI) / 180;
      this.spherical.theta = 0.34 + dAlpha;
      this.spherical.phi = Math.max(0.28, Math.min(1.44, 1.31 - dBeta * 0.6));
      this.updateCameraPosition();
    });

    window.addEventListener('resize', () => this.onResize());
  },

  handleCanvasClick(e) {
    if (!this.raycaster || !this.renderer) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const activeInteractables = this.interactables.filter((m) => m.userData.module === this.activeModule);
    const hits = this.raycaster.intersectObjects(activeInteractables, false);

    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (this.activeModule === 'irrigation') {
        this.handleIrrigationClick(data.interactId);
      } else if (this.activeModule === 'pesticide') {
        this.triggerTestSpray();
      } else if (this.activeModule === 'disease' && data.crop) {
        this.focusQuizPlant(data.crop);
      }
    }
  },

  onResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  },

  animate() {
    requestAnimationFrame(() => this.animate());
    if (!this.renderer || !this.scene || !this.camera) return;

    const now = Date.now() * 0.001;

    // WASD / Arrow movement when VR view is visible
    const viewEl = document.getElementById('view-vr');
    if (viewEl && viewEl.classList.contains('active')) {
      const moveSpeed = 0.085;
      let moved = false;
      if (this.keysPressed['w'] || this.keysPressed['arrowup']) {
        this.target.z -= moveSpeed;
        moved = true;
      }
      if (this.keysPressed['s'] || this.keysPressed['arrowdown']) {
        this.target.z += moveSpeed;
        moved = true;
      }
      if (this.keysPressed['a'] || this.keysPressed['arrowleft']) {
        this.target.x -= moveSpeed;
        moved = true;
      }
      if (this.keysPressed['d'] || this.keysPressed['arrowright']) {
        this.target.x += moveSpeed;
        moved = true;
      }
      if (moved) this.updateCameraPosition();
    }

    // Gentle wind sway on dense crop rows & Paddy clumps
    for (let i = 0; i < this.swayingFoliage.length; i++) {
      const item = this.swayingFoliage[i];
      item.mesh.rotation.z = Math.sin(now * 1.75 + item.phase) * item.amp;
      item.mesh.rotation.x = Math.cos(now * 1.2 + item.phase) * item.amp * 0.5;
    }

    // Pulse soft selection halo
    if (this.pulseRing && this.pulseRing.visible) {
      const s = 1 + 0.14 * Math.sin(now * 4.5);
      this.pulseRing.scale.set(s, s, 1);
    }

    // Animate irrigation water droplets
    if (this.irrigationState.waterActive && this.dripParticles) {
      const attr = this.dripParticles.geometry.attributes.position;
      for (let i = 0; i < attr.count; i++) {
        let y = attr.getY(i) - 0.009;
        if (y < 0.22) y = 0.34;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;
    }

    // Animate pesticide spray boom sweep & mist particles
    if (this.sprayActiveTimer > 0 && this.sprayParticles && this.sprayerBoomGroup) {
      this.sprayActiveTimer -= 0.016;
      this.sprayerBoomGroup.position.z += 0.025;
      if (this.sprayerBoomGroup.position.z > 2.6) this.sprayerBoomGroup.position.z = -2.2;

      const attr = this.sprayParticles.geometry.attributes.position;
      for (let i = 0; i < attr.count; i++) {
        let y = attr.getY(i) - 0.04;
        if (y < 0.35) y = 1.85;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;

      if (this.sprayActiveTimer <= 0) {
        this.sprayParticles.visible = false;
      }
    }

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (this.stereoEnabled && w > 0 && h > 0) {
      this.renderer.setScissorTest(true);
      const halfW = Math.floor(w / 2);
      const eyeOffset = 0.12;
      const rightVec = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion).multiplyScalar(eyeOffset);

      this.stereoCamL.copy(this.camera);
      this.stereoCamL.aspect = halfW / h;
      this.stereoCamL.position.copy(this.camera.position).sub(rightVec);
      this.stereoCamL.updateProjectionMatrix();
      this.renderer.setViewport(0, 0, halfW, h);
      this.renderer.setScissor(0, 0, halfW, h);
      this.renderer.render(this.scene, this.stereoCamL);

      this.stereoCamR.copy(this.camera);
      this.stereoCamR.aspect = halfW / h;
      this.stereoCamR.position.copy(this.camera.position).add(rightVec);
      this.stereoCamR.updateProjectionMatrix();
      this.renderer.setViewport(halfW, 0, w - halfW, h);
      this.renderer.setScissor(halfW, 0, w - halfW, h);
      this.renderer.render(this.scene, this.stereoCamR);

      this.renderer.setScissorTest(false);
    } else {
      this.renderer.setViewport(0, 0, w, h);
      this.renderer.render(this.scene, this.camera);
    }
  }
};

window.VRSimulator = VRSimulator;
