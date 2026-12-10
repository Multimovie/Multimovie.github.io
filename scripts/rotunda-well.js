import * as THREE from 'https://esm.sh/three@0.170.0';
import { clamp, easeOutCubic, lerp, range } from './scroll-math.js?v=4';

const TIERS = 4;
const PER_RING = 8;
const RADIUS = 3.55;
const TIER_GAP = 1.62;
const POSTER_W = 1.24;
const POSTER_H = 1.86;

/**
 * Builds the interactive Three.js cylindrical movie-poster well driven by the single
 * page scroll loop. Returns { update(p, reduced), selectPosterById(id), destroy() }.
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
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#05070c');
  scene.fog = new THREE.FogExp2('#05070c', 0.088);

  const camera = new THREE.PerspectiveCamera(56, 1, 0.1, 40);
  const wellGroup = new THREE.Group();
  scene.add(wellGroup);

  // Subtle architectural lighting: crimson gallery accent + warm amber floor uplift
  const ambient = new THREE.AmbientLight('#cdd6f4', 0.55);
  scene.add(ambient);

  const shaftLight = new THREE.PointLight('#ffffff', 22, 16, 1.4);
  shaftLight.position.set(0, 1.5, 0);
  scene.add(shaftLight);

  const baseAmberLight = new THREE.PointLight('#ff8a2b', 28, 12, 1.5);
  baseAmberLight.position.set(0, -3.4, 0.6);
  scene.add(baseAmberLight);

  const crimsonRimLight = new THREE.PointLight('#e50922', 26, 14, 1.4);
  crimsonRimLight.position.set(-1.4, -2.1, -1.2);
  scene.add(crimsonRimLight);

  // Architectural structural rings framing each tier of movie posters
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.09,
  });
  for (let t = 0; t <= TIERS; t += 1) {
    const ringGeo = new THREE.TorusGeometry(RADIUS + 0.06, 0.012, 8, 72);
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = (1.5 - t) * TIER_GAP + TIER_GAP * 0.5;
    wellGroup.add(ring);
  }

  // Glowing sanctuary base platform at the floor of the rotunda well
  const floorGeo = new THREE.CircleGeometry(RADIUS + 0.4, 64);
  const floorMat = new THREE.MeshStandardMaterial({
    color: '#0b0e16',
    roughness: 0.42,
    metalness: 0.35,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -3.85;
  scene.add(floorMesh);

  const haloGeo = new THREE.RingGeometry(0.95, 1.35, 64);
  const haloMat = new THREE.MeshBasicMaterial({
    color: '#e50922',
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.rotation.x = -Math.PI / 2;
  haloMesh.position.y = -3.83;
  scene.add(haloMesh);

  // Load crisp MovieNation textures once and share across tiers
  const loader = new THREE.TextureLoader();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);
  const textures = posters.map((item) => {
    const tex = loader.load(item.poster);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  });

  const panelGeo = new THREE.PlaneGeometry(POSTER_W, POSTER_H);
  const frameGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(POSTER_W + 0.04, POSTER_H + 0.04));
  const frameMat = new THREE.LineBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.16,
  });

  const panels = [];
  for (let tier = 0; tier < TIERS; tier += 1) {
    const y = (1.5 - tier) * TIER_GAP;
    const angleOffset = (tier % 2) * (Math.PI / PER_RING);

    for (let slot = 0; slot < PER_RING; slot += 1) {
      const idx = (tier * PER_RING + slot) % posters.length;
      const item = posters[idx];
      const theta = (slot / PER_RING) * Math.PI * 2 + angleOffset;

      const mat = new THREE.MeshStandardMaterial({
        map: textures[idx],
        roughness: 0.45,
        metalness: 0.08,
        emissive: new THREE.Color('#16080d'),
        emissiveIntensity: 0.32,
      });

      const mesh = new THREE.Mesh(panelGeo, mat);
      mesh.position.set(Math.sin(theta) * RADIUS, y, Math.cos(theta) * RADIUS);
      mesh.lookAt(0, y, 0);
      mesh.userData = { posterIndex: idx, item, basePos: mesh.position.clone() };

      const border = new THREE.LineSegments(frameGeo, frameMat);
      border.position.z = 0.008;
      mesh.add(border);

      wellGroup.add(mesh);
      panels.push(mesh);
    }
  }

  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.fov = w < 768 ? 64 : 52;
    camera.updateProjectionMatrix();
  };
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // Pointer tap inspection (Raycast) + horizontal spin impulse without blocking pan-y scroll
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
      momentum = lerp(momentum, dp * 26, 0.14);
      spinOffset += spinVel + momentum * 0.18 + 0.0014;
      spinVel *= 0.92;
    }

    const descend = easeOutCubic(range(p, 0.0, 0.86));
    const camY = lerp(2.85, -3.15, descend);
    const camRadius = canvas.clientWidth < 768 ? 1.15 : 1.05;
    const orbitAngle = p * Math.PI * 1.9 + spinOffset;

    camera.position.set(
      Math.sin(orbitAngle) * camRadius,
      camY,
      Math.cos(orbitAngle) * camRadius,
    );

    // Look ahead along the curved poster wall and downward during top-of-shaft fall
    const lookAngle = orbitAngle + 0.35;
    const lookDown = lerp(1.55, 0.22, range(p, 0.55, 0.88));
    camera.lookAt(
      -Math.sin(lookAngle) * 2.2,
      camY - lookDown,
      -Math.cos(lookAngle) * 2.2,
    );

    wellGroup.rotation.y = orbitAngle * 0.22;
    shaftLight.position.y = camY + 0.4;

    // Subtle lift on hovered panel on desktop
    panels.forEach((mesh) => {
      const targetScale = hovered === mesh ? 1.07 : 1.0;
      const cur = mesh.scale.x;
      if (Math.abs(cur - targetScale) > 0.002) {
        const s = lerp(cur, targetScale, 0.16);
        mesh.scale.set(s, s, 1);
      }
    });

    renderer.render(scene, camera);
  };

  // Render first frame immediately so zero empty black canvas appears on arrival
  update(0, true);

  return {
    update,
    destroy: () => {
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      textures.forEach((t) => t.dispose());
      panelGeo.dispose();
      frameGeo.dispose();
      floorGeo.dispose();
      haloGeo.dispose();
      renderer.dispose();
    },
  };
}
