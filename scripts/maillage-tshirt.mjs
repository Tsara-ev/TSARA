// Génère le maillage 3D du buste de mannequin et du t-shirt TSARA X CLA.
// Lancement : node scripts/maillage-tshirt.mjs  →  public/models/tshirt.bin
//
// Les deux formes sont décrites par des champs de distance (sphères étirées, gélules)
// fondus entre eux, puis transformées en surface (« surface nets »). Le t-shirt est
// une seule pièce continue : corps, épaules et manches, ouverte au col, aux manches
// et à l'ourlet. Les bords ouverts sont exportés à part pour poser les bords-côtes.
import { writeFileSync, mkdirSync } from "node:fs";

let PAS = 0.006; // 6 mm
const BOITE = { x: [-0.46, 0.46], y: [-0.34, 0.58], z: [-0.17, 0.17] };

// ---------- outils ----------
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const smin = (a, b, k) => {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return b * (1 - h) + a * h - k * h * (1 - h);
};
const ellipsoide = (x, y, z, c, r) => {
  const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2];
  return (Math.hypot(px, py, pz) - 1) * Math.min(...r);
};
const gelule = (x, y, z, a, b, ra, rb = ra) => {
  const pa = [x - a[0], y - a[1], z - a[2]], ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const h = clamp((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2), 0, 1);
  return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - (ra + (rb - ra) * h);
};

// ---------- formes ----------
const EPAULE = 0.168;
const MANCHE = (s) => ({ a: [s * 0.15, 0.36, -0.004], b: [s * 0.38, 0.15, 0.008] });

function torse(x, y, z) {
  let d = ellipsoide(x, y, z, [0, 0.2, 0.004], [0.166, 0.2, 0.106]);
  d = smin(d, ellipsoide(x, y, z, [0, -0.02, 0], [0.146, 0.2, 0.094]), 0.07);
  d = smin(d, ellipsoide(x, y, z, [0, -0.21, 0], [0.163, 0.14, 0.104]), 0.07);
  d = smin(d, gelule(x, y, z, [-0.15, 0.362, -0.006], [0.15, 0.362, -0.006], 0.05), 0.07);
  return d;
}

function buste(x, y, z) {
  let d = torse(x, y, z);
  d = smin(d, gelule(x, y, z, [0, 0.37, -0.01], [0, 0.5, -0.004], 0.048, 0.044), 0.05);
  d = smin(d, ellipsoide(x, y, z, [0, 0.505, -0.004], [0.046, 0.03, 0.044]), 0.02);
  return Math.max(d, -0.31 - y); // base plate
}

function tshirt(x, y, z) {
  // Le haut suit la poitrine et les épaules, le bas tombe droit (coupe t-shirt).
  // Un tube droit coiffé d'un demi-ellipsoïde de même section : aucun raccord, aucune bosse.
  const tombe = (Math.hypot(x / 0.182, (z - 0.002) / 0.116) - 1) * 0.116;
  let d = Math.min(Math.max(tombe, y - 0.27, -0.4 - y), ellipsoide(x, y, z, [0, 0.27, 0.002], [0.182, 0.125, 0.116]));
  d = smin(d, gelule(x, y, z, [-0.152, 0.366, -0.006], [0.152, 0.366, -0.006], 0.056), 0.07);
  for (const s of [1, -1]) {
    const m = MANCHE(s);
    d = smin(d, gelule(x, y, z, m.a, m.b, 0.074, 0.068), 0.022);
  }
  return d - 0.006;
}

