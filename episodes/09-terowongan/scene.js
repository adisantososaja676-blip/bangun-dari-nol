// Ep. 09 Terowongan tembus gunung.
// A (x=0): gunung dibelah di z=0, terowongan ke -z. Tahap: gali sekop → runtuh →
//   penyangga kayu → lapuk & patah → lengkung bata → batuan longgar → beton semprot
//   + baut → muka galian ambrol. Juga terowongan bercincin (hook, TBM dari belakang, outro).
// B (x=150): potongan samping mesin bor (TBM) menembus tanah lunak lalu tembus tebing.
// D (x=300): pegunungan bersalju + garis terowongan 57 km.
// Semua fungsi murni dari t.
import * as THREE from 'three';
import { PAL, mat, mesh, rng, clamp, lerp, smooth, easeOut, easeIn, easeOutBack, cameraAt, makeArrow, makeInstances, buildField } from '/engine/kit.js';
import { createBero } from '/engine/bero.js';
import { createTrain } from '/engine/train.js';
import { createTBM } from '/engine/tbm.js';
import {
  ROCK, HORSE, CIRC, profileAt, profilePath, buildMountain, createRing, makeParticles, makeBeam, shake,
  strataTexture, texturedShape, rockTexture,
} from '/engine/tunnel.js';
import { enablePost } from '/engine/post.js';

const BX = 150, DX = 300;
const BRICK = ['#b5532f', '#a84a2b', '#c0613a', '#9e4527', '#b85b36'];
const G = 9.8;

