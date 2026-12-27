import * as THREE from 'three';
import { C, Kit, lit } from './kit.js';
import { buildings, plots, parks } from './buildings.js';

const PITCH = 14, HALF = 2 * PITCH + 7, STRIP = 7.6, { lerp, clamp } = THREE.MathUtils;
const at = (id) => { const [i, j] = plots[id]; return [(i - 2) * PITCH, (j - 2) * PITCH]; };
const back = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; // llega con un pequeño rebote

// Los tres momentos del día: cielo, luz, mar, farolas y ventanas
const LIGHT = {
  dia: { top: '#5fa9ff', low: '#dcefff', sky: '#ffffff', ground: '#a9b8f0', hemi: 1.9, sun: '#fff0cf', power: 2.7, at: [38, 60, 46], sea: '#3d95ee', lamp: 0, pane: 0, stars: 0 },
  tarde: { top: '#4a4fb8', low: '#f28d6e', sky: '#ffd6cc', ground: '#6f66bd', hemi: 1.25, sun: '#ff9650', power: 3.6, at: [74, 26, 26], sea: '#7a62b8', lamp: 0.65, pane: 0.55, stars: 0.12 },
  noche: { top: '#060a2a', low: '#2b3a8c', sky: '#b4c0ff', ground: '#2c3579', hemi: 1.75, sun: '#b9c8ff', power: 1.3, at: [-46, 60, 40], sea: '#15276f', lamp: 1, pane: 1.25, stars: 1 },
};

