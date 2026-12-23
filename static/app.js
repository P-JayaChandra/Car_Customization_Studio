/**
 * AutoMod Studio UI Controller (100% offline Three.js).
 * Connects the local vehicle catalogue, real PBR Exterior/Interior customization,
 * replaceable 3D aero parts, realistic lighting rig, hinge-animated openables,
 * first-person interior camera, custom 3D LED Studio, Undo/Redo, Profile, Garage, and Theme Studio.
 */
import { createAutoModStudio } from './studio.js?v=3';

const $ = s => document.querySelector(s);

const DEFAULT_MODEL_URL = '/assets/cars/concept.glb';
const DEFAULT_MODEL_LABEL = 'Khronos Concept GT (Openable Flagship)';

const defaultConfig = {
  bodyColor: '#b8c5d4',
  finish: 'gloss',
  metallic: 0.18,
  roughness: 0.30,
  secondaryColor: '#1f242b',
  trimColor: '#1f242b',
  trimMetallic: 0.55,
  trimRoughness: 0.3,
  mirrorColor: '#1f242b',
  grilleColor: '#151920',
  wheelColor: '#252a32',
  wheelMetallic: 0.85,
  wheelRoughness: 0.22,
  tyreColor: '#17191d',
  caliperColor: '#cc1d24',
  wheelScale: 1.0,
  rideHeight: 0.0,
  splitter: 'none',
  skirts: 'none',
  spoiler: 'none',
  widebody: 'none',
  exhaust: 'stock',
  glassTint: '#5d7388',
  glassOpacity: 0.48,
  headlightColor: '#f3f7ff',
  taillightColor: '#ff1e2b',
  seatColor: '#7a2026',
  seatRoughness: 0.56,
  cabinColor: '#20242b',
  carpetColor: '#181a1f',
  carbonColor: '#22262e',
  carbonRoughness: 0.28,
  ambientColor: '#00f0ff',
};

const defaultLights = {
  headlights: true,
  highBeam: false,
  drl: true,
  fogLights: false,
  tailLights: true,
  brakeLights: false,
  reverseLights: false,
  indicatorLeft: false,
  indicatorRight: false,
  hazard: false,
  ambientInterior: true,
  ambientColor: '#00f0ff',
  ambientIntensity: 0.85,
  headlightColor: '#f3f7ff',
  taillightColor: '#ff1e2b',
};

let config = { ...defaultConfig };
let lightState = { ...defaultLights };
let installedLeds = [];
let ledDraft = { color: '#00f0ff', shape: 'spot', size: 18, intensity: 0.95, effect: 'pulse' };
let ledCounter = 0;

let undoStack = [];
let redoStack = [];

let catalogue = [];
let selectedCarId = 'concept';
let modelUrl = DEFAULT_MODEL_URL;
let modelLabel = DEFAULT_MODEL_LABEL;
let currentMode = 'exterior';
let currentTab = 'paint';
let xrayGlass = false;
let placingLed = false;
let modelCaps = { openables: [], exterior: {}, interior: {}, hasEngine: false, wheelNodes: 0 };

const EXTERIOR_TABS = [['paint', 'PAINT'], ['aero', 'AERO'], ['wheels', 'WHEELS'], ['glass', 'GLASS']];
const INTERIOR_TABS = [['seats', 'SEATS'], ['cabin', 'CABIN'], ['carpet', 'CARPET'], ['ambient', 'AMBIENT']];
const LIGHT_TABS = [['controls', 'SWITCHES'], ['colors', 'COLORS']];
const OPEN_TABS = [['parts', 'DOORS & HOOD']];
const LED_TABS = [['place', 'ADD LED'], ['manage', 'INSTALLED']];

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

function setNotice(text) {
  const el = $('#notice');
  if (el) el.textContent = text;
}

function showLoader(pct, text) {
  const overlay = $('#loaderOverlay');
  const fill = $('#loaderFill');
  const lbl = $('#loaderText');
  const err = $('#viewerError');
  if (err) err.hidden = true;
  if (!overlay) return;
  if (pct >= 100) {
    overlay.hidden = true;
  } else {
    overlay.hidden = false;
    if (fill) fill.style.width = `${pct}%`;
    if (lbl) lbl.textContent = text || 'Loading 3D vehicle…';
  }
}

// Initialize local Three.js Studio Engine
let studio;
try {
  studio = createAutoModStudio($('#threeCanvasHost'), {
    onProgress: showLoader,
    onError(msg) {
      showLoader(100, '');
      const err = $('#viewerError');
      if (err) {
        err.hidden = false;
        err.textContent = `Could not load 3D model: ${msg}`;
      }
      setNotice(`Model error: ${msg}`);
    },
    onLoaded(caps) {
      modelCaps = caps;
      updateCapsDisplay();
      const dBtn = $('#doorsToggle');
      if (dBtn) {
        dBtn.disabled = caps.openables.length === 0;
        dBtn.classList.remove('active');
        dBtn.textContent = caps.openables.length ? 'OPEN DOORS' : 'NO HINGES';
      }
      studio.applyConfig(config);
      studio.setLightState(lightState);
      studio.rebuildCustomLeds(installedLeds);
      updateZoneStatus();
      renderInstalledSummary();
      if (currentMode === 'open') setTab(currentTab);
      setNotice(
        `Loaded ${modelLabel}. Openable parts: ${caps.openables.length ? caps.openables.map(o => o.label).join(', ') : 'none in this file'}.`
      );
    },
    onLedPlaced(pos, norm) {
      const led = addLed(pos, norm);
      setNotice(`Attached "${led.label}" to 3D surface. Click another spot or press ESC to finish.`);
    },
    onComponentClick(key, isOpen, label) {
      const item = modelCaps.openables.find(o => o.key === key);
      if (item) item.isOpen = isOpen;
      setNotice(`${label} ${isOpen ? 'OPENED' : 'CLOSED'}.`);
      if (currentMode === 'open') setTab('parts');
      if (key === 'hood' && isOpen && modelCaps.hasEngine) {
        studio.setCameraView('engine');
        highlightCamChip('engine');
      }
    },
  });
} catch (initErr) {
  showLoader(100, '');
  const err = $('#viewerError');
  if (err) {
    err.hidden = false;
    err.textContent = `Could not start 3D WebGL studio: ${initErr?.message || initErr}`;
  }
  setNotice(`WebGL init error: ${initErr?.message || initErr}`);
  throw initErr;
}

function captureState() {
  return JSON.stringify({ config, lightState, installedLeds });
}

function pushUndo() {
  const snap = captureState();
  if (undoStack[undoStack.length - 1] === snap) return;
  undoStack.push(snap);
  if (undoStack.length > 40) undoStack.shift();
  redoStack = [];
  syncHistoryButtons();
}

function applySnapshot(raw) {
  const parsed = JSON.parse(raw);
  config = { ...defaultConfig, ...parsed.config };
  lightState = { ...defaultLights, ...parsed.lightState };
  installedLeds = Array.isArray(parsed.installedLeds) ? parsed.installedLeds : [];
  studio.applyConfig(config);
  studio.setLightState(lightState);
  studio.rebuildCustomLeds(installedLeds);
  renderInstalledSummary();
  setTab(currentTab);
  syncHistoryButtons();
}

