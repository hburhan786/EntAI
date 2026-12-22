import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import robotBytes from '../robot.glb';

{
const D = JSON.parse(document.getElementById('data').textContent);
const R = D.registry, F = D.facts;
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const setProgress = (p, t) => { $('#bar i').style.width = Math.round(p * 100) + '%'; if (t) $('#loadtxt').textContent = t; };

// ---------- people and companies ----------
const people = {};
const ceo = { ...R.ceo, role: R.ceo.title, level: 'ceo', company: 'dev-sensei' };
people[ceo.id] = ceo;
for (const c of R.companies) for (const s of c.staff) people[s.id] = { ...s, company: c.id };
for (const [id, f] of Object.entries(F.people)) if (people[id]) Object.assign(people[id], f, { company: f.company });
const companies = {};
for (const c of R.companies) companies[c.id] = { ...c, ...(F.companies[c.id] || {}) };
for (const i of R.ideas) companies[i.id] = { id: i.id, name: i.name, type: 'idea', status: 'idea', tagline: i.note, mission: i.note, staff: [] };

// ---------- renderer ----------
const coarse = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
let quality = coarse ? 'low' : 'high';
try { quality = localStorage.getItem('ds-quality') || quality; } catch (e) {}
const wrap = $('#scene');
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, quality === 'high' ? 1.75 : 1.25));
renderer.setSize(wrap.clientWidth, wrap.clientHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.85;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
wrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xbfd1e5, 220, 620);
const camera = new THREE.PerspectiveCamera(42, wrap.clientWidth / wrap.clientHeight, 0.5, 2000);
camera.position.set(150, 120, 190);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 12, 0);
controls.enableDamping = true; controls.dampingFactor = 0.07;
controls.maxPolarAngle = 1.42; controls.minDistance = 6; controls.maxDistance = 460;
controls.screenSpacePanning = false;

// ---------- canvas textures ----------
function canvasTex(w, h, draw, color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);
let seed = 7; const srand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const asphalt = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#3a3c40'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = 40 + Math.random() * 40; g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
});
asphalt.repeat.set(60, 60);
const pavement = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#b9b5ad'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 3000; i++) { const v = 160 + Math.random() * 50; g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  g.strokeStyle = 'rgba(90,85,80,.35)'; g.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
});
const grass = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#4d7a3a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12000; i++) { g.fillStyle = `hsl(${rnd(85, 110)},${rnd(30, 45)}%,${rnd(22, 38)}%)`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 2.5); }
});
// facade: color + emissive (lit windows)
function facadeTextures(style) {
  const cols = 4, rows = 4, S = 256;
  const lit = [];
  for (let i = 0; i < cols * rows; i++) lit.push(Math.random() < 0.33);
  const map = canvasTex(S, S, (g) => {
    g.fillStyle = style.frame; g.fillRect(0, 0, S, S);
    const cw = S / cols, rh = S / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const grd = g.createLinearGradient(0, r * rh, 0, (r + 1) * rh);
      grd.addColorStop(0, style.glassTop); grd.addColorStop(1, style.glass);
      g.fillStyle = grd; g.fillRect(c * cw + style.m, r * rh + style.m, cw - style.m * 2, rh - style.m * 2 - style.sill);
    }
  });
  const emi = canvasTex(S, S, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
    const cw = S / cols, rh = S / rows;
    lit.forEach((on, i) => {
      if (!on) return; const c = i % cols, r = (i / cols) | 0;
      g.fillStyle = ['#ffd9a0', '#fff1cf', '#cfe6ff', '#ffc27a'][(Math.random() * 4) | 0];
      g.globalAlpha = rnd(0.55, 1);
      g.fillRect(c * cw + style.m, r * rh + style.m, cw - style.m * 2, rh - style.m * 2 - style.sill);
    });
  });
  const rough = canvasTex(S, S, (g) => {
    g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, S, S);
    const cw = S / cols, rh = S / rows; g.fillStyle = '#1c1c1c';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) g.fillRect(c * cw + style.m, r * rh + style.m, cw - style.m * 2, rh - style.m * 2 - style.sill);
  }, false);
  return { map, emi, rough };
}
const facadeStyles = [
  { frame: '#8d8a84', glass: '#20303f', glassTop: '#4b6278', m: 7, sill: 8 },
  { frame: '#c9c1b2', glass: '#2b2f36', glassTop: '#56606c', m: 10, sill: 12 },
  { frame: '#3b3f45', glass: '#1d2b36', glassTop: '#3e5a70', m: 4, sill: 4 },
  { frame: '#a46a4f', glass: '#272a2e', glassTop: '#4f5761', m: 12, sill: 14 },
  { frame: '#e4e2dc', glass: '#24394a', glassTop: '#5f88a6', m: 5, sill: 6 },
].map(facadeTextures);

function textTex(lines, opt = {}) {
  const w = opt.w || 1024, h = opt.h || 256;
  return canvasTex(w, h, (g) => {
    g.fillStyle = opt.bg || 'rgba(0,0,0,0)'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => {
      g.font = `${l.weight || 800} ${l.size}px Inter, "Segoe UI", Arial, sans-serif`;
      g.fillStyle = l.color || '#fff';
      if (l.glow) { g.shadowColor = l.glow; g.shadowBlur = 24; }
      g.fillText(l.text, w / 2, l.y ?? (h / (lines.length + 1)) * (i + 1));
      g.shadowBlur = 0;
    });
  });
}

// ---------- materials ----------
const M = {
  asphalt: new THREE.MeshStandardMaterial({ map: asphalt, roughness: 0.92 }),
  pave: new THREE.MeshStandardMaterial({ map: pavement, roughness: 0.85 }),
  grass: new THREE.MeshStandardMaterial({ map: grass, roughness: 1 }),
  concrete: new THREE.MeshStandardMaterial({ color: 0xb8b4ac, roughness: 0.8 }),
  darkMetal: new THREE.MeshStandardMaterial({ color: 0x2a2e33, roughness: 0.4, metalness: 0.8 }),
  steel: new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.35, metalness: 0.9 }),
  roof: new THREE.MeshStandardMaterial({ color: 0x5b5d60, roughness: 0.9 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.6 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x9c6b43, roughness: 0.55 }),
  desk: new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.45 }),
  chair: new THREE.MeshStandardMaterial({ color: 0x23272d, roughness: 0.6 }),
  carpet: new THREE.MeshStandardMaterial({ color: 0x5d6670, roughness: 1 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x3f7d3a, roughness: 0.9, flatShading: true }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 1 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.5, metalness: 0.3 }),
  lamp: new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xffe2a8, emissiveIntensity: 0 }),
  ceiling: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: 1.2 }),
  white_line: new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.7 }),
};
const glassMats = [];
function glassMat(tint = 0x6f8fa8) {
  const m = new THREE.MeshPhysicalMaterial({ color: tint, metalness: 0.1, roughness: 0.03, transparent: true, opacity: 0.26, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide, clearcoat: 1 });
  m.userData.base = 0.32; glassMats.push(m); return m;
}
const screenTex = canvasTex(256, 160, (g, w, h) => {
  g.fillStyle = '#0d1726'; g.fillRect(0, 0, w, h);
  const cs = ['#7fd1ff', '#c792ea', '#ffcb6b', '#89ddff', '#a5e075'];
  for (let i = 0; i < 12; i++) { g.fillStyle = cs[i % 5]; g.fillRect(12 + (i % 3) * 14, 10 + i * 12, rnd(40, 180), 5); }
});
const screenMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 1.1 });

const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
function add(parent, mesh, x, y, z, cast = true, recv = true) { mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = recv; parent.add(mesh); return mesh; }

// ---------- city layout ----------
const BLOCK = 60, ROAD = 16, STEP = BLOCK + ROAD; // 76
const N = 3; // blocks from -3..3
const city = new THREE.Group(); scene.add(city);
add(city, new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), M.asphalt), 0, 0, 0, false, true);
const farGrass = new THREE.Mesh(new THREE.RingGeometry(560, 1400, 64).rotateX(-Math.PI / 2), M.grass);
add(city, farGrass, 0, 0.02, 0, false, true);
grass.repeat.set(4, 4);

// lane markings (instanced)
const dashGeo = new THREE.PlaneGeometry(0.25, 3).rotateX(-Math.PI / 2);
const roadsAt = []; for (let i = -N; i <= N + 1; i++) roadsAt.push((i - 0.5) * STEP);
const dashes = new THREE.InstancedMesh(dashGeo, M.white_line, 2400);
let di = 0; const dm = new THREE.Matrix4(); const q = new THREE.Quaternion(); const one = new THREE.Vector3(1, 1, 1);
const LIM = (N + 0.5) * STEP;
for (const r of roadsAt) for (let s = -LIM; s < LIM; s += 7) {
  if (roadsAt.some(o => Math.abs(o - s) < ROAD / 2 + 1)) continue;
  dm.compose(new THREE.Vector3(r, 0.03, s), q.identity(), one); dashes.setMatrixAt(di++, dm);
  dm.compose(new THREE.Vector3(s, 0.03, r), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), one); dashes.setMatrixAt(di++, dm);
}
dashes.count = di; dashes.receiveShadow = true; city.add(dashes);
// crosswalks
const zebraGeo = new THREE.PlaneGeometry(0.7, 4.5).rotateX(-Math.PI / 2);
const zebra = new THREE.InstancedMesh(zebraGeo, M.white_line, 3000); let zi = 0;
for (const rx of roadsAt) for (const rz of roadsAt) for (const side of [-1, 1]) for (let k = -6; k <= 6; k++) {
  dm.compose(new THREE.Vector3(rx + k * 1.2, 0.035, rz + side * (ROAD / 2 + 2.6)), q.identity(), one); zebra.setMatrixAt(zi++, dm);
  dm.compose(new THREE.Vector3(rx + side * (ROAD / 2 + 2.6), 0.035, rz + k * 1.2), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), one); zebra.setMatrixAt(zi++, dm);
}
zebra.count = zi; city.add(zebra);

// sidewalks + blocks
const blockGeo = new THREE.BoxGeometry(BLOCK, 0.3, BLOCK);
pavement.repeat.set(12, 12);
const blocks = [];
for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
  const b = new THREE.Mesh(blockGeo, M.pave); add(city, b, i * STEP, 0.15, j * STEP, false, true); blocks.push([i, j]);
}

// trees, street lamps (instanced)
const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 3, 6); trunkGeo.translate(0, 1.5, 0);
const crownGeo = new THREE.IcosahedronGeometry(2.1, 1); crownGeo.translate(0, 4.3, 0);
const trunks = new THREE.InstancedMesh(trunkGeo, M.trunk, 600), crowns = new THREE.InstancedMesh(crownGeo, M.leaf, 600);
trunks.castShadow = crowns.castShadow = true; crowns.receiveShadow = true;
const poleGeo = new THREE.CylinderGeometry(0.09, 0.12, 7, 6); poleGeo.translate(0, 3.5, 0);
const headGeo = new THREE.BoxGeometry(1.2, 0.18, 0.45); headGeo.translate(0.5, 7, 0);
const poles = new THREE.InstancedMesh(poleGeo, M.darkMetal, 400), heads = new THREE.InstancedMesh(headGeo, M.lamp, 400);
poles.castShadow = true;
let ti = 0, li = 0; const col = new THREE.Color();
function tree(x, z, s = 1) {
  const sc = s * rnd(0.8, 1.25);
  dm.compose(new THREE.Vector3(x, 0.3, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(0, 6)), new THREE.Vector3(sc, sc, sc));
  trunks.setMatrixAt(ti, dm); crowns.setMatrixAt(ti, dm);
  crowns.setColorAt(ti, col.setHSL(rnd(0.24, 0.33), rnd(0.35, 0.55), rnd(0.25, 0.4))); ti++;
  trunks.count = crowns.count = ti; trunks.instanceMatrix.needsUpdate = crowns.instanceMatrix.needsUpdate = true; if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
}
for (const [i, j] of blocks) {
  const cx = i * STEP, cz = j * STEP, e = BLOCK / 2 - 2.2;
  for (let s = -e + 4; s <= e - 4; s += 11) {
    for (const [x, z, a] of [[cx + s, cz - e, Math.PI / 2], [cx + s, cz + e, -Math.PI / 2], [cx - e, cz + s, 0], [cx + e, cz + s, Math.PI]]) {
      if ((Math.round(s / 11) & 1) === 0) {
        dm.compose(new THREE.Vector3(x, 0.3, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a + Math.PI), one);
        poles.setMatrixAt(li, dm); heads.setMatrixAt(li, dm); li++;
      } else if (!(Math.abs(x) < 24 && z > 20 && z < 40)) tree(x, z, 0.9); // keep the view of the HQ plaza free
    }
  }
}
trunks.count = crowns.count = ti; poles.count = heads.count = li;

