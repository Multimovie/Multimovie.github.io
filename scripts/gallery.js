import * as T from '../vendor/three.js';

const $ = (s) => document.querySelector(s);
const { lerp, damp, clamp, smoothstep } = T.MathUtils;

// A rounded front with normalized UVs, and a shallow extruded shell.
function surface(w, h, r, depth = 0) {
  const shape = new T.Shape();
  const a = w / 2,
    b = h / 2;
  shape.moveTo(-a + r, -b);
  shape.lineTo(a - r, -b);
  shape.quadraticCurveTo(a, -b, a, -b + r);
  shape.lineTo(a, b - r);
  shape.quadraticCurveTo(a, b, a - r, b);
  shape.lineTo(-a + r, b);
  shape.quadraticCurveTo(-a, b, -a, b - r);
  shape.lineTo(-a, -b + r);
  shape.quadraticCurveTo(-a, -b, -a + r, -b);
  if (depth)
    return new T.ExtrudeGeometry(shape, {
      depth,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 3,
    }).translate(0, 0, -depth - 0.008);
  const g = new T.ShapeGeometry(shape);
  const { position: p, uv } = g.attributes;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

function phone(scene, load, invalidate) {
  const group = new T.Group();
  const metal = new T.MeshStandardMaterial({ color: 0x535861, metalness: 0.62, roughness: 0.34 });
  const frame = new T.Mesh(surface(1.064, 2.29, 0.135, 0.098), metal);
  const glass = new T.Mesh(surface(1, 1600 / 720, 0.11), new T.MeshBasicMaterial());
  const screens = [load('assets/screen-home.webp'), load('assets/screen-player.webp')];
  screens[1].center.set(0.5, 0.5);
  screens[1].rotation = Math.PI / 2;
  const keys = new T.BoxGeometry(0.02, 0.24, 0.05);
  for (const y of [0.25, 0.54]) {
    const key = new T.Mesh(keys, metal);
    key.position.set(0.54, y, -0.05);
    group.add(key);
  }
  const polish = new T.Mesh(
    glass.geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 v; varying float viewAngle;
      void main(){v=uv; viewAngle=(normalMatrix*normal).x;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v; varying float viewAngle;
      void main(){float shine=1.-smoothstep(.0,.42,abs(v.x+v.y*.6-.24-viewAngle));
      gl_FragColor=vec4(.82,.9,1.,shine*.075);}`,
    }),
  );
  polish.position.z = 0.001;
  group.add(frame, glass, polish);
  scene.add(group);
  const area = $('.device'),
    buttons = [...document.querySelectorAll('.modes button')];
  let angle = 0,
    mode = 0,
    x = 0,
    y = 0,
    drag;
  buttons.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        invalidate();
        mode = i;
        buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      }),
  );
  area.onpointerdown = (e) => {
    area.setPointerCapture(e.pointerId);
    drag = { lastY: e.clientY, x: e.clientX, y: e.clientY };
  };
  area.onpointermove = (e) => {
    invalidate();
    if (drag) {
      x = clamp((e.clientX - drag.x) / 125, -1.45, 1.45);
      y = clamp((e.clientY - drag.y) / 185, -0.75, 0.75);
    } else {
      const r = area.getBoundingClientRect();
      x = ((e.clientX - r.left) / r.width - 0.5) * 0.6;
      y = ((e.clientY - r.top) / r.height - 0.5) * 0.45;
    }
  };
  area.onpointerup =
    area.onpointercancel =
    area.onpointerleave =
      () => {
        invalidate();
        drag = null;
        x = y = 0;
      };
  return (dt, W, H, D) => {
    const r = area.getBoundingClientRect();
    group.visible = r.top < H && r.bottom > 0;
    if (!group.visible) return false;
    angle = damp(angle, mode, 6, dt);
    if (
      Math.abs(angle - mode) +
        Math.abs(group.rotation.x - y - 0.055) +
        Math.abs(group.rotation.y - x + 0.13) >
      0.0005
    )
      invalidate();
    glass.material.map = screens[+(angle > 0.5)];
    group.rotation.set(
      damp(group.rotation.x, y + 0.055, 9, dt),
      damp(group.rotation.y, x - 0.13, 9, dt),
      (-angle * Math.PI) / 2,
    );
    group.position.set(r.left + r.width / 2 - W / 2, H / 2 - r.top - r.height / 2, 0);
    const size = lerp(
      Math.min(r.height / 2.36, r.width / 1.25),
      Math.min(r.width / 2.38, r.height / 1.3),
      angle,
    );
    group.scale.setScalar(size);
    return true;
  };
}

export function mount(items, open, disable) {
  const root = document.documentElement,
    wall = $('[data-hero-wall]'),
    install = $('#install');
  const layer = document.createElement('div');
  layer.className = 'projection';
  layer.ariaHidden = 'true';
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!context) return null;
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  layer.append(canvas);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(40, 1, 1, 30000);
  const ray = new T.Raycaster(),
    pointer = new T.Vector2(0, 0);
  const key = new T.DirectionalLight(0xe6edff, 3),
    rim = new T.DirectionalLight(0xff1831, 5);
  key.position.set(3, 5, 2);
  rim.position.set(-5, 1, -1);
  scene.add(key, rim, new T.AmbientLight(0xffffff, 1));
  const loader = new T.TextureLoader(),
    cache = new Map();
  function load(url) {
    const texture = loader.load(url, (tex) => {
      if (url.includes('/posters/')) {
        const aspect = tex.image.width / tex.image.height;
        tex.center.set(0.5, 0.5);
        tex.repeat.set(Math.min(1, 2 / (3 * aspect)), Math.min(1, aspect * 1.5));
      }
      invalidate();
    });
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  let frames = 2;
  function invalidate() {
    frames = 3;
  }
  const updatePhone = phone(scene, load, invalidate);
  const front = surface(1, 1.5, 0.041),
    back = surface(1, 1.5, 0.041, 0.023);
  const edge = new T.MeshStandardMaterial({ color: 0x303339, metalness: 0.4 });
  const shade = new T.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.43,
    depthWrite: false,
  });
  const sheen = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { glint: { value: 0 } },
    vertexShader:
      'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v; uniform float glint;
      void main(){float band=1.-smoothstep(.0,.18,abs(v.x+.37*v.y-1.6*glint));
      float edge=smoothstep(.49,.5,max(abs(v.x-.5),abs(v.y-.5)));
      gl_FragColor=vec4(1.,1.,1.,glint*(.115*band+.32*edge));}`,
  });
  const shine = new T.Mesh(front, sheen);
  shine.position.z = 0.002;
  const slots = [];
  // Pool size is independent of catalog length. Center slots request textures first.
  for (let n = 0; n <= 12; n++)
    for (const col of n ? [n, -n] : [0])
      for (const row of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
        const face = new T.Mesh(front, new T.MeshBasicMaterial());
        const shadow = new T.Mesh(front, shade);
        shadow.position.set(0, -0.035, -0.045);
        shadow.scale.setScalar(1.04);
        face.add(new T.Mesh(back, edge), shadow);
        scene.add(face);
        const caption = document.createElement('div');
        if (!row) {
          caption.className = 'caption';
          layer.append(caption);
        }
        slots.push({ face, caption, row, col, hover: 0 });
      }
  let W,
    H,
    D,
    width,
    ratio,
    progress = 0,
    offset = 0,
    vertical = 0,
    spin = 0,
    velocity = 0,
    drag,
    focus,
    selected;
  let flight = { t: 0 },
    wheelTime = 0,
    active = false,
    keyboard = false,
    slow = 0;
  const wrap = (i) => ((i % items.length) + items.length) % items.length;
  const advance = () => 11 * smoothstep(progress, 0.32, 0.82);
  function resize() {
    invalidate();
    W = innerWidth;
    H = innerHeight;
    D = H / (2 * Math.tan(Math.PI / 9));
    width = Math.max(H * 0.274, Math.min(W * 0.69, H * 0.367), W / 6.2);
    if (W / H > 1.2) width = Math.max(H * 0.29, W / 6.2);
    if (W <= 900 && W < H) width = Math.max(H * 0.155, Math.min(W * 0.397, H * 0.245));
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    ratio = Math.min(devicePixelRatio, 1.5);
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
  }
  resize();
  root.classList.add('cinema');
  document.body.append(layer);
  const parent = wall.parentElement;
  $('.skip').after(wall);
  wall.tabIndex = 0;
  const scrollZone = $('.wall-scroll');
  wall.after(scrollZone);
  const scrollLink = scrollZone.querySelector('a');
  scrollLink.onclick = (event) => {
    event.preventDefault();
    window.scrollTo({ top: install.offsetTop * 0.34, behavior: 'smooth' });
  };
  gsap.registerPlugin(ScrollTrigger);
  const track = ScrollTrigger.create({
    trigger: '#rotunda',
    start: 'top top',
    endTrigger: '#install',
    end: 'top top',
    onUpdate: (s) => {
      progress = s.progress;
      invalidate();
    },
    onRefresh: (s) => {
      progress = s.progress;
      invalidate();
    },
  });
  const footer = gsap.from('[data-fit-wordmark]', {
    yPercent: 100,
    rotationX: -28,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.closing', start: 'top bottom', end: 'bottom bottom', scrub: true },
  });
  addEventListener('resize', resize);
  addEventListener('scroll', invalidate, { passive: true });
  const wakeEvents = [
    'pointermove',
    'pointerdown',
    'pointerup',
    'pointerleave',
    'focus',
    'blur',
    'wheel',
    'keydown',
  ];
  for (const event of wakeEvents) wall.addEventListener(event, invalidate);

  function locate(e) {
    pointer.set((2 * e.clientX) / W - 1, 1 - (2 * e.clientY) / H);
  }
  function hit() {
    ray.setFromCamera(pointer, camera);
    return ray.intersectObjects(
      slots.filter((s) => s.face.visible).map((s) => s.face),
      false,
    )[0]?.object;
  }
  function choose(face) {
    if (!face || selected) return;
    selected = slots.find((s) => s.face === face);
    spin = velocity = 0;
    active = false;
    open(selected.id, wall);
  }
  wall.onpointerdown = (e) => {
    if (selected || !e.isPrimary || e.button !== 0) return;
    locate(e);
    spin = velocity = 0;
    active = keyboard = false;
    wall.setPointerCapture(e.pointerId);
    drag = {
      lastY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      start: e.clientX,
      time: performance.now(),
      face: hit(),
    };
  };
  wall.onpointermove = (e) => {
    if (!e.isPrimary || selected) return;
    locate(e);
    keyboard = false;
    if (!drag) {
      active = e.pointerType === 'mouse';
      return;
    }
    if (Math.hypot(e.clientX - drag.start, e.clientY - drag.y) > 8) drag.moved = true;
    if (!drag.moved) return;
    const now = performance.now(),
      dx = (drag.x - e.clientX) / width;
    if (progress < 0.07) {
      const dy = (e.clientY - drag.lastY) / (width * 1.55);
      vertical += dy;
      spin = clamp((dy * 1000) / Math.max(now - drag.time, 8), -7, 7);
      drag.lastY = e.clientY;
    }
    offset += dx;
    velocity = clamp((dx * 1000) / Math.max(now - drag.time, 8), -10, 10);
    drag.x = e.clientX;
    drag.time = now;
  };
  wall.onpointerup = (e) => {
    if (!drag || !e.isPrimary) return;
    locate(e);
    if (performance.now() - drag.time > 85) spin = velocity = 0;
    if (!drag.moved && Math.hypot(e.clientX - drag.start, e.clientY - drag.y) <= 8 && hit() === drag.face)
      choose(drag.face);
    drag = null;
  };
  wall.onpointercancel = () => {
    drag = null;
    spin = velocity = 0;
  };
  wall.onpointerleave = () => (active = false);
  wall.onwheel = (e) => {
    if (e.ctrlKey || selected || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    velocity = 0;
    offset += e.deltaX / width;
    wheelTime = performance.now();
  };
  wall.onfocus = () => (keyboard = wall.matches(':focus-visible'));
  wall.onblur = () => (keyboard = false);
  wall.onkeydown = (e) => {
    if (selected) return;
    keyboard = true;
    active = false;
    spin = velocity = 0;
    if (progress < 0.07 && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      vertical = Math.round(vertical) + (e.key === 'ArrowUp' ? 1 : -1);
      e.preventDefault();
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      offset = Math.round(offset + advance()) - advance() + (e.key === 'ArrowRight' ? 1 : -1);
      e.preventDefault();
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(slots[0].face);
    }
  };
  const art = $('[data-inspector-img]');
  function travel(t) {
    invalidate();
    root.classList.add('flying');
    gsap.to(flight, {
      t,
      duration: 0.5 * Math.abs(t - flight.t),
      ease: 'power3.inOut',
      overwrite: true,
      onComplete() {
        invalidate();
        root.classList.remove('flying');
        if (!t) selected = null;
      },
    });
  }
  function tick(_, ms) {
    if (document.hidden) return;
    if (
      !frames &&
      (!selected || flight.t === 1) &&
      !drag &&
      Math.abs(spin) < 0.001 &&
      Math.abs(vertical - Math.round(vertical)) < 0.0001 &&
      Math.abs(velocity) < 0.001 &&
      Math.abs(offset - Math.round(offset)) < 0.0001
    )
      return;
    frames = Math.max(0, frames - 1);
    const dt = Math.min(ms / 1000, 0.05);
    const top = install.getBoundingClientRect().top;
    const show = top > 0;
    wall.classList.toggle('free-rotate', progress < 0.07);
    scrollZone.hidden = progress >= 0.07;
    wall.style.display = top > H * 0.53 ? '' : 'none';
    const deviceVisible = updatePhone(dt, W, H, D);
    if (!show && !deviceVisible) {
      layer.hidden = true;
      return;
    }
    layer.hidden = false;
    if (ms > 24) slow++;
    else slow = Math.max(0, slow - 1);
    if (slow > 25 && ratio > 0.85) {
      ratio = Math.max(0.85, ratio - 0.2);
      renderer.setPixelRatio(ratio);
      slow = 0;
    }
    const flat = smoothstep(progress, 0.14, 0.34),
      pull = smoothstep(progress, 0, 0.16);
    const exit = smoothstep(progress, 0.82, 0.987);
    const outer = smoothstep(progress, 0.07, 0.29);
    if (!drag && !selected && performance.now() - wheelTime > 110) {
      const decay = Math.exp(-5 * dt);
      offset += (velocity * (1 - decay)) / 5;
      velocity *= decay;
      vertical += (spin * (1 - decay)) / 5;
      spin *= decay;
      if (Math.abs(spin) < 0.2) {
        vertical = damp(vertical, Math.round(vertical), 12, dt);
        spin = 0;
      }
      if (Math.abs(velocity) < 0.24) {
        offset = damp(offset, Math.round(offset), 12, dt);
        velocity = 0;
      }
    }
    const pos = offset + advance(),
      base = Math.round(pos);
    camera.position.z = D * (1 + 0.16 * pull);
    camera.position.x = damp(camera.position.x, active ? pointer.x * width * 0.06 : 0, 6, dt);
    camera.position.y = damp(camera.position.y, active ? pointer.y * width * 0.04 : 0, 6, dt);
    if (
      Math.abs(camera.position.x - (active ? pointer.x * width * 0.06 : 0)) +
        Math.abs(camera.position.y - (active ? pointer.y * width * 0.04 : 0)) >
      0.04
    )
      invalidate();
    camera.updateMatrixWorld();
    focus = keyboard ? slots[0].face : active && !drag ? hit() : null;
    const used = new Set(),
      t = flight.t;
    const target = selected ? art.getBoundingClientRect() : null;
    const radius = Math.max(width * 5, W * 1.15);
    // Recycle complete latitude bands outside the frustum. Keep the same
    // catalog index and stagger across the seam as the central band changes.
    const band = Math.round(vertical);
    const stagger = (1 - Math.cos(vertical * Math.PI)) * 0.235;
    const meridian = Math.max(H * 1.45, width * 5);
    for (const s of slots) {
      const { face, row, col, caption } = s;
      const chosen = s === selected;
      const latitude = band + row;
      const v = latitude - vertical;
      const b = (v * width * 1.55) / meridian;
      const u = base + col - pos + ((latitude & 1) * 0.47 - stagger) * (1 - flat);
      const a = (u * width * 1.045) / radius;
      const size = lerp(width, Math.min(H * 0.44, W * 0.56), flat);
      const skip =
        !show ||
        Math.abs(v) > (H / width) * 0.43 + 0.92 ||
        Math.abs(u) > (W / size) * 0.72 + 1.55 ||
        (row && outer >= 1);
      face.visible = !skip;
      if (skip) {
        if (!row) caption.hidden = true;
        face.material.map = null;
        continue;
      }
      const id = wrap(base + col + latitude * Math.floor(items.length / 6));
      const item = items[id];
      used.add(id);
      if (!cache.has(id)) cache.set(id, load(item.poster));
      face.material.map = cache.get(id);
      if (s.id !== id) {
        s.id = id;
        if (!row) {
          caption.textContent = item.title;
          const meta = document.createElement('small');
          meta.textContent = item.year + ' · ' + item.source;
          caption.append(meta);
        }
      }
      const h = (s.hover = damp(s.hover, face === focus ? 1 : 0, 18, dt));
      if (Math.abs(h - (face === focus ? 1 : 0)) > 0.001) invalidate();
      if (h > 0.01 && (face === focus || shine.parent === face)) {
        if (shine.parent !== face) face.add(shine);
        sheen.uniforms.glint.value = h;
      } else if (shine.parent === face) face.remove(shine);
      const near = Math.exp(-u * u * 1.3);
      let x = lerp(radius * Math.sin(a), u * size * 1.13, flat);
      let y = meridian * Math.sin(b) * (1 - flat) + row * outer * H - flat * H * 0.043;
      let z =
        lerp(
          radius * (Math.cos(a) - 1) + meridian * (Math.cos(b) - 1) - outer * Math.abs(row) * D,
          D * (0.18 * near - 0.03 * Math.abs(u)),
          flat,
        ) +
        h * size * 0.18;
      x += exit * (u < -0.01 ? -1 : 1) * W * 1.25;
      let scale = size * (1 + h * 0.04);
      let yaw = a * (1 - flat) + h * pointer.x * 0.065;
      let pitch = -b * (1 - flat) - h * pointer.y * 0.065;
      if (chosen) {
        const end = camera.position.z * 0.54;
        const k = (camera.position.z - end) / D;
        x = lerp(x, camera.position.x + (target.left + target.width / 2 - W / 2) * k, t);
        y = lerp(y, camera.position.y + (H / 2 - target.top - target.height / 2) * k, t);
        z = lerp(z, end, t);
        scale = lerp(scale, target.width * k, t) + Math.sin(t * Math.PI) * size * 0.09;
        yaw *= 1 - t;
        pitch *= 1 - t;
        face.visible = t < 1 || root.classList.contains('flying');
      }
      face.position.set(x, y, z);
      face.rotation.set(pitch, yaw, 0);
      face.scale.setScalar(scale);
      face.material.color.setScalar(
        chosen ? 1 : (1 - 0.93 * t) * (focus && focus !== face ? 0.68 : 1) * (1 - 0.45 * flat * (1 - near)),
      );
      if (!row) {
        caption.hidden = flat < 0.7 || !!selected;
        if (!caption.hidden) {
          const q = D / (camera.position.z - z);
          Object.assign(caption.style, {
            left: W / 2 + (x - camera.position.x) * q + 'px',
            top: H / 2 + (camera.position.y - y + 0.75 * scale) * q + 14 + 'px',
            width: size * q + 'px',
            opacity: (flat - 0.7) / 0.3,
          });
        }
      }
    }
    for (const [id, tex] of cache)
      if (!used.has(id)) {
        tex.dispose();
        cache.delete(id);
      }
    renderer.render(scene, camera);
  }
  tick(0, 16);
  gsap.ticker.add(tick);
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      gsap.ticker.remove(tick);
      track.kill();
      footer.scrollTrigger.kill();
      footer.revert();
      removeEventListener('resize', resize);
      removeEventListener('scroll', invalidate);
      for (const event of wakeEvents) wall.removeEventListener(event, invalidate);
      root.classList.remove('cinema', 'flying');
      layer.remove();
      for (const key of [
        'pointerdown',
        'pointermove',
        'pointerup',
        'pointercancel',
        'pointerleave',
        'wheel',
        'keydown',
        'focus',
        'blur',
      ])
        wall['on' + key] = null;
      wall.classList.remove('free-rotate');
      parent.prepend(wall);
      wall.style.display = '';
      wall.tabIndex = -1;
      disable();
      if (progress > 0.2) install.scrollIntoView();
    },
    { once: true },
  );
  return {
    lift() {
      travel(1);
    },
    step(dir) {
      invalidate();
      offset += dir;
    },
    returnCard() {
      travel(0);
    },
  };
}
