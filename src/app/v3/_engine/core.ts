// @ts-nocheck
/* Generated from the original single-file page (new.html) — verbatim animation code.
   Cross-file names come from `ctx`: stable ones are destructured below, mutable / later-defined ones are read as ctx.<name>. */
import * as THREE from "three";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { Line2 } from "three/addons/lines/Line2.js";

export function setupCore(ctx) {

/* ───────── content ───────── */
const STEPS = ctx.content.steps;

/* ───────── utilities ───────── */
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const lerp = (a, b, t) => a + (b - a) * t;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const easeIO = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);

const easeOutBack = t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

const $ = ctx.$;

/* ───────── theme ───────── */
const root = ctx.root;


const C = { bg: new THREE.Color(), ink: new THREE.Color(), accent: new THREE.Color(), dark: true };

function readTheme() {
  const s = getComputedStyle(root);
  C.bg.set(s.getPropertyValue('--bg').trim()); C.ink.set(s.getPropertyValue('--ink').trim());
  C.accent.set(s.getPropertyValue('--accent').trim()); C.dark = s.getPropertyValue('--is-dark').trim() === '1';
}

readTheme();

/* ───────── renderer / camera ───────── */
const canvas = $('gl');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

renderer.localClippingEnabled = true;
   // used by the building <-> living-room redraw
const DPR = window.devicePixelRatio || 1;

let quality = innerWidth < 760 ? Math.min(2, DPR) : Math.min(3, Math.max(2, DPR * 1.5));
Object.defineProperty(ctx, "quality", { get: () => quality, set: v => { quality = v; }, configurable: true });

renderer.setPixelRatio(quality);
 renderer.setClearColor(C.bg, 0);
   // transparent: the wordmark shows through behind the scene
const scene = new THREE.Scene();

const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 600);

const ISO = V(1, 1, 1).normalize(), UP = V(-1, 2, -1).normalize();

const RH = V(1, 0, -1).normalize(), FH = V(1, 0, 1).normalize();
   // screen-right / screen-down on the ground
let W = 1, H = 1, aspect = 1, narrow = false;
Object.defineProperty(ctx, "W", { get: () => W, set: v => { W = v; }, configurable: true });
Object.defineProperty(ctx, "H", { get: () => H, set: v => { H = v; }, configurable: true });
Object.defineProperty(ctx, "aspect", { get: () => aspect, set: v => { aspect = v; }, configurable: true });
Object.defineProperty(ctx, "narrow", { get: () => narrow, set: v => { narrow = v; }, configurable: true });

/* ───────── materials / line helpers ───────── */
const lineMats = [];

function LM(role, opacity, width = 1, extra = {}) {
  const m = new LineMaterial({ linewidth: width, transparent: true, opacity, ...extra });
  m.userData.role = role; m.color.copy(role === 'accent' ? C.accent : C.ink); lineMats.push(m); return m;
}

const fillMat = new THREE.MeshBasicMaterial({ color: C.bg, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });

class Ink {
  constructor() { this.b = {}; }
  seg(t, a, b) { (this.b[t] ||= []).push(a.x, a.y, a.z, b.x, b.y, b.z); }
  poly(t, pts, closed = false) { for (let i = 0; i < pts.length - 1; i++) this.seg(t, pts[i], pts[i + 1]); if (closed) this.seg(t, pts[pts.length - 1], pts[0]); }
}

function addInk(ink, map, parent = scene) {
  for (const k in ink.b) {
    const g = new LineSegmentsGeometry(); g.setPositions(ink.b[k]);
    const o = new LineSegments2(g, map[k]); if (map[k].dashed) o.computeLineDistances(); parent.add(o);
  }
}

function line2(pts, mat, parent = scene) {
  const g = new LineGeometry(); g.setPositions(pts.flatMap(p => [p.x, p.y, p.z]));
  const l = new Line2(g, mat); l.computeLineDistances(); parent.add(l); return l;
}

const polyLen = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += pts[i].distanceTo(pts[i - 1]); return s; };

/* ───────── glow sprites ───────── */
function radialTex(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([o, a]) => g.addColorStop(o, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function ringTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 118, 0, Math.PI * 2); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const TEX = { glow: radialTex([[0, .9], [.18, .45], [.45, .12], [1, 0]]), core: radialTex([[0, 1], [.28, 1], [.42, .45], [.62, .08], [1, 0]]), ring: ringTex() };

const spriteMats = [];

function mkSprite(tex, size, role = 'accent') {
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: C.dark ? THREE.AdditiveBlending : THREE.NormalBlending });
  m.userData.role = role; m.color.copy(role === 'ink' ? C.ink : C.accent); spriteMats.push(m);
  const s = new THREE.Sprite(m); s.scale.setScalar(size); s.visible = false; s.renderOrder = 5; scene.add(s); return s;
}

class Node {
  constructor(size, off = .35, halo = true) { this.size = size; this.off = off; this.core = mkSprite(TEX.core, size); this.halo = halo ? mkSprite(TEX.glow, size * 3.4) : null; }
  set(p, a = 1, k = 1) {
    const vis = !!p && a > .003; this.core.visible = vis; if (this.halo) this.halo.visible = vis && C.dark;
    if (!vis) return;
    const q = p.clone().addScaledVector(ISO, this.off);   // nudged toward camera: same screen spot, never clipped
    this.core.position.copy(q); this.core.material.opacity = a; this.core.scale.setScalar(this.size * k);
    if (this.halo) { this.halo.position.copy(q); this.halo.material.opacity = a * .55; this.halo.scale.setScalar(this.size * 3.4 * k); }
  }
}

ctx.V = V;
ctx.RH = RH;
ctx.FH = FH;
ctx.fillMat = fillMat;
ctx.scene = scene;
ctx.LM = LM;
ctx.line2 = line2;
ctx.polyLen = polyLen;
ctx.Ink = Ink;
ctx.addInk = addInk;
ctx.C = C;
ctx.$ = $;
ctx.UP = UP;
ctx.Node = Node;
ctx.mkSprite = mkSprite;
ctx.TEX = TEX;
ctx.STEPS = STEPS;
ctx.easeIO = easeIO;
ctx.sstep = sstep;
ctx.ISO = ISO;
ctx.clamp = clamp;
ctx.root = root;
ctx.lerp = lerp;
ctx.easeOutBack = easeOutBack;
ctx.easeOut = easeOut;
ctx.cam = cam;
ctx.readTheme = readTheme;
ctx.renderer = renderer;
ctx.lineMats = lineMats;
ctx.spriteMats = spriteMats;
ctx.DPR = DPR;
}
