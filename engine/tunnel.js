// Terowongan & gunung potongan: dipakai ep. 09 (Terowongan), bisa dipakai lagi
// untuk terowongan bawah laut, MRT, dsb.
//
// - PROFIL: 'horse' (tapal kuda: dinding tegak + lengkung) & 'circle' (bor TBM).
//   Terowongan berjalan ke arah -z dari muka potongan z=0.
// - buildMountain(): gunung (heightfield) yang dibelah di z=0; muka potongan
//   bertekstur lapisan batuan + lubang terowongan + tabung dalam + tutup ujung.
// - arcSegment(): segmen cincin (sektor annulus) untuk cincin beton TBM.
// - makeParticles(): partikel debu/semprotan dengan ukuran & alpha per titik.
// - makeBeam(): kerucut sorot lampu (additive).
// Semua fungsi murni dari parameter: aman untuk render frame-per-frame.
import * as THREE from 'three';
import { mesh, mat, rng, clamp } from './kit.js';

export const ROCK = {
  grass: '#7cc35a', topsoil: '#7a4e2e', clay: '#a86a43', sand: '#c49a66', rock: '#94806c', deep: '#7b6f63',
  wall: '#8a7e72', mud: '#4f3a2a', wet: '#5b646b', shot: '#a9aaa6', concrete: '#c3c5c2',
};

// ---------------- profil ----------------
export const HORSE = { w: 1.5, h: 1.3 };          // setengah lebar, tinggi dinding tegak (lengkung r = w)
export const CIRC = { r: 1.7, cy: 1.45 };          // jari-jari & tinggi pusat lingkaran

/** keliling profil (tanpa lantai) sebagai fungsi s ∈ [0,1] dari kaki kiri → puncak → kaki kanan.
 *  return {x, y, nx, ny} dengan n = normal ke luar (ke batuan). */
export function profileAt(kind, s, grow = 0) {
  if (kind === 'circle') {
    const { r, cy } = CIRC; const R = r + grow;
    const a0 = -Math.PI / 2 - Math.acos(clamp(cy / r, -1, 1)) * 0 - 0.9; // dari kiri bawah (dekat lantai)
    const a = Math.PI + 0.62 - s * (Math.PI + 1.24);  // sudut: kiri-bawah → atas → kanan-bawah
    void a0;
    return { x: Math.cos(a) * R, y: cy + Math.sin(a) * R, nx: Math.cos(a), ny: Math.sin(a) };
  }
  const { w, h } = HORSE; const W = w + grow;
  const L1 = h, L2 = Math.PI * w, L = 2 * L1 + L2;
  const d = s * L;
  if (d < L1) return { x: -W, y: d, nx: -1, ny: 0 };
  if (d > L1 + L2) return { x: W, y: h - (d - L1 - L2), nx: 1, ny: 0 };
  const a = Math.PI - ((d - L1) / L2) * Math.PI;
  return { x: Math.cos(a) * W, y: h + Math.sin(a) * W, nx: Math.cos(a), ny: Math.sin(a) };
}
export const profileLength = (kind) => (kind === 'circle' ? (Math.PI + 1.24) * CIRC.r : 2 * HORSE.h + Math.PI * HORSE.w);

/** THREE.Path tertutup profil (untuk lubang). grow = membesar ke luar. scale (di sekitar dasar). */
export function profilePath(kind, { grow = 0, scale = 1, cx = 0, cy0 = 0, bottom = -0.3 } = {}, PathClass = THREE.Path) {
  const p = new PathClass();
  const pts = [];
  if (kind === 'circle') {
    const { r, cy } = CIRC; const R = (r + grow) * scale;
    for (let i = 0; i <= 48; i++) { const a = -Math.PI / 2 + (i / 48) * Math.PI * 2; pts.push([Math.cos(a) * R, cy * scale + Math.sin(a) * R]); }
  } else {
    const { w, h } = HORSE; const W = (w + grow) * scale, H = h * scale;
    const b = bottom * scale;
    pts.push([W, b], [W, H]);
    for (let i = 1; i < 24; i++) { const a = (i / 24) * Math.PI; pts.push([Math.cos(a) * W, H + Math.sin(a) * W]); }
    pts.push([-W, H], [-W, b]);
  }
  pts.forEach(([x, y], i) => (i ? p.lineTo(x + cx, y + cy0) : p.moveTo(x + cx, y + cy0)));
  p.closePath();
  return p;
}

