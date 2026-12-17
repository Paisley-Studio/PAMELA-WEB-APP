// The hero's 3D figure (Topview's particle sculpture, re-themed for Pamela): thousands of particles
// that reshape into a symbol of her work every few seconds (a heart, a globe, a microphone, an open
// book, a star, a sound wave), turn slowly, breathe and lean toward the pointer. Renders only while
// visible, adapts detail to the device and is scaled to stay inside its frame.
import * as THREE from 'three';

const small = () => matchMedia('(max-width: 760px)').matches;
export const COUNT = small() ? 2000 : 4200;
const rand = (a = 1) => (Math.random() - 0.5) * 2 * a;
function fill(fn) { const a = new Float32Array(COUNT * 3); for (let i = 0; i < COUNT; i++) a.set(fn(i), i * 3); return a; }

const shapes = {
  sphere() {
    return fill((i) => {
      const y = 1 - (i / (COUNT - 1)) * 2; const r = Math.sqrt(1 - y * y); const t = i * 2.399963; const s = 2.1 + rand(0.04);
      return [Math.cos(t) * r * s, y * s, Math.sin(t) * r * s];
    });
  },
  heart() { // Lead with a heart
    return fill(() => {
      const t = Math.random() * Math.PI * 2; const k = Math.cbrt(Math.random());
      const x = 16 * Math.sin(t) ** 3;
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      return [x * 0.125 * k, (y * 0.125 + 0.3) * k, rand(0.55) * (1 - k * 0.5)];
    });
  },
  globe() { // a global voice: meridians and parallels
    return fill((i) => {
      const R = 2.05;
      if (i % 3 === 0) { const y = 1 - (i / (COUNT - 1)) * 2; const r = Math.sqrt(1 - y * y); const t = i * 2.399963; return [Math.cos(t) * r * R, y * R, Math.sin(t) * r * R].map((v) => v * 0.98); }
      if (i % 3 === 1) { const lon = (Math.floor(Math.random() * 8) / 8) * Math.PI; const a = Math.random() * Math.PI * 2; return [Math.cos(a) * Math.cos(lon) * R, Math.sin(a) * R, Math.cos(a) * Math.sin(lon) * R]; }
      const lat = (Math.floor(Math.random() * 7) - 3) / 3.6 * (Math.PI / 2); const a = Math.random() * Math.PI * 2; const r = Math.cos(lat) * R;
      return [Math.cos(a) * r, Math.sin(lat) * R, Math.sin(a) * r];
    });
  },
  mic() { // keynote microphone: grille head, collar, handle
    return fill(() => {
      const p = Math.random();
      if (p < 0.5) { // head
        const u = Math.random() * 2 - 1; const th = Math.random() * Math.PI * 2; const q = Math.sqrt(1 - u * u); const r = 0.95;
        const grid = Math.random() < 0.35 ? Math.round(th / (Math.PI / 8)) * (Math.PI / 8) : th;
        return [q * Math.cos(grid) * r, 1.15 + u * r * 1.05, q * Math.sin(grid) * r];
      }
      if (p < 0.62) { const a = Math.random() * Math.PI * 2; const y = rand(0.12); return [Math.cos(a) * 0.72, 0.08 + y, Math.sin(a) * 0.72]; } // collar
      const t = Math.random(); const a = Math.random() * Math.PI * 2; const r = 0.5 - t * 0.2; // tapering handle
      return [Math.cos(a) * r, -0.05 - t * 2.1, Math.sin(a) * r];
    });
  },
  book() { // Scripting With Faith: an open book with curved pages
    return fill((i) => {
      const side = i % 2 ? 1 : -1; const u = Math.random(); const v = rand(1.35);
      const x = side * (0.08 + u * 2.0);
      const lift = Math.sin(u * Math.PI * 0.9) * 0.55 + (Math.random() < 0.25 ? Math.random() * 0.12 : 0);
      if (Math.random() < 0.06) return [rand(0.06), v, -0.05]; // spine
      return [x, v, lift - u * 0.25];
    });
  },
  star() { // executive presence
    return fill(() => {
      const th = Math.random() * Math.PI * 2; const seg = Math.PI / 5;
      const k = (th % (seg * 2)) / seg; const edge = k < 1 ? 2.25 - k * 1.35 : 0.9 + (k - 1) * 1.35;
      const r = edge * Math.sqrt(Math.random());
      return [Math.cos(th - Math.PI / 2) * r, -Math.sin(th - Math.PI / 2) * r, rand(0.32) * (1 - r / 2.6)];
    });
  },
  wave() { // media: TV, radio and podcasts, a sound wave wrapped into a ring
    return fill((i) => {
      const u = i / COUNT; const a = u * Math.PI * 2; const bar = Math.floor(u * 64);
      const h = (0.25 + Math.abs(Math.sin(bar * 1.7) * Math.cos(bar * 0.6))) * 1.2;
      const r = 2.1;
      return [Math.cos(a) * r + rand(0.02), rand(h), Math.sin(a) * r + rand(0.02)];
    });
  },
};