// ---------- buildings ----------
const blinkers = [], cranes = [];
const pickables = []; // meshes with userData.pick
const companyObjs = {}; // id -> {group, center, height, glass[], floors[], labelY}
function filler(cx, cz, w, d, h) {
  const st = facadeStyles[(srand() * facadeStyles.length) | 0];
  const rep = new THREE.Vector2(Math.max(1, Math.round(w / 3.2)) / 4, Math.max(1, Math.round(h / 3.6)) / 4);
  const map = st.map.clone(); map.repeat.copy(rep);
  const emi = st.emi.clone(); emi.repeat.copy(rep);
  const rough = st.rough.clone(); rough.repeat.copy(rep);
  const fm = new THREE.MeshStandardMaterial({ map, emissiveMap: emi, emissive: 0xffffff, emissiveIntensity: 0, roughnessMap: rough, roughness: 1, metalness: 0.25 });
  fm.userData.night = true; nightMats.push(fm);
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [fm, fm, M.roof, M.roof, fm, fm]);
  add(city, g, cx, h / 2 + 0.3, cz);
  if (h > 20 && srand() < 0.6) { // rooftop units
    add(city, box(w * 0.3, 2.2, d * 0.3, M.steel), cx + w * 0.15, h + 1.4, cz - d * 0.1);
    add(city, box(1.2, 1.2, 1.2, M.darkMetal), cx - w * 0.25, h + 0.9, cz + d * 0.25);
  }
}
const nightMats = [];
const special = { '0,0': 'dev-sensei', '1,-1': 'reel-brain', '-1,0': 'find-travail', '0,1': 'idea-clipping', '1,1': 'idea-trading', '1,0': 'plot', '-1,-1': 'plot', '0,-1': 'plot', '-1,1': 'plot' };
for (const [i, j] of blocks) {
  if (special[i + ',' + j]) continue;
  const cx = i * STEP, cz = j * STEP; const ring = Math.max(Math.abs(i), Math.abs(j));
  const lots = srand() < 0.5 ? [[-13, -13], [13, -13], [-13, 13], [13, 13]] : [[-12, 0], [13, -12], [13, 13]];
  for (const [ox, oz] of lots) {
    if (srand() < 0.12) { for (let k = 0; k < 4; k++) tree(cx + ox + rnd(-6, 6), cz + oz + rnd(-6, 6)); continue; }
    const w = rnd(14, 22), d = lots.length === 3 && ox < 0 ? rnd(30, 44) : rnd(14, 22);
    const h = ring === 1 ? rnd(9, 22) : ring === 2 ? rnd(16, 62) : rnd(10, 36);
    filler(cx + ox, cz + oz, w, d, h);
  }
}

// HTML labels
const labels = [];
function label(text, cls, obj, offY, onClick) {
  const el = document.createElement('button'); el.className = 'tag ' + cls; el.textContent = text; el.tabIndex = -1;
  if (onClick) el.addEventListener('click', e => { e.stopPropagation(); onClick(); });
  $('#labels').appendChild(el);
  const L = { el, obj, off: new THREE.Vector3(0, offY, 0), cls }; labels.push(L); return L;
}

// interior props
function deskSet(g, x, y, z, rot = 0) {
  const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = rot; g.add(s);
  add(s, box(1.6, 0.05, 0.8, M.desk), 0, 0.75, 0);
  for (const [a, b] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) add(s, box(0.05, 0.75, 0.05, M.darkMetal), a, 0.375, b, false);
  add(s, box(0.75, 0.45, 0.04, M.darkMetal), 0, 1.07, -0.28, true);
  add(s, new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), screenMat), 0, 1.07, -0.257, false, false);
  add(s, box(0.05, 0.25, 0.05, M.darkMetal), 0, 0.88, -0.3, false);
  add(s, box(0.45, 0.02, 0.15, M.chair), 0, 0.79, 0.05, false);
  return s;
}
function chair(g, x, y, z, rot) {
  const c = new THREE.Group(); c.position.set(x, y, z); c.rotation.y = rot; g.add(c);
  add(c, box(0.5, 0.08, 0.5, M.chair), 0, 0.48, 0); add(c, box(0.5, 0.6, 0.06, M.chair), 0, 0.82, 0.24);
  add(c, new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45), M.steel), 0, 0.23, 0, false);
  return c;
}
function plant(g, x, y, z) {
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.5, 10), M.white), x, y + 0.25, z);
  const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), M.leaf); p.scale.y = 1.4; add(g, p, x, y + 0.95, z);
}
function shelf(g, x, y, z, rot) {
  const books = canvasTex(256, 256, (c) => { c.fillStyle = '#5a3d27'; c.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) { let xx = 4; while (xx < 250) { const bw = rnd(6, 14); c.fillStyle = `hsl(${rnd(0, 360)},${rnd(30, 60)}%,${rnd(25, 55)}%)`; c.fillRect(xx, r * 64 + 8, bw - 1, 52); xx += bw; } } });
  const s = box(3, 2.4, 0.4, [M.wood, M.wood, M.wood, M.wood, new THREE.MeshStandardMaterial({ map: books, roughness: 0.8 }), M.wood]);
  s.rotation.y = rot; add(g, s, x, y + 1.2, z);
}
function board(g, x, y, z, rot, lines) {
  const t = textTex(lines, { w: 1024, h: 512, bg: '#fbfbf8' });
  const b = box(4.5, 2.2, 0.08, [M.white, M.white, M.white, M.white, new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }), M.white]);
  b.rotation.y = rot; add(g, b, x, y + 1.7, z);
}

function lounge(g, x, z, rot = 0) {
  const l = new THREE.Group(); l.position.set(x, 0.36, z); l.rotation.y = rot; g.add(l);
  add(l, box(4.2, 0.02, 3, new THREE.MeshStandardMaterial({ color: 0x8b5e3c, roughness: 1 })), 0, 0.01, 0, false, true);
  add(l, box(3, 0.45, 0.9, M.chair), 0, 0.3, -1); add(l, box(3, 0.6, 0.2, M.chair), 0, 0.7, -1.4);
  add(l, box(1.4, 0.4, 0.7, M.wood), 0, 0.2, 0.4);
}
function meeting(g, x, z, n = 3) {
  add(g, box(n * 1.4, 0.08, 1.6, M.wood), x, 1.1, z); add(g, box(0.3, 0.75, 0.3, M.darkMetal), x, 0.72, z, false);
  for (let k = 0; k < n; k++) for (const sd of [-1, 1]) chair(g, x - (n - 1) * 0.7 + k * 1.4, 0.36, z + sd * 1.25, sd > 0 ? 0 : Math.PI);
}
// glass office tower with floors
const FH = 4.2;
function tower(id, cx, cz, W, Dp, floors, opts = {}) {
  const g = new THREE.Group(); g.position.set(cx, 0.3, cz); city.add(g);
  const O = { group: g, center: new THREE.Vector3(cx, 0, cz), height: floors * FH, glass: [], floors: [], W, D: Dp };
  const gm = glassMat(opts.tint);
  for (let f = 0; f < floors; f++) {
    const y = f * FH, fl = new THREE.Group(); fl.position.y = y; g.add(fl); O.floors.push(fl);
    add(fl, box(W, 0.35, Dp, M.concrete), 0, 0.17, 0);
    add(fl, new THREE.Mesh(new THREE.PlaneGeometry(W - 1, Dp - 1).rotateX(-Math.PI / 2), f === 0 ? M.pave : M.carpet), 0, 0.36, 0, false, true);
    for (let k = -1; k <= 1; k += 2) for (let m = -1; m <= 1; m += 2) add(fl, box(0.6, FH, 0.6, M.concrete), k * (W / 2 - 0.5), FH / 2, m * (Dp / 2 - 0.5));
    // ceiling light panels
    for (let k = -1; k <= 1; k++) add(fl, box(W * 0.22, 0.05, 1, M.ceiling), k * W * 0.3, FH - 0.08, 0, false, false).userData.ceil = true;
    // curtain wall
    const gl = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, FH - 0.4, Dp - 0.1), gm); gl.position.y = FH / 2 + 0.2; gl.renderOrder = 2; fl.add(gl); O.glass.push(gl);
    // mullions
    for (const side of [-1, 1]) {
      for (let s = -W / 2; s <= W / 2 + 0.01; s += 2.4) { add(fl, box(0.08, FH, 0.1, M.darkMetal), s, FH / 2, side * Dp / 2, false); }
      for (let s = -Dp / 2; s <= Dp / 2 + 0.01; s += 2.4) { add(fl, box(0.1, FH, 0.08, M.darkMetal), side * W / 2, FH / 2, s, false); }
    }
    add(fl, box(W + 0.2, 0.3, Dp + 0.2, M.darkMetal), 0, 0.05, 0, false);
    if (quality === 'high' && opts.lights) { for (const px of W > 24 ? [-W / 4, W / 4] : [0]) { const pl = new THREE.PointLight(0xfff0d8, 160, 26, 2); pl.position.set(px, FH - 0.7, 0); fl.add(pl); } }
  }
  add(g, box(W + 0.4, 0.6, Dp + 0.4, M.roof), 0, floors * FH + 0.3, 0);
  const pick = new THREE.Mesh(new THREE.BoxGeometry(W, floors * FH + 2, Dp), new THREE.MeshBasicMaterial({ visible: false }));
  pick.position.set(cx, floors * FH / 2, cz); pick.userData.pick = { kind: 'company', id }; scene.add(pick); pickables.push(pick);
  companyObjs[id] = O; return O;
}

