// A radio modelled in code. Left of the line: the mesh. Right of it: the finished surface.
import * as T from './vendor/three.js';

export function startModel({ canvas, reduced }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setScissorTest(true);
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, 1, 80);
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new T.RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.7;
  const key = new T.DirectionalLight(0xffffff, 2.4);
  key.position.set(-6, 10, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  scene.add(key);

  const plastic = (color, roughness = 0.42) => new T.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const body = plastic(0xffffff), dark = plastic(0x17235a, 0.6), accent = plastic(0xffc21a);
  const metal = new T.MeshStandardMaterial({ color: 0xd9dde8, metalness: 1, roughness: 0.24 });
  const glass = new T.MeshPhysicalMaterial({ color: 0xffe9a8, roughness: 0.12, clearcoat: 1, emissive: 0xffb52e, emissiveIntensity: 0.35 });
  const radio = new T.Group(), parts = [];
  const add = (geo, mat, x = 0, y = 0, z = 0, rot) => {
    const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (rot) m.rotation.set(...rot);
    m.castShadow = m.receiveShadow = true; radio.add(m); parts.push(m); return m;
  };
  const Q = Math.PI / 2;
  add(new T.RoundedBoxGeometry(8, 5, 2.4, 7, 0.55), body);
  add(new T.CylinderGeometry(1.98, 1.98, 0.22, 56), dark, -1.75, -0.05, 1.18, [Q, 0, 0]);
  add(new T.TorusGeometry(1.98, 0.13, 14, 64), accent, -1.75, -0.05, 1.26);
  // Speaker holes, laid out in rings.
  const holes = [[0, 0]];
  for (let r = 1; r <= 5; r++) for (let i = 0; i < r * 6; i++) { const a = i / (r * 6) * Math.PI * 2; holes.push([Math.cos(a) * r * 0.33, Math.sin(a) * r * 0.33]); }
  const dots = new T.InstancedMesh(new T.SphereGeometry(0.1, 10, 8), metal, holes.length), m4 = new T.Matrix4();
  holes.forEach(([x, y], i) => dots.setMatrixAt(i, m4.makeTranslation(x - 1.75, y - 0.05, 1.28)));
  radio.add(dots);
  add(new T.RoundedBoxGeometry(2.9, 0.95, 0.2, 5, 0.09), dark, 2.05, 1.35, 1.19);
  add(new T.RoundedBoxGeometry(2.6, 0.66, 0.12, 4, 0.05), glass, 2.05, 1.35, 1.27);
  for (let i = 0; i < 11; i++) add(new T.BoxGeometry(0.03, i % 5 ? 0.16 : 0.32, 0.02), dark, 0.95 + i * 0.22, 1.42, 1.34);
  add(new T.BoxGeometry(0.06, 0.6, 0.03), plastic(0xff4a1c), 2.45, 1.35, 1.345);
  const knob = (x, y, r, mat) => {
    add(new T.CylinderGeometry(r, r * 1.06, 0.5, 40), mat, x, y, 1.42, [Q, 0, 0]);
    add(new T.TorusGeometry(r * 0.94, 0.05, 10, 40), mat, x, y, 1.67);
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; add(new T.BoxGeometry(0.06, 0.07, 0.4), mat, x + Math.cos(a) * r * 1.03, y + Math.sin(a) * r * 1.03, 1.42, [0, 0, a]); }
    add(new T.RoundedBoxGeometry(0.09, r * 0.55, 0.05, 3, 0.02), dark, x, y + r * 0.5, 1.69);
  };
  knob(1.3, -0.75, 0.72, accent);
  knob(2.95, -0.55, 0.42, metal);
  for (let i = 0; i < 3; i++) add(new T.RoundedBoxGeometry(0.42, 0.26, 0.24, 4, 0.08), i ? dark : plastic(0xff4a1c), 2.45 + i * 0.52, -1.65, 1.24);
  const curve = new T.CatmullRomCurve3([[-3.2, 2.1], [-3.2, 3.1], [-2.7, 3.55], [0, 3.62], [2.7, 3.55], [3.2, 3.1], [3.2, 2.1]].map(([x, y]) => new T.Vector3(x, y, 0)), false, 'catmullrom', 0.35);
  add(new T.TubeGeometry(curve, 72, 0.2, 14), dark);
  add(new T.CylinderGeometry(0.06, 0.08, 4.6, 14), metal, 4.35, 4.1, -0.7, [0, 0, -0.32]);
  add(new T.SphereGeometry(0.15, 18, 14), metal, 5.08, 6.28, -0.7);
  for (const x of [-2.8, 2.8]) add(new T.RoundedBoxGeometry(1.1, 0.34, 1.7, 4, 0.12), dark, x, -2.58, 0);
  scene.add(radio);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: 0x7a1600, opacity: 0.38 }));
  floor.rotation.x = -Q; floor.position.y = -2.76; floor.receiveShadow = true; scene.add(floor);

  const wire = new T.MeshBasicMaterial({ color: 0x17235a, wireframe: true });
  let split = 0.42, yaw = -0.42, tilt = 0.12, goalYaw = yaw, goalTilt = tilt, w = 1, h = 1, raf = 0, visible = false, touched = false, t = 0;

  function draw() {
    radio.rotation.y = yaw;
    const dist = camera.aspect > 1.25 ? 25 : 31 / Math.max(camera.aspect, 0.7);
    camera.position.set(0, 1.3 + Math.sin(tilt) * dist, Math.cos(tilt) * dist);
    camera.lookAt(0.2, 1.3, 0);
    const x = Math.round(w * split);
    renderer.setScissor(0, 0, w, h); renderer.clear();
    floor.visible = false; scene.overrideMaterial = wire;
    renderer.setScissor(0, 0, x, h); renderer.render(scene, camera);
    floor.visible = true; scene.overrideMaterial = null;
    renderer.setScissor(x, 0, w - x, h); renderer.render(scene, camera);
  }
  let last = 0;
  const loop = now => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
    if (!touched) goalYaw = -0.42 + Math.sin(t * 0.5) * 0.35;
    const k = 1 - Math.exp(-dt * 9);
    yaw += (goalYaw - yaw) * k; tilt += (goalTilt - tilt) * k;
    draw();
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (visible && !document.hidden && !reduced) { last = performance.now(); raf = requestAnimationFrame(loop); }
  };
  const refresh = () => { if (reduced) { yaw = goalYaw; tilt = goalTilt; draw(); } };
  new ResizeObserver(() => {
    w = canvas.clientWidth; h = canvas.clientHeight; if (!w) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); renderer.setViewport(0, 0, w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix(); draw();
  }).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(canvas);
  document.addEventListener('visibilitychange', run);

  let grab = null;
  canvas.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY, goalYaw, goalTilt]; touched = true; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!grab) return;
    goalYaw = grab[2] + (e.clientX - grab[0]) * 0.008;
    goalTilt = Math.min(0.9, Math.max(0, grab[3] + (e.clientY - grab[1]) * 0.004)); refresh();
  });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { grab = null; });
  canvas.addEventListener('keydown', e => {
    const d = { ArrowLeft: -0.2, ArrowRight: 0.2 }[e.key]; if (!d) return;
    e.preventDefault(); touched = true; goalYaw += d; refresh();
  });
  return {
    split(v) { split = v; if (reduced) draw(); },
    paint(hex) { body.color.set(hex); if (reduced) draw(); }
  };
}
