// The hero: fourteen pieces that spell V WORKS, then rebuild themselves into the things V Works makes.
import * as T from './vendor/three.js?v=3';

const W = 1.4; // bar thickness in world units
const COLORS = { red: 0xff4a1c, yellow: 0xffc21a, white: 0xffffff, green: 0x0a7a52, ink: 0x17235a };

// A bar running between two cap centres.
const seg = (x1, y1, x2, y2, o = {}) => {
  if (y2 < y1) [x1, y1, x2, y2] = [x2, y2, x1, y1];
  const s = o.s ?? 1;
  return { x: (x1 + x2) / 2, y: (y1 + y2) / 2, z: o.z ?? 0, rx: o.rx ?? 0, ry: o.ry ?? 0,
    rz: Math.atan2(x1 - x2, y2 - y1), L: Math.hypot(x2 - x1, y2 - y1) / s + W, s };
};
const at = (x, y, o = {}) => ({ x, y, z: 0, rx: 0, ry: 0, rz: 0, L: 0, s: 1, ...o });

const letters = [
  seg(0, 2.3, 1.7, -2.3), seg(1.7, -2.3, 3.4, 2.3, { z: 0.5 }),
  seg(5.3, 2.3, 6.5, -2.3), seg(6.5, -2.3, 7.9, 1.6, { z: 0.5 }), seg(7.9, 1.6, 9.3, -2.3), seg(9.3, -2.3, 10.5, 2.3, { z: 0.5 }),
  at(14.6, 0),
  seg(18.9, -2.3, 18.9, 2.3), at(19.3, 1.1, { z: 0.3 }), seg(19.9, -0.3, 21.3, -2.3, { z: -0.2 }),
  seg(23.4, -2.3, 23.4, 2.3), seg(24.4, 0.1, 26.1, 2.3, { z: 0.3 }), seg(24.4, -0.1, 26.2, -2.3, { z: -0.1 }),
  at(29.2, 0)
];
// Shift a letter piece, or grow it by k first.
const move = (p, dx, dy, k = 1) => ({ ...p, x: p.x * k + dx, y: p.y * k + dy, z: p.z * k, s: p.s * k });