function syncHistoryButtons() {
  const u = $('#undoBtn');
  const r = $('#redoBtn');
  if (u) u.disabled = undoStack.length === 0;
  if (r) r.disabled = redoStack.length === 0;
}

$('#undoBtn')?.addEventListener('click', () => {
  if (!undoStack.length) return;
  redoStack.push(captureState());
  applySnapshot(undoStack.pop());
  setNotice('Undid last change.');
});
$('#redoBtn')?.addEventListener('click', () => {
  if (!redoStack.length) return;
  undoStack.push(captureState());
  applySnapshot(redoStack.pop());
  setNotice('Redid change.');
});

function updateCapsDisplay() {
  const el = $('#modelCaps');
  if (!el) return;
  const parts = [];
  if (modelCaps.openables.length) parts.push(`${modelCaps.openables.length} Openable`);
  if (modelCaps.hasEngine) parts.push('Engine Bay');
  if (modelCaps.interior?.seats || modelCaps.interior?.cabin) parts.push('Interior');
  el.textContent = parts.length ? parts.join(' · ') : 'Exterior Shell';
}

function renderInstalledSummary() {
  const host = $('#installedSummary');
  if (!host) return;
  const pills = [];
  if (config.finish !== defaultConfig.finish) pills.push(`Finish: ${config.finish}`);
  if (config.splitter !== 'none') pills.push(`Splitter: ${config.splitter}`);
  if (config.skirts !== 'none') pills.push(`Skirts: ${config.skirts}`);
  if (config.spoiler !== 'none') pills.push(`Wing: ${config.spoiler}`);
  if (config.widebody !== 'none') pills.push(`Widebody`);
  if (config.exhaust !== 'stock') pills.push(`Exhaust: ${config.exhaust}`);
  if (Math.abs(config.rideHeight) > 0.005) pills.push(`Ride: ${Math.round(config.rideHeight * 100)}cm`);
  if (Math.abs(config.wheelScale - 1) > 0.01) pills.push(`Rims: ${Math.round(config.wheelScale * 100)}%`);
  if (installedLeds.length) pills.push(`${installedLeds.length} Custom LED(s)`);
  host.innerHTML = pills.length
    ? pills.map(p => `<span class="mod-pill">${escapeHtml(p)}</span>`).join('')
    : 'Factory spec';
}

function swatchRow(targetId, colors) {
  return `<div class="mini-swatches">${colors
    .map(
      ([hex, label]) =>
        `<button type="button" class="mini-swatch" data-fill="${targetId}" data-hex="${hex}" style="--swatch:${hex}" title="${escapeHtml(label)}"></button>`
    )
    .join('')}</div>`;
}

function highlightCamChip(name) {
  document.querySelectorAll('#cameraBar [data-cam]').forEach(b => b.classList.toggle('active', b.dataset.cam === name));
}

function updateZoneStatus() {
  const host = $('#zoneStatus');
  if (!host) return;
  if (currentMode === 'lights') {
    host.className = 'zone-status supported';
    host.textContent = 'Real volumetric headlight beams, SpotLights, DRLs, fog, brake, reverse & blinking amber indicators active.';
    return;
  }
  if (currentMode === 'open') {
    if (modelCaps.openables.length) {
      host.className = 'zone-status supported';
      host.textContent = `${modelCaps.openables.length} hinge-animated component(s) available. Click buttons below or click parts directly on the 3D car.`;
    } else {
      host.className = 'zone-status';
      host.innerHTML = `This model has no separate door/hood hinge nodes.<button type="button" id="loadConceptBtn">LOAD CONCEPT GT (OPENABLE + ENGINE)</button>`;
      $('#loadConceptBtn')?.addEventListener('click', () => loadFlagship());
    }
    return;
  }
  if (currentMode === 'leds') {
    host.className = 'zone-status supported';
    host.textContent = `LED Studio active · ${installedLeds.length} custom LED(s) installed. Click any 3D surface to attach lights.`;
    return;
  }
  if (currentMode === 'interior') {
    const ok = modelCaps.interior?.seats || modelCaps.interior?.cabin || modelCaps.interior?.carpet;
    host.className = ok ? 'zone-status supported' : 'zone-status';
    if (ok) {
      host.textContent = 'First-person cabin view active. Drag to look around seats, dash, steering wheel & console.';
    } else {
      host.innerHTML = `This preview has no separate interior cabin meshes.<button type="button" id="loadConceptBtn">LOAD CONCEPT GT (FULL INTERIOR)</button>`;
      $('#loadConceptBtn')?.addEventListener('click', () => loadFlagship());
    }
    return;
  }
  const ex = modelCaps.exterior || {};
  const list = ['paint', 'trim', 'wheels', 'calipers', 'glass', 'lights'].filter(k => ex[k]);
  host.className = list.length ? 'zone-status supported' : 'zone-status';
  host.textContent = `Exterior editable: ${list.join(' · ') || 'paint'} + real 3D aero kits`;
}

function loadFlagship() {
  selectedCarId = 'concept';
  loadModel(DEFAULT_MODEL_URL, DEFAULT_MODEL_LABEL, 'GLB · LOCAL');
}

function renderTabs() {
  const host = $('#tabs');
  if (!host) return;
  const map = {
    exterior: EXTERIOR_TABS,
    interior: INTERIOR_TABS,
    lights: LIGHT_TABS,
    open: OPEN_TABS,
    leds: LED_TABS,
  };
  const list = map[currentMode] || EXTERIOR_TABS;
  host.style.gridTemplateColumns = `repeat(${list.length}, 1fr)`;
  host.innerHTML = list
    .map(([id, label]) => `<button type="button" class="tab ${id === currentTab ? 'active' : ''}" data-tab="${id}">${label}</button>`)
    .join('');
  host.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
}