// ---------------- tekstur ----------------
function canvasTex(w, h, draw, { repeat = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4;
  return t;
}
const hex = (c) => new THREE.Color(c);

/** tekstur batuan yang bisa diulang (dinding dalam terowongan) */
export function rockTexture(seed = 5, base = ROCK.wall) {
  const R = rng(seed);
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const v = R(); g.fillStyle = v < 0.5 ? `rgba(0,0,0,${0.05 + R() * 0.08})` : `rgba(255,240,220,${0.04 + R() * 0.07})`;
      const x = R() * w, y = R() * h, r = 2 + R() * 10;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * (0.5 + R() * 0.5), R() * 3, 0, 7); g.fill(); }
    }
    g.strokeStyle = 'rgba(40,30,25,0.35)'; g.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - 0.5) * 40; y += 8 + R() * 20; g.lineTo(x, y); } g.stroke(); }
  }, { repeat: true });
}

/** tekstur muka potongan: lapisan mengikuti permukaan gunung hFn(x). */
export function strataTexture({ x0, x1, y0, y1, hFn, seed = 9, bands, wetBox = null }) {
  const R = rng(seed);
  const W = 1024, H = 1024;
  return canvasTex(W, H, (g) => {
    const img = g.createImageData(W, H); const d = img.data;
    const cols = bands.map((b) => hex(b.color));
    const grass = hex(ROCK.grass), top = hex(ROCK.topsoil), wet = hex(ROCK.wet);
    const noise = (x, y) => Math.sin(x * 1.7 + Math.sin(y * 0.9) * 2) * 0.5 + Math.sin(x * 0.37 + y * 0.21) * 0.5;
    for (let j = 0; j < H; j++) {
      const y = y1 - (j / (H - 1)) * (y1 - y0);
      for (let i = 0; i < W; i++) {
        const x = x0 + (i / (W - 1)) * (x1 - x0);
        const depth = hFn(x) - y;
        let c;
        if (depth < 0.16) c = grass;
        else if (depth < 0.75 + noise(x, 0) * 0.15) c = top;
        else {
          const yy = y + Math.sin(x * 0.45 + 1) * 0.35 + Math.sin(x * 1.3) * 0.08;
          let k = bands.length - 1;
          for (let b = 0; b < bands.length; b++) if (yy > bands[b].above) { k = b; break; }
          c = cols[k];
        }
        let r = c.r, gg = c.g, b = c.b;
        if (wetBox && x > wetBox.x0 && x < wetBox.x1 && y > wetBox.y0 && y < wetBox.y1) {
          const e = clamp(Math.min(x - wetBox.x0, wetBox.x1 - x, y - wetBox.y0, wetBox.y1 - y) / 0.6);
          r += (wet.r - r) * e; gg += (wet.g - gg) * e; b += (wet.b - b) * e;
        }
        const n = 1 + (R() - 0.5) * 0.07 + noise(x * 3, y * 3) * 0.03;
        const o = (j * W + i) * 4;
        d[o] = Math.pow(r, 1 / 2.2) * 255 * n; d[o + 1] = Math.pow(gg, 1 / 2.2) * 255 * n; d[o + 2] = Math.pow(b, 1 / 2.2) * 255 * n; d[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    const px = (x) => ((x - x0) / (x1 - x0)) * W, py = (y) => ((y1 - y) / (y1 - y0)) * H;
    // batu-batu tertanam
    for (let i = 0; i < 160; i++) {
      const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0);
      if (hFn(x) - y < 1.0) continue;
      const r = 3 + R() * 9;
      g.fillStyle = `rgba(${R() < 0.5 ? '60,52,46' : '200,185,165'},${0.35 + R() * 0.3})`;
      g.beginPath(); g.ellipse(px(x), py(y), r, r * (0.55 + R() * 0.3), R() * 3, 0, 7); g.fill();
    }
    // garis batas lapisan
    g.strokeStyle = 'rgba(40,28,20,0.28)'; g.lineWidth = 2;
    for (const bd of bands.slice(0, -1)) {
      g.beginPath();
      for (let i = 0; i <= 120; i++) { const x = x0 + (i / 120) * (x1 - x0); const y = bd.above - Math.sin(x * 0.45 + 1) * 0.35 - Math.sin(x * 1.3) * 0.08; if (hFn(x) - y < 0.8) { g.moveTo(px(x), py(y)); continue; } i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y)); }
      g.stroke();
    }
    // retakan halus di batuan
    g.strokeStyle = 'rgba(30,22,18,0.3)'; g.lineWidth = 1.4;
    for (let i = 0; i < 40; i++) {
      let x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0) * 0.6;
      if (hFn(x) - y < 1.5) continue;
      g.beginPath(); g.moveTo(px(x), py(y));
      for (let k = 0; k < 4; k++) { x += (R() - 0.5) * 0.6; y += (R() - 0.5) * 0.6; g.lineTo(px(x), py(y)); }
      g.stroke();
    }
  });
}