const FORMS = {
  name: { w: 34.4, h: 7, ry: 0, rx: 0, pz: 0, p: letters.map((p, i) => move(p, i < 2 ? -16.1 : -14.3, 0)) },
  nameTall: { w: 27.6, h: 18, ry: 0, rx: 0, pz: 0, p: letters.map((p, i) => i < 2 ? move(p, -2.9, 3.9, 1.7) : move(p, -17.8, -5.9)) },
  website: { w: 18.5, h: 12.4, ry: -0.3, rx: 0.06, pz: 0.9, p: [
    seg(-8, -5, -8, 5), seg(8, -5, 8, 5), seg(-7.9, 4.92, 7.9, 4.92, { z: -.12 }), seg(-7.9, -4.92, 7.9, -4.92, { z: -.12 }),
    seg(1.3, 1.1, 5.8, 1.1, { s: .75 }), seg(1.3, -0.5, 4.6, -0.5, { s: .75 }),
    at(-3.6, -1, { s: .84 }),
    seg(-6.2, 3.1, -6.2, 3.1, { s: .5 }), at(4.9, -3.6, { s: .62, rz: Math.PI / 2 }), seg(-5.1, 3.1, -5.1, 3.1, { s: .5 }),
    seg(-2.6, 3.1, 6, 3.1, { s: .5 }), seg(-4, 3.1, -4, 3.1, { s: .5 }), seg(1.4, -2.7, 2.6, -2.7, { z: .4 }),
    at(-8, 0, { s: .1 }) // tucked inside the frame
  ] },
  model: { w: 14, h: 12.6, ry: -0.62, rx: 0.16, pz: 2.8, p: [
    seg(-4.4, -4.4, -4.4, 1, { z: 2.6 }), seg(4.4, -4.4, 4.4, 1, { z: 2.6 }),
    seg(-5, 1, 0, 4.9, { z: 2.85 }), seg(0, 4.9, 5, 1, { z: 3 }), seg(-5, 1, 0, 4.9, { z: -2.85 }), seg(0, 4.9, 5, 1, { z: -3 }),
    at(0, 1.5, { z: 2.4, s: .42 }),
    seg(-4.4, -4.4, -4.4, 1, { z: -2.6 }), at(0, -3.9, { z: 2.4, s: 1.05, rz: Math.PI / 2 }), seg(4.4, -4.4, 4.4, 1, { z: -2.6 }),
    { ...at(0, 5.1), rx: Math.PI / 2, L: 7 }, seg(-4.3, -4.5, 4.3, -4.5, { z: 2.72 }), seg(-4.3, -4.5, 4.3, -4.5, { z: -2.72 }),
    at(0, -4.5, { s: .1, z: -2.72 }) // tucked inside a beam
  ] },
  video: { w: 10.4, h: 15.6, ry: 0.36, rx: 0.04, pz: 0.5, p: [
    seg(-4, -6.4, -4, 6.4), seg(4, -6.4, 4, 6.4), seg(-1.1, -0.3, 1.7, 1.6, { s: .8, z: .14 }), seg(-1.1, 3.5, 1.7, 1.6, { s: .8, z: -.14 }), seg(-1.1, -0.3, -1.1, 3.5, { s: .8 }),
    seg(-3.9, 6.32, 3.9, 6.32, { z: -.12 }),
    at(-2.1, -4, { s: .33 }),
    seg(-0.5, -3.6, 2.3, -3.6, { s: .45 }), at(1.9, -1.9, { s: .4, rz: Math.PI / 2 }), seg(-0.5, -4.5, 1.2, -4.5, { s: .45 }),
    seg(-3.9, -6.32, 3.9, -6.32, { z: -.12 }), seg(-2.4, -2.2, -0.2, -2.2, { s: .4 }), seg(-0.6, 5.1, 0.6, 5.1, { s: .35 }),
    at(-4, 0, { s: .1 }) // tucked inside the frame
  ] }
};
const PAINT = ['red', 'yellow', 'green', 'white', 'red', 'yellow', 'ink', 'yellow', 'red', 'white', 'green', 'red', 'yellow', 'ink'];