// --- Dev Sensei HQ ---
const hq = tower('dev-sensei', 0, 0, 30, 22, 7, { tint: 0xa9cbe4, lights: true });
{
  const g = hq.group, top = 7 * FH + 0.6;
  // crown: setback floors reserved for future hires, sign and antenna
  { const st = facadeStyles[4]; const rep = new THREE.Vector2(18 / 3.2 / 4, 14 / 3.6 / 4);
    const map = st.map.clone(); map.repeat.copy(rep); const emi = st.emi.clone(); emi.repeat.copy(rep);
    const cm = new THREE.MeshStandardMaterial({ map, emissiveMap: emi, emissive: 0xffffff, emissiveIntensity: 0, metalness: 0.5, roughness: 0.15 }); nightMats.push(cm);
    add(g, new THREE.Mesh(new THREE.BoxGeometry(18, 14, 13), [cm, cm, M.roof, M.roof, cm, cm]), 0, top + 7, 0); }
  add(g, box(18.6, 0.5, 13.6, M.darkMetal), 0, top + 14.2, 0);
  const sign = textTex([{ text: 'DEV SENSEI', size: 150, color: '#ffffff', glow: '#8fd3ff' }], { w: 1024, h: 256 });
  const sm = new THREE.MeshStandardMaterial({ map: sign, transparent: true, emissive: 0xffffff, emissiveMap: sign, emissiveIntensity: 0.9 });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(16, 4), sm); p.position.set(0, top + 16.6, s * 0.05); if (s < 0) p.rotation.y = Math.PI; g.add(p); }
  add(g, box(16, 0.4, 0.3, M.darkMetal), 0, top + 14.6, 0);
  add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.35, 16), M.steel), 6, top + 22, 0);
  const beacon = add(g, new THREE.Mesh(new THREE.SphereGeometry(0.45), new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff2020, emissiveIntensity: 3 })), 6, top + 30.3, 0, false);
  beacon.userData.blink = true; blinkers.push(beacon);
  // lobby
  const L = hq.floors[0];
  add(L, box(5, 1.1, 1.2, M.wood), 0, 0.9, 3);
  const logo = textTex([{ text: 'Dev Sensei', size: 120, color: '#1c2a38' }, { text: 'Headquarters', size: 60, weight: 500, color: '#55616d' }], { w: 1024, h: 384, bg: '#efece6' });
  const lg = box(8, 3, 0.2, [M.white, M.white, M.white, M.white, new THREE.MeshStandardMaterial({ map: logo }), M.white]); add(L, lg, 0, 2.2, -8);
  for (const x of [-12, 12]) plant(L, x, 0.36, 8);
  lounge(L, -8, 4, 0.3); lounge(L, 8, 4, -0.3);
  // Plato library
  const F1 = hq.floors[1];
  for (let k = -2; k <= 2; k++) shelf(F1, k * 4.2, 0.36, -9.6, 0);
  for (let k = -1; k <= 1; k += 2) shelf(F1, k * 13.6, 0.36, 0, k * -Math.PI / 2);
  lounge(F1, 7, 5, Math.PI); plant(F1, 11, 0.36, 8); deskSet(F1, -6, 0.36, 2.4, 0); deskSet(F1, 3.5, 0.36, 2.4, 0);
  // Forge + Serenity lab
  const F2 = hq.floors[2];
  board(F2, 8, 0.36, -9.8, 0, [{ text: 'Build  →  Test  →  Ship', size: 90, color: '#1d2b38' }, { text: 'tests green before moving on', size: 52, weight: 500, color: '#c2410c' }]);
  add(F2, box(4, 0.9, 1.2, M.steel), 6, 0.81, -1);
  for (let k = 0; k < 3; k++) add(F2, box(0.8, 2, 0.9, M.darkMetal), -12 + k * 1, 1.36, -9);
  deskSet(F2, -2, 0.36, 1.75, 0); deskSet(F2, -10, 0.36, 1.75, 0); lounge(F2, -8, 7.5, Math.PI); plant(F2, 12, 0.36, 8);
  // Atlas planning
  const F3 = hq.floors[3];
  board(F3, 0, 0.36, -9.8, 0, [{ text: 'Plan', size: 120, color: '#1d4ed8' }, { text: 'every detail, checked twice', size: 56, weight: 500, color: '#334155' }]);
  meeting(F3, -6, 3, 3); lounge(F3, 9, 7, Math.PI); plant(F3, -12, 0.36, -8); deskSet(F3, 0, 0.36, 2.55, 0);
  // Nova + Rex
  const F4 = hq.floors[4];
  board(F4, 0, 0.36, -9.8, 0, [{ text: 'Future', size: 110, color: '#7c3aed', y: 170 }, { text: 'vs', size: 60, color: '#64748b', y: 270 }, { text: 'Reality', size: 110, color: '#dc2626', y: 370 }]);
  plant(F4, -12, 0.36, -8); plant(F4, 12, 0.36, 8); meeting(F4, 0, 4, 4); lounge(F4, -9, 7.5, Math.PI);
  // Claude Optimisations Lab: the skills bookshelf and the loop clocks
  const LAB = hq.floors[5];
  for (let k = -2; k <= 2; k++) shelf(LAB, k * 4.2, 0.36, -9.6, 0);
  board(LAB, 13.8, 0.36, 0, -Math.PI / 2, [{ text: 'Try it, then choose', size: 96, color: '#1d2b38' }]);
  meeting(LAB, -5, 3, 3); deskSet(LAB, 5, 0.36, 2.4, 0); plant(LAB, 12, 0.36, 8);
  // Malik CEO office
  const F5 = hq.floors[6];
  add(F5, box(3.4, 0.1, 1.5, M.wood), 4, 0.95, -4); add(F5, box(3.2, 0.85, 0.1, M.wood), 4, 0.48, -4.7);
  chair(F5, 4, 0.36, -2.8, 0); plant(F5, 12, 0.36, -8); plant(F5, -12, 0.36, 8);
  lounge(F5, -7, 4, 0.2); meeting(F5, -6, -5, 2);
  // plaza
  const P = city;
  for (const [x, z] of [[-22, -20], [22, -20], [-22, 20], [22, 20], [-24, 0], [24, 0]]) tree(x, z, 1.1);
  const fountain = add(P, new THREE.Mesh(new THREE.CylinderGeometry(4, 4.4, 0.8, 32), M.concrete), 0, 0.7, 19);
  add(P, new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.1, 32), new THREE.MeshPhysicalMaterial({ color: 0x3d7ea6, roughness: 0.05, transmission: 0, metalness: 0.2 })), 0, 1.05, 19, false);
}
// --- The big bookcase and the clock wall on the HQ plaza ---
// Titles and loops come from companies/dev-sensei -> library (see DATA.md).
const LIB_KINDS = { shelf: { x: -13.5, rot: 0.22, name: 'The bookshelf' }, loops: { x: 13.5, rot: -0.22, name: 'The loops' } };
const libs = {};
const CLOTH = ['#b5442e', '#d8972c', '#6d7d3b', '#e6d6b0', '#2f7568', '#c4672f', '#7a2f2a'];
const SERIF = '"Bree Serif", Georgia, "Times New Roman", serif';
function drawShelf(g, w, h, shelves) {
  g.fillStyle = '#17110c'; g.fillRect(0, 0, w, h);
  const rows = 5, cw = w / 2, rh = h / rows;
  shelves.slice(0, rows * 2).forEach((sh, i) => {
    const x0 = (i % 2) * cw + 16, y0 = Math.floor(i / 2) * rh, base = y0 + rh - 36, books = sh.b || [];
    g.fillStyle = '#8a5631'; g.fillRect((i % 2) * cw, base, cw, 36);
    g.fillStyle = '#ffe2a8'; g.font = `400 21px ${SERIF}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(String(sh.n || ''), x0, base + 14);
    const bw = Math.min(56, (cw - 32) / Math.max(1, books.length));
    books.forEach((b, k) => {
      const c = CLOTH[(i * 3 + k) % 7], bh = rh - 54 - ((k * 37 + i * 13) % 26), x = x0 + k * bw;
      g.fillStyle = c; g.fillRect(x, base - bh, bw - 3, bh);
      const sh2 = g.createLinearGradient(x, 0, x + bw - 3, 0); sh2.addColorStop(0, '#fff5'); sh2.addColorStop(0.3, '#fff0'); sh2.addColorStop(1, '#0007'); g.fillStyle = sh2; g.fillRect(x, base - bh, bw - 3, bh);
      g.save(); g.translate(x + (bw - 3) / 2, base - bh + 10); g.rotate(Math.PI / 2); g.fillStyle = c === '#e6d6b0' || c === '#d8972c' ? '#2a1c12' : '#fff3da';
      g.font = `600 ${Math.min(22, bw * 0.55)}px Inter, Arial, sans-serif`; g.fillText(String(b), 0, 1, bh - 18); g.restore();
    });
  });
}
function drawLoops(g, w, h, loops) {
  g.fillStyle = '#17110c'; g.fillRect(0, 0, w, h);
  const cols = 5, rows = Math.max(1, Math.ceil(loops.length / cols)), cw = w / cols, rh = h / rows;
  loops.forEach((l, i) => {
    const x = (i % cols + 0.5) * cw, y = (Math.floor(i / cols) + 0.42) * rh, R = Math.min(cw, rh) * 0.34, on = l.s === 'on' || l.s === 'tip';
    g.fillStyle = on ? '#d9a441' : '#4b4640'; g.beginPath(); g.arc(x, y, R * 1.14, 0, 7); g.fill();
    g.fillStyle = on ? '#fbf3df' : '#8a857b'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
    g.strokeStyle = '#2a1c12'; g.lineCap = 'round';
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.lineWidth = 3; g.beginPath(); g.moveTo(x + Math.sin(a) * R * 0.8, y - Math.cos(a) * R * 0.8); g.lineTo(x + Math.sin(a) * R * 0.9, y - Math.cos(a) * R * 0.9); g.stroke(); }
    const [H, m] = String(l.t || '10:10').split(':').map(Number);
    for (const [a, len, lw] of [[(H % 12 + m / 60) * Math.PI / 6, 0.5, 9], [m * Math.PI / 30, 0.74, 5]]) { g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * R * len, y - Math.cos(a) * R * len); g.stroke(); }
    g.fillStyle = on ? '#ffe2a8' : '#a9a294'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 27px ${SERIF}`; g.fillText(String(l.n || '').replace(/^The /, ''), x, y + R * 1.14 + 26, cw - 10);
  });
}
function paintLibrary() {
  const lib = companies['dev-sensei']?.library || {};
  for (const kind of Object.keys(libs)) {
    const L = libs[kind]; const g = L.tex.image.getContext('2d'); g.clearRect(0, 0, 1024, 1024);
    (kind === 'shelf' ? drawShelf : drawLoops)(g, 1024, 1024, Array.isArray(lib[kind]) ? lib[kind] : []); L.tex.needsUpdate = true;
  }
}
for (const [kind, k] of Object.entries(LIB_KINDS)) {
  const g = new THREE.Group(); g.position.set(k.x, 0.3, 22); g.rotation.y = k.rot; city.add(g);
  const tex = canvasTex(1024, 1024, () => {});
  const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0 }); front.userData.night = 0.28; nightMats.push(front);
  add(g, box(11, 11, 1.2, M.wood), 0, 6.1, -0.35);
  add(g, new THREE.Mesh(new THREE.PlaneGeometry(10, 10), front), 0, 6.1, 0.27, false);
  for (const x of [-5.25, 5.25]) add(g, box(0.5, 11, 0.9, M.wood), x, 6.1, 0.4);
  add(g, box(12, 0.6, 2.2, M.wood), 0, 11.8, 0); add(g, box(12, 0.6, 2.4, M.concrete), 0, 0.3, 0);
  if (kind === 'shelf') for (let i = 1; i < 5; i++) add(g, box(10, 0.16, 0.7, M.wood), 0, 1.1 + i * 2, 0.4);
  const pick = new THREE.Mesh(new THREE.BoxGeometry(12, 12.4, 2.6), new THREE.MeshBasicMaterial({ visible: false })); pick.position.y = 6.2; g.add(pick);
  pick.userData.pick = { kind: 'library', id: kind }; pickables.push(pick);
  libs[kind] = { group: g, tex };
}
paintLibrary();
// --- Reel Brain ---
const reel = tower('reel-brain', STEP, -STEP, 20, 18, 3, { tint: 0x9a7bd0, lights: true });
{
  const g = reel.group, top = 3 * FH + 0.6;
  const sign = textTex([{ text: 'REEL BRAIN', size: 150, color: '#ffd1f5', glow: '#ff3fbf' }], { w: 1024, h: 256 });
  const sm = new THREE.MeshStandardMaterial({ map: sign, transparent: true, emissive: 0xffffff, emissiveMap: sign, emissiveIntensity: 1.6 });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.5), sm); p.position.set(0, top + 2, s * 2); if (s < 0) p.rotation.y = Math.PI; g.add(p); }
  add(g, box(14, 0.3, 4.2, M.darkMetal), 0, top + 0.2, 0);
  const led = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x31ff8a, emissiveIntensity: 2 });
  for (let k = 0; k < 6; k++) { const r = add(reel.floors[0], box(0.9, 2.2, 1, M.darkMetal), -7 + k * 1.3, 1.46, -6); add(reel.floors[0], box(0.6, 0.05, 0.02, led), -7 + k * 1.3, 2.1, -5.49, false); }
  deskSet(reel.floors[1], 0, 0.36, 0, 0); deskSet(reel.floors[2], -3, 0.36, 0, 0); deskSet(reel.floors[2], 3, 0.36, 0, 0);
  for (const [x, z] of [[-15, -12], [15, -12], [-15, 12], [15, 12]]) tree(STEP + x, -STEP + z);
}

