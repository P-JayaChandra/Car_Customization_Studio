/**
 * AutoMod Three.js Studio Engine — 100% local & offline.
 * Provides real PBR studio lighting, GPU bloom, volumetric headlight beams,
 * hinge-based openable doors/hood/trunk/roof, first-person interior camera,
 * replaceable 3D aftermarket parts, and raycast surface-anchored custom LEDs.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const BEAM_VERTEX = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BEAM_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(abs(dot(vNormal, viewDir)), 1.6);
    float axial = pow(1.0 - vUv.y, 1.9);
    float tipFade = smoothstep(0.0, 0.08, vUv.y);
    float alpha = fresnel * axial * tipFade * uIntensity;
    gl_FragColor = vec4(uColor * (1.0 + uIntensity * 0.6), clamp(alpha, 0.0, 0.65));
  }
`;

function createBeamMaterial(color = 0xf4f8ff, intensity = 0.28) {
  return new THREE.ShaderMaterial({
    vertexShader: BEAM_VERTEX,
    fragmentShader: BEAM_FRAGMENT,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

function makeCarbonTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#181b20';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 8) {
    for (let x = 0; x < 64; x += 8) {
      const alt = ((x + y) / 8) % 2 === 0;
      ctx.fillStyle = alt ? '#242933' : '#111419';
      ctx.fillRect(x, y, 8, 8);
      ctx.fillStyle = alt ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)';
      ctx.fillRect(x, y, 4, 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAutoModStudio(container, callbacks = {}) {
  const width = Math.max(container.clientWidth || 800, 320);
  const height = Math.max(container.clientHeight || 500, 320);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c1218');
  scene.fog = new THREE.Fog('#0c1218', 11, 26);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.38;

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.04, 80);
  camera.position.set(4.6, 1.8, 4.9);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = true;
  controls.minDistance = 0.25;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.75;
  controls.target.set(0, 0.6, 0);

  // Post-processing with selective bloom: paint stays crisp, HDR lights/LEDs glow realistically
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.36, 0.55, 1.02);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // Balanced automotive showroom lights
  const hemi = new THREE.HemisphereLight(0xdce8f8, 0x1a1e24, 0.38);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(5.5, 8.5, 6.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 25;
  keyLight.shadow.camera.left = -5.5;
  keyLight.shadow.camera.right = 5.5;
  keyLight.shadow.camera.top = 5.5;
  keyLight.shadow.camera.bottom = -5.5;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9bc7ff, 0.45);
  rimLight.position.set(-6.0, 4.0, -5.5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xffe9d2, 0.28);
  fillLight.position.set(-5.0, 2.5, 4.5);
  scene.add(fillLight);

  // Studio showroom floor & subtle precision turntable rings
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x10161d,
    roughness: 0.38,
    metalness: 0.25,
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 72), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xd8f36a,
    transparent: true,
    opacity: 0.16,
  });
  const innerRing = new THREE.Mesh(new THREE.RingGeometry(2.65, 2.68, 96), ringMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.003;
  scene.add(innerRing);

  const outerRing = new THREE.Mesh(new THREE.RingGeometry(3.25, 3.265, 96), ringMat.clone());
  outerRing.material.opacity = 0.08;
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.002;
  scene.add(outerRing);

  // Car hierarchy: root -> suspension offset -> normalized model + parts + lighting + custom LEDs
  const carRoot = new THREE.Group();
  const suspensionGroup = new THREE.Group();
  carRoot.add(suspensionGroup);
  scene.add(carRoot);

  const modelMount = new THREE.Group();
  const partsGroup = new THREE.Group();
  const lightRigGroup = new THREE.Group();
  const customLedGroup = new THREE.Group();
  suspensionGroup.add(modelMount, partsGroup, lightRigGroup, customLedGroup);

  const carbonTexture = makeCarbonTexture();
  const carbonMat = new THREE.MeshPhysicalMaterial({
    map: carbonTexture,
    color: 0xffffff,
    roughness: 0.26,
    metalness: 0.35,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
  });

  // Loaders — 100% local vendored decoders
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('/vendor/three/jsm/libs/draco/');
  dracoLoader.setDecoderConfig({ type: 'js' });

  const ktx2Loader = new KTX2Loader();
  ktx2Loader.setTranscoderPath('/vendor/three/jsm/libs/basis/');
  ktx2Loader.detectSupport(renderer);

  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);
  gltfLoader.setKTX2Loader(ktx2Loader);

  // State
  let currentModel = null;
  let currentModelUrl = '';
  let carBounds = { center: new THREE.Vector3(0, 0.6, 0), size: new THREE.Vector3(2.0, 1.25, 4.4), frontZ: 1 };
  let materialsCache = [];
  let wheelNodes = [];
  let openables = {}; // key -> { node, label, restRot, restPos, openRot, openPos, target, current, meshes }
  let activeLightRig = null;
  let activeParts = {};
  let customLeds = [];
  let placementMode = false;
  let reducedMotion = false;
  let xrayGlass = false;
  let driverEyeLocal = new THREE.Vector3(-0.38, 0.92, -0.05);
  let dashTargetLocal = new THREE.Vector3(-0.38, 0.82, 0.65);

  const lightState = {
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

  let cameraAnim = null;
  let savedViewBeforeInterior = null;
  let currentView = 'perspective';

  const raycaster = new THREE.Raycaster();
  const pointerDownPos = { x: 0, y: 0 };

  function collectMaterials(root) {
    const seen = new Set();
    const list = [];
    root.traverse(obj => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!seen.has(m)) {
          seen.add(m);
          if (!m.userData.origColor && m.color) m.userData.origColor = m.color.clone();
          if (m.userData.origOpacity === undefined) m.userData.origOpacity = m.opacity;
          if (m.userData.origTransparent === undefined) m.userData.origTransparent = m.transparent;
          if (m.userData.origEmissive === undefined && m.emissive) m.userData.origEmissive = m.emissive.clone();
          if (m.userData.origEmissiveIntensity === undefined) m.userData.origEmissiveIntensity = m.emissiveIntensity ?? 1;
          list.push(m);
        }
      }
    });
    return list;
  }

  function matchMats(regex, exclude = null) {
    return materialsCache.filter(m => {
      const n = m.name || '';
      return regex.test(n) && (!exclude || !exclude.test(n));
    });
  }

  function getMaterialGroups() {
    const bodyExclude = /glass|window|windshield|tyre|tire|rubber|plastic|trim|chrome|wheel|rim|alloy|disc|brake|caliper|lamp|light|taillight|headlight|projector|signal|interior|seat|leather|carpet|dashboard|floormat|logo|badge|license|carbon|intake|void|mechanical|hardware|dome|mirror|panel sides|pearl|graphite/i;
    const explicitBody = matchMats(/paint 1|paint_satingraphite|wedge_paint|body_color|m_paint|^paint$/i, /glass|interior|seat|light|trim|wheel|rim|tire|tyre/i);
    const body = explicitBody.length
      ? explicitBody
      : matchMats(/paint|body_color|carpaint/i, /interior|seat|glass|window|light|wheel|rim|tire|tyre/i);
    const secondary = matchMats(/paint 2/i);
    const trim = matchMats(/trim|plastic|chrome|metal_chrome|m_chrome|m_black|brushed|panel sides|hardware/i, /paint|glass|window|light|lamp|wheel|rim|alloy|disc|tire|tyre|interior|seat|leather|carpet|mirror/i);
    const mirrors = matchMats(/mirror/i);
    const grilles = matchMats(/grill|grille|intake/i);
    const wheels = matchMats(/rim1|rim2|wheel|rim|alloy|m_wheel|endurance_discdark|metal_gray/i, /brake|tire|tyre|rubber|interior|dash/i);
    const tyres = matchMats(/tyre|tire|tireside|tiretread|rubber/i);
    const calipers = matchMats(/brakepad|caliper|ferrari_yellow/i);
    const discs = matchMats(/\bdisc\b/i);
    const glass = matchMats(/glass|window|windshield/i, /light|lamp|taillight|headlight|projector|signal|mirror/i);
    const seats = matchMats(/interior seats|leather|seat|upholstery|alcantara/i, /frame/i);
    const cabin = matchMats(/interior 1|interior 2|interior 3|interior_dark|interior_light|dashboard|dash|console|cabin|door_panel/i, /seat|floor|carpet|light/i);
    const carpet = matchMats(/carpet|floormat|floor_mat/i);
    const carbon = matchMats(/carbon/i);
    const headlights = matchMats(/headlight|projector_glass|light_white|m_lights|^lights$/i);
    const taillights = matchMats(/taillight|light_red|brakelight/i);
    const indicators = matchMats(/signallight|turn_signal/i);
    return {
      body: body.length ? body : materialsCache.filter(m => !bodyExclude.test(m.name || '')),
      secondary,
      trim,
      mirrors,
      grilles,
      wheels,
      tyres,
      calipers,
      discs,
      glass,
      seats,
      cabin,
      carpet,
      carbon,
      headlights,
      taillights,
      indicators,
    };
  }

  function detectOpenables(root) {
    const found = {};
    const byName = new Map();
    root.traverse(obj => {
      if (obj.name) byName.set(obj.name, obj);
    });

    const addHinge = (key, node, label, openRot, openPos = null) => {
      if (!node || found[key]) return;
      node.matrixAutoUpdate = true;
      const meshes = new Set();
      node.traverse(c => { if (c.isMesh) meshes.add(c); });
      const restRot = new THREE.Euler().setFromQuaternion(node.quaternion, 'XYZ');
      found[key] = {
        key,
        node,
        label,
        restRot,
        restPos: node.position.clone(),
        openRot,
        openPos,
        target: 0,
        current: 0,
        meshes,
      };
    };

    // Khronos CarConcept.glb — exact native hinge pivots (BodyUnderside local space: +X=left, +Y=rear, +Z=up).
    if (byName.has('BodyDoorLColor1')) {
      addHinge('doorL', byName.get('BodyDoorLColor1'), 'Driver Door (L)', new THREE.Euler(0, 0, -1.02));
    }
    if (byName.has('BodyDoorRColor1')) {
      addHinge('doorR', byName.get('BodyDoorRColor1'), 'Passenger Door (R)', new THREE.Euler(0, 0, 1.02));
    }
    if (byName.has('BodyHood')) {
      addHinge('hood', byName.get('BodyHood'), 'Front Hood / Engine Bay', new THREE.Euler(0.78, 0, 0));
    }
    if (byName.has('InteriorRearHatch')) {
      // Pivot around its front/roof hinge edge (max.y, max.z since world rear is -Z)
      const hatch = byName.get('InteriorRearHatch');
      const rearWin = byName.get('BodyRearwindow');
      const hatchParent = hatch.parent;
      if (hatchParent) {
        const box = new THREE.Box3().setFromObject(hatch);
        const hingeWorld = new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y, box.max.z);
        const hingeLocal = hatchParent.worldToLocal(hingeWorld.clone());
        // Build pivot inside hatchParent matching parent space
        const pivot = new THREE.Group();
        pivot.name = 'AutoMod_TrunkHinge';
        pivot.position.copy(hingeLocal);
        hatchParent.add(pivot);
        pivot.updateMatrixWorld(true);
        pivot.attach(hatch);
        if (rearWin && rearWin.parent === hatchParent) pivot.attach(rearWin);
        addHinge('trunk', pivot, 'Rear Hatch / Trunk', new THREE.Euler(0.84, 0, 0));
      }
    }
    if (byName.has('BodyRoofPanel')) {
      const roof = byName.get('BodyRoofPanel');
      addHinge(
        'sunroof',
        roof,
        'Sunroof / Roof Panel',
        new THREE.Euler(0.08, 0, 0),
        new THREE.Vector3(0, 0.48, 0.06)
      );
    }

    // Generic fallback for any user-imported GLB with door/hood/trunk/fuel/sunroof names
    for (const [name, obj] of byName) {
      if (!found.doorL && /door.*(fl|front.*l|driver|_l$)/i.test(name) && !/interior|handle|mirror|window|gasket/i.test(name)) {
        addHinge('doorL', obj, 'Front Left Door', new THREE.Euler(0, 1.0, 0));
      }
      if (!found.doorR && /door.*(fr|front.*r|pass|_r$)/i.test(name) && !/interior|handle|mirror|window|gasket/i.test(name)) {
        addHinge('doorR', obj, 'Front Right Door', new THREE.Euler(0, -1.0, 0));
      }
      if (!found.doorRL && /door.*(rl|rear.*l)/i.test(name) && !/interior|handle|window/i.test(name)) {
        addHinge('doorRL', obj, 'Rear Left Door', new THREE.Euler(0, 0.95, 0));
      }
      if (!found.doorRR && /door.*(rr|rear.*r)/i.test(name) && !/interior|handle|window/i.test(name)) {
        addHinge('doorRR', obj, 'Rear Right Door', new THREE.Euler(0, -0.95, 0));
      }
      if (!found.hood && /\b(hood|bonnet)\b/i.test(name) && !/under|interior|grill/i.test(name)) {
        addHinge('hood', obj, 'Front Hood / Bonnet', new THREE.Euler(-0.75, 0, 0));
      }
      if (!found.trunk && /\b(trunk|tailgate|hatch)\b/i.test(name) && !/light|handle/i.test(name)) {
        addHinge('trunk', obj, 'Rear Trunk / Hatch', new THREE.Euler(0.75, 0, 0));
      }
      if (!found.fuel && /\b(fuel|gas.*cap|fuel.*flap|fuel.*door)\b/i.test(name)) {
        addHinge('fuel', obj, 'Fuel Tank Cover', new THREE.Euler(0, -1.2, 0));
      }
      if (!found.sunroof && /\b(sunroof|moonroof)\b/i.test(name)) {
        addHinge('sunroof', obj, 'Sunroof', new THREE.Euler(0.08, 0, 0), new THREE.Vector3(0, 0.04, -0.35));
      }
    }

    return found;
  }

  function detectWheelNodes(root) {
    const nodes = [];
    root.traverse(obj => {
      if (/^wheel(front|rear)[lr]$/i.test(obj.name || '') || /^wheel_[fr][lr]$/i.test(obj.name || '')) {
        obj.userData.origScale = obj.scale.clone();
        nodes.push(obj);
      }
    });
    return nodes;
  }

  function detectInteriorPoints(root) {
    let steer = null;
    root.traverse(obj => {
      if (!steer && /steeringwheel|steering_wheel|steering_centre/i.test(obj.name || '')) steer = obj;
    });
    if (steer) {
      root.updateMatrixWorld(true);
      const sb = new THREE.Box3().setFromObject(steer);
      const sc = sb.getCenter(new THREE.Vector3());
      const f = carBounds.frontZ;
      driverEyeLocal.set(sc.x, sc.y + 0.14, sc.z - f * 0.56);
      dashTargetLocal.set(sc.x, sc.y - 0.02, sc.z + f * 0.65);
    } else {
      const { center, size, frontZ } = carBounds;
      driverEyeLocal.set(-size.x * 0.19, center.y + size.y * 0.18, center.z - frontZ * size.z * 0.06);
      dashTargetLocal.set(-size.x * 0.16, center.y + size.y * 0.08, center.z + frontZ * size.z * 0.25);
    }
  }

  function clearGroup(grp) {
    while (grp.children.length) {
      const c = grp.children.pop();
      if (c.geometry) c.geometry.dispose?.();
    }
  }

  function makeLensBar(w, h, d, color, emissiveIntensity = 0) {
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x161b22,
      emissive: new THREE.Color(color),
      emissiveIntensity,
      roughness: 0.12,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.96,
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    return mesh;
  }

  function findOpticalBounds(regex) {
    if (!currentModel) return null;
    currentModel.updateMatrixWorld(true);
    const box = new THREE.Box3();
    let found = false;
    currentModel.traverse(o => {
      if (!o.isMesh) return;
      if (regex.test(o.name || '')) {
        box.expandByObject(o);
        found = true;
      }
    });
    if (!found || box.isEmpty()) return null;
    // Convert world box into suspensionGroup local coordinates
    const lo = suspensionGroup.worldToLocal(box.min.clone());
    const hi = suspensionGroup.worldToLocal(box.max.clone());
    const minV = new THREE.Vector3(Math.min(lo.x, hi.x), Math.min(lo.y, hi.y), Math.min(lo.z, hi.z));
    const maxV = new THREE.Vector3(Math.max(lo.x, hi.x), Math.max(lo.y, hi.y), Math.max(lo.z, hi.z));
    return { min: minV, max: maxV, center: minV.clone().add(maxV).multiplyScalar(0.5), size: maxV.clone().sub(minV) };
  }

  function buildLightingRig() {
    clearGroup(lightRigGroup);
    const { center, size, frontZ } = carBounds;
    const g = getMaterialGroups();

    // Detect actual sculpted headlight & taillight positions straight from the GLB meshes
    const hlBounds = findOpticalBounds(/headlight|frontlight|lightblade|^lights$/i);
    const tlBounds = findOpticalBounds(/taillight|lights_red/i);
    const hasNativeLights = Boolean(hlBounds || tlBounds || g.headlights.length || g.taillights.length);

    const hlY = hlBounds ? hlBounds.center.y : size.y * 0.48;
    const fZ = hlBounds
      ? (frontZ > 0 ? hlBounds.max.z : hlBounds.min.z)
      : center.z + frontZ * (size.z * 0.44);
    const xOut = hlBounds
      ? Math.max(0.28, Math.min(size.x * 0.42, hlBounds.size.x * 0.41))
      : size.x * 0.34;

    const tlY = tlBounds ? tlBounds.center.y : size.y * 0.60;
    const rZ = tlBounds
      ? (frontZ > 0 ? tlBounds.min.z : tlBounds.max.z)
      : center.z - frontZ * (size.z * 0.44);
    const fogY = Math.max(0.20, hlY - 0.24);
    const xInd = xOut * 1.04;

    // Only synthesize overlay lens bars if the imported model has NO sculpted optical meshes.
    // Models like concept.glb, supercar.glb, coupe.glb, etc. already have real curved lenses!
    const showSynthetic = !hasNativeLights;

    const hlL = makeLensBar(size.x * 0.16, 0.042, 0.025, lightState.headlightColor, 2.0);
    const hlR = makeLensBar(size.x * 0.16, 0.042, 0.025, lightState.headlightColor, 2.0);
    hlL.position.set(-xOut, hlY, fZ);
    hlR.position.set(xOut, hlY, fZ);
    hlL.visible = hlR.visible = showSynthetic;

    const drlL = makeLensBar(size.x * 0.18, 0.014, 0.026, 0xe8f4ff, 2.2);
    const drlR = makeLensBar(size.x * 0.18, 0.014, 0.026, 0xe8f4ff, 2.2);
    drlL.position.set(-xOut, hlY + 0.032, fZ);
    drlR.position.set(xOut, hlY + 0.032, fZ);
    drlL.visible = drlR.visible = showSynthetic;

    const fogL = makeLensBar(size.x * 0.09, 0.026, 0.022, 0xffd28a, 0);
    const fogR = makeLensBar(size.x * 0.09, 0.026, 0.022, 0xffd28a, 0);
    fogL.position.set(-xOut * 0.96, fogY, fZ - frontZ * 0.02);
    fogR.position.set(xOut * 0.96, fogY, fZ - frontZ * 0.02);
    fogL.visible = fogR.visible = showSynthetic;

    // Real SpotLights anchored flush at the actual left/right headlight lenses
    const spotL = new THREE.SpotLight(0xf3f7ff, 9, 14, Math.PI * 0.18, 0.68, 1.6);
    spotL.position.set(-xOut, hlY, fZ + frontZ * 0.02);
    spotL.target.position.set(-xOut * 0.65, 0.0, fZ + frontZ * 6.0);
    const spotR = new THREE.SpotLight(0xf3f7ff, 9, 14, Math.PI * 0.18, 0.68, 1.6);
    spotR.position.set(xOut, hlY, fZ + frontZ * 0.02);
    spotR.target.position.set(xOut * 0.65, 0.0, fZ + frontZ * 6.0);

    // Subtle volumetric light beam cones starting flush inside the real headlight lenses
    const beamLen = 4.2;
    const beamGeo = new THREE.ConeGeometry(0.86, beamLen, 32, 1, true);
    beamGeo.translate(0, -beamLen / 2, 0);
    beamGeo.rotateX(frontZ > 0 ? -Math.PI / 2 : Math.PI / 2);
    const beamMatL = createBeamMaterial(lightState.headlightColor, 0.14);
    const beamMatR = createBeamMaterial(lightState.headlightColor, 0.14);
    const beamL = new THREE.Mesh(beamGeo, beamMatL);
    const beamR = new THREE.Mesh(beamGeo, beamMatR);
    beamL.position.set(-xOut, hlY, fZ + frontZ * 0.02);
    beamR.position.set(xOut, hlY, fZ + frontZ * 0.02);
    beamL.rotation.x = frontZ > 0 ? 0.09 : -0.09;
    beamR.rotation.x = frontZ > 0 ? 0.09 : -0.09;

    // Fallback rear bars (hidden when the model already has sculpted taillights)
    const tailL = makeLensBar(size.x * 0.22, 0.03, 0.022, lightState.taillightColor, 1.6);
    const tailR = makeLensBar(size.x * 0.22, 0.03, 0.022, lightState.taillightColor, 1.6);
    tailL.position.set(-size.x * 0.26, tlY, rZ);
    tailR.position.set(size.x * 0.26, tlY, rZ);
    const tailCenter = makeLensBar(size.x * 0.26, 0.018, 0.022, lightState.taillightColor, 1.2);
    tailCenter.position.set(0, tlY, rZ);
    tailL.visible = tailR.visible = tailCenter.visible = showSynthetic;

    const revL = makeLensBar(size.x * 0.09, 0.022, 0.022, 0xffffff, 0);
    const revR = makeLensBar(size.x * 0.09, 0.022, 0.022, 0xffffff, 0);
    revL.position.set(-size.x * 0.14, tlY - 0.05, rZ);
    revR.position.set(size.x * 0.14, tlY - 0.05, rZ);
    revL.visible = revR.visible = showSynthetic;

    const indFL = makeLensBar(0.09, 0.02, 0.024, 0xff9500, 0);
    const indFR = makeLensBar(0.09, 0.02, 0.024, 0xff9500, 0);
    const indRL = makeLensBar(0.11, 0.022, 0.024, 0xff9500, 0);
    const indRR = makeLensBar(0.11, 0.022, 0.024, 0xff9500, 0);
    indFL.position.set(-xInd, hlY - 0.01, fZ);
    indFR.position.set(xInd, hlY - 0.01, fZ);
    indRL.position.set(-xInd * 0.92, tlY - 0.03, rZ);
    indRR.position.set(xInd * 0.92, tlY - 0.03, rZ);
    indFL.visible = indFR.visible = indRL.visible = indRR.visible = showSynthetic;

    // Soft interior ambient PointLight & dash strip anchored inside the real cabin
    const cabinLight = new THREE.PointLight(lightState.ambientColor, 1.0, 2.4, 1.6);
    cabinLight.position.set(center.x, center.y + size.y * 0.14, center.z);
    const cabinStrip = makeLensBar(size.x * 0.42, 0.01, 0.012, lightState.ambientColor, 1.8);
    cabinStrip.position.set(center.x, dashTargetLocal.y + 0.03, dashTargetLocal.z - frontZ * 0.22);

    // Real rear glow anchored right at the actual taillight bar
    const tailGlow = new THREE.PointLight(lightState.taillightColor, 1.1, 2.8, 2);
    tailGlow.position.set(0, tlY * 0.85, rZ - frontZ * 0.18);

    // Subtle ground fog lights (visible only when fog lights are toggled ON)
    const fogSpotL = new THREE.SpotLight(0xffd28a, 0, 8, Math.PI * 0.28, 0.75, 1.8);
    fogSpotL.position.set(-xOut * 0.9, fogY, fZ);
    fogSpotL.target.position.set(-xOut * 1.1, 0.0, fZ + frontZ * 3.5);
    const fogSpotR = new THREE.SpotLight(0xffd28a, 0, 8, Math.PI * 0.28, 0.75, 1.8);
    fogSpotR.position.set(xOut * 0.9, fogY, fZ);
    fogSpotR.target.position.set(xOut * 1.1, 0.0, fZ + frontZ * 3.5);

    // Real reverse illumination glow behind the tail when Reverse is ON
    const revGlow = new THREE.PointLight(0xffffff, 0, 4.5, 1.8);
    revGlow.position.set(0, tlY * 0.7, rZ - frontZ * 0.22);

    lightRigGroup.add(
      hlL, hlR, drlL, drlR, fogL, fogR,
      spotL, spotL.target, spotR, spotR.target,
      fogSpotL, fogSpotL.target, fogSpotR, fogSpotR.target,
      beamL, beamR,
      tailL, tailR, tailCenter, revL, revR,
      indFL, indFR, indRL, indRR,
      cabinLight, cabinStrip, tailGlow, revGlow
    );

    activeLightRig = {
      hlL, hlR, drlL, drlR, fogL, fogR,
      spotL, spotR, fogSpotL, fogSpotR,
      beamL, beamR, beamMatL, beamMatR,
      tailL, tailR, tailCenter, revL, revR,
      indFL, indFR, indRL, indRR,
      cabinLight, cabinStrip, tailGlow, revGlow,
    };
    syncLightingState(0);
  }

  function syncLightingState(blinkPhase = 0) {
    if (!activeLightRig) return;
    const r = activeLightRig;
    const hlOn = lightState.headlights;
    const hi = lightState.highBeam && hlOn;
    const hlCol = new THREE.Color(lightState.headlightColor);
    const tlCol = new THREE.Color(lightState.taillightColor);
    const ambCol = new THREE.Color(lightState.ambientColor);

    r.hlL.material.emissive.copy(hlCol);
    r.hlR.material.emissive.copy(hlCol);
    r.hlL.material.emissiveIntensity = hlOn ? (hi ? 3.2 : 2.0) : 0.05;
    r.hlR.material.emissiveIntensity = hlOn ? (hi ? 3.2 : 2.0) : 0.05;

    r.spotL.color.copy(hlCol);
    r.spotR.color.copy(hlCol);
    r.spotL.intensity = hlOn ? (hi ? 18 : 9) : 0;
    r.spotR.intensity = hlOn ? (hi ? 18 : 9) : 0;
    r.spotL.angle = hi ? Math.PI * 0.23 : Math.PI * 0.17;
    r.spotR.angle = hi ? Math.PI * 0.23 : Math.PI * 0.17;

    r.fogSpotL.intensity = lightState.fogLights ? 7.5 : 0;
    r.fogSpotR.intensity = lightState.fogLights ? 7.5 : 0;

    r.beamL.visible = hlOn;
    r.beamR.visible = hlOn;
    r.beamMatL.uniforms.uColor.value.copy(hlCol);
    r.beamMatR.uniforms.uColor.value.copy(hlCol);
    r.beamMatL.uniforms.uIntensity.value = hi ? 0.26 : 0.14;
    r.beamMatR.uniforms.uIntensity.value = hi ? 0.26 : 0.14;

    r.drlL.material.emissiveIntensity = lightState.drl ? 2.2 : 0.04;
    r.drlR.material.emissiveIntensity = lightState.drl ? 2.2 : 0.04;

    r.fogL.material.emissiveIntensity = lightState.fogLights ? 2.2 : 0.04;
    r.fogR.material.emissiveIntensity = lightState.fogLights ? 2.2 : 0.04;

    const tailPower = lightState.brakeLights ? 3.4 : (lightState.tailLights ? 1.5 : 0.04);
    r.tailL.material.emissive.copy(tlCol);
    r.tailR.material.emissive.copy(tlCol);
    r.tailCenter.material.emissive.copy(tlCol);
    r.tailL.material.emissiveIntensity = tailPower;
    r.tailR.material.emissiveIntensity = tailPower;
    r.tailCenter.material.emissiveIntensity = lightState.brakeLights ? 2.8 : (lightState.tailLights ? 1.0 : 0.04);
    r.tailGlow.color.copy(tlCol);
    r.tailGlow.intensity = lightState.brakeLights ? 3.2 : (lightState.tailLights ? 1.0 : 0);

    r.revL.material.emissiveIntensity = lightState.reverseLights ? 2.8 : 0.04;
    r.revR.material.emissiveIntensity = lightState.reverseLights ? 2.8 : 0.04;
    r.revGlow.intensity = lightState.reverseLights ? 3.5 : 0;

    const blinkOn = Math.sin(blinkPhase * 10.0) > 0;
    const leftOn = (lightState.indicatorLeft || lightState.hazard) && blinkOn;
    const rightOn = (lightState.indicatorRight || lightState.hazard) && blinkOn;
    r.indFL.material.emissiveIntensity = leftOn ? 3.4 : 0.04;
    r.indRL.material.emissiveIntensity = leftOn ? 3.4 : 0.04;
    r.indFR.material.emissiveIntensity = rightOn ? 3.4 : 0.04;
    r.indRR.material.emissiveIntensity = rightOn ? 3.4 : 0.04;

    r.cabinLight.color.copy(ambCol);
    r.cabinLight.intensity = lightState.ambientInterior ? lightState.ambientIntensity * 1.4 : 0;
    r.cabinStrip.material.emissive.copy(ambCol);
    r.cabinStrip.material.emissiveIntensity = lightState.ambientInterior ? lightState.ambientIntensity * 2.0 : 0.04;

    // Drive native GLB optical lens materials with strong HDR emissive glow + bright lens tint
    const groups = getMaterialGroups();
    for (const m of groups.headlights) {
      if (m.emissive) {
        if (hlOn) {
          m.emissive.copy(hlCol);
          m.emissiveIntensity = hi ? 9.5 : 5.5;
          if (m.color) m.color.copy(hlCol);
        } else if (lightState.drl) {
          m.emissive.set('#e8f4ff');
          m.emissiveIntensity = 2.6;
          if (m.color) m.color.set('#d8e8f8');
        } else {
          m.emissive.set('#000000');
          m.emissiveIntensity = 0.0;
          if (m.color && m.userData.origColor) m.color.copy(m.userData.origColor);
        }
        m.needsUpdate = true;
      }
    }
    for (const m of groups.taillights) {
      if (m.emissive) {
        if (lightState.brakeLights) {
          m.emissive.copy(tlCol);
          m.emissiveIntensity = 8.5;
          if (m.color) m.color.copy(tlCol);
        } else if (lightState.tailLights) {
          m.emissive.copy(tlCol);
          m.emissiveIntensity = 4.2;
          if (m.color) m.color.copy(tlCol);
        } else {
          m.emissive.set('#000000');
          m.emissiveIntensity = 0.0;
          if (m.color && m.userData.origColor) m.color.copy(m.userData.origColor);
        }
        m.needsUpdate = true;
      }
    }
    for (const m of groups.indicators) {
      if (m.emissive) {
        if (leftOn || rightOn) {
          m.emissive.set('#ff9500');
          m.emissiveIntensity = 7.5;
          if (m.color) m.color.set('#ffaa22');
        } else {
          m.emissive.set('#000000');
          m.emissiveIntensity = 0.0;
          if (m.color && m.userData.origColor) m.color.copy(m.userData.origColor);
        }
        m.needsUpdate = true;
      }
    }
  }

  function measureBodyMetrics() {
    const { center, size, frontZ } = carBounds;
    let bodyBox = new THREE.Box3();
    let hasBody = false;
    let doorBox = new THREE.Box3();
    let hasDoor = false;
    let hoodBox = new THREE.Box3();
    let hasHood = false;
    let rearBox = new THREE.Box3();
    let hasRear = false;

    if (currentModel) {
      currentModel.updateMatrixWorld(true);
      currentModel.traverse(o => {
        if (!o.isMesh) return;
        const n = o.name || '';
        // Skip wide protruding mirrors, wheels, and tyres when measuring body panel width/height
        if (/mirror|wheel|rim|tyre|tire|axle/i.test(n)) return;
        if (/bodydoor[lr]color1|door/i.test(n) && !/interior|handle|window|gasket/i.test(n)) {
          doorBox.expandByObject(o); hasDoor = true;
        }
        if (/bodyhood/i.test(n) && !/interior|under|grill/i.test(n)) {
          hoodBox.expandByObject(o); hasHood = true;
        }
        if (/bodyrearpanels|rearpanel/i.test(n)) {
          rearBox.expandByObject(o); hasRear = true;
        }
        if (/body|hood|door|rear|panel|underside|main/i.test(n)) {
          bodyBox.expandByObject(o); hasBody = true;
        }
      });
    }

    const toLocalBox = b => {
      const lo = suspensionGroup.worldToLocal(b.min.clone());
      const hi = suspensionGroup.worldToLocal(b.max.clone());
      return {
        min: new THREE.Vector3(Math.min(lo.x, hi.x), Math.min(lo.y, hi.y), Math.min(lo.z, hi.z)),
        max: new THREE.Vector3(Math.max(lo.x, hi.x), Math.max(lo.y, hi.y), Math.max(lo.z, hi.z)),
      };
    };

    const bb = hasBody && !bodyBox.isEmpty() ? toLocalBox(bodyBox) : null;
    const db = hasDoor && !doorBox.isEmpty() ? toLocalBox(doorBox) : null;
    const hb = hasHood && !hoodBox.isEmpty() ? toLocalBox(hoodBox) : null;
    const rb = hasRear && !rearBox.isEmpty() ? toLocalBox(rearBox) : null;
    const tl = findOpticalBounds(/taillight|lights_red/i);

    const halfW = bb ? Math.min((bb.max.x - bb.min.x) * 0.5, size.x * 0.45) : size.x * 0.43;
    const frontY = hb ? hb.min.y : (bb ? bb.min.y : size.y * 0.22);
    const sillY = db ? db.min.y : (bb ? bb.min.y + 0.04 : size.y * 0.24);
    const rearY = rb ? rb.min.y : (bb ? bb.min.y + 0.06 : size.y * 0.25);

    const frontZEdge = bb ? (frontZ > 0 ? bb.max.z : bb.min.z) : center.z + frontZ * size.z * 0.48;
    const rearZEdge = bb ? (frontZ > 0 ? bb.min.z : bb.max.z) : center.z - frontZ * size.z * 0.48;
    const rearDeckZ = tl ? tl.center.z : rearZEdge + frontZ * 0.26;
    const rearDeckY = tl ? tl.max.y : (rb ? rb.max.y - 0.14 : size.y * 0.80);

    // Measure actual wheel centers for widebody flares
    const wheelCenters = [];
    for (const wn of wheelNodes) {
      const wb = new THREE.Box3().setFromObject(wn);
      if (!wb.isEmpty()) {
        const wc = suspensionGroup.worldToLocal(wb.getCenter(new THREE.Vector3()));
        const ws = wb.getSize(new THREE.Vector3());
        wheelCenters.push({ x: wc.x, y: wc.y, z: wc.z, r: Math.max(ws.y, ws.z) * 0.5 });
      }
    }

    return {
      halfW,
      frontY: Math.max(0.14, frontY),
      sillY: Math.max(0.16, sillY),
      rearY: Math.max(0.18, rearY),
      frontZEdge,
      rearZEdge,
      rearDeckZ,
      rearDeckY,
      wheelCenters,
    };
  }

  function applyAftermarketParts(parts = {}) {
    clearGroup(partsGroup);
    activeParts = { ...parts };
    if (!currentModel) return;
    const { center, size, frontZ } = carBounds;
    const m = measureBodyMetrics();

    // Front Splitter — anchored flush beneath the front bumper nose (never dropped on the floor)
    if (parts.splitter && parts.splitter !== 'none') {
      const depth = parts.splitter === 'track' ? 0.24 : 0.14;
      const splitterY = m.frontY - 0.005;
      const splitterZ = m.frontZEdge - frontZ * (depth * 0.25);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(m.halfW * 1.92, 0.024, depth), carbonMat);
      blade.position.set(0, splitterY, splitterZ);
      blade.castShadow = true;
      partsGroup.add(blade);
      if (parts.splitter === 'track') {
        const rodMat = new THREE.MeshStandardMaterial({ color: 0xc8d0d8, metalness: 0.92, roughness: 0.2 });
        const rodH = 0.20;
        for (const sx of [-m.halfW * 0.34, m.halfW * 0.34]) {
          const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, rodH, 10), rodMat);
          rod.position.set(sx, splitterY + rodH * 0.48, m.frontZEdge - frontZ * 0.02);
          rod.rotation.x = frontZ > 0 ? -0.32 : 0.32;
          partsGroup.add(rod);
          const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.095, depth * 0.88), carbonMat);
          winglet.position.set(sx < 0 ? -m.halfW * 0.95 : m.halfW * 0.95, splitterY + 0.045, splitterZ);
          partsGroup.add(winglet);
        }
      }
    }

    // Side Skirts — anchored flush beneath left/right door sills
    if (parts.skirts && parts.skirts !== 'none') {
      const skirtLen = size.z * 0.46;
      const skirtY = m.sillY - 0.015;
      for (const side of [-1, 1]) {
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, skirtLen), carbonMat);
        skirt.position.set(side * (m.halfW * 0.98), skirtY, center.z);
        skirt.castShadow = true;
        partsGroup.add(skirt);
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.09, 0.16), carbonMat);
        fin.position.set(side * (m.halfW * 1.02), skirtY + 0.04, center.z - frontZ * (skirtLen * 0.44));
        partsGroup.add(fin);
      }
    }

    // Rear Spoiler / Wing — seated solidly on the real rear deck with stanchions reaching into the panel
    if (parts.spoiler && parts.spoiler !== 'none') {
      if (parts.spoiler === 'ducktail') {
        const lip = new THREE.Mesh(new THREE.BoxGeometry(m.halfW * 1.50, 0.075, 0.16), carbonMat);
        lip.position.set(0, m.rearDeckY + 0.025, m.rearDeckZ + frontZ * 0.06);
        lip.rotation.x = frontZ > 0 ? 0.48 : -0.48;
        lip.castShadow = true;
        partsGroup.add(lip);
      } else {
        const high = parts.spoiler === 'high';
        const deckY = m.rearDeckY - 0.02;
        const wingY = m.rearDeckY + (high ? 0.30 : 0.18);
        const wingZ = m.rearDeckZ - frontZ * 0.02;
        const wing = new THREE.Mesh(new THREE.BoxGeometry(m.halfW * 1.76, 0.032, 0.28), carbonMat);
        wing.position.set(0, wingY, wingZ);
        wing.rotation.x = frontZ > 0 ? 0.13 : -0.13;
        wing.castShadow = true;
        partsGroup.add(wing);

        // Dual stanchions anchored solidly into the rear deck (overlap by 0.05m so zero gap ever)
        const strutH = (wingY - deckY) + 0.06;
        const strutMidY = (wingY + deckY) * 0.5 - 0.02;
        for (const sx of [-m.halfW * 0.44, m.halfW * 0.44]) {
          const strut = new THREE.Mesh(new THREE.BoxGeometry(0.032, strutH, 0.15), carbonMat);
          strut.position.set(sx, strutMidY, wingZ + frontZ * 0.04);
          strut.castShadow = true;
          partsGroup.add(strut);
        }
        for (const side of [-1, 1]) {
          const plate = new THREE.Mesh(new THREE.BoxGeometry(0.02, high ? 0.24 : 0.17, 0.36), carbonMat);
          plate.position.set(side * (m.halfW * 0.88), wingY - 0.01, wingZ);
          plate.castShadow = true;
          partsGroup.add(plate);
        }
      }
    }

    // Widebody fender flares — aligned to actual wheel centers when detected
    if (parts.widebody === 'street') {
      if (m.wheelCenters.length >= 2) {
        for (const wc of m.wheelCenters) {
          const arch = new THREE.Mesh(new THREE.TorusGeometry(wc.r * 0.94, 0.048, 10, 28, Math.PI), carbonMat);
          arch.position.set(wc.x > 0 ? m.halfW * 0.98 : -m.halfW * 0.98, wc.y + 0.02, wc.z);
          arch.rotation.y = Math.PI / 2;
          partsGroup.add(arch);
        }
      } else {
        const archGeo = new THREE.TorusGeometry(size.y * 0.28, 0.045, 10, 28, Math.PI);
        const wheelZOff = size.z * 0.30;
        for (const side of [-1, 1]) {
          for (const wz of [center.z + wheelZOff, center.z - wheelZOff]) {
            const arch = new THREE.Mesh(archGeo, carbonMat);
            arch.position.set(side * (m.halfW * 0.98), m.sillY + 0.14, wz);
            arch.rotation.y = Math.PI / 2;
            partsGroup.add(arch);
          }
        }
      }
    }

    // Exhaust Tips — mounted flush at rear bumper/diffuser height
    if (parts.exhaust && parts.exhaust !== 'stock') {
      const tipMat = new THREE.MeshStandardMaterial({ color: 0x9aa8ba, metalness: 0.96, roughness: 0.18 });
      const ringTipMat = new THREE.MeshStandardMaterial({ color: 0x4b74ff, metalness: 0.95, roughness: 0.2 });
      const exY = m.rearY + 0.05;
      const exZ = m.rearZEdge + frontZ * 0.04;
      const xs = parts.exhaust === 'quad' ? [-0.46, -0.34, 0.34, 0.46] : [-0.36, 0.36];
      for (const tx of xs) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.16, 20, 1, true), tipMat);
        pipe.rotation.x = Math.PI / 2;
        pipe.position.set(tx, exY, exZ);
        partsGroup.add(pipe);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.008, 8, 20), ringTipMat);
        rim.position.set(tx, exY, exZ - frontZ * 0.07);
        partsGroup.add(rim);
      }
    }

    // Ride height / suspension offset
    const rideHeight = Number(parts.rideHeight ?? 0);
    suspensionGroup.position.y = rideHeight;

    // Wheel size scale (when separate wheel nodes exist)
    const wheelScale = Number(parts.wheelScale ?? 1);
    for (const wn of wheelNodes) {
      if (wn.userData.origScale) {
        wn.scale.copy(wn.userData.origScale).multiplyScalar(wheelScale);
      }
    }
  }

  function applyConfig(cfg) {
    if (!currentModel) return;
    const g = getMaterialGroups();

    // Balanced automotive OEM paint finishes (no mirror/over-shiny glare)
    let metal = Number(cfg.metallic ?? 0.25);
    let rough = Number(cfg.roughness ?? 0.34);
    let clearcoat = 0.45;
    let clearcoatRough = 0.22;
    if (cfg.finish === 'chrome') { metal = 0.94; rough = 0.12; clearcoat = 0.55; clearcoatRough = 0.08; }
    else if (cfg.finish === 'matte') { metal = 0.06; rough = 0.90; clearcoat = 0.0; clearcoatRough = 0.95; }
    else if (cfg.finish === 'satin') { metal = 0.28; rough = 0.54; clearcoat = 0.18; clearcoatRough = 0.42; }
    else if (cfg.finish === 'metallic') { metal = 0.58; rough = 0.32; clearcoat = 0.50; clearcoatRough = 0.22; }
    else if (cfg.finish === 'gloss') { metal = 0.18; rough = 0.30; clearcoat = 0.48; clearcoatRough = 0.18; }

    const applyMatSet = (mats, hex, mVal = null, rVal = null, alpha = null, cc = null, ccr = null) => {
      const col = new THREE.Color(hex);
      for (const m of mats) {
        if (m.color) m.color.copy(col);
        if (mVal !== null && 'metalness' in m) m.metalness = mVal;
        if (rVal !== null && 'roughness' in m) m.roughness = rVal;
        if (cc !== null && 'clearcoat' in m) m.clearcoat = cc;
        if (ccr !== null && 'clearcoatRoughness' in m) m.clearcoatRoughness = ccr;
        if (alpha !== null) {
          m.transparent = alpha < 0.99;
          m.opacity = alpha;
          m.depthWrite = alpha >= 0.95;
        }
        m.needsUpdate = true;
      }
      return mats.length;
    };

    applyMatSet(g.body, cfg.bodyColor, metal, rough, null, clearcoat, clearcoatRough);
    if (g.secondary.length) applyMatSet(g.secondary, cfg.secondaryColor || cfg.trimColor, 0.55, 0.28);
    applyMatSet(g.trim, cfg.trimColor, cfg.trimMetallic, cfg.trimRoughness);
    if (cfg.mirrorColor) applyMatSet(g.mirrors, cfg.mirrorColor, 0.6, 0.22);
    if (cfg.grilleColor) applyMatSet(g.grilles, cfg.grilleColor, 0.4, 0.42);
    applyMatSet(g.wheels, cfg.wheelColor, cfg.wheelMetallic ?? 0.82, cfg.wheelRoughness ?? 0.24);
    applyMatSet(g.tyres, cfg.tyreColor, 0.04, 0.88);
    applyMatSet(g.calipers, cfg.caliperColor || '#cc1d24', 0.45, 0.26);
    applyMatSet(g.glass, cfg.glassTint, 0.12, 0.06, xrayGlass ? 0.12 : Number(cfg.glassOpacity ?? 0.55));
    applyMatSet(g.seats, cfg.seatColor, 0.04, cfg.seatRoughness ?? 0.58);
    applyMatSet(g.cabin, cfg.cabinColor, 0.06, 0.68);
    applyMatSet(g.carpet, cfg.carpetColor, 0.0, 0.95);
    applyMatSet(g.carbon, cfg.carbonColor, 0.35, cfg.carbonRoughness ?? 0.28);

    applyAftermarketParts({
      splitter: cfg.splitter || 'none',
      skirts: cfg.skirts || 'none',
      spoiler: cfg.spoiler || 'none',
      widebody: cfg.widebody || 'none',
      exhaust: cfg.exhaust || 'stock',
      rideHeight: cfg.rideHeight ?? 0,
      wheelScale: cfg.wheelScale ?? 1,
    });

    if (cfg.headlightColor) lightState.headlightColor = cfg.headlightColor;
    if (cfg.taillightColor) lightState.taillightColor = cfg.taillightColor;
    if (cfg.ambientColor) lightState.ambientColor = cfg.ambientColor;
    syncLightingState(performance.now() / 1000);
  }

  function getCapabilities() {
    const g = getMaterialGroups();
    return {
      openables: Object.keys(openables).map(k => ({ key: k, label: openables[k].label, isOpen: openables[k].target > 0.5 })),
      exterior: {
        paint: g.body.length > 0,
        secondary: g.secondary.length > 0,
        trim: g.trim.length > 0,
        mirrors: g.mirrors.length > 0,
        grilles: g.grilles.length > 0,
        wheels: g.wheels.length > 0,
        tyres: g.tyres.length > 0,
        calipers: g.calipers.length > 0,
        glass: g.glass.length > 0,
        lights: (g.headlights.length + g.taillights.length) > 0,
      },
      interior: {
        seats: g.seats.length > 0,
        cabin: g.cabin.length > 0,
        carpet: g.carpet.length > 0,
        carbon: g.carbon.length > 0,
      },
      hasEngine: Boolean(currentModel?.getObjectByName('Engine')),
      wheelNodes: wheelNodes.length,
    };
  }

  function setOpenable(key, isOpen) {
    const item = openables[key];
    if (!item) return false;
    item.target = isOpen ? 1 : 0;
    return true;
  }

  function setAllOpenables(isOpen) {
    Object.values(openables).forEach(o => { o.target = isOpen ? 1 : 0; });
  }

  function setXrayGlass(enabled, cfg) {
    xrayGlass = Boolean(enabled);
    if (cfg) applyConfig(cfg);
  }

  function setLightState(patch) {
    Object.assign(lightState, patch);
    syncLightingState(performance.now() / 1000);
  }

  function setCameraView(name, instant = false) {
    const { center, size, frontZ } = carBounds;
    const prev = currentView;
    currentView = name;
    if (name === 'interior' && !savedViewBeforeInterior && prev !== 'interior') {
      savedViewBeforeInterior = { pos: camera.position.clone(), target: controls.target.clone() };
    }
    const views = {
      perspective: { pos: new THREE.Vector3(size.x * 2.15, size.y * 1.48, frontZ * size.z * 1.08), target: center.clone() },
      front: { pos: new THREE.Vector3(0, size.y * 0.62, frontZ * size.z * 1.32), target: center.clone() },
      rear: { pos: new THREE.Vector3(0, size.y * 0.68, -frontZ * size.z * 1.32), target: center.clone() },
      left: { pos: new THREE.Vector3(-size.x * 2.65, size.y * 0.68, 0), target: center.clone() },
      right: { pos: new THREE.Vector3(size.x * 2.65, size.y * 0.68, 0), target: center.clone() },
      top: { pos: new THREE.Vector3(0, size.z * 1.35, frontZ * 0.08), target: center.clone() },
      interior: { pos: driverEyeLocal.clone(), target: dashTargetLocal.clone() },
      passenger: {
        pos: new THREE.Vector3(-driverEyeLocal.x, driverEyeLocal.y, driverEyeLocal.z),
        target: new THREE.Vector3(0, dashTargetLocal.y - 0.04, dashTargetLocal.z - frontZ * 0.2),
      },
      dashboard: {
        pos: new THREE.Vector3(driverEyeLocal.x * 0.4, driverEyeLocal.y + 0.02, driverEyeLocal.z + frontZ * 0.08),
        target: new THREE.Vector3(0, dashTargetLocal.y - 0.06, dashTargetLocal.z),
      },
      engine: {
        pos: new THREE.Vector3(size.x * 0.9, size.y * 1.35, frontZ * size.z * 0.42),
        target: new THREE.Vector3(0, size.y * 0.36, frontZ * size.z * 0.14),
      },
      exterior: savedViewBeforeInterior
        ? { pos: savedViewBeforeInterior.pos.clone(), target: savedViewBeforeInterior.target.clone() }
        : { pos: new THREE.Vector3(size.x * 2.15, size.y * 1.48, frontZ * size.z * 1.08), target: center.clone() },
    };
    const v = views[name] || views.perspective;
    if (name === 'exterior') savedViewBeforeInterior = null;
    if (instant || reducedMotion) {
      camera.position.copy(v.pos);
      controls.target.copy(v.target);
      controls.update();
      cameraAnim = null;
    } else {
      cameraAnim = {
        startPos: camera.position.clone(),
        endPos: v.pos,
        startTarget: controls.target.clone(),
        endTarget: v.target,
        t: 0,
        duration: 0.72,
      };
    }
    if (name === 'interior' || name === 'passenger' || name === 'dashboard') {
      controls.autoRotate = false;
      controls.minDistance = 0.08;
      camera.fov = 62;
    } else {
      controls.minDistance = 0.6;
      camera.fov = 34;
    }
    camera.updateProjectionMatrix();
  }

  function rebuildCustomLeds(leds) {
    clearGroup(customLedGroup);
    customLeds = leds.map(led => {
      const grp = new THREE.Group();
      const pos = new THREE.Vector3(led.position.x, led.position.y, led.position.z);
      const norm = new THREE.Vector3(led.normal.x, led.normal.y, led.normal.z).normalize();
      grp.position.copy(pos).addScaledVector(norm, 0.012);
      grp.lookAt(grp.position.clone().add(norm));

      const scale = (Number(led.size) || 18) / 18;
      let geo;
      if (led.shape === 'strip') geo = new THREE.BoxGeometry(0.42 * scale, 0.022 * scale, 0.014);
      else if (led.shape === 'underglow') geo = new THREE.PlaneGeometry(0.95 * scale, 0.32 * scale);
      else if (led.shape === 'pin') geo = new THREE.SphereGeometry(0.016 * scale, 12, 12);
      else geo = new THREE.CylinderGeometry(0.032 * scale, 0.038 * scale, 0.02, 18).rotateX(Math.PI / 2);

      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(led.color),
        transparent: true,
        opacity: led.enabled ? Number(led.intensity ?? 0.95) : 0.08,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      grp.add(mesh);

      // Attach real soft PointLight on first 4 active LEDs for genuine panel glow
      let pt = null;
      if (led.enabled && customLedGroup.children.length < 4) {
        pt = new THREE.PointLight(new THREE.Color(led.color), (Number(led.intensity ?? 0.9)) * 1.15, 2.2, 2);
        pt.position.z = 0.08;
        grp.add(pt);
      }

      customLedGroup.add(grp);
      return { led, mesh, mat, pt, baseColor: new THREE.Color(led.color) };
    });
  }

  function addLedKitPositions(kit) {
    const { center, size, frontZ } = carBounds;
    const floorY = 0.05;
    const kits = {
      underglow: [
        { label: 'Underglow Front', shape: 'strip', size: 28, position: { x: 0, y: floorY, z: center.z + frontZ * size.z * 0.42 }, normal: { x: 0, y: 1, z: 0 } },
        { label: 'Underglow Rear', shape: 'strip', size: 28, position: { x: 0, y: floorY, z: center.z - frontZ * size.z * 0.42 }, normal: { x: 0, y: 1, z: 0 } },
        { label: 'Underglow Left', shape: 'underglow', size: 26, position: { x: -size.x * 0.46, y: floorY, z: center.z }, normal: { x: 0, y: 1, z: 0 } },
        { label: 'Underglow Right', shape: 'underglow', size: 26, position: { x: size.x * 0.46, y: floorY, z: center.z }, normal: { x: 0, y: 1, z: 0 } },
      ],
      cabin: [
        { label: 'Dash Strip', shape: 'strip', size: 16, position: { x: 0, y: dashTargetLocal.y + 0.04, z: dashTargetLocal.z - frontZ * 0.14 }, normal: { x: 0, y: 0.4, z: -frontZ } },
        { label: 'Footwell Left', shape: 'spot', size: 16, position: { x: -size.x * 0.22, y: size.y * 0.24, z: center.z + frontZ * 0.25 }, normal: { x: 0, y: 1, z: 0 } },
        { label: 'Footwell Right', shape: 'spot', size: 16, position: { x: size.x * 0.22, y: size.y * 0.24, z: center.z + frontZ * 0.25 }, normal: { x: 0, y: 1, z: 0 } },
        { label: 'Roof Starlight', shape: 'pin', size: 18, position: { x: 0, y: size.y * 0.88, z: center.z }, normal: { x: 0, y: -1, z: 0 } },
      ],
      grille: [
        { label: 'Grille Light Bar', shape: 'strip', size: 24, position: { x: 0, y: size.y * 0.26, z: center.z + frontZ * size.z * 0.50 }, normal: { x: 0, y: 0, z: frontZ } },
        { label: 'DRL Left', shape: 'spot', size: 14, position: { x: -size.x * 0.34, y: size.y * 0.44, z: center.z + frontZ * size.z * 0.48 }, normal: { x: 0, y: 0, z: frontZ } },
        { label: 'DRL Right', shape: 'spot', size: 14, position: { x: size.x * 0.34, y: size.y * 0.44, z: center.z + frontZ * size.z * 0.48 }, normal: { x: 0, y: 0, z: frontZ } },
      ],
      wheelwells: [
        { label: 'Rock Light FL', shape: 'spot', size: 18, position: { x: -size.x * 0.42, y: size.y * 0.28, z: center.z + frontZ * size.z * 0.30 }, normal: { x: -1, y: 0, z: 0 } },
        { label: 'Rock Light FR', shape: 'spot', size: 18, position: { x: size.x * 0.42, y: size.y * 0.28, z: center.z + frontZ * size.z * 0.30 }, normal: { x: 1, y: 0, z: 0 } },
        { label: 'Rock Light RL', shape: 'spot', size: 18, position: { x: -size.x * 0.42, y: size.y * 0.28, z: center.z - frontZ * size.z * 0.30 }, normal: { x: -1, y: 0, z: 0 } },
        { label: 'Rock Light RR', shape: 'spot', size: 18, position: { x: size.x * 0.42, y: size.y * 0.28, z: center.z - frontZ * size.z * 0.30 }, normal: { x: 1, y: 0, z: 0 } },
      ],
    };
    return kits[kit] || [];
  }

  function applyThemeVisuals({ bg, stage, acid, exposure, shadow, autoRotate, reduced }) {
    if (bg) {
      scene.background = new THREE.Color(bg);
      scene.fog.color.set(bg);
    }
    if (stage) {
      const floorCol = new THREE.Color(stage).lerp(new THREE.Color(bg || '#0c1218'), 0.55);
      floorMat.color.copy(floorCol);
    }
    if (acid) {
      ringMat.color.set(acid);
      outerRing.material.color.set(acid);
    }
    if (exposure !== undefined) renderer.toneMappingExposure = Number(exposure);
    if (shadow !== undefined) keyLight.intensity = Number(shadow) * 1.15;
    if (autoRotate !== undefined) controls.autoRotate = Boolean(autoRotate && !reduced);
    if (reduced !== undefined) reducedMotion = Boolean(reduced);
  }

  async function loadModel(url, initialConfig = null) {
    currentModelUrl = url;
    callbacks.onProgress?.(10, 'Loading local 3D model…');
    try {
      const gltf = await new Promise((resolve, reject) => {
        gltfLoader.load(
          url,
          resolve,
          evt => {
            if (evt.total > 0) callbacks.onProgress?.(Math.min(95, Math.round((evt.loaded / evt.total) * 100)), 'Loading 3D geometry…');
          },
          reject
        );
      });

      if (currentModelUrl !== url) return; // superseded

      clearGroup(modelMount);
      clearGroup(partsGroup);
      clearGroup(lightRigGroup);
      clearGroup(customLedGroup);
      openables = {};
      wheelNodes = [];
      currentModel = gltf.scene;

      // Enable shadows across all meshes
      currentModel.traverse(obj => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });

      // Keep glTF models in their native Y-up space (CarConcept.glb already bakes Z-up -> Y-up in BodyUnderside.matrix).
      // Only rotate if a user-imported file is genuinely Z-up (Z is the shortest axis AND much smaller than Y).
      const rawBox = new THREE.Box3().setFromObject(currentModel);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const looksUnconvertedZUp = rawSize.z > 0 && rawSize.z < rawSize.y * 0.65 && rawSize.z < rawSize.x * 0.85;
      if (looksUnconvertedZUp) {
        currentModel.rotation.x = -Math.PI / 2;
      }

      // Normalize scale if wildly oversized or tiny
      currentModel.updateMatrixWorld(true);
      let box = new THREE.Box3().setFromObject(currentModel);
      let size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      if (maxDim > 8 || maxDim < 1.5) {
        const s = 4.5 / maxDim;
        currentModel.scale.setScalar(s);
        currentModel.updateMatrixWorld(true);
        box = new THREE.Box3().setFromObject(currentModel);
        size = box.getSize(new THREE.Vector3());
      }

      // Center X/Z at origin and seat all 4 tires squarely on floor y = 0
      const center = box.getCenter(new THREE.Vector3());
      currentModel.position.set(-center.x, -box.min.y, -center.z);
      modelMount.add(currentModel);
      modelMount.updateMatrixWorld(true);

      const finalBox = new THREE.Box3().setFromObject(modelMount);
      const finalSize = finalBox.getSize(new THREE.Vector3());
      const finalCenter = finalBox.getCenter(new THREE.Vector3());

      // Detect actual front (+Z or -Z) from headlight vs taillight mesh centroids
      let hlZ = null; let tlZ = null;
      modelMount.traverse(o => {
        if (!o.isMesh) return;
        const n = o.name || '';
        const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
        if (hlZ === null && /headlight|frontlight/i.test(n)) hlZ = c.z;
        if (tlZ === null && /taillight|lights_red/i.test(n)) tlZ = c.z;
      });
      const frontZ = (hlZ !== null && tlZ !== null) ? (hlZ >= tlZ ? 1 : -1) : 1;

      carBounds = { center: finalCenter, size: finalSize, frontZ };
      materialsCache = collectMaterials(currentModel);
      openables = detectOpenables(currentModel);
      wheelNodes = detectWheelNodes(currentModel);
      detectInteriorPoints(currentModel);

      if (initialConfig) applyConfig(initialConfig);
      buildLightingRig();
      setCameraView('perspective', true);
      callbacks.onProgress?.(100, 'Ready');
      callbacks.onLoaded?.(getCapabilities());
    } catch (err) {
      callbacks.onError?.(err?.message || String(err));
    }
  }

  // Raycast clicking on 3D car for LED placement or opening doors/hood/trunk
  renderer.domElement.addEventListener('pointerdown', e => {
    pointerDownPos.x = e.clientX;
    pointerDownPos.y = e.clientY;
    cameraAnim = null; // user takes control immediately
  });

  renderer.domElement.addEventListener('pointerup', e => {
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (moved > 6 || !currentModel) return;

    const rect = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObject(modelMount, true);
    if (!hits.length) return;
    const hit = hits[0];

    if (placementMode) {
      const normalMat = new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld);
      const worldNorm = hit.face ? hit.face.normal.clone().applyMatrix3(normalMat).normalize() : new THREE.Vector3(0, 1, 0);
      const localPos = suspensionGroup.worldToLocal(hit.point.clone());
      callbacks.onLedPlaced?.(
        { x: localPos.x, y: localPos.y, z: localPos.z },
        { x: worldNorm.x, y: worldNorm.y, z: worldNorm.z }
      );
      return;
    }

    // Check if user clicked an openable door/hood/trunk/sunroof (walk ancestors too)
    let matched = null;
    for (const item of Object.values(openables)) {
      if (item.meshes.has(hit.object)) { matched = item; break; }
      let p = hit.object.parent;
      while (p) {
        if (p === item.node) { matched = item; break; }
        p = p.parent;
      }
      if (matched) break;
    }
    if (matched) {
      matched.target = matched.target > 0.5 ? 0 : 1;
      callbacks.onComponentClick?.(matched.key, matched.target > 0.5, matched.label);
    }
  });

  // Resize handling
  const resizeObserver = new ResizeObserver(() => {
    const w = Math.max(container.clientWidth, 320);
    const h = Math.max(container.clientHeight, 320);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
  });
  resizeObserver.observe(container);

  // Main render loop
  const clock = new THREE.Clock();
  let animId = 0;

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Smooth camera view transitions
    if (cameraAnim) {
      cameraAnim.t = Math.min(1, cameraAnim.t + dt / cameraAnim.duration);
      const ease = 1 - Math.pow(1 - cameraAnim.t, 3);
      camera.position.lerpVectors(cameraAnim.startPos, cameraAnim.endPos, ease);
      controls.target.lerpVectors(cameraAnim.startTarget, cameraAnim.endTarget, ease);
      if (cameraAnim.t >= 1) cameraAnim = null;
    }

    // Hinge-based door/hood/trunk/roof animations
    const lerpFactor = reducedMotion ? 1 : (1 - Math.exp(-7.5 * dt));
    for (const item of Object.values(openables)) {
      if (Math.abs(item.current - item.target) > 0.0005) {
        item.current += (item.target - item.current) * lerpFactor;
        item.node.rotation.set(
          item.restRot.x + (item.openRot.x) * item.current,
          item.restRot.y + (item.openRot.y) * item.current,
          item.restRot.z + (item.openRot.z) * item.current
        );
        if (item.openPos) {
          item.node.position.set(
            item.restPos.x + item.openPos.x * item.current,
            item.restPos.y + item.openPos.y * item.current,
            item.restPos.z + item.openPos.z * item.current
          );
        }
        item.node.updateMatrix();
      }
    }

    // Blink turn indicators
    if (lightState.indicatorLeft || lightState.indicatorRight || lightState.hazard) {
      syncLightingState(elapsed);
    }

    // Animate custom LEDs
    for (const entry of customLeds) {
      const { led, mat, pt, baseColor } = entry;
      if (!led.enabled) continue;
      let op = Number(led.intensity ?? 0.95);
      if (led.effect === 'pulse') op *= 0.65 + 0.35 * Math.sin(elapsed * 5.2);
      else if (led.effect === 'breathe') op *= 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(elapsed * 2.1));
      else if (led.effect === 'strobe') op *= Math.sin(elapsed * 18.0) > 0 ? 1 : 0.08;
      if (led.effect === 'rainbow') {
        const hsl = { h: 0, s: 1, l: 0.55 };
        mat.color.setHSL((elapsed * 0.25) % 1, hsl.s, hsl.l);
        if (pt) pt.color.copy(mat.color);
      } else {
        mat.color.copy(baseColor);
        if (pt) pt.color.copy(baseColor);
      }
      mat.opacity = op;
      if (pt) pt.intensity = op * 1.25;
    }

    controls.update();
    composer.render();
  }
  animate();

  return {
    loadModel,
    applyConfig,
    applyAftermarketParts,
    applyThemeVisuals,
    setLightState,
    setOpenable,
    setAllOpenables,
    setCameraView,
    setXrayGlass,
    setPlacementMode(active) { placementMode = Boolean(active); },
    setAutoRotate(enabled) { controls.autoRotate = Boolean(enabled && !reducedMotion); },
    rebuildCustomLeds,
    addLedKitPositions,
    getCapabilities,
    getBounds() { return carBounds; },
    dispose() {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.dispose();
      dracoLoader.dispose();
      ktx2Loader.dispose();
      renderer.dispose();
    },
  };
}
