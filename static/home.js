/**
 * AutoMod Showroom Home Controller (/).
 * Lets the user browse actual bundled 3D models or search 740 local catalogue entries,
 * then navigates to the dedicated full-screen studio (/studio.html?car=<id>).
 */
const $ = s => document.querySelector(s);

const FEATURED_MODELS = [
  { id: 'concept', title: 'Khronos Concept GT', category: 'Flagship · Openable', file: 'concept.glb', badges: ['Doors Open', 'Hood & Engine', 'Hatch', 'Sunroof', 'Full Interior', 'HDR Lights'] },
  { id: 'hyper', title: 'Ferrari 458 Italia', category: 'Supercar', file: 'supercar.glb', badges: ['Full Interior', 'Steering', 'Carbon', 'Brakes'] },
  { id: 'coupe', title: 'Porsche 911 Carrera 4S', category: 'Sports Coupe', file: 'coupe.glb', badges: ['Real Exterior', 'Lights', 'Paint & Aero'] },
  { id: 'sedan', title: "Oldsmobile Cutlass '71", category: 'Classic Sedan', file: 'sedan.glb', badges: ['Classic Body', 'Chrome Trim'] },
  { id: 'ev', title: 'Hypercar EV Concept', category: 'Electric Concept', file: 'ev.glb', badges: ['Aero Body', 'HDR Light Bars'] },
  { id: 'suv', title: 'Rally-Raid Off-Road', category: 'SUV / Rally Concept', file: 'suv.glb', badges: ['Off-Road', 'Light Bar'] },
  { id: 'hatch', title: '80s Wedge Concept', category: 'Retro Concept', file: 'hatchback.glb', badges: ['Wedge Body', 'Louvres'] },
  { id: 'classic', title: 'Endurance GT Concept', category: 'Track Concept', file: 'wagon.glb', badges: ['Aero Wing', 'Center Fin'] },
];

const MODEL_LABELS = {
  '/assets/cars/concept.glb': 'Concept GT (Openable)',
  '/assets/cars/supercar.glb': 'Ferrari 458 template',
  '/assets/cars/coupe.glb': 'Porsche 911 template',
  '/assets/cars/sedan.glb': "Cutlass '71 template",
  '/assets/cars/ev.glb': 'Hypercar EV template',
  '/assets/cars/suv.glb': 'Rally-Raid template',
  '/assets/cars/pickup.glb': 'Rally-Raid template',
  '/assets/cars/hatchback.glb': '80s Wedge template',
  '/assets/cars/wagon.glb': 'Endurance GT template',
};

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function hexRgb(hex) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
}

function contrastInk(hex) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex || '')) return '#11170b';
  const [r, g, b] = hexRgb(hex).map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? '#11170b' : '#f8fafc';
}

function renderFeatured() {
  const host = $('#featuredGrid');
  if (!host) return;
  host.innerHTML = FEATURED_MODELS.map(
    m => `
      <a class="featured-card ${m.id === 'concept' ? 'is-flagship' : ''}" href="/studio.html?car=${encodeURIComponent(m.id)}">
        <div class="featured-card-top">
          <span class="featured-cat">${escapeHtml(m.category)}</span>
          <span class="featured-file">${escapeHtml(m.file)}</span>
        </div>
        <b>${escapeHtml(m.title)}</b>
        <div class="featured-badges">${m.badges.map(b => `<span>${escapeHtml(b)}</span>`).join('')}</div>
        <div class="featured-cta">CUSTOMIZE IN 3D STUDIO →</div>
      </a>
    `
  ).join('');
}

let catalogue = [];
let activeCategory = 'All';

function renderCategoryChips() {
  const host = $('#categoryChips');
  if (!host) return;
  const cats = ['All', ...new Set(catalogue.map(c => c.category).filter(Boolean))].slice(0, 10);
  host.innerHTML = cats
    .map(cat => `<button type="button" class="cat-chip ${cat === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`)
    .join('');
  host.querySelectorAll('[data-cat]').forEach(btn =>
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderCategoryChips();
      renderCatalogue();
    })
  );
}