export function build(kit, T) {
  const { scene, camera, sun } = kit;
  const { s, e } = T;
  const dur = (id) => e(id) - s(id);
  const at = (id, f) => s(id) + dur(id) * f;
  const R = rng(909);
  const RT = Array.from({ length: 4000 }, () => R());
  const rt = (i) => RT[((i % 4000) + 4000) % 4000];
  const hemi = scene.children.find((o) => o.isHemisphereLight);
  if (!location.search.includes('nopost')) enablePost(kit, { ao: false, bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, exposure: 1.0, grade: { uVig: 0.38, uSat: 1.15, uCon: 1.1, uWarm: 0.05 } });

  // ================= lokasi =================
  const fieldA = buildField(kit, { seed: 91, plot: 0, clear: { x0: -16, x1: 16, z0: -34, z1: 34 } });
  const mtn = buildMountain(kit, { W: 14, Hm: 10.5, L: 30, tunnelLen: 16, seed: 23 });
  const fieldB = buildField(kit, { seed: 92, plot: 0, at: [BX, 0, 0], trees: 70, clear: { x0: -16, x1: 18, z0: -10, z1: 30 } });
  const fieldD = buildField(kit, { seed: 93, plot: 0, at: [DX, 0, 0], trees: 60, clear: { x0: -40, x1: 40, z0: -50, z1: 50 } });
  // buang semak/pohon lapangan yang menembus terowongan & gunung
  fieldA.root.children.slice().forEach((m) => { const p = m.position; if (Math.abs(p.x) < 15 && p.z < 1.2 && p.z > -32 && m.geometry && m.geometry.type !== 'BoxGeometry') m.removeFromParent(); });
  const groupA = new THREE.Group(), groupB = new THREE.Group(), groupD = new THREE.Group();
  scene.add(groupA, groupB, groupD);

  // ---------- lampu dalam terowongan ----------
  const PL = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffb866', 0, 7, 1.6); scene.add(l); return l; });
  const bulbMat = mat('#fff1c9', { emissive: '#ffcf7a', emissiveIntensity: 0, toneMapped: false });
  const bulbs = PL.map(() => { const b = mesh(new THREE.SphereGeometry(0.08, 10, 8), bulbMat, { shadow: false }); scene.add(b); return b; });
  const beams = PL.map(() => { const c = makeBeam(2.1, 1.0); scene.add(c); return c; });

  // ---------- partikel ----------
  const dust = makeParticles(kit, 520, { color: '#cdb89a' });
  const motes = makeParticles(kit, 90, { color: '#ffe2b0', additive: true });
  const spray = makeParticles(kit, 90, { color: '#c9cac6' });
  const drips = makeParticles(kit, 40, { color: '#8fd0ff', soft: 0.3 });
  const glowP = makeParticles(kit, 4, { color: '#fff1c8', additive: true, soft: 1 });
  let dI = 0;
  function puff(t, t0, p, n, r, seed, { life = 1.6, size = 0.55, alpha = 0.55, up = 0.35, flat = 1 } = {}) {
    const dt = t - t0; if (dt < 0 || dt > life) return;
    for (let k = 0; k < n && dI < dust.n; k++, dI++) {
      const a = rt(seed + k * 3) * Math.PI * 2, b = rt(seed + k * 3 + 1) - 0.3, rr = 0.35 + rt(seed + k * 3 + 2) * 0.65;
      const sp = r * rr * (1 - Math.exp(-3.2 * dt));
      dust.set(dI, p[0] + Math.cos(a) * sp, p[1] + b * sp * 0.6 * flat + up * dt, p[2] + Math.sin(a) * sp * 0.6, size * (0.6 + 1.3 * (1 - Math.exp(-2 * dt))), alpha * Math.pow(1 - dt / life, 1.4));
    }
  }

  // ---------- bongkahan (instanced) ----------
  const chunkIM = makeInstances(new THREE.DodecahedronGeometry(1, 0), mat('#ffffff'), 80); chunkIM.castShadow = true; scene.add(chunkIM);
  const chunkCol = [ROCK.clay, ROCK.sand, ROCK.rock, ROCK.deep, ROCK.topsoil];
  for (let i = 0; i < 80; i++) chunkIM.setColorAt(i, new THREE.Color(chunkCol[i % 5]));
  // jatuh balistik dari p0 dengan v0, mendarat di yLand, memantul kecil lalu diam
  function fallPos(dt, p0, v0, yLand) {
    const tl = (v0[1] + Math.sqrt(v0[1] ** 2 + 2 * G * Math.max(0, p0[1] - yLand))) / G;
    if (dt <= tl) return [p0[0] + v0[0] * dt, p0[1] + v0[1] * dt - 0.5 * G * dt * dt, p0[2] + v0[2] * dt, false];
    const d2 = dt - tl, vb = 1.2, tb = (2 * vb) / G;
    const yb = d2 < tb ? yLand + vb * d2 - 0.5 * G * d2 * d2 : yLand;
    const k = Math.min(d2, tb) * 0.4;
    return [p0[0] + v0[0] * (tl + k), yb, p0[2] + v0[2] * (tl + k), true];
  }

  // ================= A: gunung & terowongan =================
  mtn.root.removeFromParent(); groupA.add(mtn.root);
  // isian lubang saat menggali (bentuk profil dengan lubang yang membesar)
  const fillMat = new THREE.MeshStandardMaterial({ map: mtn.tex, roughness: 0.95 });
  const fill = new THREE.Mesh(new THREE.BufferGeometry(), fillMat); fill.position.z = 0.006; groupA.add(fill);
  let fillKey = -1;
  function setFill(sc) {
    const key = Math.round(sc * 60);
    if (key === fillKey) return; fillKey = key;
    fill.visible = sc < 0.999;
    if (!fill.visible) return;
    const S = new THREE.Shape(profilePath('horse').getPoints());
    S.holes.push(profilePath('horse', { scale: Math.max(0.02, key / 60), bottom: -0.3 }));
    const g = new THREE.ShapeGeometry(S, 24);
    const p = g.attributes.position, uv = g.attributes.uv, b = mtn.box;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - b.x0) / (b.x1 - b.x0), (p.getY(i) - b.y0) / (b.y1 - b.y0));
    fill.geometry.dispose(); fill.geometry = g;
  }
  // tumpukan tanah galian di samping lubang & runtuhan
  const mound = mesh(new THREE.DodecahedronGeometry(1, 1), mat('#8a6a4c')); groupA.add(mound);
  const floorA = mesh(new THREE.BoxGeometry(3.05, 0.04, 16), new THREE.MeshStandardMaterial({ map: rockTexture(55, '#8b7560'), roughness: 1 })); floorA.position.set(0, 0.012, -8); groupA.add(floorA);
  const pile = mesh(new THREE.IcosahedronGeometry(1, 1), mat(ROCK.topsoil)); groupA.add(pile);
  // retakan di muka potongan
  const crackMat = mat('#2a1d16', { roughness: 1 });
  const cracks = [];
  { let x = 0.2, y = 2.85; for (let k = 0; k < 7; k++) { const nx = x + (rt(k * 5) - 0.5) * 0.9, ny = y + 0.55 + rt(k * 5 + 1) * 0.3; const len = Math.hypot(nx - x, ny - y); const c = mesh(new THREE.BoxGeometry(0.05, len, 0.02), crackMat, { shadow: false }); c.position.set((x + nx) / 2, (y + ny) / 2, 0.03); c.rotation.z = Math.atan2(-(nx - x), ny - y); c.userData = { k, len }; groupA.add(c); cracks.push(c); x = nx; y = ny; } }
  { let x = -0.4, y = 2.8; for (let k = 0; k < 4; k++) { const nx = x - 0.3 - rt(k * 7) * 0.4, ny = y + 0.4 + rt(k * 7 + 1) * 0.3; const len = Math.hypot(nx - x, ny - y); const c = mesh(new THREE.BoxGeometry(0.04, len, 0.02), crackMat, { shadow: false }); c.position.set((x + nx) / 2, (y + ny) / 2, 0.03); c.rotation.z = Math.atan2(-(nx - x), ny - y); c.userData = { k: k + 1, len }; groupA.add(c); cracks.push(c); x = nx; y = ny; } }
  const loadArrows = [-0.9, 0, 0.9].map(() => { const a = makeArrow(); a.rotation.z = -Math.PI / 2; scene.add(a); return a; });

  // ---------- penyangga kayu ----------
  const woodMat = new THREE.MeshStandardMaterial({ color: '#b07a45', roughness: 0.9, flatShading: true });
  const timber = [];
  for (let k = 0; k < 7; k++) {
    const g = new THREE.Group(); g.position.z = -0.6 - 1.25 * k; groupA.add(g);
    const posts = [-1, 1].map((sd) => { const p = mesh(new THREE.BoxGeometry(0.22, 2.25, 0.22), woodMat); p.position.set(sd * 1.22, 1.125, 0); g.add(p); return p; });
    const capL = new THREE.Group(), capR = new THREE.Group(); capL.position.set(-1.22, 2.37, 0); capR.position.set(1.22, 2.37, 0); g.add(capL, capR);
    const hl = mesh(new THREE.BoxGeometry(1.33, 0.24, 0.26), woodMat); hl.position.x = 0.665; capL.add(hl);
    const hr = mesh(new THREE.BoxGeometry(1.33, 0.24, 0.26), woodMat); hr.position.x = -0.665; capR.add(hr);
    for (const sd of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(0.3, 0.3, 0.2), woodMat); w.position.set(sd * 0.75, 2.62, 0); g.add(w); }
    timber.push({ g, posts, capL, capR });
  }
  const crackBeam = mesh(new THREE.BoxGeometry(0.03, 0.26, 0.28), crackMat, { shadow: false }); groupA.add(crackBeam);
  const moldIM = makeInstances(new THREE.IcosahedronGeometry(0.05, 0), mat('#a7b98f'), 60); groupA.add(moldIM);
  const moldSeeds = Array.from({ length: 60 }, (_, i) => ({ k: i % 7, sd: rt(i * 11) < 0.5 ? -1 : 1, y: 0.2 + rt(i * 11 + 1) * 2.0, f: rt(i * 11 + 2), cap: rt(i * 11 + 3) < 0.3, cx: (rt(i * 11 + 4) - 0.5) * 2.2 }));
  const shovel = new THREE.Group();
  { const h = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), '#8b5a2b'); h.position.y = -0.2; const b = mesh(new THREE.BoxGeometry(0.26, 0.3, 0.04), '#9aa3a8'); b.position.y = -0.75; shovel.add(h, b); shovel.rotation.x = 0.5; }

  // ---------- bata (instanced) ----------
  const NR = 30, perimH = 2 * HORSE.h + Math.PI * HORSE.w, NB = Math.round(perimH / 0.3);
  const brickIM = makeInstances(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff'), NR * NB); brickIM.castShadow = true; brickIM.receiveShadow = true; groupA.add(brickIM);
  const bricks = [];
  for (let r = 0; r < NR; r++) for (let i = 0; i < NB; i++) {
    const sp = (i + (r % 2 ? 0.5 : 0) + 0.5) / (NB + (r % 2 ? 0.5 : 0) + 0.0);
    const P = profileAt('horse', Math.min(0.999, sp), -0.14);
    bricks.push({ r, P, z: -0.15 - 0.28 * r });
    brickIM.setColorAt(bricks.length - 1, new THREE.Color(BRICK[Math.floor(rt(r * 97 + i) * BRICK.length)]).offsetHSL(0, 0, (rt(r * 31 + i) - 0.5) * 0.06));
  }
  // ---------- beton semprot (ubin instanced) ----------
  const NS = 22, NT = 26;
  const shotIM = makeInstances(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, flatShading: true }), NS * NT); shotIM.receiveShadow = true; groupA.add(shotIM);
  const tiles = [];
  for (let j = 0; j < NS; j++) for (let i = 0; i < NT; i++) {
    const sp = (i + 0.5) / NT; const P = profileAt('horse', sp, -0.05);
    tiles.push({ j, i, sp, P, z: -0.25 - 0.5 * j });
    shotIM.setColorAt(tiles.length - 1, new THREE.Color('#b9c1c6').offsetHSL(0, 0, (rt(j * 53 + i) - 0.5) * 0.08));
  }
  const nozzleArm = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), mat('#e0a23a')); groupA.add(nozzleArm);
  const nozzleBase = mesh(new THREE.BoxGeometry(0.5, 0.45, 0.8), mat('#3a4247')); groupA.add(nozzleBase);
  const nozzleTip = mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.25, 8), mat('#2b2f33')); groupA.add(nozzleTip);
  // baut batuan
  const bolts = [];
  for (const z of [-6.6, -8.6]) for (let i = 0; i < 9; i++) {
    const sp = 0.08 + (i / 8) * 0.84; const P = profileAt('horse', sp, 0);
    const g = new THREE.Group(); groupA.add(g);
    const rod = mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 6), mat('#cfd4d8', { metalness: 0.6, roughness: 0.3 })); rod.position.y = 1.0; g.add(rod);
    const plate = mesh(new THREE.BoxGeometry(0.2, 0.03, 0.2), mat('#9ba3a8', { metalness: 0.5 })); g.add(plate);
    g.position.set(P.x, P.y, z); g.rotation.z = Math.atan2(P.ny, P.nx) - Math.PI / 2;
    bolts.push({ g, rod, plate, P, z, i });
  }
  // cincin batuan yang ikut menahan (glow) + garis baut di muka
  const glowShape = new THREE.Shape(profilePath('horse', { grow: 1.6, bottom: -0.3 }).getPoints()); glowShape.holes.push(profilePath('horse', { grow: 0.02, bottom: -0.2 }));
  const glowRing = new THREE.Mesh(new THREE.ShapeGeometry(glowShape, 24), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0, depthWrite: false }));
  glowRing.position.z = 0.02; glowRing.renderOrder = 6; groupA.add(glowRing);
  const faceBolts = [];
  for (let i = 0; i < 9; i++) { const P = profileAt('horse', 0.08 + (i / 8) * 0.84, 0); const b = mesh(new THREE.BoxGeometry(0.05, 1.5, 0.02), mat('#e8ecef', { emissive: '#ffffff', emissiveIntensity: 0.25 }), { shadow: false }); b.position.set(P.x + P.nx * 0.75, P.y + P.ny * 0.75, 0.025); b.rotation.z = Math.atan2(P.ny, P.nx) - Math.PI / 2; groupA.add(b); faceBolts.push(b); }

  // ---------- lumpur ambrol ----------
  const mudMat = new THREE.MeshStandardMaterial({ color: '#5a4130', roughness: 0.18, metalness: 0.15, flatShading: true });
  const mudBlob = mesh(new THREE.IcosahedronGeometry(1, 2), mudMat); groupA.add(mudBlob);
  const mudTongue = mesh(new THREE.IcosahedronGeometry(1, 2), mudMat); groupA.add(mudTongue);
  const capMats = { rock: mtn.caps.horse.material, mud: new THREE.MeshStandardMaterial({ map: rockTexture(77, '#4a3a2c'), roughness: 0.3, metalness: 0.1 }) };

  // ---------- terowongan bercincin (A, profil lingkaran) ----------
  const ringsA = [];
  for (let k = 0; k < 18; k++) { const r = createRing({ seed: k + 3 }); r.group.position.set(0, CIRC.cy, -0.9 * k); groupA.add(r.group); ringsA.push(r); }
  const newRing = createRing({ seed: 99, color: '#e2ddd0' });
  newRing.pivots = newRing.segs.map((m) => { const p = new THREE.Group(); p.add(m); newRing.group.add(p); return p; });
  groupA.add(newRing.group);
  const trackA = new THREE.Group(); groupA.add(trackA);
  { const bed = mesh(new THREE.BoxGeometry(1.95, 0.4, 16), mat('#8a8d8f')); bed.position.set(0, 0.15, -8); trackA.add(bed);
    const emb = mesh(new THREE.BoxGeometry(2.4, 0.35, 26), mat('#9b9488')); emb.position.set(0, 0.17, 13); trackA.add(emb);
    for (const sx of [-0.5, 0.5]) { const r = mesh(new THREE.BoxGeometry(0.07, 0.14, 42), mat('#c3c7cb', { metalness: 0.6, roughness: 0.35 })); r.position.set(sx, 0.42, 5); trackA.add(r); }
    const sl = makeInstances(new THREE.BoxGeometry(1.5, 0.08, 0.22), mat('#6e665f'), 70); for (let i = 0; i < 70; i++) sl.set(i, 0, 0.36, -15.5 + i * 0.6); trackA.add(sl);
    for (let k = 0; k < 6; k++) { const l = mesh(new THREE.BoxGeometry(0.5, 0.06, 0.12), bulbMat, { shadow: false }); l.position.set(0, CIRC.cy + 1.42, -1 - 2.6 * k); trackA.add(l); } }
  const train = createTrain({ cars: ['loco', 'box', 'box', 'box'], body: '#2f7f8a', boxColor: '#c0613a' });
  train.root.rotation.y = -Math.PI / 2; groupA.add(train.root);
  const tbmA = createTBM({ backup: false }); tbmA.root.rotation.y = Math.PI / 2; groupA.add(tbmA.root);

  // ================= B: potongan samping TBM =================
  const yTop = (x) => (x <= 2 ? 8 : lerp(8, 4.9, (x - 2) / 8.5)) + Math.sin(x * 0.9) * 0.12;
  const BAND = [0.6, 4.0], BCY = 2.3, BX0 = -12, BX1 = 10.5, BZ = 6;
  const boxB = { x0: BX0, x1: BX1, y0: 0, y1: 8.6 };
  const texB = strataTexture({ ...boxB, hFn: yTop, seed: 31, bands: [{ above: 6.4, color: ROCK.clay }, { above: 4.4, color: ROCK.sand }, { above: -99, color: '#8a7a68' }], wetBox: { x0: 0.5, x1: 12, y0: -1, y1: 5.2 } });
  const bRoot = new THREE.Group(); bRoot.position.x = BX; groupB.add(bRoot);
  { const up = new THREE.Shape(); up.moveTo(BX0, BAND[1]); up.lineTo(BX1, BAND[1]); for (let i = 0; i <= 60; i++) { const x = BX1 - (i / 60) * (BX1 - BX0); up.lineTo(x, yTop(x)); } up.closePath();
    bRoot.add(texturedShape(up, texB, boxB, 0.004));
    const eg = new THREE.ExtrudeGeometry(up, { depth: BZ, bevelEnabled: false }); eg.translate(0, 0, -BZ);
    const body = new THREE.Mesh(eg, [mat('#7b6f63'), mat('#77b956')]); body.castShadow = body.receiveShadow = true; bRoot.add(body);
    const lo = new THREE.Shape(); lo.moveTo(BX0, 0); lo.lineTo(BX1, 0); lo.lineTo(BX1, BAND[0]); lo.lineTo(BX0, BAND[0]); lo.closePath();
    bRoot.add(texturedShape(lo, texB, boxB, 0.004));
    const lb = mesh(new THREE.BoxGeometry(BX1 - BX0, BAND[0], BZ), '#7b6f63'); lb.position.set((BX0 + BX1) / 2, BAND[0] / 2, -BZ / 2); bRoot.add(lb); }
  // patch depan (tanah di depan kepala bor) + badan
  const aheadFace = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: texB, roughness: 0.6 })); aheadFace.position.z = 0.004; bRoot.add(aheadFace);
  const aheadBody = mesh(new THREE.BoxGeometry(1, BAND[1] - BAND[0], BZ), '#5d5448'); bRoot.add(aheadBody);
  function setAhead(xF) {
    const x0 = Math.min(BX1, xF), w = BX1 - x0; aheadFace.visible = aheadBody.visible = w > 0.01;
    if (!aheadFace.visible) return;
    const p = aheadFace.geometry.attributes.position, uv = aheadFace.geometry.attributes.uv;
    const cs = [[x0, BAND[1]], [BX1, BAND[1]], [x0, BAND[0]], [BX1, BAND[0]]];
    cs.forEach(([x, y], i) => { p.setXYZ(i, x, y, 0); uv.setXY(i, (x - boxB.x0) / (boxB.x1 - boxB.x0), (y - boxB.y0) / (boxB.y1 - boxB.y0)); });
    p.needsUpdate = uv.needsUpdate = true; aheadFace.geometry.computeBoundingSphere();
    aheadBody.scale.x = w; aheadBody.position.set(x0 + w / 2, (BAND[0] + BAND[1]) / 2, -BZ / 2);
  }
  // setengah silinder dinding terowongan
  const halfGeo = (() => { const g = new THREE.BufferGeometry(); const pos = [], uv = [], idx = []; const N = 24, rr = (BAND[1] - BAND[0]) / 2;
    for (let i = 0; i <= N; i++) { const f = (i / N) * Math.PI; for (const x of [0, 1]) { pos.push(x, BCY + Math.cos(f) * rr, -Math.sin(f) * rr); uv.push(x * 3, i / N * 2); } }
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  const halfTube = new THREE.Mesh(halfGeo, new THREE.MeshStandardMaterial({ map: rockTexture(41, '#6f6458'), side: THREE.DoubleSide, roughness: 0.95 })); halfTube.receiveShadow = true; bRoot.add(halfTube);
  const ringsB = [];
  for (let k = 0; k < 24; k++) { const r = createRing({ half: true, seed: 40 + k }); r.group.rotation.y = Math.PI / 2; r.group.position.set(BX0 + 0.9 * (k + 1), BCY, 0); bRoot.add(r.group); ringsB.push(r); }
  const tbmB = createTBM({ backup: true }); tbmB.root.position.y = BCY; bRoot.add(tbmB.root);
  const pArrows = [1.5, 2.3, 3.1].map(() => { const a = makeArrow(); scene.add(a); return a; });

  // ================= D: pegunungan Alpen =================
  const dRoot = new THREE.Group(); dRoot.position.x = DX; groupD.add(dRoot);
  const peaks = [[-16, 14, 8, 13], [-5, 2, 10, 17], [7, -10, 9, 15], [18, -22, 8, 12], [-2, -26, 11, 18], [12, 8, 6, 9], [-20, -12, 7, 11]];
  for (const [x, z, r, h] of peaks) {
    const m = mesh(new THREE.ConeGeometry(r, h, 7), '#8f8a86'); m.position.set(x, h / 2 - 0.1, z); m.rotation.y = x; dRoot.add(m);
    const cap = mesh(new THREE.ConeGeometry(r * 0.42, h * 0.42, 7), '#f4f7fb'); cap.position.set(x, h - h * 0.21 + 0.02, z); cap.rotation.y = x; dRoot.add(cap);
  }
  const tA = new THREE.Vector3(-22, 0.4, 16), tB = new THREE.Vector3(22, 0.4, -30);
  const tunnelLine = mesh(new THREE.CylinderGeometry(0.45, 0.45, 1, 10), new THREE.MeshBasicMaterial({ color: '#ffb02e', depthTest: false, transparent: true, opacity: 0.95 }), { shadow: false });
  tunnelLine.renderOrder = 9; dRoot.add(tunnelLine);
  const portals = [tA, tB].map((p) => { const m = mesh(new THREE.BoxGeometry(2.2, 2.2, 1.2), '#c3c5c2'); m.position.copy(p).setY(1.1); m.lookAt(new THREE.Vector3(0, 1.1, -7)); dRoot.add(m); return m; });

  // ================= Pak Bero =================
  const bero = createBero(); scene.add(bero.root);
  const lamp = mesh(new THREE.SphereGeometry(0.06, 8, 6), mat('#fffbe0', { emissive: '#ffe9a8', emissiveIntensity: 1.5 }), { shadow: false }); lamp.position.set(0, 0.26, 0.36); bero.head.add(lamp);
  bero.holdSlot.add(shovel);

  // ================= kamera =================
  const cam = [
    { t: 0, pos: [10, 10, 32], look: [0, 4, -2], fov: 44 },
    { t: s('intro') - 0.02, pos: [3.4, 2.5, 11], look: [0, 2.1, 0], fov: 48, blend: s('intro') - 0.1 },
    { t: s('intro'), pos: [0.9, 4.3, 11.5], look: [0, 3.6, 0], fov: 50, cut: true },
    { t: e('runtuh'), pos: [0.5, 3.8, 10.3], look: [0, 3.3, 0], fov: 50, blend: e('runtuh') - s('intro') },
    { t: s('kayu'), pos: [1.6, 1.75, 5.4], look: [-0.1, 1.5, -5], fov: 55, cut: true },
    { t: e('lapuk'), pos: [1.1, 1.6, 2.6], look: [0, 1.7, -3], fov: 55, blend: e('lapuk') - s('kayu') },
    { t: s('bata'), pos: [0, 4.1, 11.2], look: [0, 3.2, 0], fov: 50, cut: true },
    { t: e('bata'), pos: [0, 3.5, 9.6], look: [0, 2.7, 0], fov: 50, blend: dur('bata') },
    { t: s('longgar') + 1.3, pos: [0.9, 1.5, 2.0], look: [-0.1, 1.7, -8], fov: 56, blend: 1.3 },
    { t: e('longgar'), pos: [0.7, 1.5, 0.4], look: [0, 1.7, -8], fov: 56, blend: dur('longgar') - 1.3 },
    { t: s('semprot'), pos: [1.3, 1.5, -2.6], look: [0, 1.9, -9], fov: 58, cut: true },
    { t: at('semprot', 0.74), pos: [1.0, 1.5, -3.4], look: [0, 1.9, -9], fov: 58, blend: dur('semprot') * 0.74 },
    { t: at('semprot', 0.9), pos: [0, 4.0, 11], look: [0, 3.0, 0], fov: 50, blend: dur('semprot') * 0.16 },
    { t: s('ambrol'), pos: [0.9, 1.55, -3.2], look: [0, 1.4, -12], fov: 56, cut: true },
    { t: e('ambrol'), pos: [1.0, 1.5, -4.2], look: [0, 1.3, -12], fov: 56, blend: dur('ambrol') },
    { t: s('tbm'), pos: [BX - 5.5, 4.4, 10.5], look: [BX + 1.2, 2.6, -1], fov: 50, cut: true },
    { t: at('tbm', 0.5), pos: [BX - 3.0, 4.2, 10.0], look: [BX + 3.0, 2.5, -1], fov: 50, blend: dur('tbm') * 0.5 },
    { t: at('tbm', 0.52), pos: [0.35, 1.5, -5.4], look: [0, 1.5, -12], fov: 64, cut: true },
    { t: e('tbm'), pos: [0.25, 1.5, -6.0], look: [0, 1.5, -12], fov: 64, blend: dur('tbm') * 0.48 },
    { t: s('berdiri'), pos: [BX + 4.8, 3.6, 11], look: [BX + 9.6, 2.9, 0], fov: 48, cut: true },
    { t: e('berdiri'), pos: [BX + 5.8, 4.0, 12], look: [BX + 10, 3.2, 0], fov: 48, blend: dur('berdiri') },
    { t: s('fakta'), pos: [DX + 18, 30, 38], look: [DX, 0, -6], fov: 50, cut: true },
    { t: e('fakta'), pos: [DX + 4, 26, 40], look: [DX - 2, 0, -6], fov: 50, blend: dur('fakta') },
    { t: s('outro'), pos: [3.6, 2.3, 10.5], look: [0, 2.4, -1], fov: 50, cut: true },
    { t: e('outro') + 2, pos: [2.8, 2.3, 9.0], look: [0, 2.4, -1], fov: 50, blend: dur('outro') + 2 },
  ];
  const cuts = [s('intro'), s('kayu'), s('bata'), s('semprot'), s('ambrol'), s('tbm'), at('tbm', 0.52), s('berdiri'), s('fakta'), s('outro')];

  const tc = at('runtuh', 0.62);            // atap runtuh
  const tSnap = at('lapuk', 0.8);           // balok patah
  const tSlump = at('ambrol', 0.42);        // muka galian ambrol
  const tBreak = at('berdiri', 0.18);       // tembus
  const shakes = [{ t0: tc + 0.1, a: 0.13 }, { t0: tSnap + 0.05, a: 0.06 }, { t0: tSlump + 0.1, a: 0.07 }, { t0: tBreak, a: 0.12 }];

  // jalan kereta (hook & outro)
  const trainFront = (t) => (t < s('intro') ? lerp(-13, 5.5, easeOut(t / s('intro')) * 0.6 + (t / s('intro')) * 0.4) : lerp(-15, 3.5, easeOut((t - s('outro')) / (dur('outro') + 0.4))));

  return {
    update(t) {
      const st = { labels: [], subTop: 0.73 };
      dI = 0; dust.clear(); motes.clear(); spray.clear(); drips.clear(); glowP.clear();
      cameraAt(cam, t, camera);
      kit.post?.setTime(t);
      const [sx, sy] = shake(t, shakes); camera.position.x += sx; camera.position.y += sy;
      // kamera "dipegang tangan": goyang halus + hentakan zoom saat benturan
      camera.position.x += Math.sin(t * 0.9) * 0.03 + Math.sin(t * 2.3 + 1) * 0.012;
      camera.position.y += Math.sin(t * 1.3 + 2) * 0.025;
      let punch = 0; for (const { t0, a: A } of shakes) { const d = t - t0; if (d > 0 && d < 1.2) punch += A * 28 * Math.exp(-d * 5) * Math.min(1, d * 20); }
      if (punch) { camera.fov -= punch; camera.updateProjectionMatrix(); }
      // ---- shot ----
      const shot = t < s('intro') ? 'hook' : t < s('kayu') ? 'dig' : t < s('bata') ? 'timber' : t < s('semprot') ? 'brick' : t < s('ambrol') ? 'shot'
        : t < s('tbm') ? 'mud' : t < at('tbm', 0.52) ? 'tbmB' : t < s('berdiri') ? 'tbmA' : t < s('fakta') ? 'breakB' : t < s('outro') ? 'alps' : 'outro';
      const inA = !['tbmB', 'breakB', 'alps'].includes(shot), inB = shot === 'tbmB' || shot === 'breakB', inD = shot === 'alps';
      groupA.visible = fieldA.root.visible = inA; groupB.visible = fieldB.root.visible = inB; groupD.visible = fieldD.root.visible = inD;
      const cx = inB ? BX : inD ? DX : 0;
      sun.position.set(cx - 14, 22, inB ? 16 : 12); sun.target.position.set(cx, 0, inB ? 0 : -4);
      scene.fog.near = inD ? 90 : 40; scene.fog.far = inD ? 280 : 140;
      const ringShot = shot === 'hook' || shot === 'outro' || shot === 'tbmA';
      mtn.setKind(ringShot ? 'circle' : 'horse');
      floorA.visible = !ringShot;
      // seberapa "di dalam" kamera → cahaya ambient turun
      const inside = clamp((-camera.position.z + 1.0) / 2.5) * (inA ? 1 : 0) + (shot === 'timber' ? 0.55 : 0);
      hemi.intensity = lerp(1.5, 0.42, clamp(inside));
      // wipe
      let w = 1; for (const c of cuts) w = Math.min(w, smooth(Math.abs(t - c) / 0.24));
      st.wipe = w;

      // ---- reset A ----
      fill.visible = false; mound.visible = pile.visible = false; cracks.forEach((c) => (c.visible = false)); loadArrows.forEach((a) => (a.visible = false));
      timber.forEach((tm) => (tm.g.visible = false)); crackBeam.visible = false; moldIM.visible = false;
      brickIM.visible = false; shotIM.visible = false; nozzleArm.visible = nozzleBase.visible = nozzleTip.visible = false;
      bolts.forEach((b) => (b.g.visible = false)); glowRing.visible = false; faceBolts.forEach((b) => (b.visible = false));
      mudBlob.visible = mudTongue.visible = false; ringsA.forEach((r) => (r.group.visible = false)); newRing.group.visible = false;
      trackA.visible = false; train.root.visible = false; tbmA.root.visible = false; chunkIM.hideAll();
      PL.forEach((l) => (l.intensity = 0)); bulbs.forEach((b) => (b.visible = false)); beams.forEach((b) => (b.visible = false)); bulbMat.emissiveIntensity = 0;
      pArrows.forEach((a) => (a.visible = false));
      mtn.caps.horse.material = capMats.rock;
      shovel.visible = false; bero.root.visible = true; lamp.visible = true;
      let bp = { pos: [2.4, 0, 2.5], anim: 'idle', yaw: -0.3 };
      const lamps = (list, k) => list.forEach(([x, y, z], i) => { PL[i].position.set(x, y, z); PL[i].intensity = 3.6 * k; bulbs[i].position.set(x, y, z); bulbs[i].visible = true; beams[i].position.set(x, y - 0.05, z); beams[i].visible = k > 0.01; beams[i].material.opacity = 0.13 * k;
        for (let m = 0; m < 30; m++) { const id = i * 30 + m; const u = rt(id * 3), v = rt(id * 3 + 1), hh = rt(id * 3 + 2) * 1.9; const rad = hh * 0.45 * Math.sqrt(u); const ang = v * 6.28 + t * 0.15;
          motes.set(id, x + Math.cos(ang) * rad + Math.sin(t * 0.7 + id) * 0.05, y - 0.15 - hh + Math.sin(t * 0.5 + id) * 0.08, z + Math.sin(ang) * rad, 0.035, 0.7 * k * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + id)))); } });
      bulbMat.emissiveIntensity = 0;

      // ================= HOOK & OUTRO: terowongan bercincin + kereta =================
      if (shot === 'hook' || shot === 'outro' || shot === 'tbmA') {
        mtn.setDepth(16);
        trackA.visible = true; bulbMat.emissiveIntensity = 1.3;
        ringsA.forEach((r, k) => (r.group.visible = shot !== 'tbmA' || k < 10));
        PL[0].position.set(0, 2.4, -3); PL[1].position.set(0, 2.4, -8.5); PL[0].intensity = PL[1].intensity = shot === 'tbmA' ? 5 : 3;
      }
      if (shot === 'hook' || shot === 'outro') {
        train.root.visible = true;
        const xf = trainFront(t);
        train.place(xf, { yAt: () => 0.49 });
        PL[2].position.set(0, 1.0, xf + 0.6); PL[2].intensity = 4; PL[2].color.set('#fff0c8');
        if (shot === 'outro') bp = { pos: [2.3, 0, 3.6], anim: 'wave', yaw: -0.25 };
        else bero.root.visible = false;
      } else PL[2].color.set('#ffb866');

      // ================= GALI & RUNTUH =================
      if (shot === 'dig') {
        const f = clamp((t - s('intro')) / dur('intro'));
        const steps = 6, ff = f * steps, k = Math.floor(ff);
        const sc = t < s('runtuh') ? 0.12 + 0.88 * ((Math.min(k, steps) + easeOut(clamp((ff - k) * 2.2))) / steps) : 1;
        setFill(Math.min(1, sc));
        mtn.setDepth(t < s('runtuh') ? lerp(0.25, 2.4, f) : 2.6);
        // tanah galian terlempar → tumpukan di samping
        const nDig = t < s('runtuh') ? Math.floor(ff) + 1 : steps;
        for (let d = 0; d < Math.min(steps, nDig); d++) {
          const t0 = s('intro') + (d / steps) * dur('intro') + 0.1;
          for (let q = 0; q < 6; q++) {
            const id = d * 6 + q, dt = t - t0; if (dt < 0) continue;
            const p0 = [0.5 + rt(id) * 0.4, 0.4 + rt(id + 1) * 0.6, 0.2], v0 = [1.6 + rt(id + 2) * 1.2, 2.2 + rt(id + 3) * 1.2, 0.8 + rt(id + 4) * 0.8];
            const [x, y, z] = fallPos(dt, p0, v0, 0.08 + rt(id + 5) * 0.1);
            const sz = 0.09 + rt(id + 6) * 0.08; chunkIM.set(id, x, y, z, sz, sz * 0.8, sz, id, id * 2, 0);
          }
        }
        pile.visible = true; const pk = clamp(nDig / steps); pile.scale.set(0.7 * pk + 0.05, 0.28 * pk + 0.02, 0.6 * pk + 0.05); pile.position.set(2.0, 0, 1.4);
        // ---- runtuh ----
        if (t >= s('runtuh')) {
          const g = (t - s('runtuh')) / dur('runtuh');
          loadArrows.forEach((a, i) => { const k2 = smooth((g - 0.05 - i * 0.04) / 0.25); a.visible = k2 > 0.01 && t < tc + 0.3; const L = 2.2 + 1.2 * k2 + Math.sin(t * 9 + i) * 0.12 * k2; a.setLength(L); a.position.set([-0.9, 0, 0.9][i], 3.2 + L + 0.15, 0.35); a.scale.setScalar(0.9 + (i === 1 ? 0.25 : 0)); });
          cracks.forEach((c) => { const k2 = clamp((g - 0.42 - c.userData.k * 0.025) / 0.06); c.visible = k2 > 0 && c.userData.k < 5; c.scale.y = Math.max(0.01, k2); });
          // remah jatuh sebelum runtuh
          for (let q = 0; q < 10; q++) { const ph = (t * 1.3 + rt(q * 9)) % 1; const t0 = t - ph * 0.6; if (t0 < at('runtuh', 0.3) || t0 > tc) continue; const dt = t - t0; const y = 2.7 - 0.5 * G * dt * dt; if (y < 0.05) continue; dust.set(dI++, (rt(q * 9 + 1) - 0.5) * 1.8, y, -0.3 - rt(q * 9 + 2) * 1.6, 0.06, 0.9); }
          // runtuh: bongkahan
          for (let q = 0; q < 34; q++) {
            const id = 40 + q; const t0 = tc + rt(id * 7) * 0.25; const dt = t - t0; if (dt < 0) continue;
            const a = rt(id * 7 + 1) * Math.PI; const p0 = [Math.cos(a) * 1.2, 2.2 + Math.sin(a) * 0.6, -0.2 - rt(id * 7 + 2) * 2.2];
            const [x, y, z] = fallPos(dt, p0, [(rt(id * 7 + 3) - 0.5) * 0.8, 0, 0.4 + rt(id * 7 + 4) * 1.2], 0.25 + Math.max(0, 1 - Math.abs(p0[0])) * 0.7 * smooth((t - tc) / 0.6));
            const sz = 0.16 + rt(id * 7 + 5) * 0.26; chunkIM.set(id, x, y, z, sz, sz * 0.8, sz, id, id, id);
          }
          const mk = easeOut((t - tc) / 0.5);
          mound.visible = t > tc; mound.scale.set(1.25 * mk + 0.01, 0.95 * mk + 0.01, 1.4 * mk + 0.01); mound.position.set(0, 0, -1.2);
          puff(t, tc + 0.12, [0, 1.3, 0.4], 46, 2.6, 300, { life: 2.2, size: 0.9, alpha: 0.6 });
          puff(t, tc + 0.25, [0, 2.6, 0.2], 24, 1.8, 500, { life: 1.8, size: 0.7, alpha: 0.45 });
          if (g > 0.66) st.labels.push({ text: 'Runtuh', pos: [0, 2.9, 0.3], alpha: smooth((g - 0.66) / 0.08), up: 60, tone: 'red' });
        }
        // Pak Bero menggali → lompat keluar
        const tj = tc - 0.35;
        if (t < tj) { bp = { pos: [1.25, 0, 0.75], anim: t < s('runtuh') ? 'slap' : 'think', yaw: -2.3 }; shovel.visible = t < s('runtuh'); }
        else { const k2 = clamp((t - tj) / 0.55); bp = { pos: [lerp(1.25, 2.5, k2), Math.sin(k2 * Math.PI) * 0.7, lerp(0.75, 2.9, k2)], anim: 'panic', yaw: lerp(-2.3, 0.3, smooth(k2 * 2)) }; }
        if (t < s('runtuh')) st.labels.push({ text: 'Pak Bero', pos: [1.25, 1.7, 0.75], alpha: smooth((t - s('intro') - 0.3) / 0.3) * (1 - smooth((t - at('intro', 0.8)) / 0.3)), up: 30, tone: 'yellow' });
      }

      // ================= PENYANGGA KAYU & LAPUK =================
      if (shot === 'timber') {
        mtn.setDepth(9.2);
        const lap = t >= s('lapuk'); const g = lap ? (t - s('lapuk')) / dur('lapuk') : 0;
        const rot = smooth(g / 0.62);
        woodMat.color.set('#b07a45').lerp(new THREE.Color('#5d5444'), rot);
        timber.forEach((tm, k) => {
          const ta = at('kayu', 0.06 + 0.085 * k); const u = clamp((t - ta) / 0.38);
          tm.g.visible = u > 0; tm.g.position.y = (1 - easeOutBack(u)) * 1.6;
          tm.capL.rotation.z = 0; tm.capR.rotation.z = 0; tm.posts.forEach((p) => (p.rotation.z = 0));
          if (k === 1 && lap) {
            const sag = 0.06 * smooth((g - 0.55) / 0.25);
            const dt = t - tSnap; const fall = dt > 0 ? Math.min(1.0, 0.1 + 3.5 * dt * dt * 4) : 0;
            const bounce = dt > 0.3 ? Math.sin((dt - 0.3) * 14) * 0.08 * Math.exp(-(dt - 0.3) * 6) : 0;
            tm.capL.rotation.z = -(sag + fall + bounce); tm.capR.rotation.z = sag + fall + bounce;
            if (dt > 0) tm.posts.forEach((p, i) => (p.rotation.z = (i ? 1 : -1) * 0.12 * smooth(dt / 0.4)));
            crackBeam.visible = g > 0.62 && dt < 0; crackBeam.position.set(0, 2.37 - sag * 1.2, tm.g.position.z); crackBeam.scale.y = smooth((g - 0.62) / 0.12);
          }
        });
        // lampu menyala
        const lk = smooth((t - at('kayu', 0.72)) / 0.25) * (lap ? 1 - 0.25 * Math.abs(Math.sin(t * 23)) * smooth((t - tSnap) / 0.1) * (t < tSnap + 0.4 ? 1 : 0) : 1);
        lamps([[0, 2.15, -0.6 - 1.25 * 1], [0, 2.15, -0.6 - 1.25 * 3], [0, 2.15, -0.6 - 1.25 * 5.6]], lk);
        bulbMat.emissiveIntensity = 1.4 * lk;
        if (lap) {
          moldIM.visible = true;
          moldSeeds.forEach((m, i) => { const k2 = smooth((g - m.f * 0.55) / 0.12); const z = timber[m.k].g.position.z;
            if (m.cap) moldIM.set(i, m.cx, 2.25 + 0.13, z + 0.06, k2 * (0.8 + rt(i) * 0.8)); else moldIM.set(i, m.sd * 1.22 - m.sd * 0.12, m.y, z + 0.11, k2 * (0.8 + rt(i) * 0.8)); });
          const N = Math.min(6, 1 + Math.floor(g / 0.11));
          if (g < 0.68) st.card = { title: `Bulan ke-${N}`, body: 'lembap terus...', alpha: smooth(g / 0.08) * (1 - smooth((g - 0.6) / 0.08)), top: 0.13 };
          for (let q = 0; q < 26; q++) { const ph = (t * 0.9 + rt(q * 5)) % 1; const y = 2.75 - 0.5 * G * (ph * 0.72) ** 2; if (y < 0.03) continue; drips.set(q, (rt(q * 5 + 1) - 0.5) * 2.2, y, -0.4 - rt(q * 5 + 2) * 8, 0.045, 0.85); }
          for (let q = 0; q < 8; q++) { const id = q; const dt = t - tSnap - rt(q) * 0.15; if (dt < 0) continue; const p0 = [(rt(q * 3) - 0.5) * 1.2, 2.6, timber[1].g.position.z + (rt(q * 3 + 1) - 0.5) * 0.6]; const [x, y, z] = fallPos(dt, p0, [0, 0, 0.2], 0.1); const sz = 0.12 + rt(q * 3 + 2) * 0.12; chunkIM.set(id, x, y, z, sz, sz, sz, q, q, q); }
          puff(t, tSnap + 0.2, [0, 0.4, timber[1].g.position.z], 30, 1.6, 700, { life: 1.6, size: 0.6, alpha: 0.5 });
          if (g > 0.82) st.labels.push({ text: 'Lapuk', pos: [0, 2.0, timber[1].g.position.z], alpha: smooth((g - 0.82) / 0.06), up: 70, tone: 'red' });
        }
        if (!lap) st.labels.push({ text: 'Penyangga kayu', pos: [0.9, 2.5, -0.6], alpha: smooth((t - at('kayu', 0.45)) / 0.3), up: 60, tone: 'yellow' });
        bp = { pos: [-0.85, 0, 1.1], anim: lap ? (t > tSnap ? 'panic' : 'think') : 'point', yaw: lap && t > tSnap ? 0.6 : 2.9 };
      }

      // ================= LENGKUNG BATA & LONGGAR =================
      if (shot === 'brick') {
        const lg = t >= s('longgar'); const g = lg ? (t - s('longgar')) / dur('longgar') : 0;
        mtn.setDepth(lg ? 12 : 7.0);
        brickIM.visible = true;
        bricks.forEach((b, i) => {
          let ta;
          if (b.r < 24) ta = at('bata', 0.04 + 0.42 * (b.P.y / 2.8)) + b.r * 0.012;
          else ta = at('longgar', 0.08 + 0.11 * (b.r - 24) + 0.05 * (b.P.y / 2.8));
          const u = clamp((t - ta) / 0.28);
          if (u <= 0) { brickIM.set(i, 0, -50, 0, 0); return; }
          const k2 = easeOutBack(u), off = (1 - k2) * -0.6;
          brickIM.set(i, b.P.x + b.P.nx * off, b.P.y + b.P.ny * off, b.z, 0.27, 0.26, 0.25, 0, 0, Math.atan2(b.P.ny, b.P.nx) - Math.PI / 2);
        });
        if (!lg) {
          const g2 = (t - s('bata')) / dur('bata');
          const arr = (i, k2, x, y, ang, L) => { const a = loadArrows[i]; a.visible = k2 > 0.01; a.setLength(L * (0.4 + 0.6 * k2)); a.position.set(x, y, 0.6); a.rotation.set(0, 0, ang); a.scale.setScalar(1); };
          const k1 = smooth((g2 - 0.55) / 0.12), k2 = smooth((g2 - 0.66) / 0.12), k3 = smooth((g2 - 0.76) / 0.12);
          arr(1, k1, 0, 7.0, -Math.PI / 2, 2.8);
          arr(0, k2, -0.55, 3.9, -Math.PI / 2 - 0.75, 1.4);
          arr(2, k2, 0.55, 3.9, -Math.PI / 2 + 0.75, 1.4);
          pArrows.forEach((a, i) => (a.visible = false));
          if (k3 > 0) { pArrows[0].visible = pArrows[1].visible = true; [[-1.65, -Math.PI / 2 - 0.15], [1.65, -Math.PI / 2 + 0.15]].forEach(([x, ang], i) => { const a = pArrows[i]; a.setLength(1.6 * (0.4 + 0.6 * k3)); a.position.set(x, 2.3, 0.6); a.rotation.set(0, 0, ang); }); }
          st.labels.push({ text: 'Lengkung bata', pos: [0, 2.9, 0.1], alpha: smooth((g2 - 0.4) / 0.08), up: 40, tone: 'yellow' });
          bp = { pos: [1.95, 0, 1.7], anim: g2 > 0.55 ? 'point' : 'happy', yaw: -0.9 };
        } else {
          // galian terbuka di depan: retak & batuan jatuh
          const N = Math.min(5, 1 + Math.floor(g / 0.12));
          if (g < 0.64) st.card = { title: `Hari ke-${N}`, body: 'masang bata pelan-pelan...', alpha: smooth(g / 0.06) * (1 - smooth((g - 0.58) / 0.06)), top: 0.13 };
          lamps([[0, 2.25, -1.8], [0, 2.25, -5.4], [0, 2.25, -9.6]], 1);
          bulbMat.emissiveIntensity = 1.4;
          cracks.forEach((c) => (c.visible = false));
          for (let q = 0; q < 14; q++) {
            const id = q; const t0 = at('longgar', 0.42 + 0.04 * q); const dt = t - t0; if (dt < -0.6) continue;
            const p0 = [(rt(q * 13) - 0.5) * 1.6, 2.6 + rt(q * 13 + 3) * 0.15, -8.4 - rt(q * 13 + 1) * 3.2];
            const sz = 0.14 + rt(q * 13 + 2) * 0.2;
            if (dt < 0) { const wob = Math.sin(t * 40 + q) * 0.015 * smooth((dt + 0.6) / 0.6); chunkIM.set(id, p0[0] + wob, p0[1] + 0.12, p0[2], sz, sz * 0.7, sz, q, q, q); continue; }
            const [x, y, z, landed] = fallPos(dt, [p0[0], p0[1] + 0.12, p0[2]], [0, 0, 0], sz * 0.6);
            chunkIM.set(id, x, y, z, sz, sz * 0.7, sz, q + dt * (landed ? 0 : 3), q, q);
            puff(t, t0 + Math.sqrt(2 * (p0[1] + 0.12) / G), [p0[0], 0.2, p0[2]], 8, 0.8, 900 + q * 20, { life: 1.2, size: 0.45, alpha: 0.45 });
          }
          if (g > 0.5) st.labels.push({ text: 'Longgar', pos: [0, 2.6, -9.6], alpha: smooth((g - 0.5) / 0.08), up: 50, tone: 'red' });
          bp = { pos: [-0.95, 0, -4.9], anim: g > 0.45 ? 'panic' : 'slap', yaw: g > 0.45 ? 0.4 : -Math.PI / 2 };
        }
      }

      // ================= BETON SEMPROT + BAUT =================
      if (shot === 'shot' || shot === 'mud') {
        const g = shot === 'shot' ? (t - s('semprot')) / dur('semprot') : 1;
        const capD = shot === 'shot' ? lerp(9.0, 10.2, smooth(g / 0.14)) : lerp(10.2, 11.0, smooth(((t - s('ambrol')) / dur('ambrol')) / 0.18));
        mtn.setDepth(capD);
        shotIM.visible = true;
        const s0 = 0.16, s1 = 0.56; // jendela semprot
        let target = null;
        tiles.forEach((tl, i) => {
          let u;
          if (tl.z > -6.0) u = 1;
          else if (tl.z < -capD + 0.2) u = 0;
          else { const j = Math.round((-6.0 - tl.z) / 0.5); const ts = s0 + (s1 - s0) * ((j + tl.sp) / 9); u = shot === 'mud' ? 1 : clamp((g - ts) / 0.03); if (shot === 'shot' && g >= s0 && g < s1 && Math.abs(g - ts) < 0.02 && !target) target = tl; }
          if (u <= 0) { shotIM.set(i, 0, -50, 0, 0); return; }
          const k2 = 0.3 + 0.7 * easeOut(u);
          shotIM.set(i, tl.P.x, tl.P.y, tl.z, 0.31, 0.1 * k2, 0.52, 0, 0, Math.atan2(tl.P.ny, tl.P.nx) - Math.PI / 2);
        });
        lamps([[0, 2.3, -2.2], [0, 2.3, -5.8], [0, 2.3, -9.0]], 1);
        bulbMat.emissiveIntensity = 1.4;
        // nosel
        const show = shot === 'shot' ? g < 0.74 : t < tSlump + 0.4;
        nozzleArm.visible = nozzleBase.visible = nozzleTip.visible = show;
        if (show) {
          const retreat = shot === 'mud' ? smooth((t - tSlump + 0.3) / 0.6) * 2.5 : 0;
          const base = new THREE.Vector3(0.6, 0.25, -6.6 + retreat);
          const tgt = target ? new THREE.Vector3(target.P.x, target.P.y, target.z) : new THREE.Vector3(0, 2.2, -7.5 + retreat);
          const n = target ? new THREE.Vector3(target.P.nx, target.P.ny, 0) : new THREE.Vector3(0, 1, 0);
          const tip = tgt.clone().addScaledVector(n, -0.95);
          nozzleBase.position.copy(base);
          const mid = base.clone().add(tip).multiplyScalar(0.5), dir = tip.clone().sub(base); const L = dir.length();
          nozzleArm.position.copy(mid); nozzleArm.scale.set(1, L, 1); nozzleArm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
          nozzleTip.position.copy(tip); nozzleTip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.clone());
          if (target && shot === 'shot') for (let q = 0; q < 70; q++) { const u = (t * 3.2 + q / 70) % 1; const j = [(rt(q * 3) - 0.5) * 0.5, (rt(q * 3 + 1) - 0.5) * 0.5, (rt(q * 3 + 2) - 0.5) * 0.5];
            spray.set(q, lerp(tip.x, tgt.x + j[0] * u, u), lerp(tip.y, tgt.y + j[1] * u, u), lerp(tip.z, tgt.z + j[2] * u, u), 0.06 + 0.16 * u, 0.85 * (1 - u * 0.5)); }
        }
        if (shot === 'shot') {
          bolts.forEach((b) => { const ta = 0.58 + (b.z < -7 ? 0.08 : 0) + b.i * 0.008; const u = clamp((g - ta) / 0.06); b.g.visible = u > 0; b.rod.position.y = lerp(-0.4, 1.0, easeOut(u)); b.plate.visible = u >= 1; });
          if (g > 0.25 && g < 0.72) st.labels.push({ text: 'Beton semprot', pos: [-1.2, 2.2, -5.5], alpha: smooth((g - 0.25) / 0.05) * (1 - smooth((g - 0.66) / 0.05)), up: 50, tone: 'yellow' });
          const kg = smooth((g - 0.86) / 0.06);
          glowRing.visible = kg > 0; glowRing.material.opacity = kg * (0.42 + 0.12 * Math.sin(t * 6));
          faceBolts.forEach((b, i) => { b.visible = kg > 0; b.scale.y = smooth((g - 0.84 - i * 0.004) / 0.05); });
          if (kg > 0) { bolts.forEach((b) => (b.g.visible = true)); st.labels.push({ text: 'Batuan ikut menahan', pos: [0, 4.2, 0.1], alpha: kg, up: 30 }); }
          bp = { pos: [-0.85, 0, -3.4], anim: g > 0.58 ? 'happy' : 'point', yaw: Math.PI + 0.3 };
        } else {
          // ===== AMBROL =====
          const g2 = (t - s('ambrol')) / dur('ambrol');
          mtn.caps.horse.material = capMats.mud;
          bolts.forEach((b) => (b.g.visible = true));
          for (let q = 0; q < 30; q++) { const ph = (t * 1.1 + rt(q * 7)) % 1; const y = 2.6 - 0.5 * G * (ph * 0.7) ** 2; if (y < 0.03) continue; drips.set(q, (rt(q * 7 + 1) - 0.5) * 2.4, y, -capD + 0.3 + rt(q * 7 + 2) * 1.5, 0.05, 0.9); }
          const dt = t - tSlump;
          const k2 = easeOut(dt / 0.9);
          mudBlob.visible = true;
          if (dt < 0) { const b = smooth((dt + 0.8) / 0.8) * 0.15 + Math.sin(t * 30) * 0.01 * smooth((dt + 0.5) / 0.5); mudBlob.scale.set(1.3, 1.1, 0.1 + b); mudBlob.position.set(0, 1.3, -capD); }
          else { mudBlob.scale.set(lerp(1.3, 1.5, k2), lerp(1.1, 0.55, k2), lerp(0.25, 1.2, k2)); mudBlob.position.set(0, lerp(1.3, 0.5, k2), -capD + lerp(0.1, 0.9, k2)); }
          mudTongue.visible = dt > 0; const kt = easeOut(dt / 1.4);
          mudTongue.scale.set(1.1, 0.16, 0.2 + 1.6 * kt); mudTongue.position.set(0, 0.04, -capD + 1.0 + 1.6 * kt);
          for (let q = 0; q < 8; q++) { const id = q; const d2 = dt - rt(q) * 0.3; if (d2 < 0) continue; const p0 = [(rt(q * 3) - 0.5) * 2, 2.4, -capD + 0.2]; const [x, y, z] = fallPos(d2, p0, [0, 0.5, 1.6 + rt(q * 3 + 1)], 0.25); const sz = 0.15 + rt(q * 3 + 2) * 0.15; chunkIM.set(id, x, y, z, sz, sz * 0.7, sz, q, q, q); }
          puff(t, tSlump + 0.15, [0, 1.2, -capD + 0.8], 24, 1.4, 1200, { life: 1.4, size: 0.5, alpha: 0.35 });
          if (g2 > 0.55) st.labels.push({ text: 'Ambrol', pos: [0, 1.7, -capD + 0.6], alpha: smooth((g2 - 0.55) / 0.08), up: 60, tone: 'red' });
          bp = dt > 0 ? { pos: [-0.8, 0, lerp(-7.2, -5.6, smooth(dt / 0.8))], anim: 'panic', yaw: 0.3 } : { pos: [-0.8, 0, -7.2], anim: 'think', yaw: Math.PI };
        }
      }

      // ================= TBM: potongan samping (B) =================
      if (shot === 'tbmB' || shot === 'breakB') {
        bero.root.visible = shot === 'breakB';
        const xF = shot === 'tbmB' ? lerp(0.6, 3.4, (t - s('tbm')) / (dur('tbm') * 0.52)) : lerp(9.6, 11.6, easeOut((t - s('berdiri')) / (dur('berdiri') * 0.7)));
        setAhead(xF);
        tbmB.root.position.x = xF;
        tbmB.update({ spin: t * 2.4, jack: ((t * 0.9) % 1), glow: 0.3, flow: t, ringAngle: 0 });
        const tail = xF + tbmB.tailX + 0.5;
        halfTube.position.x = BX0; halfTube.scale.x = Math.max(0.01, Math.min(xF, BX1 + 2) - 0.2 - BX0);
        ringsB.forEach((r) => { const x = r.group.position.x; r.group.visible = x < tail; });
        if (shot === 'tbmB') {
          pArrows.forEach((a, i) => { a.visible = true; const L = 0.9 + Math.sin(t * 7 + i) * 0.15; a.setLength(L); a.position.set(BX + xF + 0.35, [1.5, 2.3, 3.1][i], 1.0); a.rotation.set(0, 0, 0); });
          st.labels.push({ text: 'Mesin bor terowongan', pos: [BX + xF - 2.2, 4.1, 0.8], alpha: smooth((t - at('tbm', 0.08)) / 0.06), up: 50, tone: 'yellow' });
          st.labels.push({ text: 'Tanah lunak berair', pos: [BX + 5.2, 3.0, 0], alpha: smooth((t - at('tbm', 0.15)) / 0.06) * (1 - smooth((t - at('tbm', 0.45)) / 0.05)), up: 30 });
          for (let q = 0; q < 16; q++) { const u = (t * 1.5 + q / 16) % 1; dust.set(dI++, BX + xF + 0.2 + u * 0.4, 0.9 + rt(q) * 2.8, 0.8 + rt(q + 7) * 0.6, 0.18 + u * 0.3, 0.4 * (1 - u)); }
        } else {
          // tembus
          const dt = t - tBreak;
          st.flash = dt > 0 ? 0.55 * Math.exp(-dt * 3.5) : 0;
          if (dt > 0) {
            glowP.set(0, BX + BX1 + 0.3, BCY, 0.2, 7 * (0.6 + 0.4 * Math.exp(-dt * 2)), 0.65);
            puff(t, tBreak, [BX + BX1 + 0.3, BCY, 0.3], 60, 3.2, 1600, { life: 2.2, size: 0.85, alpha: 0.55 });
            for (let q = 0; q < 26; q++) { const id = q; const p0 = [BX + BX1 + 0.1, BCY + (rt(q * 5) - 0.5) * 3, (rt(q * 5 + 1) - 0.5) * 2.4]; const [x, y, z] = fallPos(dt - rt(q) * 0.1, p0, [1.5 + rt(q * 5 + 2) * 2.5, 1 + rt(q * 5 + 3) * 2, (rt(q * 5 + 4) - 0.5) * 2], 0.1); const sz = 0.12 + rt(q * 5 + 6) * 0.22; if (dt - rt(q) * 0.1 > 0) chunkIM.set(id, x, y, z, sz, sz * 0.8, sz, q, q * 2, q); }
            st.labels.push({ text: 'Tembus', pos: [BX + BX1 + 0.4, 4.5, 0.5], alpha: smooth((dt - 0.15) / 0.2), up: 40, tone: 'yellow' });
          }
          bp = { pos: [BX + 6.8, yTop(6.8), -1.4], anim: dt > 0 ? 'happy' : 'point', yaw: 0.2 };
        }
      }

      // ================= TBM dari belakang: pasang cincin (A) =================
      if (shot === 'tbmA') {
        const g = (t - at('tbm', 0.52)) / (dur('tbm') * 0.48);
        const push = smooth((g - 0.88) / 0.1) * 0.9;
        tbmA.root.visible = true; tbmA.root.position.set(0, CIRC.cy, -13.7 - push);
        newRing.group.visible = true; newRing.group.position.set(0, CIRC.cy, -9.0);
        let curAng = -Math.PI / 2;
        newRing.pivots.forEach((p, i) => {
          const m = newRing.segs[i]; const mid = m.userData.mid;
          const ti = 0.06 + i * 0.13; const u = clamp((g - ti) / 0.12); const k2 = u > 0 ? easeOutBack(u) : 0;
          p.visible = u > 0;
          p.rotation.z = (1 - k2) * (-Math.PI / 2 - mid);
          const off = 0.65 * (1 - k2); m.position.set(-Math.cos(mid) * off, -Math.sin(mid) * off, 1.0 * (1 - k2));
          if (u > 0 && u < 1) curAng = mid + p.rotation.z;
          else if (u >= 1 && i === newRing.pivots.length - 1) curAng = mid;
        });
        tbmA.update({ spin: t * 0.6, jack: push / 0.9, ringAngle: Math.PI / 2 - curAng, ringReach: 1 });
        lamps([[0.9, 2.5, -4.0], [-0.9, 2.5, -7.5]], 0.8);
        PL[2].position.set(0, 1.6, -8.4); PL[2].intensity = 5;
        bulbMat.emissiveIntensity = 1.4;
        if (g > 0.8) st.labels.push({ text: 'Cincin beton', pos: [0, CIRC.cy + 1.6, -9.4], alpha: smooth((g - 0.8) / 0.08), up: 40 });
        bero.root.visible = false;
        lamp.visible = true;
      }

      // ================= FAKTA: Alpen =================
      if (shot === 'alps') {
        bero.root.visible = false;
        const g = (t - s('fakta')) / dur('fakta');
        const k2 = smooth((g - 0.12) / 0.45);
        const a = tA, b = tA.clone().lerp(tB, Math.max(0.001, k2));
        tunnelLine.visible = k2 > 0; tunnelLine.position.copy(a).add(b).multiplyScalar(0.5); tunnelLine.scale.set(1, a.distanceTo(b), 1);
        tunnelLine.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        tunnelLine.material.opacity = 0.75 + 0.2 * Math.sin(t * 5);
        if (g > 0.3) st.card = { title: 'Gotthard, Swiss', body: 'terowongan kereta terpanjang · 57 km · dibangun ±17 tahun', alpha: smooth((g - 0.3) / 0.08), top: 0.12 };
        if (g > 0.55) st.labels.push({ text: '57 km', pos: [DX + (tA.x + tB.x) / 2, 1, (tA.z + tB.z) / 2], alpha: smooth((g - 0.55) / 0.08), up: 40 });
      }

      // ---- Pak Bero ----
      bero.root.position.set(...bp.pos);
      bero.pose(t, bp.anim, { yaw: bp.yaw });
      if (!inA && shot !== 'breakB') bero.root.visible = false;
      dust.commit(); motes.commit(); spray.commit(); drips.commit(); glowP.commit();
      return st;
    },
  };
}