export function startHero({ hero, canvas, stage, reduced }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NoToneMapping;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(28, 1, 1, 120);
  camera.position.z = 40;
  const HV = 2 * 40 * Math.tan(T.MathUtils.degToRad(14));

  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  const key = new T.DirectionalLight(0xffffff, 1.9);
  key.position.set(-7, 11, 24);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -26, right: 26, top: 16, bottom: -16, near: 1, far: 60 });
  key.shadow.radius = 6;
  key.shadow.normalBias = 0.04;
  scene.add(key);
  const wall = new T.Mesh(new T.PlaneGeometry(140, 80), new T.ShadowMaterial({ color: 0x0b2a78, opacity: 0.3 }));
  wall.position.z = -2.2;
  wall.receiveShadow = true;
  scene.add(wall);

  const group = new T.Group();
  scene.add(group);

  const extrude = shape => {
    const g = new T.ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 6, curveSegments: 48 });
    g.translate(0, 0, -0.45);
    return g;
  };
  const ring = new T.Shape().absarc(0, 0, 2.75, 0, Math.PI * 2);
  ring.holes.push(new T.Path().absarc(0, 0, 1.6, 0, Math.PI * 2, true));
  const bowl = new T.Shape().moveTo(0, -1.65).absarc(0, 0, 1.65, -Math.PI / 2, Math.PI / 2).lineTo(0, -1.65);
  bowl.holes.push(new T.Path().absarc(0.35, 0, 0.42, 0, Math.PI * 2, true));

  const ess = new T.Shape(), end = Math.PI / 6; // two arcs of a thick stroke, with rounded ends
  ess.absarc(0, 1.15, 1.6, end, Math.PI * 1.5, false);
  ess.absarc(0, -1.15, 0.7, Math.PI / 2, end - Math.PI, true);
  ess.absarc(-1.15 * Math.cos(end), -1.15 - 1.15 * Math.sin(end), 0.45, end, end + Math.PI, false);
  ess.absarc(0, -1.15, 1.6, end - Math.PI, Math.PI / 2, false);
  ess.absarc(0, 1.15, 0.7, Math.PI * 1.5, end, true);
  ess.absarc(1.15 * Math.cos(end), 1.15 + 1.15 * Math.sin(end), 0.45, end + Math.PI, end + Math.PI * 2, false);
  const moulded = { 6: ring, 8: bowl, 13: ess };

  const setLength = (piece, L) => {
    if (!piece.base || Math.abs(piece.len - L) < 1e-4) return;
    const a = piece.mesh.geometry.attributes.position, half = (L - W) / 2;
    for (let i = 0; i < a.count; i++) { const y = piece.base[i * 3 + 1]; a.setY(i, y + Math.sign(y) * half); }
    a.needsUpdate = true;
    piece.len = L;
  };

  const KEYS = ['x', 'y', 'z', 'rx', 'ry', 'rz', 'L', 's'];
  const pieces = PAINT.map((c, i) => {
    const bar = !moulded[i];
    const geo = moulded[i] ? extrude(moulded[i]) : new T.RoundedBoxGeometry(W, W, W, 6, 0.3);
    const mesh = new T.Mesh(geo, new T.MeshPhysicalMaterial({ color: COLORS[c], roughness: 0.5, specularIntensity: 0.35, clearcoat: 0.2, clearcoatRoughness: 0.3 }));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false; // bar geometry is stretched in place
    group.add(mesh);
    return { mesh, base: bar ? geo.attributes.position.array.slice() : null, len: W, cur: {}, vel: {}, goal: null, wait: 0 };
  });

  let form = 'name', shown = null, rect = { w: 1, h: 1 }, fit = 1, centerY = 0, centerX = 0;
  const g = { s: 1, ry: 0, rx: 0, z: 0 }, ptr = { x: 0, y: 0, vx: 0, vy: 0, on: false };

  const actual = () => form === 'name' && stage.clientWidth < stage.clientHeight * 1.5 ? FORMS.nameTall : FORMS[form];
  function measure() {
    const a = hero.getBoundingClientRect(), b = stage.getBoundingClientRect();
    rect = { w: a.width, h: a.height };
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(a.width, a.height, false);
    camera.aspect = a.width / a.height;
    camera.updateProjectionMatrix();
    const px = a.height / HV, f = actual();
    fit = Math.min(b.width / f.w, b.height / f.h) / px;
    centerX = (b.left - a.left + b.width / 2 - a.width / 2) / px;
    centerY = (a.height / 2 - (b.top - a.top + b.height / 2)) / px;
  }
  function assign(snap) {
    const f = actual();
    if (f === shown && !snap) return;
    pieces.forEach((p, i) => {
      p.goal = f.p[i];
      p.wait = shown && !snap ? i * 0.028 : 0;
      if (!snap && shown) { p.vel.z += 9 + (i % 4) * 4; p.vel.ry += (i % 2 ? 1 : -1) * 3; }
      if (snap) KEYS.forEach(k => { p.cur[k] = p.goal[k]; p.vel[k] = 0; });
    });
    shown = f;
    if (snap) Object.assign(g, { s: fit, ry: f.ry, rx: f.rx, z: f.pz });
  }

  function step(dt) {
    const f = shown, k = 1 - Math.exp(-dt * 5);
    g.s += (fit - g.s) * k;
    g.ry += (f.ry + ptr.x * 0.1 - g.ry) * k;
    g.rx += (f.rx - ptr.y * 0.06 - g.rx) * k;
    g.z += (f.pz - g.z) * k;
    const lx = (ptr.x * HV * camera.aspect / 2 - centerX) / g.s, ly = (ptr.y * HV / 2 - centerY) / g.s;
    pieces.forEach((p, i) => {
      if ((p.wait -= dt) > 0) return;
      if (ptr.on) {
        const dx = p.cur.x - lx, dy = p.cur.y - ly, d = Math.hypot(dx, dy);
        const reach = 3.2, speed = Math.min(Math.hypot(ptr.vx, ptr.vy), 3);
        if (d < reach && speed > 0.02) {
          const push = (1 - d / reach) * speed * 60 * dt;
          p.vel.x += ptr.vx * push * 1.6; p.vel.y += ptr.vy * push * 1.6;
          p.vel.z += push * 1.5; p.vel.rz += (dx * ptr.vy - dy * ptr.vx) * push * 0.3; p.vel.ry += ptr.vx * push * 0.6;
        }
      }
      const stiff = 95 - (i % 5) * 9;
      for (const key of KEYS) {
        p.vel[key] += ((p.goal[key] - p.cur[key]) * stiff - p.vel[key] * 12.5) * dt;
        p.cur[key] += p.vel[key] * dt;
      }
    });
    ptr.vx *= 0.8; ptr.vy *= 0.8;
  }
  function draw() {
    group.position.set(centerX, centerY, g.z * g.s);
    group.scale.setScalar(g.s);
    group.rotation.set(g.rx, g.ry, 0);
    for (const p of pieces) {
      const c = p.cur;
      p.mesh.position.set(c.x, c.y, Math.max(c.z, -4));
      p.mesh.rotation.set(c.rx, c.ry, c.rz);
      p.mesh.scale.setScalar(Math.max(c.s, 0.05));
      setLength(p, Math.max(c.L, W));
    }
    renderer.render(scene, camera);
  }

  let raf = 0, last = 0;
  const loop = now => {
    raf = requestAnimationFrame(loop);
    let dt = Math.min((now - last) / 1000, 0.05); last = now;
    while (dt > 0) { const d = Math.min(dt, 1 / 60); step(d); dt -= d; }
    draw();
  };
  const run = on => {
    cancelAnimationFrame(raf); raf = 0;
    if (on && !reduced) { last = performance.now(); raf = requestAnimationFrame(loop); }
  };

  measure();
  assign(true);
  if (!reduced) pieces.forEach((p, i) => { // arrive from just above, slightly loose
    p.cur.y += 2.5 + (i % 4); p.cur.z += 2 + (i % 3) * 2; p.cur.rz += ((i % 3) - 1) * 0.7; p.wait = i * 0.03;
  });
  draw();
  hero.classList.add('has-3d');

  canvas.addEventListener('webglcontextlost', () => hero.classList.remove('has-3d'));
  canvas.addEventListener('webglcontextrestored', () => hero.classList.add('has-3d'));

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(visible && !document.hidden); }).observe(hero);
  document.addEventListener('visibilitychange', () => run(visible && !document.hidden));
  new ResizeObserver(() => { measure(); assign(reduced); draw(); }).observe(hero);
  hero.addEventListener('pointermove', e => {
    const x = e.clientX / rect.w * 2 - 1, y = 1 - (e.clientY - hero.getBoundingClientRect().top) / rect.h * 2;
    if (ptr.on) { ptr.vx = (x - ptr.x) * 40; ptr.vy = (y - ptr.y) * 25; }
    ptr.x = x; ptr.y = y; ptr.on = true;
  });
  hero.addEventListener('pointerleave', () => { ptr.on = false; ptr.x = ptr.y = 0; });
  run(true);

  return { show(name) { form = name; measure(); assign(reduced); if (reduced) draw(); } };
}
