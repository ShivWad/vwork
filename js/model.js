// A toy robot modelled in code. Left of the line: the mesh. Right of it: the finished surface.
import * as T from './vendor/three.js?v=3';

export function startModel({ canvas, reduced }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setScissorTest(true);
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1, 1, 80);
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new T.RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.55;
  const key = new T.DirectionalLight(0xffffff, 1.8);
  key.position.set(-6, 10, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  scene.add(key);

  const plastic = (color, o) => new T.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25, ...o });
  const body = plastic(0x8fc4ff), yellow = plastic(0xffc21a), red = plastic(0xff4a1c), ink = plastic(0x17235a, { roughness: 0.65, clearcoat: 0.15 });
  const glow = new T.MeshBasicMaterial({ color: 0xffffff }), blush = new T.MeshBasicMaterial({ color: 0xff7f6b });
  const Q = Math.PI / 2;
  const group = (parent, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, rot = [0, 0, 0], scale = [1, 1, 1]) => {
    const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(...rot); m.scale.set(...scale);
    m.castShadow = m.receiveShadow = mat !== glow && mat !== blush; parent.add(m); return m;
  };
  const robot = new T.Group(), top = group(robot, 0, 0, 0); // `top` is everything above the feet
  for (const x of [-0.88, 0.88]) {
    add(robot, new T.RoundedBoxGeometry(1.4, 0.8, 1.9, 6, 0.36), yellow, x, -2.36, 0.2);
    add(robot, new T.CylinderGeometry(0.38, 0.38, 0.9, 24), ink, x, -1.75, 0);
  }
  add(top, new T.RoundedBoxGeometry(3.2, 2.6, 2.4, 8, 0.9), body, 0, -0.6, 0);
  add(top, new T.CapsuleGeometry(0.15, 0.72, 6, 16), red, -0.23, -0.55, 1.2, [0, 0, 0.35]);
  add(top, new T.CapsuleGeometry(0.15, 0.72, 6, 16), yellow, 0.23, -0.55, 1.24, [0, 0, -0.35]);
  add(top, new T.CylinderGeometry(0.62, 0.62, 0.5, 32), ink, 0, 0.75, 0);
  const arm = (x, angle) => {
    const a = group(top, x, 0.05, 0.1); a.rotation.z = angle;
    add(a, new T.CapsuleGeometry(0.35, 0.8, 8, 20), body, 0, -0.62, 0);
    add(a, new T.SphereGeometry(0.5, 28, 20), yellow, 0, -1.4, 0);
    return a;
  };
  const rest = arm(-1.6, -0.42), wave = arm(1.6, 2.35);

  const face = group(top, 0, 2.4, 0);
  add(face, new T.RoundedBoxGeometry(4.9, 3.4, 3.3, 9, 1.3), body);
  const pane = (w, h, r) => new T.Shape().absarc(w - r, h - r, r, 0, Q).absarc(r - w, h - r, r, Q, 2 * Q).absarc(r - w, r - h, r, 2 * Q, 3 * Q).absarc(w - r, r - h, r, 3 * Q, 4 * Q);
  add(face, new T.ExtrudeGeometry(pane(1.72, 1, 0.8), { depth: 0.12, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 5, curveSegments: 16 }), ink, 0, -0.08, 1.48);
  for (const side of [-1, 1]) {
    add(face, new T.CylinderGeometry(0.8, 0.8, 0.6, 40), yellow, side * 2.5, 0, 0, [0, 0, Q]);
    add(face, new T.CylinderGeometry(0.42, 0.42, 0.7, 32), red, side * 2.56, 0, 0, [0, 0, Q]);
    add(face, new T.SphereGeometry(0.26, 24, 12), blush, side * 1.25, -0.48, 1.72, [0, 0, 0], [1, 0.62, 0.12]);
  }
  const look = group(face, 0, 0, 1.73);
  const eyes = [-0.72, 0.72].map(x => add(look, new T.SphereGeometry(0.36, 28, 18), glow, x, 0.12, 0, [0, 0, 0], [1, 1.3, 0.12]));
  add(look, new T.TorusGeometry(0.27, 0.065, 10, 28, Math.PI), glow, 0, -0.33, 0, [0, 0, Math.PI], [1, 1, 0.5]);
  add(face, new T.CylinderGeometry(0.09, 0.12, 0.75, 16), ink, 0, 1.95, 0);
  add(face, new T.SphereGeometry(0.34, 28, 20), yellow, 0, 2.45, 0);
  scene.add(robot);

  // Idle life: breathes, waves, blinks and watches the pointer. A tap makes it hop.
  const eye = { x: 0, y: 0 }, goal = { x: 0, y: 0 };
  let hop = 1;
  function pose(dt) {
    const k = 1 - Math.exp(-dt * 6), breath = Math.sin(t * 2.2);
    eye.x += (goal.x - eye.x) * k; eye.y += (goal.y - eye.y) * k;
    look.position.set(eye.x * 0.22, eye.y * 0.14, 1.73);
    face.rotation.set(-eye.y * 0.16, eye.x * 0.3, Math.sin(t * 1.1) * 0.05);
    top.position.y = breath * 0.05;
    rest.rotation.z = -0.42 + breath * 0.05;
    wave.rotation.z = 2.35 + Math.sin(t * 6) * 0.24 * Math.max(0, Math.sin(t * 0.9));
    const blink = t % 3.6; for (const e of eyes) e.scale.y = blink > 3.42 ? 0.14 : 1.3;
    hop = Math.min(1, hop + dt * 1.7);
    robot.position.y = Math.sin(hop * Math.PI) * 0.45;
    const squash = hop < 1 ? Math.sin(hop * Math.PI * 2) * 0.05 : 0;
    robot.scale.set(1 - squash, 1 + squash, 1 - squash);
  }
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: 0x7a1600, opacity: 0.38 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.76; floor.receiveShadow = true; scene.add(floor);

  const wire = new T.MeshBasicMaterial({ color: 0x17235a, wireframe: true });
  let split = 0.42, yaw = -0.3, tilt = 0.12, goalYaw = yaw, goalTilt = tilt, w = 1, h = 1, raf = 0, visible = false, touched = false, t = 0;

  function draw() {
    robot.rotation.y = yaw;
    const dist = camera.aspect > 1.25 ? 20.5 : 21 / Math.max(camera.aspect, 0.8);
    camera.position.set(0, 1.1 + Math.sin(tilt) * dist, Math.cos(tilt) * dist);
    camera.lookAt(0.2, 1.1, 0);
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
    if (!touched) goalYaw = -0.3 + Math.sin(t * 0.5) * 0.25;
    const k = 1 - Math.exp(-dt * 9);
    yaw += (goalYaw - yaw) * k; tilt += (goalTilt - tilt) * k;
    pose(dt);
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
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => {
    if (n === 'pointerup' && grab && hop === 1 && Math.hypot(e.clientX - grab[0], e.clientY - grab[1]) < 6) hop = 0;
    grab = null;
  });
  addEventListener('pointermove', e => {
    if (!visible) return;
    const r = canvas.getBoundingClientRect(), clamp = v => Math.min(1, Math.max(-1, v));
    goal.x = clamp((e.clientX - r.left - r.width / 2) / r.width * 1.6); goal.y = clamp((r.top + r.height * 0.4 - e.clientY) / r.height * 1.6);
  });
  canvas.addEventListener('keydown', e => {
    const d = { ArrowLeft: -0.2, ArrowRight: 0.2 }[e.key]; if (!d) return;
    e.preventDefault(); touched = true; goalYaw += d; refresh();
  });
  return {
    split(v) { split = v; if (reduced) draw(); },
    paint(hex) { body.color.set(hex); if (reduced) draw(); }
  };
}
