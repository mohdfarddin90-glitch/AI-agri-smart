/**
 * crop-library.js — Interactive Searchable 200+ Crops & Leaves Library Modal
 * Connects the 200-entry database (crops_database.js) to both:
 *   1. VRSimulator.loadCropVariety(item)
 *   2. ARAssistant.loadCropTarget(item)
 */

const CropLibrary = {
  modalEl: null,
  searchInput: null,
  gridEl: null,
  countEl: null,
  activeCategory: 'All',
  activeCropId: null,

  init() {
    this.modalEl = document.getElementById('crop-library-modal');
    this.searchInput = document.getElementById('crop-library-search');
    this.gridEl = document.getElementById('crop-library-grid');
    this.countEl = document.getElementById('crop-library-count');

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

    this.renderCategoryTabs();
    this.renderGrid();
  },

  open() {
    if (!this.modalEl) return;
    this.modalEl.classList.remove('hidden');
    this.renderGrid();
    setTimeout(() => this.searchInput && this.searchInput.focus(), 60);
  },

  close() {
    if (this.modalEl) this.modalEl.classList.add('hidden');
  },

  setCategory(cat) {
    this.activeCategory = cat;
    this.renderCategoryTabs();
    this.renderGrid();
  },

  renderCategoryTabs() {
    const wrap = document.getElementById('crop-library-tabs');
    if (!wrap || typeof CropsDatabase === 'undefined') return;
    const counts = CropsDatabase.getCounts();

    wrap.innerHTML = CropsDatabase.CATEGORIES.map((cat) => {
      const isActive = this.activeCategory === cat;
      const cls = isActive
        ? 'bg-emerald-500 text-emerald-950 border-emerald-300 shadow'
        : 'bg-black/45 text-slate-200 border-white/15 hover:border-emerald-400/45';
      return `<button type="button" onclick="CropLibrary.setCategory('${cat}')" class="px-3 py-1.5 rounded-full text-xs font-semibold border transition shrink-0 ${cls}">
        ${cat} (${counts[cat] || 0})
      </button>`;
    }).join('');
  },

  renderGrid() {
    if (!this.gridEl || typeof CropsDatabase === 'undefined') return;
    const query = this.searchInput ? this.searchInput.value : '';
    const items = CropsDatabase.search(query, this.activeCategory);

    if (this.countEl) {
      this.countEl.textContent = `Showing ${items.length} of ${CropsDatabase.getAll().length} varieties`;
    }

    if (!items.length) {
      this.gridEl.innerHTML = `
        <div class="col-span-full text-center py-10 text-slate-400 text-sm">
          No crops, fruits, or diseases matched "<strong>${query}</strong>". Try "Sona Masoori", "Alphonso", "Tomato", or "Blast".
        </div>`;
      return;
    }

    this.gridEl.innerHTML = items
      .map((item) => {
        const isSelected = this.activeCropId === item.id;
        const borderCls = isSelected
          ? 'border-emerald-400 bg-emerald-950/55'
          : 'border-white/15 bg-black/40 hover:border-emerald-400/50';
        const isDisease = item.category === 'Diseases';
        const badgeCls = isDisease
          ? 'bg-rose-500/20 text-rose-300 border-rose-400/35'
          : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30';

        return `
          <div class="rounded-2xl p-3.5 border ${borderCls} flex flex-col justify-between gap-2.5 transition">
            <div class="space-y-1.5">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="w-4 h-4 rounded-full shrink-0 border border-white/30" style="background:${item.healthyColor};"></span>
                  <h4 class="font-bold text-sm text-white truncate" title="${item.name}">${item.name}</h4>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${badgeCls}">${item.category}</span>
              </div>
              <div class="text-[11px] text-emerald-200/85 truncate">
                हिं: ${item.localName.hi} • ಕನ್ನ: ${item.localName.kn}
              </div>
              <div class="text-[11px] text-slate-300 line-clamp-2">
                <span class="text-slate-400">Watch:</span> ${item.commonDiseases}
              </div>
              <div class="flex flex-wrap gap-1.5 text-[10px] text-slate-300 pt-0.5">
                <span class="px-2 py-0.5 rounded bg-white/5">pH ${item.idealSoilPH}</span>
                <span class="px-2 py-0.5 rounded bg-white/5">${item.waterRequirement}</span>
                <span class="px-2 py-0.5 rounded bg-white/5 capitalize">${item.leafShape} leaf</span>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-1.5 pt-1">
              <button type="button" onclick="CropLibrary.selectIntoXR('${item.id}', 'vr')" class="px-2.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-100 border border-emerald-400/40 transition">
                🥽 Load in 3D VR
              </button>
              <button type="button" onclick="CropLibrary.selectIntoXR('${item.id}', 'ar')" class="px-2.5 py-2 rounded-xl text-xs font-semibold bg-sky-500/25 hover:bg-sky-500/40 text-sky-100 border border-sky-400/40 transition">
                📱 Scan in AR
              </button>
            </div>
          </div>`;
      })
      .join('');
  },

  selectIntoXR(cropId, targetMode) {
    if (typeof CropsDatabase === 'undefined') return;
    const item = CropsDatabase.getById(cropId);
    if (!item) return;

    this.activeCropId = item.id;
    this.close();

    // Sync BOTH 3D VR Simulator and Mobile WebAR Assistant with this variety
    if (typeof ARAssistant !== 'undefined' && ARAssistant.loadCropTarget) {
      ARAssistant.loadCropTarget(item, targetMode === 'ar');
    }
    if (typeof VRSimulator !== 'undefined' && VRSimulator.loadCropVariety) {
      VRSimulator.loadCropVariety(item);
    }

    // Update active badge labels in UI
    const badgeVr = document.getElementById('vr-active-crop-pill');
    if (badgeVr) badgeVr.textContent = item.name;

    if (targetMode === 'vr') {
      App.navigate('vr');
      setTimeout(() => {
        if (VRSimulator.loadCropVariety) VRSimulator.loadCropVariety(item);
      }, 120);
    } else if (targetMode === 'ar') {
      App.navigate('ar');
      setTimeout(() => {
        if (ARAssistant.scanPlant) ARAssistant.scanPlant();
      }, 120);
    }
  }
};

window.CropLibrary = CropLibrary;