// --- construction site for a branch that is setting up ---
function buildSite(id, cx, cz, name) {
  const W = 26, Dp = 20;
  const g = new THREE.Group(); g.position.set(cx, 0.3, cz); city.add(g);
  const O = { group: g, center: new THREE.Vector3(cx, 0, cz), height: 2 * FH, glass: [], floors: [], W, D: Dp };
  const dirt = new THREE.MeshStandardMaterial({ color: 0x8a7458, roughness: 1 });
  add(g, box(BLOCK - 6, 0.1, BLOCK - 6, dirt), 0, 0.05, 0, false, true);
  for (let f = 0; f < 2; f++) {
    const fl = new THREE.Group(); fl.position.y = f * FH; g.add(fl); O.floors.push(fl);
    add(fl, box(W, 0.35, Dp, M.concrete), 0, 0.17, 0);
    for (let k = -2; k <= 2; k++) for (const m of [-1, 1]) add(fl, box(0.6, FH, 0.6, M.concrete), k * (W / 4 - 0.2), FH / 2, m * (Dp / 2 - 0.5));
  }
  add(g, box(W, 0.35, Dp * 0.5, M.concrete), 0, 2 * FH + 0.17, -Dp * 0.25);
  for (let k = -2; k <= 2; k++) add(g, box(0.6, 3, 0.6, M.concrete), k * (W / 4 - 0.2), 2 * FH + 1.5, -Dp / 2 + 0.5);
  // scaffolding
  const sc = new THREE.MeshStandardMaterial({ color: 0xb0b6bc, metalness: 0.7, roughness: 0.4 });
  for (let s = -W / 2; s <= W / 2; s += 2.6) for (const zz of [Dp / 2 + 1.2, Dp / 2 + 2.4]) add(g, box(0.08, 3 * FH, 0.08, sc), s, 1.5 * FH, zz, true);
  for (let y = 1; y < 3 * FH; y += 2) { add(g, box(W, 0.08, 0.08, sc), 0, y, Dp / 2 + 1.2); add(g, box(W, 0.06, 1.2, M.wood), 0, y, Dp / 2 + 1.8); }
  // crane
  const crane = new THREE.Group(); crane.position.set(18, 0, -16); g.add(crane);
  const latt = new THREE.MeshStandardMaterial({ color: 0xf2b705, metalness: 0.4, roughness: 0.5, wireframe: false });
  add(crane, box(1.6, 44, 1.6, latt), 0, 22, 0);
  for (let y = 2; y < 44; y += 2.2) add(crane, box(1.7, 0.12, 1.7, M.darkMetal), 0, y, 0, false);
  const jib = new THREE.Group(); jib.position.y = 44; crane.add(jib);
  add(jib, box(36, 1.1, 1.1, latt), -10, 0.6, 0); add(jib, box(3, 2.4, 2.4, M.white), 0, -0.6, 0);
  add(jib, box(4, 2.2, 2.2, M.concrete), 8, 0.4, 0);
  const cable = add(jib, box(0.05, 18, 0.05, M.darkMetal), -22, -9, 0, false);
  add(jib, box(1.6, 1, 1.6, M.darkMetal), -22, -18.3, 0);
  crane.userData.jib = jib; cranes.push(jib);
  // fence + banner
  const banner = textTex([{ text: name.toUpperCase().slice(0, 18), size: name.length > 12 ? 100 : 130, color: '#0b3a5c' }, { text: 'Opening soon · a Dev Sensei company', size: 54, weight: 600, color: '#0b3a5c' }], { w: 1024, h: 320, bg: '#ffd84a' });
  const bm = new THREE.MeshStandardMaterial({ map: banner, roughness: 0.7 });
  add(g, new THREE.Mesh(new THREE.PlaneGeometry(16, 5), bm), 0, 4, BLOCK / 2 - 3.2, false);
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x9fa5aa, metalness: 0.6, roughness: 0.5, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { add(g, new THREE.Mesh(new THREE.PlaneGeometry(BLOCK - 6, 2.2), fenceMat), 0, 1.1, s * (BLOCK / 2 - 3), false); const f2 = new THREE.Mesh(new THREE.PlaneGeometry(BLOCK - 6, 2.2), fenceMat); f2.rotation.y = Math.PI / 2; add(g, f2, s * (BLOCK / 2 - 3), 1.1, 0, false); }
  for (let k = 0; k < 6; k++) add(g, box(1.2, 0.9, 1.2, new THREE.MeshStandardMaterial({ color: 0xe07a1f })), rnd(-20, 20), 0.55, rnd(14, 22));
  const pick = new THREE.Mesh(new THREE.BoxGeometry(W + 4, 3 * FH, Dp + 6), new THREE.MeshBasicMaterial({ visible: false }));
  pick.position.set(cx, 1.5 * FH, cz); pick.userData.pick = { kind: 'company', id }; scene.add(pick); pickables.push(pick);
  O.kind = 'site'; companyObjs[id] = O; return O;
}
// --- idea lot ---
function buildIdea(id, cx, cz, name) {
  const lot = new THREE.Group(); city.add(lot);
  add(lot, box(BLOCK - 4, 0.12, BLOCK - 4, M.grass), cx, 0.32, cz, false, true);
  const t = textTex([{ text: 'Future site', size: 70, weight: 600, color: '#cbd5e1' }, { text: name.slice(0, 20), size: name.length > 14 ? 90 : 120, color: '#ffffff' }, { text: 'An idea at Dev Sensei', size: 52, weight: 500, color: '#94a3b8' }], { w: 1024, h: 512, bg: '#0f2233' });
  const bb = new THREE.Group(); bb.position.set(cx, 0.3, cz + 18); lot.add(bb);
  add(bb, box(0.5, 7, 0.5, M.darkMetal), -5, 3.5, 0); add(bb, box(0.5, 7, 0.5, M.darkMetal), 5, 3.5, 0);
  const pan = new THREE.Mesh(new THREE.BoxGeometry(14, 7, 0.3), [M.darkMetal, M.darkMetal, M.darkMetal, M.darkMetal, new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 }), M.darkMetal]);
  add(bb, pan, 0, 9, 0);
  for (let k = 0; k < 7; k++) tree(cx + rnd(-24, 24), cz + rnd(-24, 8), 1);
  const pick = new THREE.Mesh(new THREE.BoxGeometry(BLOCK - 4, 14, BLOCK - 4), new THREE.MeshBasicMaterial({ visible: false }));
  pick.position.set(cx, 7, cz); pick.userData.pick = { kind: 'idea', id }; scene.add(pick); pickables.push(pick);
  const O = { group: lot, center: new THREE.Vector3(cx, 0, cz), height: 16, glass: [], floors: [], kind: 'idea', pick };
  companyObjs[id] = O; return O;
}
// --- a branch company that is running: glass tower with a rooftop name ---
function buildTowerFor(id, cx, cz, name, staff) {
  const floors = Math.min(6, Math.max(3, 1 + Math.ceil(staff / 3)));
  const O = tower(id, cx, cz, 24, 18, floors, { tint: 0x8fb5d0, lights: true });
  const top = floors * FH + 0.6;
  const sign = textTex([{ text: name.toUpperCase().slice(0, 16), size: name.length > 10 ? 110 : 150, color: '#ffffff', glow: '#7fd8ff' }], { w: 1024, h: 256 });
  const sm = new THREE.MeshStandardMaterial({ map: sign, transparent: true, emissive: 0xffffff, emissiveMap: sign, emissiveIntensity: 1 });
  for (const sd of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.5), sm); pl.position.set(0, top + 2, sd * 0.05); if (sd < 0) pl.rotation.y = Math.PI; O.group.add(pl); }
  add(O.group, box(14, 0.4, 0.3, M.darkMetal), 0, top + 0.2, 0);
  O.kind = 'tower'; return O;
}
// --- plots reserved for future companies ---
const PLOTS = [[1, 0], [-1, -1], [0, -1], [-1, 1]].map(([i, j]) => {
  const cx = i * STEP, cz = j * STEP, g = new THREE.Group(); city.add(g);
  add(g, box(BLOCK - 4, 0.12, BLOCK - 4, M.grass), cx, 0.32, cz, false, true);
  const t = textTex([{ text: 'Reserved', size: 110, color: '#0b3a5c' }, { text: 'for the next Dev Sensei company', size: 54, weight: 600, color: '#0b3a5c' }], { w: 1024, h: 320, bg: '#e8eef3' });
  const sg = new THREE.Group(); sg.position.set(cx, 0.3, cz + 22); g.add(sg);
  add(sg, box(0.3, 3, 0.3, M.darkMetal), -3, 1.5, 0); add(sg, box(0.3, 3, 0.3, M.darkMetal), 3, 1.5, 0);
  add(sg, new THREE.Mesh(new THREE.BoxGeometry(8, 2.5, 0.2), [M.darkMetal, M.darkMetal, M.darkMetal, M.darkMetal, new THREE.MeshStandardMaterial({ map: t }), M.darkMetal]), 0, 3.6, 0);
  return { cx, cz, group: g, used: false };
});
function buildFor(id) {
  const c = companies[id]; if (!c || companyObjs[id]) return companyObjs[id];
  const plot = PLOTS.find(p => !p.used); if (!plot) return null;
  plot.used = true; city.remove(plot.group);
  const staff = Object.values(people).filter(p => p.company === id && !p.proposed).length;
  const st = String(c.status || '').toLowerCase();
  const O = c.type === 'idea' ? buildIdea(id, plot.cx, plot.cz, c.name || id)
    : /setting|plan|propos|build/.test(st) ? buildSite(id, plot.cx, plot.cz, c.name || id)
    : buildTowerFor(id, plot.cx, plot.cz, c.name || id, staff);
  makeCompanyLabel(id);
  return O;
}
buildSite('find-travail', -STEP, 0, 'Find Travail');
for (const [key, idea] of [['idea-clipping', R.ideas[0]], ['idea-trading', R.ideas[1]]]) {
  if (!idea) continue;
  const [i, j] = Object.entries(special).find(([, v]) => v === key)[0].split(',').map(Number);
  buildIdea(idea.id, i * STEP, j * STEP, idea.name);
}
for (const m of [trunks, crowns, poles, heads]) { m.instanceMatrix.needsUpdate = true; city.add(m); }
if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;