/** Bentuk 2D → mesh pipih dengan UV dipetakan ke kotak tekstur global [x0..x1]×[y0..y1]. */
export function texturedShape(shape, tex, box, z = 0) {
  const geo = new THREE.ShapeGeometry(shape, 24);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - box.x0) / (box.x1 - box.x0), (pos.getY(i) - box.y0) / (box.y1 - box.y0));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
  m.position.z = z; m.receiveShadow = true;
  return m;
}

// ---------------- gunung potongan ----------------
/**
 * Gunung dibelah di z=0 (muka potongan menghadap +z). Terowongan ke -z.
 * kinds: profil lubang yang disiapkan (mis. ['horse','circle']); pilih dengan setKind().
 */
export function buildMountain(kit, { at = [0, 0, 0], W = 14, Hm = 10.5, L = 30, tunnelLen = 16, seed = 21, kinds = ['horse', 'circle'] } = {}) {
  const R = rng(seed);
  const root = new THREE.Group(); root.position.set(...at); kit.scene.add(root);
  const bumps = Array.from({ length: 5 }, () => [R() * 6 - 3, 0.6 + R() * 0.8, R() * 2]);
  const h0 = (x) => {
    const u = Math.abs(x) / W;
    let h = Hm * (1 - Math.pow(Math.min(1, u), 1.7));
    for (const [c, a, ph] of bumps) h += a * Math.sin(x * 0.55 + c + ph) * (1 - u) * 0.6;
    return Math.max(0, h);
  };
  const hAt = (x, z) => {
    const fz = z < -L + 10 ? Math.pow(clamp((z + L) / 10), 1.3) : 1;
    return h0(x) * fz * (1 + 0.04 * Math.sin(z * 0.7 + x * 0.3));
  };
  // permukaan gunung (heightfield)
  const geo = new THREE.PlaneGeometry(2 * W, L, 64, 60); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -L / 2);
  const pos = geo.attributes.position; const colors = [];
  const cg = hex('#7cc35a'), cg2 = hex('#5fae4a'), cr = hex('#9a8a78');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); const y = z > -0.01 ? h0(x) : hAt(x, z);
    pos.setY(i, y - 0.02);
    const n = R(); const c = (y > Hm * 0.82 && n < 0.5 ? cr : n < 0.5 ? cg : cg2).clone();
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geo.computeVertexNormals();
  const surf = mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 }));
  root.add(surf);
  // pohon & batu di lereng
  const leaf = new THREE.IcosahedronGeometry(1, 0), trunk = new THREE.CylinderGeometry(0.1, 0.14, 1, 6);
  for (let i = 0; i < 70; i++) {
    const x = (R() * 2 - 1) * W * 0.9, z = -0.8 - R() * (L - 4); const y = hAt(x, z);
    if (y < 0.5) continue;
    if (R() < 0.25) { const r = mesh(new THREE.DodecahedronGeometry(0.3 + R() * 0.5, 0), '#8f8478'); r.position.set(x, y, z); r.rotation.set(R() * 3, R() * 3, 0); root.add(r); continue; }
    const s = 0.7 + R() * 0.7;
    const tr = mesh(trunk, '#7a4b2a'); tr.scale.setScalar(s); tr.position.set(x, y + 0.45 * s, z); root.add(tr);
    const lf = mesh(leaf, ['#5fbf4a', '#7fd35a', '#4aa84a'][i % 3]); lf.scale.set(s * 0.9, s * 1.1, s * 0.9); lf.position.set(x, y + 1.35 * s, z); root.add(lf);
  }
  // muka potongan
  const box = { x0: -W, x1: W, y0: -0.45, y1: Hm + 1 };
  const tex = strataTexture({
    ...box, hFn: h0, seed: seed + 1,
    bands: [{ above: 7.4, color: ROCK.clay }, { above: 5.2, color: ROCK.sand }, { above: 3.5, color: ROCK.rock }, { above: -99, color: ROCK.deep }],
  });
  const outline = (S) => { S.moveTo(-W, box.y0); for (let i = 0; i <= 96; i++) { const x = -W + (i / 96) * 2 * W; S.lineTo(x, Math.max(0, h0(x))); } S.lineTo(W, box.y0); S.closePath(); return S; };
  const faces = {}, tubes = {}, caps = {};
  const rockTex = rockTexture(seed + 2);
  const tubeMat = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.95, side: THREE.BackSide });
  const hidden = new THREE.MeshBasicMaterial({ visible: false });
  for (const kind of kinds) {
    const S = outline(new THREE.Shape()); S.holes.push(profilePath(kind));
    faces[kind] = texturedShape(S, tex, box, 0); root.add(faces[kind]);
    // tabung dalam (hanya sisi, tanpa tutup)
    const hs = new THREE.Shape(profilePath(kind).getPoints());
    const tg = new THREE.ExtrudeGeometry(hs, { depth: tunnelLen, bevelEnabled: false, curveSegments: 24 });
    tg.translate(0, 0, -tunnelLen);
    tg.attributes.uv.array.forEach((v, i, a) => (a[i] = v * 0.35));
    const tube = new THREE.Mesh(tg, [hidden, tubeMat]); tube.receiveShadow = true; root.add(tube); tubes[kind] = tube;
    const cap = mesh(new THREE.ShapeGeometry(hs, 24), new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.95 }), { shadow: false });
    root.add(cap); caps[kind] = cap;
  }
  let cur = null;
  function setKind(kind) {
    if (kind === cur) return; cur = kind;
    for (const k of kinds) { faces[k].visible = tubes[k].visible = caps[k].visible = k === kind; }
  }
  setKind(kinds[0]);
  /** posisi tutup ujung (kedalaman galian, positif) */
  const setDepth = (d) => { caps[cur].position.z = -d; caps[cur].visible = d < tunnelLen - 0.01; };
  return { root, h0, hAt, W, Hm, L, box, tex, faces, tubes, caps, setKind, setDepth, rockTex };
}

