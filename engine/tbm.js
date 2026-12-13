// Mesin bor terowongan (TBM) low-poly. Sumbu maju = +x lokal (kepala bor di x=0,
// badan ke arah -x). update({spin, jack}) fungsi murni.
//   spin: sudut putar kepala bor (rad), jack: panjang dongkrak (0..1)
// Opsi: backup=false menyembunyikan gantry/ban berjalan (untuk kamera di belakang).
import * as THREE from 'three';
import { mesh, mat, makeInstances } from './kit.js';

export function createTBM({ R = 1.68, shieldLen = 4.2, backup = true, body = '#2f7f8a', stripe = '#f3e7cf' } = {}) {
  const root = new THREE.Group();
  const axis = (g) => { g.rotateZ(-Math.PI / 2); return g; }; // silinder sumbu y → sumbu x

  // ---- kepala bor ----
  const head = new THREE.Group(); root.add(head);
  const steel = mat('#5b666d', { metalness: 0.35, roughness: 0.55 });
  const disc = mesh(axis(new THREE.CylinderGeometry(R - 0.04, R - 0.04, 0.28, 36)), steel); disc.position.x = -0.14; head.add(disc);
  const face = mesh(axis(new THREE.CylinderGeometry(R - 0.12, R - 0.04, 0.06, 36)), mat('#74818a', { metalness: 0.3, roughness: 0.5 })); face.position.x = 0.02; head.add(face);
  const cone = mesh(axis(new THREE.ConeGeometry(0.32, 0.45, 12)), mat('#3f494f', { metalness: 0.4 })); cone.position.x = 0.25; head.add(cone);
  const cutterMat = mat('#c9ced3', { metalness: 0.6, roughness: 0.35, emissive: '#ff9a3c', emissiveIntensity: 0 });
  const spokeMat = mat('#e0a23a');
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const sp = mesh(new THREE.BoxGeometry(0.12, R * 1.85 / 2, 0.22), spokeMat); sp.position.set(0.08, Math.cos(a) * R * 0.48, Math.sin(a) * R * 0.48); sp.rotation.x = -a; head.add(sp);
    for (let j = 0; j < 4; j++) {
      const r = 0.45 + j * 0.33 + (k % 2) * 0.15; if (r > R - 0.15) continue;
      const c = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), cutterMat); c.rotation.x = Math.PI / 2 - a;
      c.position.set(0.17, Math.cos(a + 0.25) * r, Math.sin(a + 0.25) * r); head.add(c);
    }
    const slot = mesh(new THREE.BoxGeometry(0.03, R * 0.6, 0.16), mat('#1d2226')); slot.position.set(0.055, Math.cos(a + 0.5) * R * 0.6, Math.sin(a + 0.5) * R * 0.6); slot.rotation.x = -(a + 0.5); head.add(slot);
  }

  // ---- perisai ----
  const shieldMat = mat(body, { metalness: 0.25, roughness: 0.55 });
  const shield = mesh(axis(new THREE.CylinderGeometry(R, R, shieldLen, 40, 1, true)), new THREE.MeshStandardMaterial({ color: body, metalness: 0.25, roughness: 0.55, side: THREE.DoubleSide }));
  shield.position.x = -0.3 - shieldLen / 2; root.add(shield);
  for (const x of [-0.9, -0.3 - shieldLen + 0.5]) { const st = mesh(axis(new THREE.CylinderGeometry(R + 0.012, R + 0.012, 0.22, 40, 1, true)), new THREE.MeshStandardMaterial({ color: stripe, side: THREE.DoubleSide })); st.position.x = x; root.add(st); }
  const bulk = mesh(axis(new THREE.CylinderGeometry(R - 0.02, R - 0.02, 0.12, 36)), shieldMat); bulk.position.x = -0.65; root.add(bulk);
  // sekat belakang (dilihat dari kamera belakang)
  const rear = new THREE.Group(); rear.position.x = -0.3 - shieldLen + 0.9; root.add(rear);
  const plate = mesh(axis(new THREE.CylinderGeometry(R - 0.3, R - 0.3, 0.08, 32)), mat('#3a4247', { metalness: 0.3 })); rear.add(plate);
  const hatch = mesh(axis(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 20)), mat('#6b767d')); hatch.position.set(-0.03, 0.35, 0.55); rear.add(hatch);
  for (const [y, z, w, h] of [[-0.7, -0.4, 0.5, 0.4], [-0.6, 0.5, 0.35, 0.55], [0.75, -0.3, 0.6, 0.25]]) { const b = mesh(new THREE.BoxGeometry(0.25, h, w), mat('#59646b')); b.position.set(-0.15, y, z); rear.add(b); }
  const lampMat = mat('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 1.2 });
  for (const s of [-1, 1]) { const l = mesh(new THREE.BoxGeometry(0.06, 0.12, 0.3), lampMat, { shadow: false }); l.position.set(-0.1, 1.05, s * 0.55); rear.add(l); }

  // ---- dongkrak pendorong ----
  const jacks = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + 0.3;
    const cyl = mesh(axis(new THREE.CylinderGeometry(0.07, 0.07, 1, 8)), mat('#c9ced3', { metalness: 0.6, roughness: 0.3 }));
    cyl.position.set(0, Math.cos(a) * (R - 0.2), Math.sin(a) * (R - 0.2)); root.add(cyl); jacks.push(cyl);
  }
  const jackX0 = -0.3 - shieldLen + 0.85;

  // ---- lengan pemasang segmen (erector) ----
  const erector = new THREE.Group(); erector.position.x = jackX0 - 0.35; root.add(erector);
  const hub = mesh(axis(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 16)), mat('#e0a23a')); erector.add(hub);
  const armM = mesh(new THREE.BoxGeometry(0.18, R - 0.45, 0.22), mat('#e0a23a')); armM.position.y = (R - 0.45) / 2; erector.add(armM);
  const grip = mesh(new THREE.BoxGeometry(0.3, 0.12, 0.5), mat('#3a4247')); grip.position.y = R - 0.42; erector.add(grip);

  // ---- gantry & ban berjalan ----
  const backupG = new THREE.Group(); root.add(backupG);
  let clods = null;
  if (backup) {
    const gx0 = -0.3 - shieldLen - 0.4;
    for (let k = 0; k < 3; k++) {
      const g = new THREE.Group(); g.position.x = gx0 - k * 2.6 - 1.2; backupG.add(g);
      const deck = mesh(new THREE.BoxGeometry(2.3, 0.12, 1.6), mat('#59646b')); deck.position.y = -0.55; g.add(deck);
      for (const s of [-1, 1]) for (const dx of [-0.9, 0.9]) { const leg = mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), mat('#e0a23a')); leg.position.set(dx, -1.0, s * 0.7); g.add(leg); }
      const box = mesh(new THREE.BoxGeometry(1.4, 0.7, 0.9), mat(['#3a4247', '#2f7f8a', '#4c565c'][k])); box.position.set(0, -0.12, -0.2); g.add(box);
      const tank = mesh(axis(new THREE.CylinderGeometry(0.25, 0.25, 1.2, 12)), mat('#d9d9d9')); tank.position.set(0.1, -0.25, 0.5); g.add(tank);
    }
    const len = 9.5;
    const belt = mesh(new THREE.BoxGeometry(len, 0.06, 0.5), mat('#262b2e')); belt.position.set(-0.6 - len / 2, 0.35, 0); belt.rotation.z = -0.05; backupG.add(belt);
    clods = makeInstances(new THREE.DodecahedronGeometry(0.1, 0), mat('#5a4330'), 40); backupG.add(clods);
    clods.beltLen = len;
  }

  /** spin: sudut kepala bor, jack: 0..1 (dongkrak memanjang), glow: pijar pisau, ringAngle: sudut lengan erector, ringReach: 0..1, flow: posisi lumpur (detik) */
  function update({ spin = 0, jack = 0, glow = 0, ringAngle = 0, ringReach = 1, flow = 0 } = {}) {
    head.rotation.x = spin;
    cutterMat.emissiveIntensity = glow;
    const jl = 0.35 + jack * 0.55;
    jacks.forEach((j) => { j.scale.y = jl; j.position.x = jackX0 - jl / 2; });
    erector.rotation.x = ringAngle;
    armM.scale.y = 0.6 + 0.4 * ringReach; armM.position.y = ((R - 0.45) * armM.scale.y) / 2; grip.position.y = (R - 0.45) * armM.scale.y + 0.03;
    if (clods) {
      for (let i = 0; i < 40; i++) {
        const u = ((flow * 0.9 + i / 40) % 1);
        const x = -0.6 - u * clods.beltLen; clods.set(i, x, 0.45 + u * clods.beltLen * 0.05, (Math.sin(i * 7.1) * 0.14), 0.8 + (i % 3) * 0.25, 0.7, 0.9, i, i * 2, 0);
      }
    }
  }
  update();
  return { root, head, shield, rear, erector, backupG, update, R, shieldLen, tailX: -0.3 - shieldLen };
}