// ---------- surface nets ----------
function maillage(f) {
  const nx = Math.round((BOITE.x[1] - BOITE.x[0]) / PAS) + 1;
  const ny = Math.round((BOITE.y[1] - BOITE.y[0]) / PAS) + 1;
  const nz = Math.round((BOITE.z[1] - BOITE.z[0]) / PAS) + 1;
  const id = (i, j, k) => i + nx * (j + ny * k);
  const val = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++)
        val[id(i, j, k)] = f(BOITE.x[0] + i * PAS, BOITE.y[0] + j * PAS, BOITE.z[0] + k * PAS);

  const cellule = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const cid = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k);
  const pos = [];
  const coins = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const aretes = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const v = coins.map(([a, b, c]) => val[id(i + a, j + b, k + c)]);
        let neg = 0;
        for (const x of v) if (x < 0) neg++;
        if (neg === 0 || neg === 8) continue;
        let sx = 0, sy = 0, sz = 0, n = 0;
        for (const [a, b] of aretes) {
          if (v[a] < 0 === v[b] < 0) continue;
          const t = v[a] / (v[a] - v[b]);
          sx += coins[a][0] + (coins[b][0] - coins[a][0]) * t;
          sy += coins[a][1] + (coins[b][1] - coins[a][1]) * t;
          sz += coins[a][2] + (coins[b][2] - coins[a][2]) * t;
          n++;
        }
        cellule[cid(i, j, k)] = pos.length / 3;
        pos.push(BOITE.x[0] + (i + sx / n) * PAS, BOITE.y[0] + (j + sy / n) * PAS, BOITE.z[0] + (k + sz / n) * PAS);
      }

  const tri = [];
  const quad = (a, b, c, d, inv) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (inv) tri.push(a, b, c, a, c, d);
    else tri.push(a, c, b, a, d, c);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const v0 = val[id(i, j, k)];
        // arête x
        const vx = val[id(i + 1, j, k)];
        if (v0 < 0 !== vx < 0)
          quad(cellule[cid(i, j - 1, k - 1)], cellule[cid(i, j, k - 1)], cellule[cid(i, j, k)], cellule[cid(i, j - 1, k)], v0 < 0);
        const vy = val[id(i, j + 1, k)];
        if (v0 < 0 !== vy < 0)
          quad(cellule[cid(i - 1, j, k - 1)], cellule[cid(i - 1, j, k)], cellule[cid(i, j, k)], cellule[cid(i, j, k - 1)], v0 < 0);
        const vz = val[id(i, j, k + 1)];
        if (v0 < 0 !== vz < 0)
          quad(cellule[cid(i - 1, j - 1, k)], cellule[cid(i, j - 1, k)], cellule[cid(i, j, k)], cellule[cid(i - 1, j, k)], v0 < 0);
      }
  return { pos, tri };
}

// ---------- découpes, lissage, plis ----------
function decouper(m, garder) {
  const tri = [];
  for (let t = 0; t < m.tri.length; t += 3) {
    const [a, b, c] = [m.tri[t], m.tri[t + 1], m.tri[t + 2]];
    const cx = (m.pos[a * 3] + m.pos[b * 3] + m.pos[c * 3]) / 3;
    const cy = (m.pos[a * 3 + 1] + m.pos[b * 3 + 1] + m.pos[c * 3 + 1]) / 3;
    const cz = (m.pos[a * 3 + 2] + m.pos[b * 3 + 2] + m.pos[c * 3 + 2]) / 3;
    if (garder(cx, cy, cz)) tri.push(a, b, c);
  }
  // Renumérote et ne garde que la plus grande pièce connexe (enlève les miettes).
  const voisins = new Map();
  for (let t = 0; t < tri.length; t += 3)
    for (let e = 0; e < 3; e++) {
      const a = tri[t + e], b = tri[t + ((e + 1) % 3)];
      if (!voisins.has(a)) voisins.set(a, []);
      if (!voisins.has(b)) voisins.set(b, []);
      voisins.get(a).push(b);
      voisins.get(b).push(a);
    }
  const piece = new Map();
  let meilleure = -1, tailleMax = 0, num = 0;
  for (const s of voisins.keys()) {
    if (piece.has(s)) continue;
    const pile = [s];
    piece.set(s, num);
    let n = 0;
    while (pile.length) {
      const u = pile.pop();
      n++;
      for (const w of voisins.get(u) || []) if (!piece.has(w)) (piece.set(w, num), pile.push(w));
    }
    if (n > tailleMax) (tailleMax = n), (meilleure = num);
    num++;
  }
  const nouveau = new Map(), pos = [], out = [];
  for (let t = 0; t < tri.length; t += 3) {
    if (piece.get(tri[t]) !== meilleure) continue;
    for (let e = 0; e < 3; e++) {
      const a = tri[t + e];
      if (!nouveau.has(a)) (nouveau.set(a, pos.length / 3), pos.push(m.pos[a * 3], m.pos[a * 3 + 1], m.pos[a * 3 + 2]));
      out.push(nouveau.get(a));
    }
  }
  return { pos, tri: out };
}