// ---------- cars ----------
const cars = [];
const carCols = [0xf4f4f4, 0x1b1d22, 0x9aa3ad, 0xb3202a, 0x234f8c, 0x4d4f53, 0xe0c068, 0x2e6b4c];
const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6df, emissiveIntensity: 0.4 });
const tailMat = new THREE.MeshStandardMaterial({ color: 0x550000, emissive: 0xff1a1a, emissiveIntensity: 0.6 });
const tyre = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
const carGlass = new THREE.MeshStandardMaterial({ color: 0x1a2430, metalness: 0.6, roughness: 0.1 });
const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.3, 14).rotateZ(Math.PI / 2);
for (let k = 0; k < 34; k++) {
  const c = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: carCols[k % carCols.length], metalness: 0.6, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
  add(c, box(1.9, 0.7, 4.3, paint), 0, 0.65, 0); add(c, box(1.7, 0.6, 2.3, carGlass), 0, 1.25, -0.2);
  add(c, box(1.72, 0.05, 2.1, paint), 0, 1.57, -0.2, false);
  for (const [x, z] of [[-0.9, 1.4], [0.9, 1.4], [-0.9, -1.4], [0.9, -1.4]]) add(c, new THREE.Mesh(wheelGeo, tyre), x, 0.36, z, false);
  for (const x of [-0.65, 0.65]) { add(c, box(0.4, 0.15, 0.05, headMat), x, 0.75, 2.16, false); add(c, box(0.4, 0.15, 0.05, tailMat), x, 0.75, -2.16, false); }
  const vertical = k % 2 === 0, road = roadsAt[(k * 7) % roadsAt.length], dir = k % 4 < 2 ? 1 : -1;
  c.userData = { vertical, road, dir, s: rnd(-LIM, LIM), v: rnd(7, 13) };
  scene.add(c); cars.push(c);
}
function updateCars(dt) {
  for (const c of cars) {
    const u = c.userData; u.s += u.v * u.dir * dt;
    if (u.s > LIM) u.s = -LIM; if (u.s < -LIM) u.s = LIM;
    const lane = 3.6 * u.dir;
    if (u.vertical) { c.position.set(u.road + lane, 0, u.s); c.rotation.y = u.dir > 0 ? 0 : Math.PI; }
    else { c.position.set(u.s, 0, u.road - lane); c.rotation.y = u.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
  }
}

// ---------- sky, sun, environment ----------
const sky = new Sky(); sky.scale.setScalar(4500); scene.add(sky);
const su = sky.material.uniforms; su.turbidity.value = 5; su.rayleigh.value = 1.4; su.mieCoefficient.value = 0.004; su.mieDirectionalG.value = 0.8;
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true;
const SH = quality === 'high' ? 4096 : 2048; sun.shadow.mapSize.set(SH, SH);
Object.assign(sun.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, near: 10, far: 700 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xcfe3ff, 0x5a5146, 0.6); scene.add(hemi);
const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 4500 }, () => rnd(-1, 1)).map((v, i, a) => i % 3 === 1 ? Math.abs(v) * 900 + 120 : v * 1600), 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }));
scene.add(stars);
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene(); const envSky = new Sky(); envSky.scale.setScalar(1000); envScene.add(envSky);
let envRT = null;
let mode = 'live';
try { mode = localStorage.getItem('ds-mode') || 'live'; } catch (e) {}
function parisHour() {
  try { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()); return +p.find(x => x.type === 'hour').value + +p.find(x => x.type === 'minute').value / 60; } catch (e) { return new Date().getHours(); }
}
function applyTime() {
  const h = mode === 'day' ? 13 : mode === 'dusk' ? 16.75 : mode === 'night' ? 23 : parisHour();
  // Paris in December: sunrise about 8:40, sunset about 17:00, noon sun about 19 degrees
  let elev = h > 8.6 && h < 17 ? Math.sin(((h - 8.6) / 8.4) * Math.PI) * 19 : -6 - 10 * Math.min(1, Math.min(Math.abs(h - 8.6), Math.abs(h - 17), Math.abs(h + 24 - 17), Math.abs(h - 24 - 8.6)) / 2);
  if (mode === 'day') elev = 36; if (mode === 'dusk') elev = 2.5; if (mode === 'night') elev = -16;
  const az = mode === 'live' ? (h / 24) * 360 - 90 : mode === 'dusk' ? 160 : 120;
  const phi = THREE.MathUtils.degToRad(90 - Math.max(elev, -12)), th = THREE.MathUtils.degToRad(az);
  const v = new THREE.Vector3().setFromSphericalCoords(1, phi, th);
  su.sunPosition.value.copy(v); envSky.material.uniforms.sunPosition.value.copy(v);
  for (const k of ['turbidity', 'rayleigh', 'mieCoefficient', 'mieDirectionalG']) envSky.material.uniforms[k].value = su[k].value;
  const day = THREE.MathUtils.smoothstep(elev, -5, 6); // 0 night, 1 day
  const night = 1 - day;
  if (elev > -2) { sun.position.copy(v).multiplyScalar(400); sun.color.setHSL(0.075, 0.85, 0.5 + 0.45 * THREE.MathUtils.smoothstep(elev, 0, 22)); sun.intensity = 0.4 + 2.8 * day; }
  else { sun.position.set(-160, 260, 120); sun.color.set(0x9fb6ff); sun.intensity = 0.35; }
  hemi.intensity = 0.12 + 0.35 * day; hemi.color.set(day > 0.5 ? 0xcfe3ff : 0x5a6a9a);
  renderer.toneMappingExposure = 0.55 + 0.17 * day;
  scene.fog.color.set(day > 0.3 ? 0xbfd1e5 : 0x0b1220).lerp(new THREE.Color(0x0b1220), night * 0.9);
  scene.fog.near = 260 - 60 * night; scene.fog.far = 900 - 360 * night;
  stars.material.opacity = night;
  sky.visible = true;
  for (const m of nightMats) m.emissiveIntensity = (m.userData.night ?? 0.9) * night;
  M.lamp.emissiveIntensity = 2.2 * night; headMat.emissiveIntensity = 0.4 + 3 * night; tailMat.emissiveIntensity = 0.6 + 2 * night;
  M.ceiling.emissiveIntensity = 0.8 + 1.4 * night;
  for (const m of [M.carpet, M.desk, M.wood, M.white, M.chair]) { m.emissive.set(0x2a2620); m.emissiveIntensity = (quality === 'high' ? 0.9 : 2) * night; }
  bloom && (bloom.strength = 0.18 + 0.75 * night, bloom.threshold = 0.85 - 0.25 * night);
  if (envRT) envRT.dispose();
  envRT = pmrem.fromScene(envScene, 0.02); scene.environment = envRT.texture;
  scene.environmentIntensity = 0.25 + 0.45 * day;
  if (night > 0.6) { scene.background = new THREE.Color(0x060a14); sky.visible = false; } else scene.background = null;
  document.documentElement.dataset.sky = night > 0.5 ? 'night' : 'day';
  for (const b of document.querySelectorAll('#time button')) b.setAttribute('aria-pressed', b.dataset.mode === mode);
  $('#clock').textContent = mode === 'live' ? `Paris ${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60) % 60).padStart(2, '0')}` : '';
}

// ---------- post ----------
const rt = new THREE.WebGLRenderTarget(wrap.clientWidth, wrap.clientHeight, { type: THREE.HalfFloatType, samples: quality === 'high' ? 4 : 2 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(wrap.clientWidth / 2, wrap.clientHeight / 2), 0.3, 0.35, 0.85);
composer.addPass(bloom); composer.addPass(new OutputPass());

// ---------- robots: a small world of AI employees ----------
const mixers = []; const robots = {};
const holoMat = new THREE.MeshStandardMaterial({ color: 0x7fd8ff, emissive: 0x3ab7ff, emissiveIntensity: 0.9, transparent: true, opacity: 0.45, depthWrite: false });
const SEATS = {
  malik: [6, 4, -2.6, Math.PI, 'stand'], plato: [1, -1.5, 3.4, Math.PI, 'sit'], atlas: [3, 4, 3.6, Math.PI, 'sit'],
  forge: [2, -6, 2.8, Math.PI, 'sit'], serenity: [2, 6, 0.6, Math.PI, 'stand'], nova: [4, -2.2, -5.5, Math.PI * 0.65, 'stand'], rex: [4, 2.2, -5.5, -Math.PI * 0.65, 'stand'],
  'ft-manager': [0, -6, 2, 0, 'stand'], 'ft-scout': [0, -2, 2, 0, 'stand'], 'ft-quill': [0, 2, 2, 0, 'stand'], 'ft-radar': [0, 6, 2, 0, 'stand'],
};
const GESTURE = { malik: 'ThumbsUp', serenity: 'Yes', nova: 'Yes', rex: 'No', atlas: 'Yes', forge: 'Yes', plato: 'Yes' };
const ringGeo = new THREE.RingGeometry(0.55, 0.75, 40).rotateX(-Math.PI / 2);
function play(r, name, { once = false, fade = 0.35 } = {}) {
  const a = r.mixer.clipAction(r.clips[name]);
  if (r.action === a && !once) return a;
  a.reset(); a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = once;
  if (r.action) a.crossFadeFrom(r.action, fade, false);
  a.play(); r.action = a; return a;
}
let robotBase = null;
async function loadRobots() {
  const gltf = await new GLTFLoader().parseAsync(robotBytes.buffer.slice(robotBytes.byteOffset, robotBytes.byteOffset + robotBytes.byteLength), '');
  const bb = new THREE.Box3().setFromObject(gltf.scene);
  robotBase = { scene: gltf.scene, clips: Object.fromEntries(gltf.animations.map(a => [a.name, a])), scale: 1.75 / (bb.max.y - bb.min.y) };
  for (const id of Object.keys(people)) spawnRobot(id);
}
function seatFor(id, p, O) {
  if (SEATS[id] && (p.company === 'dev-sensei' || p.company === 'find-travail' && O.kind === 'site')) return SEATS[id];
  const same = Object.values(robots).filter(r => r.p.company === p.company && !r.p.proposed === !p.proposed).length;
  if (p.proposed || O.kind === 'site') return [0, -O.W / 2 + 4 + (same % 5) * 4.4, 2 + Math.floor(same / 5) * 3, 0, 'stand'];
  const upper = Math.max(1, O.floors.length - 1);
  return [1 + (same % upper), -O.W / 2 + 4 + Math.floor(same / upper) % 4 * 5, 2.6, Math.PI, 'sit'];
}
function spawnRobot(id) {
  const p = people[id]; if (!robotBase || !p || robots[id]) return;
  const O = companyObjs[p.company]; if (!O || !O.floors.length) return;
  const { scene: base, clips, scale } = robotBase;
  const [floor, x, z, rot, pose] = seatFor(id, p, O);
  const fl = O.floors[floor] || O.floors[0];
  const r = SkeletonUtils.clone(base); r.scale.setScalar(scale);
  const holder = new THREE.Group(); fl.add(holder); holder.add(r);
  const glowMats = [];
  r.traverse(o => {
    if (!o.isMesh) return; o.castShadow = true; o.frustumCulled = false;
    if (p.proposed) { o.material = holoMat; return; }
    o.material = o.material.clone();
    if (o.material.name === 'Main') { o.material.color.set(p.color || '#cccccc'); o.material.metalness = 0.15; o.material.roughness = 0.5; o.material.emissive.set(p.color || '#ffffff'); o.material.emissiveIntensity = 0; glowMats.push(o.material); }
  });
  const home = new THREE.Vector3(x, 0.38, pose === 'sit' ? z - 0.15 : z);
  if (pose === 'sit') { deskSet(fl, x, 0.36, z - 1.05, 0); chair(fl, x, 0.36, z, rot + Math.PI); }
  holder.position.copy(home); holder.rotation.y = rot;
  const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: p.color || 0x7fd8ff, transparent: true, opacity: 0, depthWrite: false }));
  ring.position.y = 0.03; holder.add(ring);
  const mixer = new THREE.AnimationMixer(r); mixers.push(mixer);
  const R2 = { id, holder, mixer, clips, pose, p, home, homeRot: rot, floorW: O.W || 20, floorD: O.D || 20, glowMats, ring,
    working: false, mode: 'home', timer: rnd(3, 12), target: null, gesture: GESTURE[id] || 'Yes' };
  if (pose === 'sit') { const a = play(R2, 'Sitting', { once: true, fade: 0 }); a.time = 2; } else play(R2, 'Idle', { fade: 0 });
  robots[id] = R2;
  const pk = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 2.2, 8), new THREE.MeshBasicMaterial({ visible: false }));
  pk.position.y = 1.1; holder.add(pk); pk.userData.pick = { kind: 'person', id }; pickables.push(pk); R2.pick = pk;
  R2.label = label(p.proposed ? String(p.name).replace('Proposed: ', '') + ' (proposed)' : p.name, 'person' + (p.proposed ? ' proposed' : ''), holder, 2.05, () => select('person', id));
  R2.label.co = p.company; R2.label.floor = floor; p.floor = floor;
  if (status.source !== 'none') { R2.working = isWorking(id); R2.label.el.classList.toggle('busy', R2.working); }
}
function removeRobot(id) {
  const r = robots[id]; if (!r) return;
  r.holder.parent?.remove(r.holder); r.label.el.remove(); labels.splice(labels.indexOf(r.label), 1);
  pickables.splice(pickables.indexOf(r.pick), 1); mixers.splice(mixers.indexOf(r.mixer), 1); delete robots[id];
}
function pickWander(r) {
  const hw = r.floorW / 2 - 2.2, hd = r.floorD / 2 - 2.2;
  for (let i = 0; i < 8; i++) {
    const t = new THREE.Vector3(THREE.MathUtils.clamp(r.home.x + rnd(-6, 6), -hw, hw), r.home.y, THREE.MathUtils.clamp(r.home.z + rnd(-2, 6), -hd + 2.5, hd));
    if (t.distanceTo(r.home) > 2) return t;
  }
  return r.home.clone().add(new THREE.Vector3(1.5, 0, 2));
}
function walkTo(r, t, then) { r.target = t; r.then = then; r.mode = 'walk'; play(r, 'Walking', { fade: 0.25 }); }
function arriveHome(r) {
  r.holder.position.copy(r.home);
  r.mode = 'home'; r.turnTo = r.homeRot;
  if (r.pose === 'sit') play(r, 'Sitting', { once: true, fade: 0.4 }); else play(r, 'Idle');
  r.timer = r.working ? rnd(4, 8) : rnd(8, 20);
}
function updateRobots(dt) {
  const t = performance.now() / 1000;
  for (const r of Object.values(robots)) {
    // glow while working
    const g = r.working ? 0.35 + 0.25 * Math.sin(t * 3) : 0;
    for (const m of r.glowMats) m.emissiveIntensity += (g - m.emissiveIntensity) * Math.min(1, dt * 6);
    r.ring.material.opacity += ((r.working ? 0.55 + 0.25 * Math.sin(t * 3) : 0) - r.ring.material.opacity) * Math.min(1, dt * 6);
    if (r.p.proposed) continue;
    if (r.turnTo != null) { let d = r.turnTo - r.holder.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); r.holder.rotation.y += d * Math.min(1, dt * 6); if (Math.abs(d) < 0.01) r.turnTo = null; }
    if (r.mode === 'walk') {
      const pos = r.holder.position, to = r.target.clone().sub(pos); to.y = 0; const dist = to.length();
      if (dist < 0.08) { r.target = null; const then = r.then; r.then = null; then ? then() : null; continue; }
      const step = Math.min(dist, (r.working ? 1.7 : 1.1) * dt); pos.addScaledVector(to.normalize(), step);
      r.turnTo = Math.atan2(to.x, to.z);
      continue;
    }
    r.timer -= dt; if (r.timer > 0) continue;
    if (r.working) {
      if (r.mode !== 'home') { walkTo(r, r.home.clone(), () => arriveHome(r)); continue; }
      r.timer = rnd(5, 9);
      if (r.pose !== 'sit' && r.gesture) { play(r, r.gesture, { once: true, fade: 0.3 }); setTimeout(() => r.mode === 'home' && r.working && play(r, 'Idle', { fade: 0.4 }), (r.clips[r.gesture].duration - 0.3) * 1000); }
      continue;
    }
    // idle life: stretch the legs, look around, come back
    if (r.mode === 'home') { walkTo(r, pickWander(r), () => { r.mode = 'stop'; play(r, Math.random() < 0.3 && r.gesture ? r.gesture : 'Idle', { once: false }); r.timer = rnd(3, 7); }); }
    else if (r.mode === 'stop') { if (Math.random() < 0.4) walkTo(r, pickWander(r), () => { r.mode = 'stop'; play(r, 'Idle'); r.timer = rnd(3, 7); }); else walkTo(r, r.home.clone(), () => arriveHome(r)); }
  }
}