// ---------------- segmen cincin ----------------
/** sektor annulus di bidang XY (sudut a0→a1, rad), tebal sumbu z = width (mulai z=0 ke -width). */
export function arcSegment(rIn, rOut, a0, a1, width, gap = 0.015) {
  const S = new THREE.Shape(); const n = 10;
  const A0 = a0 + gap, A1 = a1 - gap;
  for (let i = 0; i <= n; i++) { const a = A0 + (A1 - A0) * (i / n); const p = [Math.cos(a) * rOut, Math.sin(a) * rOut]; i ? S.lineTo(...p) : S.moveTo(...p); }
  for (let i = n; i >= 0; i--) { const a = A0 + (A1 - A0) * (i / n); S.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn); }
  S.closePath();
  const g = new THREE.ExtrudeGeometry(S, { depth: width - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 });
  g.translate(0, 0, -width + 0.015);
  return g;
}

/** satu cincin = 6 segmen (atau setengah: 3 segmen sisi belakang). Pusat di (0,0); posisikan grup. */
export function createRing({ rIn = CIRC.r - 0.22, rOut = CIRC.r, width = 0.9, half = false, seed = 1, color = ROCK.concrete } = {}) {
  const R = rng(seed);
  const g = new THREE.Group(); const segs = [];
  const n = 6, start = -Math.PI / 2 - Math.PI / 6;
  for (let i = 0; i < n; i++) {
    const a0 = start + (i / n) * Math.PI * 2, a1 = a0 + (Math.PI * 2) / n;
    if (half) { const mid = (a0 + a1) / 2; if (Math.cos(mid) < -0.05) continue; }
    const c = hex(color).offsetHSL(0, 0, (R() - 0.5) * 0.06);
    const m = mesh(arcSegment(rIn, rOut, a0, a1, width), new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, flatShading: true }));
    m.userData.mid = (a0 + a1) / 2; g.add(m); segs.push(m);
  }
  return { group: g, segs };
}