/** The order the figure cycles through, with what each shape stands for. */
export const STAGES = [
  { shape: 'heart', label: 'Heart-centred leadership' },
  { shape: 'mic', label: 'Keynote speaking' },
  { shape: 'globe', label: 'A global voice · 5+ countries' },
  { shape: 'star', label: 'Executive presence' },
  { shape: 'wave', label: 'TV, radio & podcasts' },
  { shape: 'book', label: 'Scripting With Faith' },
];
const PALETTE = {
  light: { a: '#1E4DB1', b: '#053E91', ring: '#C9A86A', ringOpacity: 0.75 },
  dark: { a: '#9DB7F5', b: '#5D83E0', ring: '#C9A86A', ringOpacity: 0.6 },
};
const theme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

export function createScene(container, { interval = 5000, onStage } = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return null; }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.5 : 2));
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const cache = {};
  const shape = (name) => (cache[name] ||= shapes[name]());
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(shape('sphere').slice(), 3));
  geometry.setAttribute('target', new THREE.BufferAttribute(shape('sphere').slice(), 3));
  const seeds = new Float32Array(COUNT); for (let i = 0; i < COUNT; i++) seeds[i] = Math.random();
  geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));

  const colors = PALETTE[theme()];
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.NormalBlending,
    uniforms: { uTime: { value: 0 }, uMix: { value: 1 }, uScale: { value: 1 }, uA: { value: new THREE.Color(colors.a) }, uB: { value: new THREE.Color(colors.b) } },
    vertexShader: /* glsl */`
      attribute vec3 target; attribute float seed;
      uniform float uTime, uMix, uScale;
      varying float vSeed;
      void main() {
        float m = smoothstep(0.0, 1.0, clamp(uMix * 1.35 - seed * 0.35, 0.0, 1.0));
        vec3 p = mix(position, target, m);
        vec3 dir = normalize(p + 0.001);
        p += dir * sin(m * 3.14159) * (0.3 + seed * 0.6);
        p += dir * sin(uTime * 1.6 + seed * 6.2831) * 0.035;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uScale * (2.0 + seed * 2.6) * (9.0 / -mv.z);
        vSeed = seed;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uA, uB; varying float vSeed;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = 1.0 - smoothstep(0.0, 0.5, d);
        vec3 c = mix(uB, uA, vSeed);
        gl_FragColor = vec4(c, a * (0.72 + 0.28 * vSeed));
      }`,
  });
  const group = new THREE.Group();
  group.add(new THREE.Points(geometry, material));

  const ringMat = new THREE.LineBasicMaterial({ color: new THREE.Color(colors.ring), transparent: true, opacity: colors.ringOpacity });
  const rings = [3.1, 3.7, 4.4].map((r, i) => {
    const pts = []; for (let k = 0; k <= 128; k++) { const a = (k / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
    const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), ringMat);
    ring.rotation.set(1.15 + i * 0.22, i * 0.5, 0.2 * i);
    ring.userData.speed = (0.08 + i * 0.05) * (i % 2 ? -1 : 1);
    group.add(ring);
    return ring;
  });
  scene.add(group);

  const onTheme = () => {
    const c = PALETTE[theme()];
    material.uniforms.uA.value.set(c.a); material.uniforms.uB.value.set(c.b);
    ringMat.color.set(c.ring); ringMat.opacity = c.ringOpacity;
    if (reduced) draw(0);
  };
  window.addEventListener('themechange', onTheme);

  const pointer = { x: 0, y: 0 };
  const onPointer = (e) => {
    if (e.pointerType === 'touch') return;
    const r = container.getBoundingClientRect();
    pointer.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    pointer.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
  };
  const onLeave = () => { pointer.x = 0; pointer.y = 0; };
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('pointerleave', onLeave);

  function resize() {
    const w = container.clientWidth; const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    material.uniforms.uScale.value = renderer.getPixelRatio() * Math.min(1.25, Math.max(0.75, Math.min(w, h) / 520));
    group.scale.setScalar(Math.min(1, w / h) * 0.74);
    draw(0);
  }
  const resizer = new ResizeObserver(resize);
  resizer.observe(container);

  let index = -1;
  function setStage(i) {
    const nextI = ((i % STAGES.length) + STAGES.length) % STAGES.length;
    if (nextI === index) return;
    const pos = geometry.attributes.position; const tgt = geometry.attributes.target;
    const m = Math.min(1, material.uniforms.uMix.value);
    for (let k = 0; k < pos.array.length; k++) pos.array[k] += (tgt.array[k] - pos.array[k]) * m;
    tgt.array.set(shape(STAGES[nextI].shape));
    pos.needsUpdate = true; tgt.needsUpdate = true;
    material.uniforms.uMix.value = reduced ? 1 : 0;
    index = nextI;
    onStage?.(nextI);
    if (reduced) draw(0);
    restartTimer();
  }

  let timer = 0;
  function restartTimer() { clearTimeout(timer); if (!reduced && visible && !document.hidden) timer = setTimeout(() => setStage(index + 1), interval); }

  function draw(dt) {
    const u = material.uniforms;
    u.uTime.value += dt;
    u.uMix.value = Math.min(1, u.uMix.value + dt * 0.8);
    const spin = u.uTime.value * 0.22;
    group.rotation.y += (spin + pointer.x * 0.45 - group.rotation.y) * 0.05;
    group.rotation.x += (Math.sin(u.uTime.value * 0.4) * 0.12 + pointer.y * 0.25 - group.rotation.x) * 0.05;
    group.position.y = Math.sin(u.uTime.value * 0.9) * 0.08;
    rings.forEach((r) => { r.rotation.z += dt * r.userData.speed; });
    renderer.render(scene, camera);
  }

  let frame = 0; let running = false; let visible = true; let disposed = false; let last = performance.now();
  function loop(t) {
    if (!running) return;
    const dt = Math.min((t - last) / 1000, 0.05); last = t;
    draw(dt);
    frame = requestAnimationFrame(loop);
  }
  function update() {
    const should = !disposed && !reduced && visible && !document.hidden;
    if (should && !running) { running = true; last = performance.now(); frame = requestAnimationFrame(loop); restartTimer(); }
    if (!should && running) { running = false; cancelAnimationFrame(frame); clearTimeout(timer); }
  }
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }, { threshold: 0.05 });
  seen.observe(container);
  document.addEventListener('visibilitychange', update);

  resize();
  setStage(0);
  if (reduced) draw(0); else update();

  return {
    setStage,
    dispose() {
      disposed = true; running = false;
      cancelAnimationFrame(frame); clearTimeout(timer);
      resizer.disconnect(); seen.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('themechange', onTheme);
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