function setMode(mode) {
  const prev = currentMode;
  currentMode = ['exterior', 'interior', 'lights', 'open', 'leds'].includes(mode) ? mode : 'exterior';
  if (currentMode !== 'leds' && placingLed) setPlacementMode(false);
  if (currentMode === 'interior' && prev !== 'interior') {
    studio.setCameraView('interior');
    highlightCamChip('interior');
  } else if (prev === 'interior' && currentMode !== 'interior') {
    studio.setCameraView('exterior');
    highlightCamChip('perspective');
  }
  document.querySelectorAll('#modeSwitch .mode-btn').forEach(b => {
    const active = b.dataset.mode === currentMode;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
  const map = {
    exterior: EXTERIOR_TABS,
    interior: INTERIOR_TABS,
    lights: LIGHT_TABS,
    open: OPEN_TABS,
    leds: LED_TABS,
  };
  const allowed = (map[currentMode] || EXTERIOR_TABS).map(([id]) => id);
  if (!allowed.includes(currentTab)) currentTab = allowed[0];
  renderTabs();
  updateZoneStatus();
  setTab(currentTab);
}

function setTab(tab) {
  currentTab = tab;
  renderTabs();
  updateZoneStatus();

  const toggleChip = (key, label, extra = '') =>
    `<button type="button" class="toggle-chip ${extra} ${lightState[key] ? 'active' : ''}" data-light="${key}">${label}<span></span></button>`;

  const panels = {
    paint: `
      <div class="control-block"><label>BODY COLOUR</label><div class="color-line"><input type="color" id="bodyColor" value="${config.bodyColor}"><span id="bodyColorHex">${config.bodyColor.toUpperCase()}</span></div>
      ${swatchRow('bodyColor', [['#b8c5d4', 'Silver'], ['#151922', 'Obsidian'], ['#b3212d', 'Rosso Red'], ['#164b80', 'Sapphire'], ['#f1f0e8', 'Pearl'], ['#d8f36a', 'Acid Lime'], ['#1e4d38', 'British Green'], ['#ff7a00', 'Papaya']])}</div>
      <div class="control-block"><label>PAINT FINISH</label><select id="finish"><option value="gloss">Gloss</option><option value="metallic">Metallic</option><option value="satin">Satin</option><option value="matte">Matte</option><option value="chrome">Mirror Chrome</option></select></div>
      <div class="control-block"><label>SECONDARY / TWO-TONE</label><div class="color-line"><input type="color" id="secondaryColor" value="${config.secondaryColor}"><span id="secondaryColorHex">${config.secondaryColor.toUpperCase()}</span></div></div>
      <div class="control-block"><label>EXTERIOR TRIM / GRILLE</label><div class="color-line"><input type="color" id="trimColor" value="${config.trimColor}"><span id="trimColorHex">${config.trimColor.toUpperCase()}</span></div></div>
      <div class="control-block"><label>SIDE MIRROR CAPS</label><div class="color-line"><input type="color" id="mirrorColor" value="${config.mirrorColor}"><span id="mirrorColorHex">${config.mirrorColor.toUpperCase()}</span></div></div>`,

    aero: `
      <div class="control-block"><label>FRONT SPLITTER</label><select id="splitter"><option value="none">Factory Bumper</option><option value="street">Carbon Street Lip</option><option value="track">Track Splitter + Struts</option></select></div>
      <div class="control-block"><label>SIDE SKIRTS</label><select id="skirts"><option value="none">Factory</option><option value="street">Carbon Aero Skirts</option></select></div>
      <div class="control-block"><label>REAR SPOILER / WING</label><select id="spoiler"><option value="none">None</option><option value="ducktail">Ducktail Lip</option><option value="gt">Carbon GT Wing</option><option value="high">High-Mount Track Wing</option></select></div>
      <div class="control-block"><label>WIDEBODY KIT</label><select id="widebody"><option value="none">Factory Arches</option><option value="street">Carbon Fender Flares</option></select></div>
      <div class="control-block"><label>EXHAUST SYSTEM</label><select id="exhaust"><option value="stock">Factory Hidden</option><option value="dual">Dual Titanium Tips</option><option value="quad">Quad Titanium System</option></select></div>`,

    wheels: `
      <div class="control-block"><label>RIM / ALLOY COLOUR</label><div class="color-line"><input type="color" id="wheelColor" value="${config.wheelColor}"><span id="wheelColorHex">${config.wheelColor.toUpperCase()}</span></div>
      ${swatchRow('wheelColor', [['#252a32', 'Stealth'], ['#c9cfd6', 'Alloy Silver'], ['#5d646e', 'Gunmetal'], ['#947144', 'Bronze'], ['#cfa63b', 'Gold']])}</div>
      <div class="control-block"><label>BRAKE CALIPERS</label><div class="color-line"><input type="color" id="caliperColor" value="${config.caliperColor}"><span id="caliperColorHex">${config.caliperColor.toUpperCase()}</span></div>
      ${swatchRow('caliperColor', [['#cc1d24', 'Brembo Red'], ['#f5c542', 'Carbon Yellow'], ['#2962ff', 'M Blue'], ['#d8f36a', 'Acid Lime'], ['#222', 'Stealth Black']])}</div>
      <div class="control-block"><label>TYRE RUBBER</label><div class="color-line"><input type="color" id="tyreColor" value="${config.tyreColor}"><span id="tyreColorHex">${config.tyreColor.toUpperCase()}</span></div></div>
      <div class="control-block"><label class="range-label"><span>WHEEL SIZE</span><b id="wheelScaleVal">${Math.round(config.wheelScale * 100)}%</b></label><input id="wheelScale" type="range" min="0.88" max="1.15" step="0.01" value="${config.wheelScale}"></div>
      <div class="control-block"><label class="range-label"><span>SUSPENSION / RIDE HEIGHT</span><b id="rideHeightVal">${Math.round(config.rideHeight * 100)} cm</b></label><input id="rideHeight" type="range" min="-0.08" max="0.14" step="0.01" value="${config.rideHeight}"></div>`,

    glass: `
      <div class="control-block"><label>WINDOW TINT</label><div class="color-line"><input type="color" id="glassTint" value="${config.glassTint}"><span id="glassTintHex">${config.glassTint.toUpperCase()}</span></div>
      ${swatchRow('glassTint', [['#9ec0d9', 'Clear Sky'], ['#5d7388', 'Factory Tint'], ['#2b333d', 'Smoked'], ['#0e1116', 'Limo Black'], ['#2e5446', 'Emerald UV']])}</div>
      <div class="control-block"><label class="range-label"><span>TINT OPACITY</span><b id="glassOpacityVal">${Math.round(config.glassOpacity * 100)}%</b></label><input id="glassOpacity" type="range" min="0.15" max="0.92" step="0.03" value="${config.glassOpacity}"></div>
      <div class="control-block"><label>GRILLE FINISH</label><div class="color-line"><input type="color" id="grilleColor" value="${config.grilleColor}"><span id="grilleColorHex">${config.grilleColor.toUpperCase()}</span></div></div>`,

    seats: `
      <div class="cam-grid">
        <button type="button" class="secondary-btn" data-cam-jump="interior">DRIVER SEAT</button>
        <button type="button" class="secondary-btn" data-cam-jump="passenger">PASSENGER</button>
        <button type="button" class="secondary-btn" data-cam-jump="dashboard">DASHBOARD</button>
        <button type="button" class="secondary-btn" data-cam-jump="exterior">EXIT CABIN</button>
      </div>
      <div class="control-block"><label>SEAT / UPHOLSTERY</label><div class="color-line"><input type="color" id="seatColor" value="${config.seatColor}"><span id="seatColorHex">${config.seatColor.toUpperCase()}</span></div>
      ${swatchRow('seatColor', [['#1b1d22', 'Obsidian'], ['#7a2026', 'Crimson'], ['#8c5a32', 'Saddle Tan'], ['#c29258', 'Cognac'], ['#e8dfd2', 'Ivory'], ['#1f3554', 'Navy']])}</div>
      <div class="control-block"><label class="range-label"><span>LEATHER ROUGHNESS</span><b id="seatRoughnessVal">${Number(config.seatRoughness).toFixed(2)}</b></label><input id="seatRoughness" type="range" min="0.25" max="0.95" step="0.01" value="${config.seatRoughness}"></div>`,

    cabin: `
      <div class="control-block"><label>DASHBOARD &amp; CONSOLE</label><div class="color-line"><input type="color" id="cabinColor" value="${config.cabinColor}"><span id="cabinColorHex">${config.cabinColor.toUpperCase()}</span></div>
      ${swatchRow('cabinColor', [['#20242b', 'Charcoal'], ['#121417', 'Jet Black'], ['#3b2b20', 'Espresso'], ['#242d3b', 'Slate Blue']])}</div>
      <div class="control-block"><label>CARBON / STEERING TRIM</label><div class="color-line"><input type="color" id="carbonColor" value="${config.carbonColor}"><span id="carbonColorHex">${config.carbonColor.toUpperCase()}</span></div></div>
      <button type="button" class="secondary-btn" data-cam-jump="dashboard">FOCUS STEERING &amp; DASH</button>`,

    carpet: `
      <div class="control-block"><label>CARPET &amp; FLOOR MATS</label><div class="color-line"><input type="color" id="carpetColor" value="${config.carpetColor}"><span id="carpetColorHex">${config.carpetColor.toUpperCase()}</span></div>
      ${swatchRow('carpetColor', [['#181a1f', 'Black'], ['#3a3d42', 'Graphite'], ['#5c1c22', 'Crimson'], ['#5e4631', 'Mocha']])}</div>`,

    ambient: `
      <button type="button" class="toggle-chip ${lightState.ambientInterior ? 'active' : ''}" data-light="ambientInterior">CABIN AMBIENT LED<span></span></button>
      <div class="control-block"><label>AMBIENT COLOUR</label><div class="color-line"><input type="color" id="ambientColor" value="${lightState.ambientColor}"><span id="ambientColorHex">${lightState.ambientColor.toUpperCase()}</span></div>
      ${swatchRow('ambientColor', [['#00f0ff', 'Cyan'], ['#d8f36a', 'Lime'], ['#ff2a4b', 'Red'], ['#9b5cff', 'Purple'], ['#ff9500', 'Amber'], ['#f5f9ff', 'White']])}</div>
      <div class="control-block"><label class="range-label"><span>INTENSITY</span><b id="ambientIntensityVal">${Math.round(lightState.ambientIntensity * 100)}%</b></label><input id="ambientIntensity" type="range" min="0.1" max="1.8" step="0.05" value="${lightState.ambientIntensity}"></div>`,

    controls: `
      <div class="light-toggle-grid">
        ${toggleChip('headlights', 'HEADLIGHTS')}
        ${toggleChip('highBeam', 'HIGH BEAM')}
        ${toggleChip('drl', 'DRL BLADES')}
        ${toggleChip('fogLights', 'FOG LIGHTS', 'amber')}
        ${toggleChip('tailLights', 'TAIL LIGHTS', 'red')}
        ${toggleChip('brakeLights', 'BRAKE LIGHTS', 'red')}
        ${toggleChip('reverseLights', 'REVERSE')}
        ${toggleChip('hazard', 'HAZARDS', 'amber')}
        ${toggleChip('indicatorLeft', 'SIGNAL LEFT', 'amber')}
        ${toggleChip('indicatorRight', 'SIGNAL RIGHT', 'amber')}
      </div>
      <p class="hint">Headlights drive real SpotLights + volumetric beams onto the showroom floor. Turn indicators blink amber.</p>`,

    colors: `
      <div class="control-block"><label>HEADLIGHT / BEAM COLOUR</label><div class="color-line"><input type="color" id="headlightColor" value="${lightState.headlightColor}"><span id="headlightColorHex">${lightState.headlightColor.toUpperCase()}</span></div>
      ${swatchRow('headlightColor', [['#f3f7ff', 'Xenon White'], ['#9ed7ff', 'Ice Blue'], ['#ffd166', 'Warm Rally'], ['#d8f36a', 'Track Lime']])}</div>
      <div class="control-block"><label>TAILLIGHT BAR COLOUR</label><div class="color-line"><input type="color" id="taillightColor" value="${lightState.taillightColor}"><span id="taillightColorHex">${lightState.taillightColor.toUpperCase()}</span></div>
      ${swatchRow('taillightColor', [['#ff1e2b', 'Factory Red'], ['#8c0f19', 'Cherry'], ['#ff4fd8', 'Neon Pink']])}</div>`,

    parts: modelCaps.openables.length
      ? `
        <div class="cam-grid">
          <button type="button" class="primary-btn" id="openAllBtn">OPEN ALL</button>
          <button type="button" class="secondary-btn" id="closeAllBtn">CLOSE ALL</button>
        </div>
        <div class="openable-list">
          ${modelCaps.openables
            .map(
              o =>
                `<div class="openable-row"><span>${escapeHtml(o.label)}</span><button type="button" class="${o.isOpen ? 'is-open' : ''}" data-openable="${escapeHtml(o.key)}">${o.isOpen ? 'CLOSE' : 'OPEN'}</button></div>`
            )
            .join('')}
        </div>
        ${modelCaps.hasEngine ? `<button type="button" class="secondary-btn" data-cam-jump="engine">INSPECT ENGINE BAY</button>` : ''}
      `
      : `<p class="hint">The currently loaded GLB does not contain separated door, hood, or trunk hinge meshes. Click the button above to load the Concept GT flagship or import your own articulated GLB.</p>`,

    place: `
      <div class="control-block"><label>LED STYLE</label><select id="ledShape"><option value="spot">Spot / Rock Light</option><option value="strip">Ambient / LED Strip</option><option value="underglow">Underglow Halo</option><option value="pin">Starlight / Pin LED</option></select></div>
      <div class="control-block"><label>LED COLOUR</label><div class="color-line"><input type="color" id="ledColor" value="${ledDraft.color}"><span id="ledColorHex">${ledDraft.color.toUpperCase()}</span></div>
      ${swatchRow('ledColor', [['#00f0ff', 'Cyan'], ['#d8f36a', 'Lime'], ['#ff2a4b', 'Red'], ['#9b5cff', 'Violet'], ['#f5f9ff', 'White'], ['#ffaa22', 'Amber'], ['#ff4fd8', 'Pink'], ['#2962ff', 'Blue']])}</div>
      <div class="control-block"><label>EFFECT</label><select id="ledEffect"><option value="solid">Solid</option><option value="pulse">Pulse</option><option value="breathe">Breathe</option><option value="rainbow">Rainbow Cycle</option><option value="strobe">Strobe</option></select></div>
      <div class="control-block"><label class="range-label"><span>SIZE</span><b id="ledSizeVal">${ledDraft.size}px</b></label><input id="ledSize" type="range" min="8" max="48" step="1" value="${ledDraft.size}"></div>
      <div class="control-block"><label class="range-label"><span>BRIGHTNESS</span><b id="ledIntensityVal">${Math.round(ledDraft.intensity * 100)}%</b></label><input id="ledIntensity" type="range" min="0.25" max="1" step="0.05" value="${ledDraft.intensity}"></div>
      <button type="button" class="primary-btn place-led-btn ${placingLed ? 'active' : ''}" id="placeLedToggle">${placingLed ? 'STOP PLACING (ESC)' : 'CLICK CAR TO PLACE LED'}</button>
      <div class="control-block"><label>QUICK LIGHTING KITS</label><div class="preset-kit-grid">
        <button type="button" class="kit-btn" data-kit="underglow">+ UNDERGLOW</button>
        <button type="button" class="kit-btn" data-kit="cabin">+ CABIN AMBIENT</button>
        <button type="button" class="kit-btn" data-kit="grille">+ GRILLE BAR</button>
        <button type="button" class="kit-btn" data-kit="wheelwells">+ WHEEL WELLS</button>
      </div></div>`,

    manage: installedLeds.length
      ? `<div class="led-list">${installedLeds
          .map(
            l =>
              `<div class="led-item"><span class="led-item-dot" style="background:${escapeHtml(l.color)}"></span><div class="led-item-meta"><b>${escapeHtml(l.label)}</b><span>${escapeHtml(l.shape)} · ${escapeHtml(l.effect)} · ${l.enabled ? 'ON' : 'OFF'}</span></div><div class="led-item-actions"><button type="button" class="led-mini-btn" data-led-toggle="${escapeHtml(l.id)}">${l.enabled ? 'OFF' : 'ON'}</button><button type="button" class="led-mini-btn" data-led-del="${escapeHtml(l.id)}">✕</button></div></div>`
          )
          .join('')}</div><button type="button" class="secondary-btn" id="allLedsOn">TURN ALL ON</button><button type="button" class="secondary-btn" id="clearLedsBtn">CLEAR ALL LEDS</button>`
      : `<p class="hint">No custom LEDs placed yet. Open <b>ADD LED</b> to click any spot on the car or add a kit.</p>`,
  };

  const host = $('#tabContent');
  host.innerHTML = panels[tab] || panels.paint;

  // Bind color inputs
  host.querySelectorAll('input[type=color]').forEach(el => {
    el.addEventListener('change', () => pushUndo());
    el.addEventListener('input', () => {
      const hex = el.value;
      const hx = $('#' + el.id + 'Hex');
      if (hx) hx.textContent = hex.toUpperCase();
      if (el.id === 'ledColor') {
        ledDraft.color = hex;
      } else if (el.id === 'headlightColor' || el.id === 'taillightColor' || el.id === 'ambientColor') {
        lightState[el.id] = hex;
        config[el.id] = hex;
        studio.setLightState({ [el.id]: hex });
      } else {
        config[el.id] = hex;
        studio.applyConfig(config);
      }
      renderInstalledSummary();
    });
  });

  // Quick swatches
  host.querySelectorAll('[data-fill]').forEach(btn =>
    btn.addEventListener('click', () => {
      const target = $('#' + btn.dataset.fill);
      if (!target) return;
      pushUndo();
      target.value = btn.dataset.hex;
      target.dispatchEvent(new Event('input'));
    })
  );

  // Selects for config
  for (const id of ['finish', 'splitter', 'skirts', 'spoiler', 'widebody', 'exhaust']) {
    const el = $('#' + id);
    if (!el) continue;
    el.value = config[id];
    el.addEventListener('change', () => {
      pushUndo();
      config[id] = el.value;
      studio.applyConfig(config);
      renderInstalledSummary();
    });
  }

  // Ranges
  const ranges = [
    ['wheelScale', 'wheelScaleVal', v => `${Math.round(v * 100)}%`, v => { config.wheelScale = v; studio.applyConfig(config); }],
    ['rideHeight', 'rideHeightVal', v => `${Math.round(v * 100)} cm`, v => { config.rideHeight = v; studio.applyConfig(config); }],
    ['glassOpacity', 'glassOpacityVal', v => `${Math.round(v * 100)}%`, v => { config.glassOpacity = v; studio.applyConfig(config); }],
    ['seatRoughness', 'seatRoughnessVal', v => v.toFixed(2), v => { config.seatRoughness = v; studio.applyConfig(config); }],
    ['ambientIntensity', 'ambientIntensityVal', v => `${Math.round(v * 100)}%`, v => { lightState.ambientIntensity = v; studio.setLightState({ ambientIntensity: v }); }],
    ['ledSize', 'ledSizeVal', v => `${v}px`, v => { ledDraft.size = v; }],
    ['ledIntensity', 'ledIntensityVal', v => `${Math.round(v * 100)}%`, v => { ledDraft.intensity = v; }],
  ];
  for (const [id, lblId, fmt, fn] of ranges) {
    const el = $('#' + id);
    if (!el) continue;
    el.addEventListener('change', () => pushUndo());
    el.addEventListener('input', () => {
      const val = Number(el.value);
      const lbl = $('#' + lblId);
      if (lbl) lbl.textContent = fmt(val);
      fn(val);
      renderInstalledSummary();
    });
  }

  // Light toggles
  host.querySelectorAll('[data-light]').forEach(btn =>
    btn.addEventListener('click', () => {
      pushUndo();
      const key = btn.dataset.light;
      lightState[key] = !lightState[key];
      if (key === 'hazard' && lightState.hazard) {
        lightState.indicatorLeft = false;
        lightState.indicatorRight = false;
      }
      studio.setLightState(lightState);
      setTab(currentTab);
    })
  );

  // Camera jumps inside panels
  host.querySelectorAll('[data-cam-jump]').forEach(btn =>
    btn.addEventListener('click', () => {
      const cam = btn.dataset.camJump;
      studio.setCameraView(cam);
      highlightCamChip(cam === 'exterior' ? 'perspective' : cam);
      if (cam === 'exterior') setMode('exterior');
    })
  );

  // Openables controls
  $('#openAllBtn')?.addEventListener('click', () => {
    studio.setAllOpenables(true);
    modelCaps.openables.forEach(o => (o.isOpen = true));
    setTab('parts');
    setNotice('Opened all animated components.');
  });
  $('#closeAllBtn')?.addEventListener('click', () => {
    studio.setAllOpenables(false);
    modelCaps.openables.forEach(o => (o.isOpen = false));
    setTab('parts');
    setNotice('Closed all animated components.');
  });
  host.querySelectorAll('[data-openable]').forEach(btn =>
    btn.addEventListener('click', () => {
      const key = btn.dataset.openable;
      const item = modelCaps.openables.find(o => o.key === key);
      if (!item) return;
      item.isOpen = !item.isOpen;
      studio.setOpenable(key, item.isOpen);
      setTab('parts');
      setNotice(`${item.label} ${item.isOpen ? 'OPENED' : 'CLOSED'}.`);
      if (key === 'hood' && item.isOpen && modelCaps.hasEngine) {
        studio.setCameraView('engine');
        highlightCamChip('engine');
      }
    })
  );

  // LED Studio controls
  if ($('#ledShape')) {
    $('#ledShape').value = ledDraft.shape;
    $('#ledShape').addEventListener('change', e => (ledDraft.shape = e.target.value));
  }
  if ($('#ledEffect')) {
    $('#ledEffect').value = ledDraft.effect;
    $('#ledEffect').addEventListener('change', e => (ledDraft.effect = e.target.value));
  }
  $('#placeLedToggle')?.addEventListener('click', () => setPlacementMode(!placingLed));
  host.querySelectorAll('[data-kit]').forEach(btn =>
    btn.addEventListener('click', () => {
      pushUndo();
      const positions = studio.addLedKitPositions(btn.dataset.kit);
      for (const item of positions) addLed(item.position, item.normal, item);
      setNotice(`Added ${positions.length} LED(s) from ${btn.dataset.kit.toUpperCase()} kit.`);
    })
  );
  host.querySelectorAll('[data-led-toggle]').forEach(btn =>
    btn.addEventListener('click', () => {
      pushUndo();
      const led = installedLeds.find(l => l.id === btn.dataset.ledToggle);
      if (!led) return;
      led.enabled = !led.enabled;
      studio.rebuildCustomLeds(installedLeds);
      setTab('manage');
    })
  );
  host.querySelectorAll('[data-led-del]').forEach(btn =>
    btn.addEventListener('click', () => {
      pushUndo();
      installedLeds = installedLeds.filter(l => l.id !== btn.dataset.ledDel);
      studio.rebuildCustomLeds(installedLeds);
      updateZoneStatus();
      renderInstalledSummary();
      setTab('manage');
    })
  );
  $('#allLedsOn')?.addEventListener('click', () => {
    pushUndo();
    installedLeds.forEach(l => (l.enabled = true));
    studio.rebuildCustomLeds(installedLeds);
    setTab('manage');
  });
  $('#clearLedsBtn')?.addEventListener('click', () => {
    pushUndo();
    installedLeds = [];
    studio.rebuildCustomLeds(installedLeds);
    updateZoneStatus();
    renderInstalledSummary();
    setTab('manage');
  });
}

function addLed(position, normal, overrides = {}) {
  ledCounter += 1;
  const led = {
    id: `led-${Date.now().toString(36)}-${ledCounter}`,
    label: overrides.label || `${ledDraft.shape.toUpperCase()} LED #${ledCounter}`,
    color: overrides.color || ledDraft.color,
    shape: overrides.shape || ledDraft.shape,
    size: Number(overrides.size ?? ledDraft.size),
    intensity: Number(overrides.intensity ?? ledDraft.intensity),
    effect: overrides.effect || ledDraft.effect,
    enabled: true,
    position,
    normal,
  };
  installedLeds.push(led);
  studio.rebuildCustomLeds(installedLeds);
  updateZoneStatus();
  renderInstalledSummary();
  return led;
}

function setPlacementMode(active) {
  placingLed = Boolean(active);
  studio.setPlacementMode(placingLed);
  $('#viewerWrap')?.classList.toggle('placing-led', placingLed);
  const banner = $('#placementBanner');
  if (banner) banner.hidden = !placingLed;
  const btn = $('#placeLedToggle');
  if (btn) {
    btn.classList.toggle('active', placingLed);
    btn.textContent = placingLed ? 'STOP PLACING (ESC)' : 'CLICK CAR TO PLACE LED';
  }
}

function setXrayGlass(enabled) {
  xrayGlass = Boolean(enabled);
  const btn = $('#xrayToggle');
  if (btn) {
    btn.classList.toggle('active', xrayGlass);
    btn.setAttribute('aria-pressed', String(xrayGlass));
    btn.textContent = xrayGlass ? 'RESTORE GLASS' : 'CLEAR GLASS';
  }
  studio.setXrayGlass(xrayGlass, config);
}

// Mode switcher & viewport buttons
document.querySelectorAll('#modeSwitch .mode-btn').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
document.querySelectorAll('#cameraBar [data-cam]').forEach(b =>
  b.addEventListener('click', () => {
    const cam = b.dataset.cam;
    studio.setCameraView(cam);
    highlightCamChip(cam);
    if (cam === 'engine' && modelCaps.openables.find(o => o.key === 'hood')) {
      const hood = modelCaps.openables.find(o => o.key === 'hood');
      if (!hood.isOpen) {
        hood.isOpen = true;
        studio.setOpenable('hood', true);
        if (currentMode === 'open') setTab('parts');
      }
    }
  })
);
document.querySelectorAll('.swatch').forEach(b =>
  b.addEventListener('click', () => {
    pushUndo();
    document.querySelectorAll('.swatch').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    config.bodyColor = b.dataset.color;
    studio.applyConfig(config);
    setMode('exterior');
    setTab('paint');
  })
);

let allDoorsOpen = false;
$('#doorsToggle')?.addEventListener('click', () => {
  if (!modelCaps.openables.length) {
    setNotice('This model has no separate hinge nodes. Load Khronos Concept GT from the Showroom for openable doors, hood & hatch.');
    return;
  }
  allDoorsOpen = !allDoorsOpen;
  studio.setAllOpenables(allDoorsOpen);
  modelCaps.openables.forEach(o => (o.isOpen = allDoorsOpen));
  const btn = $('#doorsToggle');
  if (btn) {
    btn.classList.toggle('active', allDoorsOpen);
    btn.textContent = allDoorsOpen ? 'CLOSE DOORS' : 'OPEN DOORS';
  }
  if (currentMode === 'open') setTab('parts');
  setNotice(allDoorsOpen ? 'Opened all doors, hood, rear hatch & roof panel.' : 'Closed all doors, hood, rear hatch & roof panel.');
});
$('#xrayToggle')?.addEventListener('click', () => setXrayGlass(!xrayGlass));
$('#interiorCam')?.addEventListener('click', () => setMode(currentMode === 'interior' ? 'exterior' : 'interior'));
$('#resetCamera')?.addEventListener('click', () => {
  studio.setCameraView('perspective');
  highlightCamChip('perspective');
});
$('#fullscreen')?.addEventListener('click', () => $('#viewerWrap').requestFullscreen?.());
$('#resetBuild')?.addEventListener('click', () => {
  pushUndo();
  config = { ...defaultConfig };
  lightState = { ...defaultLights };
  installedLeds = [];
  setXrayGlass(false);
  setPlacementMode(false);
  studio.setAllOpenables(false);
  studio.applyConfig(config);
  studio.setLightState(lightState);
  studio.rebuildCustomLeds([]);
  renderInstalledSummary();
  setTab(currentTab);
  setNotice('All modifications, lights, doors, and LEDs reset to factory defaults.');
});

// Model loading & local GLB import
function loadModel(url, name, format) {
  if (modelUrl && modelUrl.startsWith('blob:')) URL.revokeObjectURL(modelUrl);
  if (url !== modelUrl) {
    installedLeds = [];
  }
  modelUrl = url;
  modelLabel = name;
  $('#modelName').textContent = name;
  $('#modelFormat').textContent = format;
  $('#vehicleTitle').textContent = name.toUpperCase().slice(0, 38);
  studio.loadModel(url, config);
}

$('#modelFile')?.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  if (!/\.(glb|gltf)$/i.test(file.name)) {
    alert('Please choose a .GLB or .GLTF file.');
    return;
  }
  const url = URL.createObjectURL(file);
  loadModel(url, file.name, file.name.split('.').pop().toUpperCase());
  const preset = $('#modelPreset');
  if (preset) preset.value = 'upload';
});
$('#modelPreset')?.addEventListener('change', e => {
  if (e.target.value === 'upload') $('#modelFile').click();
});
const dz = $('#dropZone');
['dragenter', 'dragover'].forEach(ev =>
  dz?.addEventListener(ev, e => {
    e.preventDefault();
    dz.classList.add('dragging');
  })
);
['dragleave', 'drop'].forEach(ev =>
  dz?.addEventListener(ev, e => {
    e.preventDefault();
    dz.classList.remove('dragging');
  })
);
dz?.addEventListener('drop', e => {
  const file = e.dataTransfer.files[0];
  if (file) {
    const dt = new DataTransfer();
    dt.items.add(file);
    $('#modelFile').files = dt.files;
    $('#modelFile').dispatchEvent(new Event('change'));
  }
});