function renderCatalogue() {
  const host = $('#catalogueGrid');
  if (!host) return;
  const q = ($('#carSearch')?.value || '').trim().toLowerCase();
  const filtered = catalogue.filter(c => {
    if (activeCategory !== 'All' && c.category !== activeCategory) return false;
    if (!q) return true;
    return `${c.brand} ${c.model} ${c.year} ${c.category}`.toLowerCase().includes(q);
  });
  const count = $('#catalogueCount');
  if (count) count.textContent = `${filtered.length.toLocaleString()} of ${catalogue.length.toLocaleString()} entries`;

  host.innerHTML = filtered.length
    ? filtered
        .slice(0, 60)
        .map(
          c => `
            <a class="cat-card" href="/studio.html?car=${encodeURIComponent(c.id)}">
              <div>
                <b>${escapeHtml(c.brand)} ${escapeHtml(c.model)}</b>
                <small>${c.year} · ${escapeHtml(c.category)}</small>
              </div>
              <div class="cat-card-foot">
                <em>${escapeHtml(MODEL_LABELS[c.model_file] || 'Local GLB')}</em>
                <span>OPEN →</span>
              </div>
            </a>
          `
        )
        .join('')
    : '<div class="catalogue-empty">No matching vehicles. Try another brand, model, or category.</div>';
}

async function initCatalogue() {
  try {
    catalogue = await (await fetch('/cars.json')).json();
  } catch (e) {
    catalogue = [];
  }
  renderCategoryChips();
  renderCatalogue();
}

$('#carSearch')?.addEventListener('input', renderCatalogue);

// Garage
async function garage() {
  let rows = [];
  try {
    rows = await (await fetch('/api/builds')).json();
  } catch (e) {}
  const local = JSON.parse(localStorage.getItem('automod-builds') || '[]');
  const all = [...local, ...rows];
  $('#saved').innerHTML = all.length
    ? all
        .map(
          x => `
            <div class="saved-card">
              <div><b>${escapeHtml(x.name || 'Custom build')}</b><span> · ${escapeHtml(x.car_id || 'Local model')}</span></div>
              <div class="saved-card-actions">
                ${x.id ? `<a class="garage-open-btn" href="/studio.html?build=${encodeURIComponent(x.id)}">OPEN IN STUDIO</a><button type="button" data-del-build="${escapeHtml(x.id)}">DELETE</button>` : ''}
              </div>
            </div>
          `
        )
        .join('')
    : 'No saved builds yet. Select any car above to create your first custom build.';
  $('#saved')
    .querySelectorAll('[data-del-build]')
    .forEach(btn =>
      btn.addEventListener('click', async () => {
        await fetch(`/api/builds/${btn.dataset.delBuild}`, { method: 'DELETE' });
        garage();
      })
    );
  const countEl = $('#profileBuildCount');
  if (countEl) countEl.textContent = String(all.length);
}

