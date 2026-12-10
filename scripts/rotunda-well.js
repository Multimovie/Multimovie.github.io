import * as THREE from 'https://esm.sh/three@0.170.0';
import { easeOutCubic, lerp, range } from './scroll-math.js?v=7';

const TIERS = 5;
const PER_RING = 16;
const RADIUS = 3.85;
const TIER_GAP = 1.64;
const POSTER_H = 1.44;

/** Procedural rounded-rectangle mask so every curved poster panel has crisp rounded corners. */
function makeRoundedMaskTexture() {
  const w = 128;
  const h = 192;
  const r = 16;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(w - r, 0);
  ctx.quadraticCurveTo(w, 0, w, r);
  ctx.lineTo(w, h - r);
  ctx.quadraticCurveTo(w, h, w - r, h);
  ctx.lineTo(r, h);
  ctx.quadraticCurveTo(0, h, 0, h - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the 3D Rotunda hero: 80 curved, rounded-corner MovieNation poster panels
 * lining a circular architectural shaft on both mobile and desktop screens.
 */
export function createRotundaWell({ canvas, posters, onSelectPoster }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#05070c');
  scene.fog = new THREE.FogExp2('#05070c', 0.072);

  const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 42);
  const wellGroup = new THREE.Group();
  scene.add(wellGroup);

  const ambient = new THREE.AmbientLight('#d4dcf4', 0.56);
  scene.add(ambient);

  const shaftLight = new THREE.PointLight('#ffffff', 22, 18, 1.3);
  shaftLight.position.set(0, 2.2, 0);
  scene.add(shaftLight);

  const baseAmberLight = new THREE.PointLight('#ff8a2b', 32, 16, 1.35);
  baseAmberLight.position.set(0, -4.1, 0.6);
  scene.add(baseAmberLight);

  const crimsonRimLight = new THREE.PointLight('#e50922', 30, 16, 1.35);
  crimsonRimLight.position.set(-1.3, -2.5, -1.2);
  scene.add(crimsonRimLight);

  // Subtle metallic ring rails uniting each tier into an unbroken circular border
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.12,
  });
  for (let t = 0; t <= TIERS; t += 1) {
    const ringGeo = new THREE.TorusGeometry(RADIUS + 0.05, 0.012, 8, 96);
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = (2 - t) * TIER_GAP + TIER_GAP * 0.5;
    wellGroup.add(ring);
  }

  // Floor sanctuary disk & crimson perimeter ring at the base of the shaft
  const floorGeo = new THREE.CircleGeometry(RADIUS + 0.5, 72);
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#0b0e16',
    roughness: 0.42,
    metalness: 0.35,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -4.65;
  scene.add(floorMesh);

  const haloGeo = new THREE.RingGeometry(1.1, 1.55, 72);
  const haloMat = new THREE.MeshBasicMaterial({
    color: '#e50922',
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.rotation.x = -Math.PI / 2;
  haloMesh.position.y = -4.63;
  scene.add(haloMesh);

  const loader = new THREE.TextureLoader();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);
  const roundedAlpha = makeRoundedMaskTexture();
  const textures = posters.map((item) => {
    const tex = loader.load(item.poster);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  });

  // Curved cylindrical arc segments lining all 5 tiers continuously
  const stepTheta = (Math.PI * 2) / PER_RING;
  const arcTheta = stepTheta * 0.89;
  const curvedArcGeo = new THREE.CylinderGeometry(
    RADIUS,
    RADIUS,
    POSTER_H,
    7,
    1,
    true,
    -arcTheta / 2,
    arcTheta,
  );
  const uvAttr = curvedArcGeo.attributes.uv;
  for (let i = 0; i < uvAttr.count; i += 1) {
    uvAttr.setX(i, 1 - uvAttr.getX(i));
  }
  uvAttr.needsUpdate = true;

  const panels = [];
  for (let tier = 0; tier < TIERS; tier += 1) {
    const y = (2 - tier) * TIER_GAP;
    const angleOffset = (tier % 2) * (stepTheta * 0.5);

    for (let slot = 0; slot < PER_RING; slot += 1) {
      const idx = (tier * PER_RING + slot) % posters.length;
      const item = posters[idx];
      const theta = slot * stepTheta + angleOffset;

      const mat = new THREE.MeshStandardMaterial({
        map: textures[idx],
        emissiveMap: textures[idx],
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0.48,
        alphaMap: roundedAlpha,
        alphaTest: 0.45,
        side: THREE.BackSide,
        roughness: 0.45,
        metalness: 0.06,
      });

      const mesh = new THREE.Mesh(curvedArcGeo, mat);
      mesh.position.y = y;
      mesh.rotation.y = theta;
      mesh.userData = { posterIndex: idx, item };

      wellGroup.add(mesh);
      panels.push(mesh);
    }
  }

  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.fov = w < 768 ? 74 : 56;
    camera.updateProjectionMatrix();
  };
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let spinOffset = 0;
  let spinVel = 0;
  let downPt = null;
  let lastMoveX = 0;
  let hovered = null;

  const pickPanel = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(panels, false);
    return hits.length ? hits[0].object : null;
  };

  const onPointerDown = (e) => {
    downPt = { x: e.clientX, y: e.clientY, time: performance.now() };
    lastMoveX = e.clientX;
  };

  const onPointerMove = (e) => {
    if (downPt) {
      const dx = e.clientX - lastMoveX;
      const totalDx = Math.abs(e.clientX - downPt.x);
      const totalDy = Math.abs(e.clientY - downPt.y);
      if (totalDx > totalDy && totalDx > 6) {
        spinVel += dx * 0.00055;
      }
      lastMoveX = e.clientX;
      return;
    }
    if (window.matchMedia('(hover: hover)').matches) {
      hovered = pickPanel(e.clientX, e.clientY);
      canvas.style.cursor = hovered ? 'pointer' : 'grab';
    }
  };

  const onPointerUp = (e) => {
    if (!downPt) return;
    const dist = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
    const elapsed = performance.now() - downPt.time;
    downPt = null;
    if (dist < 10 && elapsed < 360) {
      const hit = pickPanel(e.clientX, e.clientY);
      if (hit?.userData?.item && onSelectPoster) {
        onSelectPoster(hit.userData.item, hit.userData.posterIndex);
      }
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerup', onPointerUp, { passive: true });

  let prevP = 0;
  let momentum = 0;

  const update = (p, reduced) => {
    const dp = p - prevP;
    prevP = p;
    if (!reduced) {
      momentum = lerp(momentum, dp * 28, 0.14);
      spinOffset += spinVel + momentum * 0.2 + 0.0014;
      spinVel *= 0.92;
    }

    const descend = easeOutCubic(range(p, 0.0, 0.86));
    const camY = lerp(3.45, -3.75, descend);
    const camRadius = canvas.clientWidth < 768 ? 1.52 : 1.25;
    const orbitAngle = p * Math.PI * 2.1 + spinOffset;

    camera.position.set(
      Math.sin(orbitAngle) * camRadius,
      camY,
      Math.cos(orbitAngle) * camRadius,
    );

    // At p=0 gaze downward into the circular rings so posters wrap as a glowing border around center
    const lookAngle = orbitAngle + 0.28;
    const lookDown = lerp(1.55, 0.22, range(p, 0.55, 0.88));
    camera.lookAt(
      -Math.sin(lookAngle) * 2.3,
      camY - lookDown,
      -Math.cos(lookAngle) * 2.3,
    );

    wellGroup.rotation.y = orbitAngle * 0.22;
    shaftLight.position.y = camY + 0.4;

    panels.forEach((mesh) => {
      const targetScale = hovered === mesh ? 1.04 : 1.0;
      const cur = mesh.scale.x;
      if (Math.abs(cur - targetScale) > 0.002) {
        const s = lerp(cur, targetScale, 0.16);
        mesh.scale.set(s, s, s);
      }
    });

    renderer.render(scene, camera);
  };

  update(0, true);

  return {
    update,
    destroy: () => {
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      roundedAlpha.dispose();
      textures.forEach((t) => t.dispose());
      curvedArcGeo.dispose();
      floorGeo.dispose();
      haloGeo.dispose();
      renderer.dispose();
    },
  };
}