// ---------- live status: who is working right now ----------
const status = { agents: {}, updated: null, source: 'none' };
const STALE = 45 * 60 * 1000;
function isWorking(id) { const a = status.agents[id]; return !!a && a.state === 'working' && Date.now() - Date.parse(a.since || 0) < STALE; }
function applyStatus(v, source) {
  if (!v || typeof v !== 'object' || typeof v.agents !== 'object' || !v.agents) return;
  status.agents = v.agents; status.updated = v.updated || null; status.source = source;
  for (const r of Object.values(robots)) {
    const w = isWorking(r.id);
    if (w !== r.working) { r.working = w; r.timer = 0; if (w && r.mode === 'home' && r.pose === 'sit') r.timer = 2; }
    r.label.el.classList.toggle('busy', w);
  }
  refreshLiveUi();
}
// Own staff glow whenever they work; HQ crew glow in a branch only while their laptop session is in one of its folders.
function workingFor(pid, cid) {
  const p = people[pid]; if (!p || p.proposed || !isWorking(pid)) return false;
  if (!cid || p.company === cid) return true;
  const f = companies[cid]?.folders || []; const proj = String(status.agents[pid]?.project || '').toLowerCase();
  return f.some(x => proj.includes(String(x).toLowerCase()));
}
function workingIn(companyId) { const crew = companies[companyId]?.crew || []; return Object.values(people).filter(p => (p.company === companyId || crew.includes(p.id)) && workingFor(p.id, companyId)).map(p => p.name); }
function refreshLiveUi() {
  const el = $('#live'); const n = Object.keys(people).filter(isWorking).length;
  const when = status.updated ? new Date(status.updated) : null;
  const ago = when ? Math.max(0, Math.round((Date.now() - when) / 60000)) : null;
  el.dataset.on = status.source !== 'none';
  el.querySelector('span').textContent = status.source === 'none' ? 'Live status off' : n ? `${n} working now` : `All idle${ago != null ? ' · ' + (ago < 1 ? 'just now' : ago + ' min ago') : ''}`;
  for (const L of labels) if (L.co && L.cls === 'co') { const w = workingIn(L.co); L.el.querySelector('em').textContent = w.length ? `● ${w.length} working` : ''; }
  if (selected) refreshPanelLive();
}

// ---------- company labels ----------
const coLabels = {};
function companyKind(c) { return c.type === 'hq' ? 'Headquarters' : c.type === 'idea' ? 'Idea' : (c.type === 'tool' ? 'Tool · ' : 'Branch · ') + (c.status || ''); }
function makeCompanyLabel(id) {
  const O = companyObjs[id], c = companies[id]; if (!O || !c || coLabels[id]) return;
  const anchor = new THREE.Object3D(); anchor.position.copy(O.center); scene.add(anchor);
  const L = label('', 'co', anchor, O.height + (id === 'dev-sensei' ? 34 : 6), () => select(c.type === 'idea' ? 'idea' : 'company', id));
  L.co = id; coLabels[id] = L; updateCompanyLabel(id);
}
function updateCompanyLabel(id) {
  const L = coLabels[id], c = companies[id]; if (!L || !c) return;
  L.el.innerHTML = `<b>${esc(c.name || id)}</b><small>${esc(companyKind(c))}</small><em></em>`;
}
for (const id of Object.keys(companyObjs)) makeCompanyLabel(id);

// ---------- selection, camera flights ----------
let selected = null; let flight = null;
function fly(pos, target, dur = 1.4) { flight = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: target, start: performance.now(), dur }; }
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function setCutaway(id, floor) {
  for (const [cid, O] of Object.entries(companyObjs)) {
    const on = cid === id;
    for (const g of O.glass) g.visible = !on;
    const cut = on && floor != null;
    O.group.children.forEach(ch => { const fi = O.floors.indexOf(ch); ch.visible = fi === -1 ? !cut : !cut || fi <= floor; });
    O.floors.forEach((fl, fi) => fl.children.forEach(m => { if (m.userData.ceil) m.visible = !(cut && fi === floor); }));
  }
  cutState = id && floor != null ? { id, floor } : null;
  {
  }
}
let cutState = null;
function shown(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function viewCompany(id, floor) {
  const O = companyObjs[id]; const c = O.center; const nf = Math.max(1, 0.9 / camera.aspect);
  if (floor != null && O.floors[floor]) {
    const y = floor * FH + 1 + (explode.id === id ? ease(explode.k) * GAP * floor : 0); const W = O.W || 20, Dd = O.D || 20;
    fly(new THREE.Vector3(c.x + W * 0.62 * nf, y + W * 0.75 * nf, c.z + Dd * 1.05 * nf), new THREE.Vector3(c.x, y, c.z - 1));
  } else {
    const h = O.height + (O.floors.length > 1 ? O.floors.length * GAP : 0); const dist = Math.max(h * 1.4, 60) * nf;
    fly(new THREE.Vector3(c.x + dist * 0.8, h * 0.6 + dist * 0.35, c.z + dist * 0.95), new THREE.Vector3(c.x, h * 0.45, c.z));
  }
}
function viewLibrary(kind) {
  const g = libs[kind].group, nf = Math.max(1, 0.9 / camera.aspect);
  const side = wrap.clientWidth >= 760 ? 4.5 : 0; // leave room for the panel
  const at = g.localToWorld(new THREE.Vector3(side, 6, 0)), from = g.localToWorld(new THREE.Vector3(side, 7.5, 20 * nf));
  fly(from, at);
}
function viewPerson(id) {
  const r = robots[id]; if (!r) return;
  const wp = new THREE.Vector3(); r.holder.getWorldPosition(wp); wp.y += 0.9;
  const O = companyObjs[r.p.company];
  const out = new THREE.Vector3(wp.x - O.center.x, 0, wp.z - O.center.z);
  if (out.length() < 2) out.set(0.6, 0, 0.8); out.normalize(); out.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.5);
  const nf = Math.max(1, 0.9 / camera.aspect);
  fly(wp.clone().addScaledVector(out, 8.5 * nf).add(new THREE.Vector3(0, 5.2 * nf, 0)), wp, 1.5);
}
// ---------- exploded view: tap a building, its floors fly apart ----------
const GAP = 3.4; let explode = { id: null, k: 0, target: 0 }; const floorLabels = {};
{ const st = document.createElement('style'); st.textContent = '.tag.floorlab{padding:4px 10px;font-size:12px;border-left:3px solid var(--acc);border-radius:8px}.tag.floorlab b{color:var(--acc);margin-right:6px}'; document.head.appendChild(st); }
function setExplode(id) {
  if (explode.id && explode.id !== id) { explode.target = 0; explode.next = id; return; }
  explode.id = id || explode.id; explode.target = id ? 1 : 0; explode.next = null;
  if (id) makeFloorLabels(id);
}
function makeFloorLabels(id) {
  const O = companyObjs[id]; const names = companies[id]?.floors || [];
  if (!O || floorLabels[id]?.O === O) return;
  clearFloorLabels(id);
  floorLabels[id] = { O, list: O.floors.map((fl, i) => {
    const L = label('', 'floorlab', fl, 0, () => select('company', id, { floor: i }));
    L.el.innerHTML = `<b>${i === 0 ? 'G' : i}</b>${esc(names[i] || 'Floor ' + i)}`;
    L.off.set((O.W || 20) / 2 + 1.5, FH * 0.55, (O.D || 20) / 2); L.wx = (O.W || 20) / 2 + 1.5; L.co = id; return L; }) };
}
function clearFloorLabels(id) { const f = floorLabels[id]; if (!f) return; for (const L of f.list) { L.el.remove(); labels.splice(labels.indexOf(L), 1); } delete floorLabels[id]; }
function applyExplode(dt) {
  if (!explode.id) return;
  const O = companyObjs[explode.id]; if (!O) { explode = { id: null, k: 0, target: 0 }; return; }
  const before = explode.k;
  explode.k = reduce ? explode.target : explode.k + (explode.target - explode.k) * Math.min(1, dt * 3.2);
  if (Math.abs(explode.k - explode.target) < 0.002) explode.k = explode.target;
  if (explode.k === before && explode.k !== 0 && explode.k !== 1) return;
  const e = ease(explode.k), n = O.floors.length;
  O.group.children.forEach(ch => {
    if (ch.userData.baseY == null) ch.userData.baseY = ch.position.y;
    const fi = O.floors.indexOf(ch);
    ch.position.y = ch.userData.baseY + e * GAP * (fi === -1 ? n : fi);
  });
  if (explode.k === 0 && explode.target === 0) { const nx = explode.next; explode = { id: null, k: 0, target: 0 }; if (nx) setExplode(nx); }
}
function select(kind, id, opts = {}) {
  selected = { kind, id };
  if (kind === 'library') {
    setCutaway(null, null); setExplode(null); viewLibrary(id); panelLibrary(id);
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
    return;
  }
  const companyId = kind === 'person' ? people[id]?.company : id;
  const fl = kind === 'person' ? people[id]?.floor : opts.floor;
  setCutaway(companyObjs[companyId]?.floors.length ? companyId : null, fl);
  if (kind === 'company' && fl == null && companyObjs[id]?.floors.length > 1) setExplode(id);
  else if (!(explode.id && explode.id === companyId && explode.target === 1)) setExplode(null);
  if (kind === 'person') { viewPerson(id); panelPerson(id); }
  else if (kind === 'idea') { viewCompany(id); panelIdea(id); }
  else { viewCompany(id, opts.floor); panelCompany(id, opts.floor); }
  for (const L of labels) L.el.classList.toggle('on', L.cls.startsWith('person') && (kind === 'person' ? robots[id]?.label === L : false));
  try { if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id); } catch (e) {}
}
function home() {
  selected = null; setCutaway(null, null); setExplode(null); fly(new THREE.Vector3(150, 120, 190), new THREE.Vector3(0, 12, 0));
  $('#panel').classList.remove('open'); offset(false); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
}