// Profile
const defaultProfile = {
  display_name: 'Driver',
  handle: '@driver',
  location: '',
  bio: '',
  preferred_units: 'metric',
  favorite_category: '',
  accent_color: '#d8f36a',
  stats: { saved_builds_count: 0, favorite_car_id: null },
};
function initials(name) {
  const parts = String(name || 'DR').trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map(p => p[0]).join('').toUpperCase() || 'DR';
}
function renderProfile(p) {
  const data = { ...defaultProfile, ...p, stats: { ...defaultProfile.stats, ...(p?.stats || {}) } };
  if (!$('#profileCardName')) return;
  $('#profileAvatar').textContent = initials(data.display_name);
  $('#profileCardName').textContent = data.display_name;
  $('#profileCardHandle').textContent = data.handle;
  $('#profileCardBio').textContent = data.bio || 'Add a short bio to personalize your local studio.';
  $('#profileCardLocation').textContent = data.location || 'Location not set';
  $('#profileCardUnits').textContent = data.preferred_units === 'imperial' ? 'Imperial' : 'Metric';
  $('#profileCardCategory').textContent = data.favorite_category || 'Any category';
  $('#profileBuildCount').textContent = String(data.stats.saved_builds_count ?? 0);
  $('#profileFavCar').textContent = data.stats.favorite_car_id ? String(data.stats.favorite_car_id).slice(0, 12).toUpperCase() : '—';
  $('#profileDisplayName').value = data.display_name;
  $('#profileHandle').value = data.handle;
  $('#profileLocation').value = data.location;
  $('#profileBio').value = data.bio;
  $('#profileUnits').value = data.preferred_units;
  $('#profileCategory').value = data.favorite_category;
  $('#profileAccent').value = data.accent_color;
}
async function loadProfile() {
  try {
    const r = await fetch('/api/profile');
    if (!r.ok) throw new Error('Profile load failed');
    const p = await r.json();
    localStorage.setItem('automod-profile', JSON.stringify(p));
    renderProfile(p);
  } catch (e) {
    renderProfile(JSON.parse(localStorage.getItem('automod-profile') || 'null') || defaultProfile);
  }
}
$('#profileForm')?.addEventListener('submit', async e => {
  e.preventDefault();
  const payload = {
    display_name: $('#profileDisplayName').value.trim(),
    handle: $('#profileHandle').value.trim(),
    location: $('#profileLocation').value.trim(),
    bio: $('#profileBio').value.trim(),
    preferred_units: $('#profileUnits').value,
    favorite_category: $('#profileCategory').value,
    accent_color: $('#profileAccent').value,
  };
  const note = $('#profileNotice');
  try {
    const r = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await r.json();
    if (!r.ok) {
      if (note) note.textContent = body.error || 'Could not save profile.';
      return;
    }
    localStorage.setItem('automod-profile', JSON.stringify(body));
    renderProfile(body);
    if (note) note.textContent = 'Profile saved to local SQLite database.';
  } catch (err) {
    if (note) note.textContent = 'Saved locally in browser.';
  }
});
$('#resetProfileBtn')?.addEventListener('click', async () => {
  try {
    const r = await fetch('/api/profile', { method: 'DELETE' });
    if (r.ok) renderProfile(await r.json());
  } catch (e) {
    renderProfile(defaultProfile);
  }
});