// ---------------- partikel ----------------
const PVERT = `
attribute float aSize; attribute float aAlpha; varying float vA; uniform float uScale;
void main(){ vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv;
  gl_PointSize = aAlpha <= 0.0 ? 0.0 : aSize * uScale * projectionMatrix[1][1] / max(0.1, -mv.z); }`;
const PFRAG = `
uniform vec3 uColor; varying float vA; uniform float uSoft;
void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c) * 2.0; if (d > 1.0) discard;
  float a = vA * (1.0 - smoothstep(1.0 - uSoft, 1.0, d)); gl_FragColor = vec4(uColor, a); }`;
export function makeParticles(kit, n, { color = '#d8c2a0', additive = false, soft = 0.8 } = {}) {
  const geo = new THREE.BufferGeometry();
  const P = new Float32Array(n * 3), S = new Float32Array(n), A = new Float32Array(n);
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(S, 1));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(A, 1));
  const material = new THREE.ShaderMaterial({
    vertexShader: PVERT, fragmentShader: PFRAG, transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uColor: { value: hex(color) }, uScale: { value: kit.renderer.domElement.height / 2 }, uSoft: { value: soft } },
  });
  const pts = new THREE.Points(geo, material); pts.frustumCulled = false; pts.renderOrder = 5;
  kit.scene.add(pts);
  return {
    pts, n,
    clear() { A.fill(0); geo.attributes.aAlpha.needsUpdate = true; },
    set(i, x, y, z, size, alpha) { P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; S[i] = size; A[i] = alpha; },
    commit() { geo.attributes.position.needsUpdate = true; geo.attributes.aSize.needsUpdate = true; geo.attributes.aAlpha.needsUpdate = true; },
  };
}

// ---------------- sorot lampu ----------------
export function makeBeam(len = 2.6, radius = 1.2, color = '#ffd9a0') {
  const tex = canvasTex(4, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const g = new THREE.ConeGeometry(radius, len, 20, 1, true); g.translate(0, -len / 2, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, map: tex, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  m.renderOrder = 4;
  return m;
}

/** guncangan kamera: jumlah peluruhan dari daftar kejadian {t0, a} */
export function shake(t, events, f = 17) {
  let x = 0, y = 0;
  for (const { t0, a } of events) {
    const dt = t - t0; if (dt < 0 || dt > 1.2) continue;
    const env = a * Math.exp(-dt * 6);
    x += env * Math.sin(dt * f * 6.28); y += env * Math.sin(dt * f * 5.1 + 1.3) * 0.7;
  }
  return [x, y];
}
export { mat };