function bords(m) {
  const compte = new Map();
  for (let t = 0; t < m.tri.length; t += 3)
    for (let e = 0; e < 3; e++) {
      const a = m.tri[t + e], b = m.tri[t + ((e + 1) % 3)];
      const cle = a < b ? `${a},${b}` : `${b},${a}`;
      compte.set(cle, (compte.get(cle) || 0) + 1);
    }
  const bord = new Set();
  const suivant = new Map();
  for (const [cle, n] of compte) {
    if (n !== 1) continue;
    const [a, b] = cle.split(",").map(Number);
    bord.add(a);
    bord.add(b);
    for (const [u, w] of [[a, b], [b, a]]) {
      if (!suivant.has(u)) suivant.set(u, []);
      suivant.get(u).push(w);
    }
  }
  const vus = new Set(), boucles = [];
  for (const s of suivant.keys()) {
    if (vus.has(s)) continue;
    const boucle = [s];
    vus.add(s);
    let prec = -1, cur = s;
    for (;;) {
      const nxt = (suivant.get(cur) || []).find((w) => w !== prec && !vus.has(w));
      if (nxt === undefined) break;
      boucle.push(nxt);
      vus.add(nxt);
      prec = cur;
      cur = nxt;
    }
    if (boucle.length > 20) boucles.push(boucle);
  }
  return { bord, boucles };
}

function lisser(m, iterations, fixes = new Set()) {
  const n = m.pos.length / 3;
  const voisins = Array.from({ length: n }, () => new Set());
  for (let t = 0; t < m.tri.length; t += 3)
    for (let e = 0; e < 3; e++) {
      const a = m.tri[t + e], b = m.tri[t + ((e + 1) % 3)];
      voisins[a].add(b);
      voisins[b].add(a);
    }
  const passe = (f) => {
    const nouv = m.pos.slice();
    for (let i = 0; i < n; i++) {
      if (fixes.has(i) || !voisins[i].size) continue;
      let sx = 0, sy = 0, sz = 0;
      for (const w of voisins[i]) (sx += m.pos[w * 3]), (sy += m.pos[w * 3 + 1]), (sz += m.pos[w * 3 + 2]);
      const k = voisins[i].size;
      nouv[i * 3] += f * (sx / k - m.pos[i * 3]);
      nouv[i * 3 + 1] += f * (sy / k - m.pos[i * 3 + 1]);
      nouv[i * 3 + 2] += f * (sz / k - m.pos[i * 3 + 2]);
    }
    m.pos = nouv;
  };
  for (let i = 0; i < iterations; i++) (passe(0.55), passe(-0.58)); // Taubin : lisse sans rétrécir
  return voisins;
}

function normales(m) {
  const n = new Float32Array(m.pos.length);
  for (let t = 0; t < m.tri.length; t += 3) {
    const [a, b, c] = [m.tri[t] * 3, m.tri[t + 1] * 3, m.tri[t + 2] * 3];
    const e1 = [m.pos[b] - m.pos[a], m.pos[b + 1] - m.pos[a + 1], m.pos[b + 2] - m.pos[a + 2]];
    const e2 = [m.pos[c] - m.pos[a], m.pos[c + 1] - m.pos[a + 1], m.pos[c + 2] - m.pos[a + 2]];
    const nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0];
    for (const v of [a, b, c]) (n[v] += nx), (n[v + 1] += ny), (n[v + 2] += nz);
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l;
    n[i + 1] /= l;
    n[i + 2] /= l;
  }
  return n;
}

// Plis : tombé vertical dans le bas, plis d'aisselle en biais, froissé léger aux manches.
function plisser(m, fixes) {
  const n = normales(m);
  for (let i = 0; i < m.pos.length / 3; i++) {
    if (fixes.has(i)) continue;
    const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2];
    const phi = Math.atan2(x, z);
    const flanc = Math.abs(Math.sin(phi));
    let d = 0;
    // Tombé : plis verticaux sous la poitrine, plus profonds vers l'ourlet et sur les flancs.
    const tombe = smooth(0.17, -0.2, y) * (0.45 + 0.75 * flanc);
    const motif = Math.sin(phi * 7 + 0.9 * Math.sin(phi * 3 + 1.3) + y * 2) * (0.65 + 0.35 * Math.sin(phi * 13 + y * 7));
    d += 0.0045 * tombe * motif;
    // Aisselles : plis allongés en biais, du dessous de la manche vers la taille.
    for (const s of [1, -1]) {
      const ox = s * 0.165, oy = 0.255;
      const dir = [-s * 0.42, -0.91]; // vers le bas et l'intérieur
      const px = x - ox, py = y - oy;
      const t = px * dir[0] + py * dir[1]; // le long du pli
      const w = px * -dir[1] + py * dir[0]; // en travers
      const fenetre = smooth(-0.01, 0.03, t) * smooth(0.22, 0.06, t);
      d += 0.0035 * fenetre * Math.exp(-(w * w) / 0.0035) * Math.sin(w * 95 + 0.6) * (0.4 + 0.6 * flanc);
    }
    // Manches : plis souples en travers, surtout sous le bras.
    if (Math.abs(x) > 0.19) {
      const t = smooth(0.19, 0.25, Math.abs(x));
      const le = Math.abs(x) * 0.74 - y * 0.67; // position le long de la manche
      d += 0.0022 * t * Math.sin(le * 75 + phi * 1.5) * (0.6 + 0.4 * Math.cos(phi * 2));
    }
    m.pos[i * 3] += n[i * 3] * d;
    m.pos[i * 3 + 1] += n[i * 3 + 1] * d;
    m.pos[i * 3 + 2] += n[i * 3 + 2] * d;
  }
}