// Theme Studio (shared via localStorage 'automod-theme')
const THEME_FONTS = {
  sans: 'Inter, system-ui, Arial, sans-serif',
  display: "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
};
const THEME_DENSITY = { compact: '12px', default: '18px', spacious: '26px' };
const THEME_PRESETS = {
  lime: { bg: '#080b0f', panel: '#111820', surface: '#0b1117', line: '#26313c', accent: '#d8f36a', text: '#f1f4f6', muted: '#8996a3', stage: '#34424b', radius: 0, font: 'sans', density: 'default', exposure: 0.95, shadow: 1.15, autoRotate: true, reducedMotion: false },
  cyan: { bg: '#060b14', panel: '#0e1624', surface: '#08101c', line: '#1f3148', accent: '#38d9ff', text: '#e8f1fb', muted: '#8198b3', stage: '#1b3a52', radius: 6, font: 'display', density: 'default', exposure: 0.98, shadow: 1.1, autoRotate: true, reducedMotion: false },
  crimson: { bg: '#0d0a0b', panel: '#191315', surface: '#120d0f', line: '#35262a', accent: '#ff4d5a', text: '#f5ecee', muted: '#a58e93', stage: '#45262b', radius: 2, font: 'display', density: 'compact', exposure: 1.0, shadow: 1.25, autoRotate: true, reducedMotion: false },
  gold: { bg: '#0b0a08', panel: '#171410', surface: '#100e0b', line: '#362e23', accent: '#f5c542', text: '#f4f0e8', muted: '#9f9583', stage: '#473d2c', radius: 4, font: 'sans', density: 'spacious', exposure: 0.94, shadow: 1.15, autoRotate: true, reducedMotion: false },
  light: { bg: '#eef2f6', panel: '#ffffff', surface: '#f5f7fa', line: '#d0d8e2', accent: '#2563eb', text: '#111827', muted: '#5b6676', stage: '#cbd5e1', radius: 10, font: 'sans', density: 'default', exposure: 0.92, shadow: 0.85, autoRotate: true, reducedMotion: false },
};
let activeThemePreset = 'lime';
let theme = { ...THEME_PRESETS.lime };
function applyTheme(t, persist = true) {
  theme = { ...THEME_PRESETS.lime, ...t };
  const root = document.documentElement.style;
  root.setProperty('--bg', theme.bg);
  root.setProperty('--panel', theme.panel);
  root.setProperty('--surface', theme.surface);
  root.setProperty('--line', theme.line);
  root.setProperty('--white', theme.text);
  root.setProperty('--muted', theme.muted);
  root.setProperty('--stage-glow', theme.stage);
  root.setProperty('--acid', theme.accent);
  root.setProperty('--accent-ink', contrastInk(theme.accent));
  root.setProperty('--radius', `${Number(theme.radius) || 0}px`);
  root.setProperty('--font', THEME_FONTS[theme.font] || THEME_FONTS.sans);
  root.setProperty('--panel-pad', THEME_DENSITY[theme.density] || THEME_DENSITY.default);
  const pairs = [
    ['themeBg', theme.bg], ['themePanel', theme.panel], ['themeSurface', theme.surface], ['themeLine', theme.line],
    ['themeAccent', theme.accent], ['themeText', theme.text], ['themeMuted', theme.muted], ['themeStage', theme.stage],
  ];
  for (const [id, val] of pairs) {
    const el = $('#' + id);
    if (el) el.value = val;
    const hx = $('#' + id + 'Hex');
    if (hx) hx.textContent = String(val).toUpperCase();
  }
  if ($('#themeRadius')) $('#themeRadius').value = String(theme.radius);
  if ($('#themeRadiusVal')) $('#themeRadiusVal').textContent = `${theme.radius}px`;
  if ($('#themeFont')) $('#themeFont').value = theme.font;
  if ($('#themeDensity')) $('#themeDensity').value = theme.density;
  document.querySelectorAll('#themePresets [data-preset]').forEach(b => b.classList.toggle('active', b.dataset.preset === activeThemePreset));
  if (persist) localStorage.setItem('automod-theme', JSON.stringify({ preset: activeThemePreset, theme }));
}
function toggleThemeDrawer(open) {
  $('#themeDrawer')?.classList.toggle('open', open);
  $('#themeBackdrop')?.classList.toggle('open', open);
  $('#themeDrawer')?.setAttribute('aria-hidden', String(!open));
  $('#openTheme')?.setAttribute('aria-expanded', String(open));
}
function initTheme() {
  try {
    const saved = JSON.parse(localStorage.getItem('automod-theme') || 'null');
    if (saved?.theme) { activeThemePreset = saved.preset || 'custom'; applyTheme(saved.theme, false); }
    else applyTheme(THEME_PRESETS.lime, false);
  } catch (e) { applyTheme(THEME_PRESETS.lime, false); }
  $('#openTheme')?.addEventListener('click', () => toggleThemeDrawer(true));
  $('#closeTheme')?.addEventListener('click', () => toggleThemeDrawer(false));
  $('#themeBackdrop')?.addEventListener('click', () => toggleThemeDrawer(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleThemeDrawer(false); });
  document.querySelectorAll('#themePresets [data-preset]').forEach(btn =>
    btn.addEventListener('click', () => {
      activeThemePreset = btn.dataset.preset;
      applyTheme(THEME_PRESETS[activeThemePreset]);
    })
  );
  const colorMap = { themeBg: 'bg', themePanel: 'panel', themeSurface: 'surface', themeLine: 'line', themeAccent: 'accent', themeText: 'text', themeMuted: 'muted', themeStage: 'stage' };
  for (const [id, key] of Object.entries(colorMap)) {
    $('#' + id)?.addEventListener('input', e => { activeThemePreset = 'custom'; applyTheme({ ...theme, [key]: e.target.value }); });
  }
  $('#themeRadius')?.addEventListener('input', e => { activeThemePreset = 'custom'; applyTheme({ ...theme, radius: Number(e.target.value) }); });
  $('#themeFont')?.addEventListener('change', e => { activeThemePreset = 'custom'; applyTheme({ ...theme, font: e.target.value }); });
  $('#themeDensity')?.addEventListener('change', e => { activeThemePreset = 'custom'; applyTheme({ ...theme, density: e.target.value }); });
  $('#exportThemeBtn')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ preset: activeThemePreset, theme }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'automod-theme.json';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $('#resetThemeBtn')?.addEventListener('click', () => {
    activeThemePreset = 'lime';
    localStorage.removeItem('automod-theme');
    applyTheme(THEME_PRESETS.lime, false);
  });
}

initTheme();
renderFeatured();
initCatalogue();
loadProfile();
garage();