// ---------- panels ----------
const levelName = { ceo: 'CEO', manager: 'Manager', employee: 'Employee', intern: 'Intern' };
function personChip(id, cid) { const p = people[id]; if (!p) return ''; return `<button class="chip${workingFor(id, cid) ? ' busy' : ''}" data-person="${esc(id)}"><i style="background:${esc(p.color || '#7fd8ff')}"></i>${esc(p.name.replace('Proposed: ', ''))}</button>`; }
const safeUrl = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u);
function stat(m) { return `<div class="stat"><b>${esc(m.value)}</b><span>${esc(m.label)}</span>${m.note ? `<small>${esc(m.note)}</small>` : ''}</div>`; }
const fmtDate = d => { const t = Date.parse(d); return isNaN(t) ? String(d || '') : new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }); };
function artifactList(c) {
  const out = [], seen = new Set();
  const push = (name, link, note) => { if (!safeUrl(link) || seen.has(link)) return; seen.add(link); out.push({ name, link, note }); };
  for (const a of c.artifacts || []) push(a.name, a.link, a.note);
  if (c.link) push(c.linkLabel ? c.linkLabel.replace(/^Open (the )?/, '') : c.name, c.link, '');
  for (const b of c.built || []) push(b.what, b.link, b.when);
  return out;
}
function sections(c, floor) {
  const arts = artifactList(c);
  const built = c.built || [];
  return `
    ${c.updated ? `<p class="upd">Last update ${esc(fmtDate(c.updated.at || c.updated))}${c.updated.text ? ' · ' + esc(c.updated.text) : ''}</p>` : ''}
    ${safeUrl(c.link) ? `<a class="cta" href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.linkLabel || 'Open ' + c.name)} ↗</a>` : ''}
    ${(c.metrics || []).length ? `<h3>In numbers</h3><div class="stats">${c.metrics.map(stat).join('')}</div>` : ''}
    ${(c.does || []).length ? `<h3>What it does</h3><ul class="dots">${c.does.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${(c.activities || []).length ? `<h3>Activities now</h3><ul class="dots act">${c.activities.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${(c.includes || []).length ? `<h3>Inside this company</h3><ul class="built">${c.includes.map(x => `<li><b>${esc(x.name)}</b><small>${esc(x.what || '')}${x.status ? ' · ' + esc(x.status) : ''}</small></li>`).join('')}</ul>` : ''}
    ${arts.length ? `<h3>Artifacts and apps (${arts.length})</h3><div class="arts">${arts.map(a => `<a href="${esc(a.link)}" target="_blank" rel="noopener"><b>${esc(a.name)} ↗</b>${a.note ? `<small>${esc(a.note)}</small>` : ''}</a>`).join('')}</div>` : ''}
    ${built.length ? `<h3>Accomplished so far (${built.length})</h3><ul class="built">${built.map(b => `<li>${safeUrl(b.link) ? `<a class="blink" href="${esc(b.link)}" target="_blank" rel="noopener"><b>${esc(b.what)} ↗</b></a>` : `<b>${esc(b.what)}</b>`}<small>${esc(b.when)} · ${esc(b.status)}</small></li>`).join('')}</ul>` : `<h3>Accomplished so far</h3><p class="muted">Nothing yet.</p>`}
    ${c.next ? `<h3>Next step</h3><p>${esc(c.next)}</p>` : ''}
    ${c.floors ? `<h3>Floors</h3><div class="floors">${c.floors.map((f, i) => `<button data-floor="${i}" aria-pressed="${floor === i}">${i === 0 ? 'G' : i}<span>${esc(f)}</span></button>`).join('')}</div>` : ''}`;
}
function panelCompany(id, floor) {
  const c = companies[id]; const staff = Object.values(people).filter(p => p.company === id || (id === 'dev-sensei' && p.id === 'malik')).map(p => p.id);
  const hired = staff.filter(s => !people[s].proposed), prop = staff.filter(s => people[s].proposed);
  const crew = (c.crew || []).filter(s => people[s] && !hired.includes(s));
  const growth = hired.length ? hired.map(s => `<li><span>${personChip(s, id)}</span><small>${esc(people[s].memory || 'No learning log yet')}</small></li>`).join('') : '<li class="muted">No employees of its own yet.</li>';
  $('#pbody').innerHTML = `
    <p class="kicker">${esc(c.type === 'hq' ? 'Headquarters' : c.type === 'tool' ? 'Tool' : 'Branch company')} · <span class="st st-${esc(String(c.status || '').replace(/\s/g, '-'))}">${esc(c.status || '')}</span></p>
    <h2>${esc(c.name)}</h2><p class="lead">${esc(c.tagline || c.mission)}</p><p id="plive" class="plive"></p>
    ${hired.length + crew.length ? `<div class="chips crew">${hired.concat(crew).map(s => personChip(s, id)).join('')}</div><p class="muted tiny">Green glow = working right now, live from the laptop Claude Code sessions.</p>` : ''}
    ${c.mission && c.tagline ? `<p class="mission">${esc(c.mission)}</p>` : ''}
    ${sections(c, floor)}
    <h3>Team and learning</h3><ul class="growth">${growth}</ul>
    ${crew.length ? `<p class="muted">HQ staff who work here: ${crew.map(s => esc(people[s].name)).join(', ')}.</p>` : ''}
    ${prop.length ? `<h3>Proposed hires</h3><p class="muted">Holograms in the building. They start once you approve them with Malik.</p><div class="chips">${prop.map(personChip).join('')}</div>` : ''}
    <h3>Shared knowledge library</h3><p class="muted">${F.knowledgeEntries} lessons filed so far. Plato adds one after real work.</p>
    ${c.repo ? `<p class="repo">Repository: <a href="https://github.com/${esc(c.repo)}" target="_blank" rel="noopener">${esc(c.repo)}</a></p>` : ''}`;
  openPanel();
}
function panelLibrary(kind) {
  const lib = companies['dev-sensei']?.library || {}, loops = lib.loops || [], books = (lib.shelf || []).reduce((n, s) => n + (s.b || []).length, 0);
  const on = loops.filter(l => l.s === 'on' || l.s === 'tip').length, url = kind === 'loops' ? lib.loopsLink || lib.link : lib.link;
  $('#pbody').innerHTML = kind === 'shelf'
    ? `<p class="kicker">HQ plaza</p><h2>The bookshelf</h2><p class="lead">Each book teaches Claude one job.</p><div class="stats">${stat({ label: 'Books', value: books })}${stat({ label: 'Shelves', value: (lib.shelf || []).length })}</div>`
    : `<p class="kicker">HQ plaza</p><h2>The loops</h2><p class="lead">Each clock is one job Claude repeats.</p><div class="stats">${stat({ label: 'Ticking', value: on })}${stat({ label: 'Stopped or asleep', value: loops.length - on })}</div>`;
  if (safeUrl(url)) $('#pbody').insertAdjacentHTML('beforeend', `<a class="cta" href="${esc(url)}" target="_blank" rel="noopener">${kind === 'shelf' ? 'Open the books' : 'See every clock'} ↗</a>`);
  openPanel();
}
function panelIdea(id) {
  const i = companies[id];
  $('#pbody').innerHTML = `<p class="kicker">Idea · empty lot</p><h2>${esc(i.name)}</h2><p class="lead">${esc(i.tagline || i.mission || '')}</p>
  ${(i.does || []).length ? `<h3>What it would do</h3><ul class="dots">${i.does.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
  ${(i.metrics || []).length ? `<h3>In numbers</h3><div class="stats">${i.metrics.map(stat).join('')}</div>` : ''}
  <h3>Next step</h3><p>${esc(i.next || 'Send Nova a reel or a thought about it. If Rex and Atlas agree, Forge builds it and the lot becomes a branch company.')}</p>`;
  openPanel();
}
function panelPerson(id) {
  const p = people[id]; const c = companies[p.company];
  const floorName = c?.floors?.[p.floor] || '';
  $('#pbody').innerHTML = `
    <p class="kicker"><span class="dot" style="background:${esc(p.color || '#7fd8ff')}"></span>${esc(levelName[p.level] || p.level)} · ${esc(c?.name || '')}${floorName ? ' · ' + esc(floorName) : ''}</p>
    <h2>${esc(p.name)}</h2><p class="role">${esc(p.role)}</p><p id="plive" class="plive"></p>
    ${p.proposed ? '<p class="note">Proposed hire, not working yet. Approve it with Malik to bring this employee to life.</p>' : ''}
    <p class="lead">${esc(p.persona)}</p>
    ${p.worksOn ? `<h3>Works on</h3><p>${esc(p.worksOn)}</p>` : ''}
    ${p.call ? `<h3>How to call</h3><p><code>${esc(p.call)}</code></p>` : ''}
    <h3>Growth and learning</h3><ul class="growth"><li><small>${esc(p.memory || (p.proposed ? 'Starts learning once hired.' : 'No learning log yet.'))}</small></li></ul>
    ${p.done ? `<h3>Work done</h3>${p.done.length ? `<ul class="dots">${p.done.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : '<p class="muted">Nothing logged yet.</p>'}` : ''}
    ${p.talks_to ? `<h3>Talks with</h3><div class="chips">${p.talks_to.filter(t => t !== '*').map(personChip).join('')}${p.talks_to.includes('*') ? '<span class="chip">everyone</span>' : ''}</div>` : ''}
    <p><button class="link" data-company="${esc(p.company)}">Open ${esc(c?.name || '')}</button></p>`;
  openPanel();
}
function offset(on) { const w = wrap.clientWidth, h = wrap.clientHeight; if (on && w < 760) camera.setViewOffset(w, h, 0, h * (selected?.kind === 'library' ? 0.1 : 0.26), w, h); else camera.clearViewOffset(); }
function refreshPanelLive() {
  const el = document.getElementById('plive'); if (!el || !selected) return;
  let txt = '', on = false;
  if (selected.kind === 'person') {
    const p = people[selected.id]; const a = status.agents[selected.id];
    if (p.proposed) txt = '';
    else if (isWorking(selected.id)) { on = true; txt = 'Working now' + (a.project ? ' on ' + a.project : '') + ' · since ' + new Date(a.since).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    else if (status.source !== 'none') txt = 'Idle' + (a?.since ? ' · last active ' + new Date(a.since).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : ' · no work recorded yet');
  } else if (selected.kind === 'company') {
    const w = workingIn(selected.id); on = w.length > 0;
    txt = on ? 'Working now: ' + w.join(', ') : status.source !== 'none' ? 'Nobody working right now' : '';
  }
  el.textContent = txt; el.dataset.on = on; el.hidden = !txt;
  const cid = selected.kind === 'company' ? selected.id : null;
  for (const ch of document.querySelectorAll('#pbody .chip[data-person]')) ch.classList.toggle('busy', workingFor(ch.dataset.person, cid));
}
function openPanel() { $('#panel').classList.toggle('short', selected?.kind === 'library'); offset(true); refreshPanelLive(); $('#panel').classList.add('open'); $('#panel').scrollTop = 0; $('#pbody').scrollTop = 0; }
$('#panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.person) select('person', b.dataset.person);
  else if (b.dataset.floor != null) select('company', selected.id, { floor: +b.dataset.floor });
  else if (b.dataset.company) select('company', b.dataset.company);
});
$('#close').addEventListener('click', home);

// directory
function directory() {
  const cos = Object.values(companies).filter(c => companyObjs[c.id]).map(c => ({ kind: c.type === 'idea' ? 'idea' : 'company', id: c.id, name: c.name || c.id, sub: c.type === 'hq' ? 'Headquarters' : c.type === 'idea' ? 'Idea' : c.status || '' }));
  cos.push(...Object.entries(LIB_KINDS).map(([id, k]) => ({ kind: 'library', id, name: k.name, sub: 'HQ plaza' })));
  const ppl = Object.values(people).map(p => ({ kind: 'person', id: p.id, name: p.name.replace('Proposed: ', ''), sub: (p.proposed ? 'Proposed · ' : '') + p.role, color: p.color }));
  const q = $('#q').value.trim().toLowerCase();
  const f = a => a.filter(x => !q || (x.name + ' ' + x.sub).toLowerCase().includes(q));
  const row = x => `<button data-k="${x.kind}" data-id="${esc(x.id)}">${x.color ? `<i style="background:${esc(x.color)}"></i>` : '<i class="sq"></i>'}<span>${esc(x.name)}<small>${esc(x.sub)}</small></span></button>`;
  const a = f(cos), b = f(ppl);
  $('#dirlist').innerHTML = (a.length ? `<p>Companies</p>${a.map(row).join('')}` : '') + (b.length ? `<p>People</p>${b.map(row).join('')}` : '') || '<p>No match</p>';
}
$('#q').addEventListener('input', directory);
$('#dirlist').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; select(b.dataset.k, b.dataset.id); if (innerWidth < 760) $('#dir').classList.remove('open'); });
$('#dirbtn').addEventListener('click', () => $('#dir').classList.toggle('open'));
$('#homebtn').addEventListener('click', home);
$('#time').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.mode; try { localStorage.setItem('ds-mode', mode); } catch (x) {} applyTime(); });
$('#qual').addEventListener('click', () => { quality = quality === 'high' ? 'low' : 'high'; try { localStorage.setItem('ds-quality', quality); } catch (x) {} location.reload(); });
$('#qual').textContent = quality === 'high' ? 'High quality' : 'Fast mode';
addEventListener('keydown', e => { if (e.key === 'Escape') home(); });