export function createCity(canvas, projects, { still = false, onHover, onPick, onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#dcefff', 200, 480);
  const cam = new THREE.PerspectiveCamera(42, 1, 1, 1400);
  const hemi = new THREE.HemisphereLight(); scene.add(hemi);
  const sun = new THREE.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.08; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 1, far: 210 }); scene.add(sun);

  const loops = [];
  const world = new Kit();
  // Suelo, calles, paseo y mar
  // Base cuadrada: paseo y vías miden lo mismo, y el mar rodea por igual los dos frentes.
  world.box(HALF * 2 + STRIP, 3, HALF * 2, C.green, STRIP / 2, -3, 0).box(HALF * 2 + STRIP, 3.25, STRIP, C.cream, STRIP / 2, -3, HALF + STRIP / 2);
  for (let i = -1.5; i <= 1.5; i++) {
    world.box(4, 0.08, HALF * 2, C.slate, i * PITCH, 0, 0).box(HALF * 2, 0.085, 4, C.slate, 0, 0, i * PITCH);
    for (let s = -5; s <= 5; s++) if (Math.abs(((s * 6.4) / PITCH + 1.5) % 1) > 0.17 && Math.abs(((s * 6.4) / PITCH + 1.5) % 1) < 0.83) world.box(0.18, 0.1, 1.8, C.white, i * PITCH, 0, s * 6.4).box(1.8, 0.1, 0.18, C.white, s * 6.4, 0, i * PITCH);
  }
  world.box(4, 0.08, HALF * 2, C.steel, HALF + 3, 0, 0);
  for (let s = 0; s < 44; s++) world.box(2.6, 0.14, 0.5, C.brown, HALF + 3, 0, -HALF + 0.9 + s * 1.6);
  for (const x of [-0.8, 0.8]) world.box(0.18, 0.3, HALF * 2, C.ink, HALF + 3 + x, 0, 0);
  // Las olas del paseo, como guiño a la Explanada
  const L = HALF * 2 + STRIP;
  for (let r = 0; r < 4; r++) {
    const top = [], bot = [];
    for (let i = 0; i <= 150; i++) { const x = -L / 2 + (i / 150) * L, y = Math.sin((x / 5) * Math.PI) * 0.55; top.push([x, y + 0.42]); bot.unshift([x, y - 0.42]); }
    const s = new THREE.Shape([...top, ...bot].map(([a, b]) => new THREE.Vector2(a, b)));
    world.geo(new THREE.ShapeGeometry(s), [C.ink, C.pink, C.ink, C.coral][r], STRIP / 2, 0.3, HALF + 1.15 + r * 1.55, -Math.PI / 2);
  }
  for (let i = 0; i < 9; i++) {
    const x = -HALF + 3 + i * 8.4, z = HALF + 6.7;
    world.cyl(0.18, 0.28, 4.4, C.brown, x, 0.2, z, 8);
    for (let a = 0; a < 7; a++) { const g = new THREE.ConeGeometry(0.42, 2.7, 5); g.scale(1, 1, 0.3); g.rotateZ(-1.9); g.translate(1.2, 0, 0); g.rotateY((a * Math.PI * 2) / 7); world.geo(g, C.leaf, x, 4.6, z); }
  }
  for (let i = 0; i < 26; i++) { const e = i % 2 ? -HALF + 0.6 : -HALF - 0.1 + 0.9; const u = -HALF + 2 + i * 2.7; if (i % 5 !== 2) (i % 2 ? world.cyl(0.14, 0.18, 1, C.brown, e, 0, u, 6).ball(0.9, C.leaf, e, 1.6, u, 1.2) : world.cyl(0.14, 0.18, 1, C.brown, u, 0, e, 6).ball(0.9, C.leaf, u, 1.6, e, 1.2)); }
  for (let i = 0; i < 8; i++) world.cyl(0.14, 0.18, 1, C.brown, HALF + 6.5, 0, -HALF + 4 + i * 8.8, 6).ball(0.9, C.leaf, HALF + 6.5, 1.6, -HALF + 4 + i * 8.8, 1.2);
  world.finish(); world.group.children[0].castShadow = true; scene.add(world.group);
  const extra = (x, y, z, build, tick) => { const k = new Kit(); build(k); k.finish(); k.group.position.set(x, y, z); scene.add(k.group); if (tick) loops.push((t) => tick(k.group, t)); loops.push(...k.ticks); return k.group; };
  for (const [x, z, c, p] of [[-22, HALF + 11.4, C.coral, 0], [16, HALF + 11.6, C.canary, 2], [HALF + 11.4, -20, C.pink, 4], [HALF + 11.6, 14, C.white, 1]])
    extra(x, -1.2, z, (k) => k.shape([[-2.2, 1], [2.6, 1], [1.8, 0], [-1.8, 0]], 1.5, C.white, 0, 0, -0.75).cyl(0.08, 0.08, 4.6, C.ink, 0, 1, 0, 6).shape([[0.2, 0], [2, 0], [0.2, 3.6]], 0.08, c, 0, 1.5, 0).shape([[-0.2, 0], [-1.6, 0], [-0.2, 2.8]], 0.08, C.white, 0, 1.5, 0), (g, t) => { g.position.y = -1.2 + Math.sin(t * 1.3 + p) * 0.18; g.rotation.z = Math.sin(t + p) * 0.06; if (z > HALF) g.position.x = x + Math.sin(t * 0.12 + p) * 4; else g.position.z = z + Math.sin(t * 0.12 + p) * 4; });
  const colors = [C.coral, C.white, C.canary, C.pink, C.blue, C.white, C.coral, C.green];
  colors.forEach((c, i) => {
    const lane = [-1.5, -0.5, 0.5, 1.5][i % 4] * PITCH, dir = i < 4 ? 1 : -1, alongX = i % 2 === 0;
    extra(0, 0.1, 0, (k) => k.box(2.2, 0.6, 1.1, c, 0, 0.25, 0).box(1.2, 0.5, 0.95, C.night, -0.1, 0.85, 0).box(1, 0.1, 0.9, c, -0.1, 1.33, 0).box(0.4, 0.4, 1.2, C.night, 0.7, 0.05, 0).box(0.4, 0.4, 1.2, C.night, -0.7, 0.05, 0), (g, t) => {
      const u = ((t * (3.4 + (i % 3)) + i * 23) % (HALF * 2)) - HALF, p = u * dir;
      if (alongX) { g.position.set(p, 0.1, lane + dir); g.rotation.y = dir > 0 ? 0 : Math.PI; } else { g.position.set(lane - dir, 0.1, p); g.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
    });
  });
  const train = extra(HALF + 3, 0.3, 0, (k) => { for (let i = 0; i < 4; i++) k.box(2, 2, 5.6, C.white, 0, 0.3, i * 6 - 9).box(2.06, 0.6, 4.8, C.ink, 0, 1.3, i * 6 - 9).box(2.06, 0.3, 5.6, C.pink, 0, 0.6, i * 6 - 9); }, (g, t) => {
    const u = (t * 0.075) % 1, m = HALF - 12.2; const e = u < 0.4 ? 1 - (1 - u / 0.4) ** 2 : u > 0.6 ? 1 + ((u - 0.6) / 0.4) ** 2 : 1; g.position.z = -m + e * m; g.visible = true;
    const edge = Math.min(u, 1 - u) * 14; g.scale.setScalar(Math.max(0.001, Math.min(1, edge)));
  });
  extra(-12, 24, -20, (k) => { k.ball(3.4, C.coral, 0, 0, 0, 1.12); for (let i = 0; i < 6; i++) k.geo(new THREE.TorusGeometry(3.42, 0.16, 6, 40), C.canary, 0, 0, 0, 0, (i * Math.PI) / 6); k.cyl(1.4, 0.7, 1.2, C.canary, 0, -4.5, 0).box(1.5, 1.1, 1.5, C.brown, 0, -6.6, 0); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) k.box(0.07, 1.4, 0.07, C.ink, a * 0.65, -5.6, b * 0.65); }, (g, t) => { g.position.set(-14 + Math.sin(t * 0.09) * 9, 25 + Math.sin(t * 0.5) * 0.8, -24 + Math.cos(t * 0.07) * 5); });

  for (const [build, [i, j]] of parks) extra((i - 2) * PITCH, 0, (j - 2) * PITCH, build);
  const items = projects.map((p) => {
    const [x, z] = at(p.id), k = new Kit();
    k.box(10, 0.3, 10, C.pale); buildings[p.id](k); k.finish(); k.group.position.set(x, 0, z); scene.add(k.group);
    const b = new THREE.Box3().setFromObject(k.group);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(10, b.max.y, 10)); hit.position.set(x, b.max.y / 2, z); hit.updateMatrixWorld(); hit.userData.id = p.id;
    return { ...p, k, hit, x, z, top: b.max.y, grown: 0, lift: 0 };
  });
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));


  // Cielo y estrellas
  const skyU = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 top, low; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(0.0, .55, h)), 1.); \n#include <colorspace_fragment>\n }' }));
  scene.add(dome);
  const sp = []; for (let i = 0; i < 500; i++) { const a = i * 2.399, y = 0.06 + 0.94 * ((i * 0.618) % 1), r = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * r * 850, y * 850, Math.sin(a) * r * 850); }
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)), new THREE.PointsMaterial({ color: '#fff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(stars);

  // Mar con oleaje de facetas
  const wave = { value: 0 };
  const seaMat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.38, metalness: 0.05 });
  seaMat.onBeforeCompile = (s) => { s.uniforms.uT = wave; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; transformed.y += sin(position.x*.21+uT*.9)*.34 + sin(position.z*.27-uT*.7+position.x*.09)*.34;'); };
  const sg = new THREE.PlaneGeometry(1300, 1300, 170, 170); sg.rotateX(-Math.PI / 2);
  const sea = new THREE.Mesh(sg, seaMat); sea.position.y = -1.7; sea.receiveShadow = true; scene.add(sea);

  // Farolas en los cruces: de noche dejan un charco de luz
  const pools = new THREE.MeshBasicMaterial({ color: '#ffc870', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(0.4, '#777'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); pools.map = new THREE.CanvasTexture(c); }
  const bulb = new THREE.MeshStandardMaterial({ color: '#fff6df', emissive: '#ffd48a', emissiveIntensity: 0 }), post = new THREE.MeshStandardMaterial({ color: '#1b2590' });
  const n = 16, posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.13, 3.4, 8), post, n), bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.36, 14, 10), bulb, n), pg = new THREE.PlaneGeometry(13, 13); pg.rotateX(-Math.PI / 2);
  const glows = new THREE.InstancedMesh(pg, pools, n), m4 = new THREE.Matrix4(); posts.castShadow = true;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (i - 1.5) * PITCH + 2.25, z = (j - 1.5) * PITCH + 2.25, q = i * 4 + j; posts.setMatrixAt(q, m4.makeTranslation(x, 1.7, z)); bulbs.setMatrixAt(q, m4.makeTranslation(x, 3.6, z)); glows.setMatrixAt(q, m4.makeTranslation(x, 0.42, z)); }
  glows.renderOrder = 2; scene.add(posts, bulbs, glows);

  // Luz: mezcla suave entre los tres momentos
  const now = {}, col = (v) => new THREE.Color(v); let goal = LIGHT.dia;
  for (const [k, v] of Object.entries(goal)) now[k] = typeof v === 'string' ? col(v) : Array.isArray(v) ? [...v] : v;
  function shine(k) {
    for (const [key, v] of Object.entries(goal)) typeof v === 'string' ? now[key].lerp(col(v), k) : Array.isArray(v) ? v.forEach((x, i) => (now[key][i] = lerp(now[key][i], x, k))) : (now[key] = lerp(now[key], v, k));
    skyU.top.value.copy(now.top); skyU.low.value.copy(now.low); scene.fog.color.copy(now.low); hemi.color.copy(now.sky); hemi.groundColor.copy(now.ground); hemi.intensity = now.hemi;
    sun.color.copy(now.sun); sun.intensity = now.power; sun.position.set(...now.at); seaMat.color.copy(now.sea); lit.emissiveIntensity = now.pane; bulb.emissiveIntensity = now.lamp * 1.4; pools.opacity = now.lamp * 0.5; stars.material.opacity = now.stars;
  }
  shine(1);


  // Cámara
  const HOME = { az: Math.PI / 4 - 0.3, pol: 1.0 }, MID = new THREE.Vector3(STRIP / 2, 0, STRIP / 2);
  const now3 = { x: MID.x, y: 0, z: MID.z, d: 150, sx: 0, sy: 0, az: HOME.az, pol: HOME.pol }, want = { ...now3 };
  let W = 1, H = 1, homeD = 150, gap = { top: 0, right: 0, bottom: 0, left: 0 }, touched = false, swing = 0, sway = 0, first = true;
  const v3 = new THREE.Vector3();
  function place(s = now3, extra = swing + sway) {
    cam.position.setFromSphericalCoords(s.d, s.pol, s.az + extra).add(v3.set(s.x, s.y, s.z)); cam.lookAt(s.x, s.y, s.z);
    cam.setViewOffset(W, H, s.sx, s.sy, W, H); cam.updateMatrixWorld();
  }
  // La isla entera, con el globo, encajada en el hueco que dejan el texto y los mandos
  const A = -HALF, B = HALF + STRIP, edge = [[A, 0, A], [A, 14, A], [B, 0, A], [B, 12, A], [A, 0, B], [A, 9, B], [B, -3, B], [-14, 31, -24]].map((p) => new THREE.Vector3(...p));
  function box(d, off) {
    place({ x: MID.x, y: 0, z: MID.z, d, pol: HOME.pol, az: HOME.az, sx: 0, sy: 0 }, off); const r = [1e9, 1e9, -1e9, -1e9];
    for (const p of edge) { v3.copy(p).project(cam); const x = ((v3.x + 1) / 2) * W, y = ((1 - v3.y) / 2) * H; r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); }
    return r;
  }
  function fit() {
    const w = W - gap.left - gap.right, h = H - gap.top - gap.bottom; let lo = 60, hi = 700;
    for (let n = 0; n < 16; n++) { const d = (lo + hi) / 2, r = box(d, 0); r[2] - r[0] > w || r[3] - r[1] > h ? (lo = d) : (hi = d); }
    const r = box(hi, 0); homeD = hi; scene.fog.near = hi * 1.25; scene.fog.far = hi * 1.25 + 330;
    return { sx: (r[0] + r[2]) / 2 - (gap.left + W - gap.right) / 2, sy: (r[1] + r[3]) / 2 - (gap.top + H - gap.bottom) / 2 };
  }
  function resize() {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = W < H ? 50 : 36; cam.updateProjectionMatrix(); aim();
  }
  // Coloca la cámara: en casa si no hay edificio elegido, o delante del que lo esté
  function aim(reset = false) {
    const old = homeD, s = fit(), i = byId[selected];
    if (i) {
      const w = W - gap.left - gap.right, h = H - gap.top - gap.bottom, t = Math.tan((cam.fov * Math.PI) / 360);
      const need = Math.max((i.top + 7) / (2 * t * (h / H)), 15 / (2 * t * (w / H)));
      Object.assign(want, { x: i.x, y: i.top * 0.46, z: i.z, d: need + 6, pol: 1.17, az: near(Math.PI / 4 - 0.2), sx: (gap.right - gap.left) / 2, sy: (gap.bottom - gap.top) / 2 });
    } else if (reset || first || !touched) Object.assign(want, { x: MID.x, y: 0, z: MID.z, d: homeD, pol: HOME.pol, az: near(HOME.az), ...s });
    else Object.assign(want, { d: (want.d * homeD) / old, ...s });
    if (first) { Object.assign(now3, want); first = false; } dirty = true;
  }
  const near = (a) => { const d = a - now3.az; return now3.az + Math.atan2(Math.sin(d), Math.cos(d)); }; // por el lado más corto

  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  function pick(e) {
    const r = canvas.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam); return ray.intersectObjects(items.filter((i) => i.grown > 0.6).map((i) => i.hit))[0]?.object.userData.id ?? null;
  }
  let hover = null, down = null; const pts = new Map();
  const setHover = (id) => { if (id === hover) return; hover = id; canvas.style.cursor = id ? 'pointer' : 'grab'; onHover?.(id && byId[id]); dirty = true; };
  const hold = () => { if (!touched) { want.az = now3.az += swing + sway; swing = sway = 0; touched = true; } dirty = true; };
  function pan(dx, dy) {
    const s = (2 * Math.tan((cam.fov * Math.PI) / 360) * now3.d) / H, a = now3.az, up = (dy * s) / Math.cos(now3.pol);
    want.x = clamp(want.x - Math.cos(a) * dx * s - Math.sin(a) * up, A, B); want.z = clamp(want.z + Math.sin(a) * dx * s - Math.cos(a) * up, A, B);
  }
  // Un dedo (o el ratón) gira; dos dedos acercan y desplazan, igual que el botón derecho o Mayús.
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, e); down = { x: e.clientX, y: e.clientY, moved: pts.size > 1 }; });
  canvas.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return setHover(pick(e));
    const last = pts.get(e.pointerId), other = [...pts.values()].find((p) => p.pointerId !== e.pointerId);
    const dx = e.clientX - last.clientX, dy = e.clientY - last.clientY;
    if (other) { pts.set(e.pointerId, e); hold(); const far = (p) => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY); api.zoom(far(e) / (far(last) || 1)); return pan(dx / 2, dy / 2); }
    if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) return;
    pts.set(e.pointerId, e); if (!down.moved) { down.moved = true; canvas.setPointerCapture(e.pointerId); setHover(null); } hold();
    if (e.shiftKey || e.buttons === 2) return pan(dx, dy);
    want.az -= (dx / Math.min(W, 900)) * 3.4; want.pol = clamp(want.pol - (dy / H) * 2, 0.3, 1.47);
  });
  const up = (e) => { const click = pts.has(e.pointerId) && down && !down.moved && e.type === 'pointerup' && e.button === 0; pts.delete(e.pointerId); if (click) onPick(pick(e)); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', () => { setHover(null); });
  canvas.addEventListener('wheel', (e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); api.zoom(Math.exp(-e.deltaY * 0.01)); } }, { passive: false });

  let dirty = true, selected = null, day = 0, last = 0, clock = 0, seen = true, ratio = Math.min(devicePixelRatio, 2), slow = 0, count = 0;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; dirty = true; }).observe(canvas);
  const damp = (a, b, k, dt) => a + (b - a) * (still ? 1 : 1 - Math.exp(-k * dt));
  // Si el aparato no llega, se dibuja con menos resolución en vez de ir a tirones.
  function pace(ms) {
    if (ms > 200 || ratio <= 1) return; slow += ms; if (++count < 50) return;
    if (slow / count > 27) { ratio = Math.max(1, ratio - 0.35); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); } slow = count = 0;
  }
  function frame(ms) {
    requestAnimationFrame(frame); const gone = ms - last, dt = Math.min(0.05, gone / 1000); last = ms; if (!seen) return;
    onFrame?.(dt); if (still && !dirty) return; if (!still) { clock += dt; pace(gone); }
    const t = still ? 2.2 : clock; wave.value = t;
    for (const l of loops) l(t);
    for (const i of items) {
      const on = day >= i.at ? 1 : 0; i.grown = still ? on : on ? Math.min(1, i.grown + dt / 0.85) : Math.max(0, i.grown - dt / 0.3);
      const g = i.k.group; g.visible = i.grown > 0; if (!g.visible) continue;
      const e = i.grown < 1 ? Math.max(0.001, back(i.grown)) : 1; i.lift = damp(i.lift, hover === i.id || selected === i.id ? 1 : 0, 12, dt);
      const w = Math.min(1, i.grown * 2.4); g.scale.set(w * (1 + i.lift * 0.04), e * (1 + i.lift * 0.04), w * (1 + i.lift * 0.04)); g.position.y = i.lift * 0.5;
      for (const f of i.k.ticks) f(t, dt);
    }
    // Mientras nadie la toca, la ciudad se mece despacio para que se note el volumen.
    sway = damp(sway, touched || selected || still ? 0 : Math.sin(clock * 0.16) * 0.22, 2, dt);
    const drag = pts.size > 0; for (const k in want) now3[k] = damp(now3[k], want[k], drag ? 22 : k === 'az' || k === 'pol' ? 6 : 4.5, dt);
    shine(still ? 1 : 1 - Math.exp(-3.2 * dt)); place(); renderer.render(scene, cam); dirty = false;
  }
  const api = {
    setDay(d) { day = d; dirty = true; },
    light(name) { goal = LIGHT[name]; dirty = true; },
    zoom(f) { want.d = clamp(want.d / f, 22, homeD * 1.25); touched ||= !still; dirty = true; },
    room(g) { gap = g; aim(); },
    swing(a) { swing = touched ? 0 : a; dirty = true; },
    focus(id, g) { selected = id; want.az = now3.az += swing + sway; swing = sway = 0; gap = g; aim(); },
    home(g) { selected = null; touched = false; gap = g; aim(true); },
    project(i) { v3.set(i.x, i.top + 1.2, i.z).project(cam); return [((v3.x + 1) / 2) * W, ((1 - v3.y) / 2) * H]; },
    info: () => ({ ...renderer.info.render, ratio, ...now3, homeD }),
  };
  new ResizeObserver(resize).observe(canvas); resize(); place(); requestAnimationFrame(frame);
  return api;
}