// Save & Export Build + Garage
function snapshot() {
  return {
    name: modelLabel,
    car_id: selectedCarId,
    modelUrl: modelUrl.startsWith('blob:') ? 'LOCAL_UPLOAD' : modelUrl,
    config: { ...config },
    lights: { ...lightState },
    leds: [...installedLeds],
    savedAt: new Date().toISOString(),
  };
}
function localSave(item) {
  const all = JSON.parse(localStorage.getItem('automod-builds') || '[]');
  all.unshift(item);
  localStorage.setItem('automod-builds', JSON.stringify(all));
}
$('#saveBuild')?.addEventListener('click', async () => {
  const name = prompt('Name this configuration', modelLabel + ' Custom');
  if (name === null) return;
  const data = snapshot();
  data.name = name;
  try {
    const r = await fetch('/api/builds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, car_id: selectedCarId, config: data }),
    });
    if (!r.ok) throw new Error('Save failed');
    await garage();
    setNotice('Build saved to local SQLite garage.');
  } catch (e) {
    localSave(data);
    await garage();
    setNotice('Saved in this browser. Backend save was unavailable.');
  }
});
$('#exportConfig')?.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(snapshot(), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'automod-build.json';
  a.click();
  URL.revokeObjectURL(a.href);
});

async function garage() {
  const host = $('#saved');
  if (!host) return;
  let rows = [];
  try {
    rows = await (await fetch('/api/builds')).json();
  } catch (e) {}
  const local = JSON.parse(localStorage.getItem('automod-builds') || '[]');
  const all = [...local, ...rows];
  host.innerHTML = all.length
    ? all
        .map(
          x =>
            `<div class="saved-card"><div><b>${escapeHtml(x.name || 'Custom build')}</b><span> · ${escapeHtml(x.car_id || 'Local model')}</span></div><div class="saved-card-actions">${
              x.id ? `<button type="button" data-del-build="${escapeHtml(x.id)}">DELETE</button>` : ''
            }</div></div>`
        )
        .join('')
    : 'No saved builds yet.';
  host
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

// Local vehicle catalogue (prepend Flagship Concept GT)
async function initCatalogue() {
  try {
    catalogue = await (await fetch('/cars.json')).json();
  } catch (e) {
    catalogue = [];
  }
  catalogue.unshift({
    id: 'concept',
    brand: 'AutoMod',
    model: 'Concept GT (Openable + Engine + Interior)',
    year: 2026,
    category: 'Sports',
    display: 'AutoMod Concept GT — Openable Flagship',
    model_file: '/assets/cars/concept.glb',
  });
  const count = $('#catalogueCount');
  if (count) count.textContent = `${catalogue.length.toLocaleString()} local catalogue entries`;
  renderCars(catalogue.slice(0, 45));
}
function renderCars(rows) {
  const host = $('#carResults');
  if (!host) return;
  host.innerHTML = rows.length
    ? rows
        .slice(0, 80)
        .map(
          c =>
            `<button class="car-result ${c.id === selectedCarId ? 'active' : ''}" data-car="${escapeHtml(c.id)}"><span><b>${escapeHtml(c.brand)} ${escapeHtml(c.model)}</b><small>${c.year} · ${escapeHtml(c.category)}</small></span><em>${c.id === 'concept' ? 'OPENABLE' : 'LOCAL GLB'}</em></button>`
        )
        .join('')
    : '<div class="catalogue-empty">No matching cars. Try another brand or model.</div>';
  host.querySelectorAll('[data-car]').forEach(btn => btn.addEventListener('click', () => selectCar(btn.dataset.car)));
}
function selectCar(id) {
  const car = catalogue.find(x => x.id === id);
  if (!car) return;
  selectedCarId = car.id;
  loadModel(car.model_file, `${car.brand} ${car.model} ${car.year}`, 'GLB · LOCAL');
  const preset = $('#modelPreset');
  if (preset) preset.value = 'catalogue';
  renderCars(filteredCars());
}
function filteredCars() {
  const q = ($('#carSearch')?.value || '').trim().toLowerCase();
  if (!q) return catalogue.slice(0, 45);
  return catalogue.filter(c => `${c.brand} ${c.model} ${c.year} ${c.category}`.toLowerCase().includes(q)).slice(0, 80);
}
$('#carSearch')?.addEventListener('input', () => renderCars(filteredCars()));

// Profile Module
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
function applyAccent(color) {
  if (/^#[0-9a-fA-F]{6}$/.test(color || '')) {
    document.documentElement.style.setProperty('--acid', color);
    document.documentElement.style.setProperty('--accent-ink', contrastInk(color));
    const hex = $('#profileAccentHex');
    if (hex) hex.textContent = color.toUpperCase();
    const tHex = $('#themeAccentHex');
    if (tHex) tHex.textContent = color.toUpperCase();
    const tInput = $('#themeAccent');
    if (tInput && tInput.value.toLowerCase() !== color.toLowerCase()) tInput.value = color;
  }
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
  if (!localStorage.getItem('automod-theme')) applyAccent(data.accent_color);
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
$('#profileAccent')?.addEventListener('input', e => applyTheme({ ...theme, accent: e.target.value }));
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
    const merged = { ...defaultProfile, ...payload };
    localStorage.setItem('automod-profile', JSON.stringify(merged));
    renderProfile(merged);
    if (note) note.textContent = 'Saved in this browser.';
  }
});
$('#resetProfileBtn')?.addEventListener('click', async () => {
  const note = $('#profileNotice');
  try {
    const r = await fetch('/api/profile', { method: 'DELETE' });
    if (!r.ok) throw new Error('Reset failed');
    const p = await r.json();
    localStorage.setItem('automod-profile', JSON.stringify(p));
    renderProfile(p);
    if (note) note.textContent = 'Profile reset to defaults.';
  } catch (err) {
    localStorage.removeItem('automod-profile');
    renderProfile(defaultProfile);
    if (note) note.textContent = 'Profile reset locally.';
  }
});

