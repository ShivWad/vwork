// The helmet from media/helmet. Left of the line: the mesh. Right of it: the finished surface.
import * as T from './vendor/three.js';

const FILES = new URL('../media/helmet/', import.meta.url).href;

export async function startModel({ canvas, reduced }) {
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

  const [glb, bodyColor, bodyNormal, bodyRough, glassColor, glassRough] = await Promise.all([
    new T.GLTFLoader().loadAsync(FILES + 'helmet.glb'),
    ...['body-color', 'body-normal', 'body-rough-metal', 'glass-color', 'glass-rough'].map(n => new T.TextureLoader().loadAsync(`${FILES}${n}.webp`))
  ]);
  bodyColor.colorSpace = glassColor.colorSpace = T.SRGBColorSpace;
  for (const t of [bodyColor, bodyNormal, bodyRough]) t.anisotropy = 8;

  // Repainting only touches painted areas: bare, worn metal keeps its own colour.
  const paint = { uPaint: { value: new T.Color(0xffffff) }, uMix: { value: 0 } };
  const body = new T.MeshStandardMaterial({ map: bodyColor, normalMap: bodyNormal, roughnessMap: bodyRough, metalnessMap: bodyRough, roughness: 1, metalness: 1 });
  body.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, paint);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uPaint; uniform float uMix;')
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        float light = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
        vec3 coat = uPaint * mix(.45, 1.05, smoothstep(.0, .3, light));
        diffuseColor.rgb = mix(diffuseColor.rgb, coat, uMix * (1. - smoothstep(.25, .7, metalnessFactor)));`);
  };
  const glass = new T.MeshPhysicalMaterial({ map: glassColor, roughnessMap: glassRough, roughness: 1, clearcoat: 1, clearcoatRoughness: 0.08 });
  const helmet = glb.scene;
  helmet.traverse(m => { if (m.isMesh) { m.material = m.name === 'Glass' ? glass : body; m.castShadow = m.receiveShadow = true; } });
  helmet.scale.setScalar(7.6); // the file is one unit tall, centred
  helmet.position.y = 1.04;
  scene.add(helmet);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: 0x7a1600, opacity: 0.38 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.76; floor.receiveShadow = true; scene.add(floor);

  const wire = new T.MeshBasicMaterial({ color: 0x17235a, wireframe: true });
  let split = 0.42, yaw = -0.55, tilt = 0.12, goalYaw = yaw, goalTilt = tilt, w = 1, h = 1, raf = 0, visible = false, touched = false, t = 0;

  function draw() {
    helmet.rotation.y = yaw;
    const dist = camera.aspect > 1.25 ? 20.5 : 21 / Math.max(camera.aspect, 0.8);
    camera.position.set(0, 0.8 + Math.sin(tilt) * dist, Math.cos(tilt) * dist);
    camera.lookAt(0.2, 0.8, 0);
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
    if (!touched) goalYaw = -0.55 + Math.sin(t * 0.5) * 0.28;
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
    paint(hex) { paint.uMix.value = hex ? 1 : 0; if (hex) paint.uPaint.value.set(hex); if (reduced) draw(); }
  };
}