function boucleLissee(m, boucle, n = 96) {
  let pts = boucle.map((i) => [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]);
  for (let it = 0; it < 6; it++)
    pts = pts.map((_, i) => {
      const a = pts[(i - 1 + pts.length) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length];
      return [0, 1, 2].map((k) => (a[k] + 2 * b[k] + c[k]) / 4);
    });
  // rééchantillonne à n points régulièrement espacés
  const L = [0];
  for (let i = 1; i <= pts.length; i++) {
    const a = pts[i - 1], b = pts[i % pts.length];
    L.push(L[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
  }
  const out = [];
  for (let s = 0; s < n; s++) {
    const cible = (s / n) * L[L.length - 1];
    let j = 1;
    while (L[j] < cible) j++;
    const t = (cible - L[j - 1]) / (L[j] - L[j - 1] || 1);
    const a = pts[j - 1], b = pts[j % pts.length];
    out.push(...[0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t));
  }
  return out;
}

// ---------- assemblage ----------
console.time("buste");
PAS = 0.008;
let mBuste = maillage(buste);
PAS = 0.006;
lisser(mBuste, 6);
console.timeEnd("buste");

console.time("t-shirt");
let mTee = maillage(tshirt);
const garder = (x, y, z) => {
  if (y < -0.235) return false; // ourlet
  // encolure : un peu plus basse devant
  if (y > 0.3 && Math.hypot(x / 0.094, (z - 0.004) / 0.08) < 1 && y > 0.398 - 0.2 * Math.max(z, 0)) return false;
  for (const s of [1, -1]) {
    const m = MANCHE(s);
    const dir = [m.b[0] - m.a[0], m.b[1] - m.a[1], m.b[2] - m.a[2]];
    const l = Math.hypot(...dir);
    const t = ((x - m.a[0]) * dir[0] + (y - m.a[1]) * dir[1] + (z - m.a[2]) * dir[2]) / l;
    const px = x - m.a[0] - (dir[0] / l) * t, py = y - m.a[1] - (dir[1] / l) * t, pz = z - m.a[2] - (dir[2] / l) * t;
    if (x * s > 0.2 && t > 0.25 && Math.hypot(px, py, pz) < 0.095) return false; // bout de manche
  }
  return true;
};
mTee = decouper(mTee, garder);
// Bords nets : on lisse chaque bord le long de lui-même, puis on le pose
// exactement sur son plan de coupe (bas droit, manches coupées droit).
{
  const bord = bords(mTee).bord;
  const voisinsBord = new Map();
  for (let t = 0; t < mTee.tri.length; t += 3)
    for (let e = 0; e < 3; e++) {
      const a = mTee.tri[t + e], b = mTee.tri[t + ((e + 1) % 3)];
      if (!bord.has(a) || !bord.has(b)) continue;
      if (!voisinsBord.has(a)) voisinsBord.set(a, new Set());
      if (!voisinsBord.has(b)) voisinsBord.set(b, new Set());
      voisinsBord.get(a).add(b);
      voisinsBord.get(b).add(a);
    }
  for (let it = 0; it < 12; it++) {
    const nouv = mTee.pos.slice();
    for (const [i, vs] of voisinsBord) {
      if (vs.size < 2) continue;
      for (let k = 0; k < 3; k++) {
        let m = 0;
        for (const w of vs) m += mTee.pos[w * 3 + k];
        nouv[i * 3 + k] = 0.5 * mTee.pos[i * 3 + k] + 0.5 * (m / vs.size);
      }
    }
    mTee.pos = nouv;
  }
  for (const i of bord) {
    const x = mTee.pos[i * 3], y = mTee.pos[i * 3 + 1], z = mTee.pos[i * 3 + 2];
    if (y < -0.2) mTee.pos[i * 3 + 1] = -0.235;
    else if (Math.abs(x) > 0.12 && y < 0.33) {
      const m = MANCHE(Math.sign(x));
      const d = [m.b[0] - m.a[0], m.b[1] - m.a[1], m.b[2] - m.a[2]];
      const l = Math.hypot(...d);
      const t = ((x - m.a[0]) * d[0] + (y - m.a[1]) * d[1] + (z - m.a[2]) * d[2]) / l;
      for (let k = 0; k < 3; k++) mTee.pos[i * 3 + k] -= ((t - 0.25) * d[k]) / l;
    }
  }
  lisser(mTee, 22, bord);
}
plisser(mTee, new Set());
// Bords ouverts, rangés par découpe puis triés par angle autour de leur centre.
const groupes = { ourlet: [], col: [], mancheD: [], mancheG: [] };
for (const i of bords(mTee).bord) {
  const x = mTee.pos[i * 3], y = mTee.pos[i * 3 + 1];
  if (y < -0.2) groupes.ourlet.push(i);
  else if (y > 0.33 && Math.abs(x) < 0.14) groupes.col.push(i);
  else if (x > 0.12) groupes.mancheD.push(i);
  else if (x < -0.12) groupes.mancheG.push(i);
}
const trier = (ids, axe) => {
  const pts = ids.map((i) => [mTee.pos[i * 3], mTee.pos[i * 3 + 1], mTee.pos[i * 3 + 2]]);
  const c = [0, 1, 2].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length);
  // repère du plan de coupe
  const n = axe;
  const u = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const e1 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const l1 = Math.hypot(...e1); e1.forEach((v, k) => (e1[k] = v / l1));
  const e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
  const ang = (p) => { const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; return Math.atan2(d[0] * e2[0] + d[1] * e2[1] + d[2] * e2[2], d[0] * e1[0] + d[1] * e1[1] + d[2] * e1[2]); };
  return ids.map((i, k) => [i, ang(pts[k])]).sort((a, b) => a[1] - b[1]).map(([i]) => i);
};
const dirManche = (s) => { const m = MANCHE(s); const d = [m.b[0] - m.a[0], m.b[1] - m.a[1], m.b[2] - m.a[2]]; const l = Math.hypot(...d); return d.map((v) => v / l); };
const boucles = [
  trier(groupes.ourlet, [0, 1, 0]),
  trier(groupes.col, [0, 1, 0.3]),
  trier(groupes.mancheD, dirManche(1)),
  trier(groupes.mancheG, dirManche(-1)),
].map((b) => boucleLissee(mTee, b, 128));
console.log(Object.fromEntries(Object.entries(groupes).map(([k, v]) => [k, v.length])));
console.timeEnd("t-shirt");

// ---------- écriture ----------
// Positions en entiers 16 bits (1/50 mm près), indices 16 bits ; chaque bloc aligné sur 4 octets.
const ECHELLE = 0.6 / 32767;
const q = (a) => Int16Array.from(a, (v) => Math.round(v / ECHELLE));
if (mBuste.pos.length / 3 > 65535 || mTee.pos.length / 3 > 65535) throw new Error("trop de sommets");
const entete = new Uint32Array([mBuste.pos.length / 3, mBuste.tri.length, mTee.pos.length / 3, mTee.tri.length, boucles.length, ...boucles.map((b) => b.length / 3)]);
const parts = [entete, q(mBuste.pos), Uint16Array.from(mBuste.tri), q(mTee.pos), Uint16Array.from(mTee.tri), ...boucles.map((b) => Float32Array.from(b))];
const aligne = (n) => Math.ceil(n / 4) * 4;
const total = parts.reduce((s, p) => s + aligne(p.byteLength), 0);
const buf = Buffer.alloc(total);
let o = 0;
for (const p of parts) (Buffer.from(p.buffer, p.byteOffset, p.byteLength).copy(buf, o), (o += aligne(p.byteLength)));
mkdirSync("public/models", { recursive: true });
writeFileSync("public/models/tshirt.bin", buf);
console.log({ buste: mBuste.pos.length / 3, tee: mTee.pos.length / 3, boucles: boucles.length, ko: Math.round(total / 1024) });