// picking
const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); let down = null;
renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(pickables, false);
  const person = hits.find(h => h.object.userData.pick.kind === 'person');
  const hit = person && (selected && people[person.object.userData.pick.id]?.company === (selected.kind === 'person' ? people[selected.id].company : selected.id) || !hits[0] || hits[0] === person) ? person : hits[0];
  if (hit) { const pk = hit.object.userData.pick; select(pk.kind, pk.id); }
});
renderer.domElement.addEventListener('pointermove', e => {
  if (e.buttons) return;
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); renderer.domElement.style.cursor = ray.intersectObjects(pickables, false).length ? 'pointer' : 'grab';
});

// ---------- resize, loop ----------
function resize() {
  const w = wrap.clientWidth, h = wrap.clientHeight; camera.aspect = w / h; offset($('#panel').classList.contains('open')); camera.updateProjectionMatrix();
  renderer.setSize(w, h); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2);
}
new ResizeObserver(resize).observe(wrap);
const clock = new THREE.Clock(); const tmp = new THREE.Vector3(); let tAcc = 0;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05); tAcc += dt;
  if (flight) {
    flight.t = (performance.now() - flight.start) / 1000 / flight.dur; const k = ease(Math.min(flight.t, 1));
    camera.position.lerpVectors(flight.p0, flight.p1, k); controls.target.lerpVectors(flight.t0, flight.t1, k);
    if (flight.t >= 1) flight = null;
  }
  controls.update();
  if (!reduce) { updateCars(dt); for (const j of cranes) j.rotation.y = Math.sin(tAcc * 0.12) * 1.1; }
  for (const m of mixers) m.update(dt);
  updateRobots(dt);
  applyExplode(dt);
  for (const b of blinkers) b.material.emissiveIntensity = (Math.sin(tAcc * 3) > 0.6) ? 5 : 0.3;
  sun.target.position.copy(controls.target); sun.target.position.y = 0;
  if (sun.intensity > 0) { const d = sun.position.clone().normalize().multiplyScalar(400); sun.position.copy(controls.target).add(d); }
  composer.render();
  // labels
  const W = wrap.clientWidth, H = wrap.clientHeight; const camDist = camera.position.distanceTo(controls.target);
  for (const L of labels) {
    if (L.wx != null) L.off.x = W < 760 ? 0 : L.wx;
    L.obj.getWorldPosition(tmp); tmp.add(L.off);
    const d = camera.position.distanceTo(tmp);
    tmp.project(camera);
    const person = L.cls.startsWith('person'), floorLab = L.cls === 'floorlab';
    const exploded = explode.id && L.co === explode.id && explode.k > 0.75 && !cutState;
    const show = selected?.kind !== 'library' && shown(L.obj) && tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1 && (floorLab ? exploded : person ? (!!cutState && L.co === cutState.id && L.floor === cutState.floor && d < 60) || (exploded && d < 140) : camDist > 25 || d > 40);
    L.el.style.display = show ? '' : 'none';
    if (show) L.el.style.transform = `translate(-50%,-100%) translate(${(tmp.x * 0.5 + 0.5) * W}px,${(-tmp.y * 0.5 + 0.5) * H}px)`;
  }
  requestAnimationFrame(frame);
}

// ---------- data from the database ----------
const ID_RE = /^[a-z0-9][a-z0-9_-]{0,40}$/;
const clean = v => JSON.parse(JSON.stringify(v));
function kindFor(c) { if (c.type === 'idea') return 'idea'; return /setting|plan|propos|build/.test(String(c.status || '').toLowerCase()) ? 'site' : 'tower'; }
function rebuild(id) {
  const O = companyObjs[id]; const c = companies[id]; if (!O || !O.kind) return;
  const want = kindFor(c); if (O.kind === want) return;
  for (const r of Object.values(robots)) if (r.p.company === id) removeRobot(r.id);
  O.group.parent?.remove(O.group);
  for (let i = pickables.length - 1; i >= 0; i--) if (pickables[i].userData.pick?.id === id) { scene.remove(pickables[i]); pickables.splice(i, 1); }
  const L = coLabels[id]; if (L) { L.el.remove(); labels.splice(labels.indexOf(L), 1); delete coLabels[id]; }
  delete companyObjs[id]; clearFloorLabels(id); if (explode.id === id) explode = { id: null, k: 0, target: 0 };
  const { x, z } = O.center; const staff = Object.values(people).filter(p => p.company === id && !p.proposed).length;
  if (want === 'idea') buildIdea(id, x, z, c.name || id); else if (want === 'site') buildSite(id, x, z, c.name || id); else buildTowerFor(id, x, z, c.name || id, staff);
  makeCompanyLabel(id);
  for (const p of Object.values(people)) if (p.company === id) spawnRobot(p.id);
}
function removeCompany(id) {
  const O = companyObjs[id]; if (!O) return;
  for (const r of Object.values(robots)) if (r.p.company === id) removeRobot(r.id);
  O.group.parent?.remove(O.group);
  for (let i = pickables.length - 1; i >= 0; i--) if (pickables[i].userData.pick?.id === id) { scene.remove(pickables[i]); pickables.splice(i, 1); }
  const L = coLabels[id]; if (L) { L.el.remove(); labels.splice(labels.indexOf(L), 1); delete coLabels[id]; }
  clearFloorLabels(id); if (explode.id === id) explode = { id: null, k: 0, target: 0 };
  const plot = PLOTS.find(p => p.used && p.cx === O.center.x && p.cz === O.center.z); if (plot) { plot.used = false; city.add(plot.group); }
  delete companyObjs[id];
  if (selected && selected.id === id) home();
}
function applyDocs(snap, kind) {
  for (const d of snap.docs || []) {
    const id = d.id; if (!ID_RE.test(id)) continue;
    const v = clean(d.data() || {});
    if (kind === 'company') {
      if (v.mergedInto || v.hidden) { removeCompany(id); delete companies[id]; continue; }
      companies[id] = { ...(companies[id] || { id, staff: [] }), ...v, id };
      if (!companyObjs[id]) buildFor(id); else { rebuild(id); updateCompanyLabel(id); }
    } else {
      const before = people[id];
      people[id] = { ...(before || { id }), ...v, id };
      const r = robots[id];
      if (r && (before?.company !== people[id].company || !!before?.proposed !== !!people[id].proposed || before?.color !== people[id].color)) removeRobot(id);
      spawnRobot(id);
      if (robots[id]) robots[id].p = people[id];
    }
  }
  if (kind === 'company') paintLibrary();
  directory(); refreshLiveUi();
  if (selected) { const k = selected.kind, i = selected.id; if (k === 'library') panelLibrary(i); else if (k === 'person') panelPerson(i); else if (k === 'idea') panelIdea(i); else panelCompany(i); }
}

// ---------- live data: built-in facts, database overrides, and live status ----------
let statusText = '';
async function liveData() {
  if (!window.claude?.use) return;
  let db = null;
  try { db = await window.claude.use('db'); } catch (e) {}
  if (db) {
    try {
      const snap = await db.doc('map/live').get();
      if (snap && snap.exists) { const v = snap.data();
        if (v.companies) for (const [id, c] of Object.entries(v.companies)) if (companies[id]) Object.assign(companies[id], c);
        if (v.people) for (const [id, p] of Object.entries(v.people)) if (people[id]) Object.assign(people[id], p);
        if (typeof v.knowledgeEntries === 'number') F.knowledgeEntries = v.knowledgeEntries;
        if (v.asOf) $('#asof').textContent = 'Data as of ' + v.asOf;
        if (selected) select(selected.kind, selected.id);
      }
    } catch (e) {}
  }
  // Company and employee data that Malik updates from any project: companies/<id> and people/<id>
  if (db) {
    try { db.collection('companies').onSnapshot(snap => applyDocs(snap, 'company'), () => {}); } catch (e) {}
    try { db.collection('people').onSnapshot(snap => applyDocs(snap, 'person'), () => {}); } catch (e) {}
  }
  // On the laptop: the installed desktop app reads the status file written by Claude Code hooks
  let desktop = null;
  try { desktop = await window.claude.use('desktop'); } catch (e) {}
  const btn = $('#livebtn');
  if (desktop?.fs) {
    const start = () => { btn.hidden = true; pollFile(desktop, db); };
    let st = 'unavailable'; try { st = await desktop.permissions.state('full-access'); } catch (e) {}
    if (st === 'granted') start();
    else if (st === 'prompt' || st === 'denied') {
      btn.hidden = false; btn.textContent = 'Connect live status';
      btn.onclick = async () => { try { if (st === 'denied') await desktop.permissions.manage(); else await desktop.permissions.request(['full-access']); st = await desktop.permissions.state('full-access'); if (st === 'granted') start(); } catch (e) {} };
    }
    try { desktop.app.dock.setIcon(appIcon()).catch(() => {}); } catch (e) {}
  } else if (desktop?.install) {
    try {
      const s = await desktop.install.state();
      if (s === 'available' || (s === 'installed' && desktop.install.open)) {
        btn.hidden = false; btn.textContent = s === 'available' ? 'Install app for live status' : 'Open the app';
        btn.onclick = () => desktop.install[s === 'available' ? 'request' : 'open']().catch(() => {});
      }
    } catch (e) {}
  }
  // Everywhere else (phone, browser): follow the status the laptop app publishes
  if (db && !desktop?.fs) {
    try { db.doc('map/status').onSnapshot(snap => { if (snap.exists) applyStatus(snap.data(), 'cloud'); }, () => {}); } catch (e) {}
  }
}
async function pollFile(desktop, db) {
  let last = '';
  const tick = async () => {
    try {
      let txt = await desktop.fs.readFile('~/.dev-sensei/status.json', 'utf8');
      txt = txt.replace(/^\uFEFF/, '');
      if (txt !== last) {
        last = txt; const v = JSON.parse(txt); applyStatus(v, 'laptop');
        if (db) { const agents = {}; for (const [k, a] of Object.entries(v.agents || {})) if (/^[a-z0-9_-]{1,40}$/.test(k)) agents[k] = { state: String(a.state || ''), since: String(a.since || ''), project: String(a.project || '').slice(0, 60) };
          db.doc('map/status').set({ agents, updated: String(v.updated || new Date().toISOString()) }).catch(() => {}); }
      } else refreshLiveUi();
    } catch (e) { if (String(e.message).startsWith('ENOENT')) { status.source = 'laptop'; refreshLiveUi(); } }
  };
  await tick(); setInterval(tick, 2000);
}
function appIcon() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 256); grd.addColorStop(0, '#16304d'); grd.addColorStop(1, '#070b13');
  g.fillStyle = grd; g.beginPath(); g.roundRect(8, 8, 240, 240, 48); g.fill();
  const bars = [[40, 150, 36, 70], [86, 90, 46, 130], [142, 120, 36, 100], [188, 160, 30, 60]];
  for (const [x, y, w, h] of bars) { g.fillStyle = '#5fd0ff'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,230,160,.9)'; for (let yy = y + 10; yy < y + h - 8; yy += 16) for (let xx = x + 7; xx < x + w - 6; xx += 12) if ((xx + yy) % 3) g.fillRect(xx, yy, 5, 7); }
  g.fillStyle = '#ff3b3b'; g.beginPath(); g.arc(109, 78, 6, 0, 7); g.fill();
  return c.toDataURL('image/png');
}
setInterval(() => { if (status.source !== 'none') applyStatus({ agents: status.agents, updated: status.updated }, status.source); }, 60000);

// ---------- start ----------
setProgress(0.5, 'Lighting the city');
applyTime(); setInterval(() => mode === 'live' && applyTime(), 60000);
directory();
$('#asof').textContent = 'Data as of ' + F.asOf;
setProgress(0.7, 'Hiring the robots');
loadRobots().catch(e => console.error(e)).finally(() => {
  setProgress(1, 'Ready');
  setTimeout(() => $('#loader').classList.add('done'), 250);
  const h = decodeURIComponent(location.hash.slice(1));
  if (h && libs[h]) select('library', h);
  else if (h && people[h]) select('person', h); else if (h && companyObjs[h]) select(companies[h] ? 'company' : 'idea', h);
});
frame();
liveData();
}