// Theme Studio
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
  root.setProperty('--radius', `${Number(theme.radius) || 0}px`);
  root.setProperty('--font', THEME_FONTS[theme.font] || THEME_FONTS.sans);
  root.setProperty('--panel-pad', THEME_DENSITY[theme.density] || THEME_DENSITY.default);
  applyAccent(theme.accent);
  document.documentElement.classList.toggle('reduced-motion', Boolean(theme.reducedMotion));

  const rotating = Boolean(theme.autoRotate && !theme.reducedMotion);
  studio.applyThemeVisuals({
    bg: theme.bg,
    stage: theme.stage,
    acid: theme.accent,
    exposure: theme.exposure,
    shadow: theme.shadow,
    autoRotate: rotating,
    reduced: theme.reducedMotion,
  });
  const rBtn = $('#rotateToggle');
  if (rBtn) {
    rBtn.classList.toggle('active', rotating);
    rBtn.setAttribute('aria-pressed', String(rotating));
    rBtn.textContent = rotating ? 'ROTATE: ON' : 'ROTATE: OFF';
  }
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
  if ($('#themeExposure')) $('#themeExposure').value = String(theme.exposure);
  if ($('#themeExposureVal')) $('#themeExposureVal').textContent = Number(theme.exposure).toFixed(2);
  if ($('#themeShadow')) $('#themeShadow').value = String(theme.shadow);
  if ($('#themeShadowVal')) $('#themeShadowVal').textContent = Number(theme.shadow).toFixed(2);
  if ($('#themeAutoRotate')) $('#themeAutoRotate').checked = Boolean(theme.autoRotate);
  if ($('#themeReducedMotion')) $('#themeReducedMotion').checked = Boolean(theme.reducedMotion);
  document.querySelectorAll('#themePresets [data-preset]').forEach(b => b.classList.toggle('active', b.dataset.preset === activeThemePreset));
  if (persist) localStorage.setItem('automod-theme', JSON.stringify({ preset: activeThemePreset, theme }));
}
function toggleThemeDrawer(open) {
  const drawer = $('#themeDrawer'), backdrop = $('#themeBackdrop'), btn = $('#openTheme');
  if (!drawer || !backdrop) return;
  drawer.classList.toggle('open', open);
  backdrop.classList.toggle('open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  if (btn) btn.setAttribute('aria-expanded', String(open));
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
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { toggleThemeDrawer(false); if (placingLed) setPlacementMode(false); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { $('#undoBtn')?.click(); }
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { $('#redoBtn')?.click(); }
  });
  document.querySelectorAll('#themePresets [data-preset]').forEach(btn =>
    btn.addEventListener('click', () => {
      const key = btn.dataset.preset;
      if (!THEME_PRESETS[key]) return;
      activeThemePreset = key;
      applyTheme(THEME_PRESETS[key]);
    })
  );
  const colorMap = { themeBg: 'bg', themePanel: 'panel', themeSurface: 'surface', themeLine: 'line', themeAccent: 'accent', themeText: 'text', themeMuted: 'muted', themeStage: 'stage' };
  for (const [id, key] of Object.entries(colorMap)) {
    $('#' + id)?.addEventListener('input', e => { activeThemePreset = 'custom'; applyTheme({ ...theme, [key]: e.target.value }); });
  }
  $('#themeRadius')?.addEventListener('input', e => { activeThemePreset = 'custom'; applyTheme({ ...theme, radius: Number(e.target.value) }); });
  $('#themeFont')?.addEventListener('change', e => { activeThemePreset = 'custom'; applyTheme({ ...theme, font: e.target.value }); });
  $('#themeDensity')?.addEventListener('change', e => { activeThemePreset = 'custom'; applyTheme({ ...theme, density: e.target.value }); });
  $('#themeExposure')?.addEventListener('input', e => applyTheme({ ...theme, exposure: Number(e.target.value) }));
  $('#themeShadow')?.addEventListener('input', e => applyTheme({ ...theme, shadow: Number(e.target.value) }));
  $('#themeAutoRotate')?.addEventListener('change', e => applyTheme({ ...theme, autoRotate: e.target.checked }));
  $('#rotateToggle')?.addEventListener('click', () => {
    const next = !theme.autoRotate;
    applyTheme({ ...theme, autoRotate: next, reducedMotion: next ? false : theme.reducedMotion });
    setNotice(next ? 'Auto-rotation turned ON.' : 'Auto-rotation turned OFF.');
  });
  $('#themeReducedMotion')?.addEventListener('change', e => applyTheme({ ...theme, reducedMotion: e.target.checked }));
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

// Boot studio — resolve ?car=<id> or ?build=<id> from URL query string
async function bootStudio() {
  initTheme();
  setMode('exterior');

  const params = new URLSearchParams(window.location.search);
  const reqCarId = params.get('car');
  const reqBuildId = params.get('build');

  // Load full car list from /api/cars (includes flagship concept + backward-compat IDs + 740 cars.json entries)
  let carsList = [];
  try {
    const res = await fetch('/api/cars');
    if (res.ok) {
      const data = await res.json();
      carsList = Array.isArray(data.cars) ? data.cars : [];
    }
  } catch (e) {}
  if (!carsList.length) {
    try { carsList = await (await fetch('/cars.json')).json(); } catch (e) {}
  }

  let targetUrl = DEFAULT_MODEL_URL;
  let targetName = DEFAULT_MODEL_LABEL;

  if (reqBuildId) {
    try {
      const builds = await (await fetch('/api/builds')).json();
      const saved = builds.find(b => b.id === reqBuildId);
      if (saved) {
        const parsed = typeof saved.config === 'string' ? JSON.parse(saved.config) : saved.config;
        if (parsed?.config) config = { ...defaultConfig, ...parsed.config };
        if (parsed?.lights) lightState = { ...defaultLights, ...parsed.lights };
        if (Array.isArray(parsed?.leds)) installedLeds = parsed.leds;
        const match = carsList.find(c => c.id === saved.car_id);
        if (match?.model_file) {
          selectedCarId = match.id;
          targetUrl = match.model_file;
          targetName = `${saved.name} (${match.display || match.model})`;
        } else if (parsed?.modelUrl && parsed.modelUrl !== 'LOCAL_UPLOAD') {
          targetUrl = parsed.modelUrl;
          targetName = saved.name || 'Saved build';
        }
        renderInstalledSummary();
      }
    } catch (e) {}
  } else if (reqCarId) {
    const match = carsList.find(c => c.id === reqCarId);
    if (match?.model_file) {
      selectedCarId = match.id;
      targetUrl = match.model_file;
      targetName = match.display || `${match.brand} ${match.model} ${match.year}`;
    }
  }

  loadModel(targetUrl, targetName, 'GLB · LOCAL');
  renderInstalledSummary();
}
bootStudio();
