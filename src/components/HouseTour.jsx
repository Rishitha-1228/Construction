import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { submitEnquiry } from '../api';
import { CONTACT } from '../content';
import './tour.css';

const H = 3, T = 0.15, W = 10.4, D = 11.2;
// label, camera position, look-at (metres)
const WP = [
  ['Exterior', [4.6, 2.4, -13], [4.6, 1.5, 0]],
  ['Entrance', [4.6, 1.6, 0.6], [4.6, 1.4, 4]],
  ['Living room', [3.6, 1.6, 1.8], [1.8, 1, 5.5]],
  ['Kitchen', [6.9, 1.6, 1.4], [10, 1.1, 2]],
  ['Living room', [5, 1.6, 4.6], [4.2, 1.4, 6.4]],
  ['Master bedroom', [3.8, 1.6, 7.4], [2.2, .8, 10.8]],
  ['Bathroom', [5.9, 1.6, 9], [7.6, 1.1, 10.4]],
  ['Master bedroom', [3.6, 1.6, 8.2], [1, 1.2, 6.6]],
  ['Living room', [4.2, 1.6, 6], [5.4, 1.4, 5.4]],
  ['Bedroom 2', [7.2, 1.6, 5.4], [10.4, 1.1, 5.4]],
  ['Make it yours', [4.6, 20, -15], [5.2, 0, 5.6]],
];
const ROOMS = [['Living', 0, 0, 6.2, 6.4, 2], ['Kitchen', 6.2, 0, 4.2, 3.6, 3], ['Bedroom 2', 6.2, 3.6, 4.2, 4, 9], ['Master', 0, 6.4, 5, 4.8, 5], ['Bath', 5, 7.6, 3, 3.6, 6]];
const sm = (x) => x * x * (3 - 2 * x);
const S = 14;

export default function HouseTour() {
  const mount = useRef(), sec = useRef(), co = useRef(), bar = useRef(), dot = useRef();
  const st = useRef({ xray: false, free: false, yaw: 0, pitch: 0, api: {} });
  const [label, setLabel] = useState('Exterior');
  const [xray, setXray] = useState(false), [free, setFree] = useState(false);
  const [open, setOpen] = useState(false), [msg, setMsg] = useState('');
  const [f, setF] = useState({ name: '', phone: '', date: '' });

  useEffect(() => {
    const s = st.current, el = mount.current;
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#04070b'); scene.fog = new THREE.Fog('#04070b', 30, 90);
    const cam = new THREE.PerspectiveCamera(60, 1, .1, 200);
    const r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; el.appendChild(r.domElement);
    const oc = new OrbitControls(cam, r.domElement); oc.enabled = false; oc.target.set(5.2, 1, 5.6); oc.enableDamping = true;

    scene.add(new THREE.HemisphereLight('#dfe8ff', '#443322', .7));
    const sun = new THREE.DirectionalLight('#ffe9c4', 2.2); sun.position.set(14, 24, -10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 70 }); scene.add(sun);
    [[3, 1.5, 3], [8.3, 2.6, 1.8], [2.5, 2.6, 8.8], [6.5, 2.6, 9.4], [8.5, 2.6, 5.6]].forEach(([x, y, z]) => { const l = new THREE.PointLight('#ffcf8a', 9, 9, 2); l.position.set(x, y, z); scene.add(l); });

    const M = (c, ro = .7, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: ro, ...o });
    const wallM = M('#efeae0', .9), glassM = M('#9fc8e0', .1, { transparent: true, opacity: .35 });
    const wood = M('#5a3d27', .5), brass = M('#c9a24b', .3, { metalness: .8 }), marble = M('#e9e5dd', .25), roofM = M('#2b2f36', .6);
    const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48).rotateX(-Math.PI / 2), M('#0d141c', 1)); ground.position.y = -.06; ground.receiveShadow = true; scene.add(ground);
    const floor = (x, z, w, d, c) => box(w, .06, d, M(c, .25), x + w / 2, -.06, z + d / 2);
    floor(0, 0, 6.2, 6.4, '#e9e5dd'); floor(6.2, 0, 4.2, 3.6, '#d8d3c8'); floor(6.2, 3.6, 4.2, 4, '#a98760'); floor(0, 6.4, 5, 4.8, '#a98760'); floor(5, 7.6, 3, 3.6, '#b9cdd6'); floor(5, 6.4, 1.2, 1.2, '#d8d3c8'); floor(8, 7.6, 2.4, 3.6, '#d8d3c8');

    const wall = (x1, z1, x2, z2, ops = []) => {
      const hz = z1 === z2, a = hz ? x1 : z1, b = hz ? x2 : z2, fx = hz ? z1 : x1;
      const part = (p, q, y0, y1) => { if (q - p < .01 || y1 - y0 < .01) return; const l = q - p, c = (p + q) / 2, h = y1 - y0; hz ? box(l, h, T, wallM, c, y0, fx) : box(T, h, l, wallM, fx, y0, c); };
      let cur = a;
      [...ops].sort((p, q) => p[0] - q[0]).forEach(([c, w, sill, top]) => {
        part(cur, c - w / 2, 0, H); part(c - w / 2, c + w / 2, 0, sill); part(c - w / 2, c + w / 2, top, H);
        if (sill > 0) hz ? box(w, top - sill, .03, glassM, c, sill, fx) : box(.03, top - sill, w, glassM, fx, sill, c);
        cur = c + w / 2;
      });
      part(cur, b, 0, H);
    };
    wall(0, 0, W, 0, [[4.6, 1.2, 0, 2.2], [8.6, 2, 1, 2.2]]); wall(0, D, W, D, [[2.2, 2, .9, 2.2], [6.8, .8, 1.4, 2.1]]);
    wall(0, 0, 0, D, [[2.4, 2.2, .5, 2.4]]); wall(W, 0, W, D, [[5.4, 2, .9, 2.2]]);
    wall(6.2, 0, 6.2, 3.6, [[1.8, 2.6, 0, 2.4]]); wall(6.2, 3.6, 6.2, 7.6, [[5.4, 1, 0, 2.1]]);
    wall(6.2, 3.6, W, 3.6); wall(0, 6.4, 5, 6.4, [[4.2, 1, 0, 2.1]]); wall(5, 6.4, 5, D, [[9, 1, 0, 2.1]]);
    wall(5, 7.6, W, 7.6); wall(5, 6.4, 6.2, 6.4); wall(8, 7.6, 8, D);
    const roof = box(W + .5, .25, D + .5, roofM, W / 2, H, D / 2);

    // furniture (metres)
    const fur = [
      [2.6, .45, .95, M('#46505c', .9), 2.4, 0, 5.7], [2.6, .5, .25, M('#46505c', .9), 2.4, .45, 6.2], [1.2, .38, .7, wood, 2.4, 0, 4.4], [2.4, .02, 1.6, brass, 2.4, 0, 4.4],
      [2, .5, .4, wood, 1.8, 0, .3], [1.4, .8, .05, M('#0a0a0a'), 1.8, .85, .12], [1.6, .05, .9, wood, 4.4, .72, 3], [.08, .72, .08, brass, 3.8, 0, 3], [.08, .72, .08, brass, 5, 0, 3],
      [3.8, .9, .6, M('#e8e2d4'), 8.3, 0, .35], [3.8, .05, .65, M('#222'), 8.3, .9, .35], [1.8, .9, .9, wood, 8.4, 0, 2.2], [1.9, .05, 1, marble, 8.4, .9, 2.2], [.8, 1.9, .7, M('#cfd6dc', .3), 10, 0, 3.1],
      [1.8, .4, 2.1, M('#f2efe8'), 2.2, 0, 10.1], [1.9, .9, .12, wood, 2.2, 0, 11.1], [.5, .5, .45, wood, .9, 0, 10.8], [.5, .5, .45, wood, 3.5, 0, 10.8], [.6, 2.2, 2.4, wood, .35, 0, 8.2],
      [2.1, .4, 1.6, M('#e7d9c2'), 9.3, 0, 5.4], [.12, .8, 1.6, wood, 10.3, 0, 5.4], [1.4, .05, .6, wood, 7.8, .72, 3.9], [1.4, 2.1, .55, wood, 8, 0, 7.3],
      [.45, .4, .65, M('#fff'), 7.6, 0, 10.8], [.6, .8, .45, M('#d6dde2'), 6, 0, 10.95], [1, .06, 1, M('#8fb5c4'), 7.3, 0, 8.3], [1.2, 1.2, 1.2, wallM, 5.6, 0, 7],
    ];
    fur.forEach((a) => box(...a));

    // ---- decor: furniture, plants, lights, garden ----
    const cyl = (rt, rb, h, m, x, y, z, seg = 18) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
    const ball = (rad, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; scene.add(o); return o; };
    const gbox = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; g.add(o); };
    const glow = M('#ffe2b0', .4, { emissive: new THREE.Color('#ffb85c'), emissiveIntensity: 1.4 });
    const leaf = [M('#2e6b3a', .9), M('#3f8a4a', .9), M('#1f5230', .9)], clay = M('#b5683f', .8), cream = M('#f4f1ea', .6);
    const steel = M('#b8bec4', .3, { metalness: .7 }), dark = M('#1c1c1e', .5), frameM = M('#2a2420', .6);
    const plant = (x, z, s = 1, y0 = 0, pm = clay) => {
      cyl(.2 * s, .15 * s, .4 * s, pm, x, y0, z);
      [[0, .5, 0, .28], [.16, .35, .06, .2], [-.15, .4, -.08, .21], [.04, .8, -.04, .2], [-.06, .62, .12, .17]].forEach(([dx, dy, dz, rr], i) => ball(rr * s * 1.4, leaf[i % 3], x + dx * s, y0 + .4 * s + dy * s, z + dz * s, 1, 1.15, 1));
    };
    const tree = (x, z, s = 1) => {
      cyl(.14 * s, .2 * s, 1.8 * s, M('#4a3524', 1), x, 0, z);
      [[0, 2.5, 0, 1.1], [.7, 2.1, .3, .8], [-.7, 2.2, -.3, .85], [.1, 3.2, .1, .8]].forEach(([dx, dy, dz, rr], i) => ball(rr * s, leaf[i % 3], x + dx * s, dy * s, z + dz * s));
    };
    const chair = (x, z, ry, c) => {
      const g = new THREE.Group(), m = M(c, .8); g.position.set(x, 0, z); g.rotation.y = ry;
      gbox(g, .44, .06, .44, m, 0, .44, 0); gbox(g, .44, .5, .05, m, 0, .5, -.2);
      [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]].forEach(([a, b]) => gbox(g, .04, .44, .04, wood, a, 0, b)); scene.add(g);
    };
    const armchair = (x, z, ry, c) => {
      const g = new THREE.Group(), m = M(c, .95); g.position.set(x, 0, z); g.rotation.y = ry;
      gbox(g, .8, .35, .8, m, 0, 0, 0); gbox(g, .8, .55, .18, m, 0, .35, -.31); gbox(g, .15, .25, .8, m, -.33, .35, 0); gbox(g, .15, .25, .8, m, .33, .35, 0); scene.add(g);
    };
    const stool = (x, z) => { cyl(.03, .03, .62, steel, x, 0, z, 8); cyl(.17, .17, .06, M('#2f2f2f', .7), x, .62, z); };
    const lamp = (x, y, z) => { cyl(.05, .07, .22, brass, x, y, z); cyl(.09, .14, .2, glow, x, y + .22, z); };
    const art = (a, h, x, y, z, alongX, c) => {
      if (alongX) { box(a, h, .04, frameM, x, y, z); box(a - .1, h - .1, .05, M(c, .9), x, y + .05, z); }
      else { box(.04, h, a, frameM, x, y, z); box(.05, h - .1, a - .1, M(c, .9), x, y + .05, z); }
    };
    const curt = (alongX, len, x, z, c) => (alongX ? box(len, 2.7, .08, M(c, 1), x, 0, z) : box(.08, 2.7, len, M(c, 1), x, 0, z));
    const rug = (w, d, x, z, c) => box(w, .015, d, M(c, 1), x, 0, z);
    const pendant = (x, z) => { cyl(.01, .01, .9, dark, x, 2.1, z, 6); cyl(.08, .3, .28, glow, x, 1.85, z); };

    // Living room + dining
    rug(3.4, 2.5, 2.4, 4.4, '#d6cdb8'); rug(2.6, 1.8, 4.4, 3, '#b9a07a');
    armchair(4.9, 4.8, -Math.PI / 2, '#8a5a3c'); armchair(0.9, 3.4, Math.PI / 2, '#8a5a3c');
    box(.5, .5, .5, wood, 4.1, 0, 5.75); lamp(4.1, .5, 5.75); cyl(.15, .15, .03, dark, .5, 0, 5.8); cyl(.015, .015, 1.5, steel, .5, .03, 5.8, 6); cyl(.12, .2, .3, glow, .5, 1.5, 5.8);
    [[4, 2.2, 0], [4.8, 2.2, 0], [4, 3.8, Math.PI], [4.8, 3.8, Math.PI]].forEach(([x, z, r]) => chair(x, z, r, '#2f2f2f'));
    cyl(.14, .1, .12, cream, 4.4, .77, 3); ball(.09, M('#d94f3a'), 4.35, .9, 3); ball(.08, M('#e8a33a'), 4.5, .9, 3.05);
    pendant(4.4, 3); pendant(2.4, 4.4);
    box(.35, 2, 1.3, wood, .2, 0, 4.9);
    const bc = ['#8b3a3a', '#3a5a8b', '#d9c9a0', '#4a7a5a', '#a0703a', '#555555'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) box(.06, .3 + (c % 3) * .04, .14, M(bc[(r + c) % 6], .8), .41, .3 + r * .5, 4.35 + c * .2);
    art(1.1, .8, 2.4, 1.3, 6.3, true, '#c9a24b'); art(.5, .7, 1.35, 1.35, 6.3, true, '#6b8f9c'); art(.5, .7, 3.45, 1.35, 6.3, true, '#a85d4a');
    curt(false, .5, .14, 1.05, '#d8cdb8'); curt(false, .5, .14, 3.75, '#d8cdb8');
    plant(3.7, .6, 1.6); plant(5.8, 5.9, 1.4); plant(.55, .6, 1.2); plant(4.9, .55, .7, .0, cream);

    // Kitchen
    [[7.8, 3.05], [8.4, 3.05], [9, 3.05]].forEach(([x, z]) => stool(x, z));
    box(.7, .02, .5, dark, 8.9, .95, .35); cyl(.14, .14, .18, steel, 8.8, .97, .35); cyl(.15, .15, .02, steel, 8.8, 1.15, .35);
    box(.7, .02, .45, M('#9aa5ad', .3, { metalness: .6 }), 7.5, .95, .35); cyl(.015, .015, .28, brass, 7.5, .95, .12, 8);
    box(1.8, .7, .35, M('#8a6a46', .6), 7.4, 1.5, .22); box(.6, .7, .35, M('#8a6a46', .6), 9.8, 1.5, .22); box(.85, .12, .5, steel, 8.9, 1.75, .3);
    cyl(.18, .1, .1, cream, 8.1, .95, 2.2); [[.04, .06], [-.05, .06], [.02, -.07]].forEach(([dx, dz], i) => ball(.065, M(['#d94f3a', '#e8a33a', '#7fb04a'][i]), 8.1 + dx, 1.1, 2.2 + dz));
    pendant(8, 2.2); pendant(8.8, 2.2); plant(9.9, .4, .5, .95, cream); cyl(.07, .06, .16, M('#d9d4c7'), 7, .95, .4);

    // Bedroom 2
    rug(2.6, 2, 8.6, 5.4, '#9fb0b8');
    box(.9, .1, 1.6, M('#3b4f66', 1), 9.0, .4, 5.4); [[10, 4.95], [10, 5.85]].forEach(([x, z]) => box(.35, .14, .6, M('#ffffff', 1), x, .4, z));
    box(.45, .5, .45, wood, 10.1, 0, 4.2); box(.45, .5, .45, wood, 10.1, 0, 6.6); lamp(10.1, .5, 4.2); lamp(10.1, .5, 6.6);
    box(.7, .5, .6, M('#555', .7), 7.8, .72, 4.3); chair(7.8, 4.6, Math.PI, '#3b4f66'); box(.4, .02, .28, steel, 7.8, .77, 3.95);
    art(1.4, .8, 10.29, 1.3, 5.4, false, '#6b8f9c'); curt(false, .5, 10.28, 4.2, '#9fb0b8'); curt(false, .5, 10.28, 6.6, '#9fb0b8');
    plant(6.8, 7.2, 1.3); plant(7.1, 3.9, .6, .0, cream);

    // Master bedroom
    rug(2.8, 2.4, 2.2, 9.7, '#cfc4ad'); box(1.7, .1, 1.1, M('#2e3f55', 1), 2.2, .4, 9.7);
    [[1.7, 10.8], [2.7, 10.8]].forEach(([x, z]) => box(.7, .16, .4, M('#ffffff', 1), x, .4, z)); box(1.6, .38, .45, M('#8a8f96', 1), 2.2, 0, 8.6);
    lamp(.9, .5, 10.8); lamp(3.5, .5, 10.8);
    art(1, .8, .1, 1.4, 10.2, false, '#c9a24b'); curt(true, .5, 1.0, 11.1, '#d8cdb8'); curt(true, .5, 3.4, 11.1, '#d8cdb8');
    plant(4.5, 7.1, 1.6); plant(4.5, 10.8, 1.1, 0, cream); pendant(2.2, 8.4);

    // Bathroom
    box(.7, .9, .03, M('#cfe4ee', .05, { metalness: .9 }), 6, 1.25, 11.1); box(.8, .02, .5, M('#2f7f8c', 1), 6.3, 0, 9.8);
    box(.08, .5, .3, M('#c9503e', 1), 7.9, 1.1, 10.3); cyl(.02, .02, 1.6, steel, 7.7, 0, 8.8, 8); cyl(.12, .12, .03, steel, 7.7, 1.6, 8.8); plant(5.45, 10.95, .45, .8, cream);

    // ceiling lights
    [[3, 3], [1.5, 1.2], [4.8, 1.2], [8.3, 1.2], [8.4, 2.8], [2.5, 8.2], [6.5, 9.4], [8.5, 5.6]].forEach(([x, z]) => cyl(.14, .14, .03, glow, x, 2.96, z));

    // garden + driveway + car
    const lawn = new THREE.Mesh(new THREE.CircleGeometry(26, 48).rotateX(-Math.PI / 2), M('#2d5a38', 1)); lawn.position.set(5.2, -.05, 5.6); lawn.receiveShadow = true; scene.add(lawn);
    box(1.5, .05, 7.5, M('#bdb6a8', .9), 4.6, -.04, -3.75); box(3, .05, 9, M('#4a4c52', 1), 8.9, -.04, -4.5);
    [.9, 2, 3.1, 6.2].forEach((x) => ball(.45, leaf[1], x, .35, -.7, 1.4, .8, 1)); cyl(.06, .06, .2, glow, 3.75, 1.8, -.12); cyl(.06, .06, .2, glow, 5.45, 1.8, -.12);
    [[-3.5, -3, 1.1], [13.5, -2, 1.2], [-4.5, 6, 1.3], [14.5, 8, 1], [2, 15.5, 1.2], [8, 16, 1.1], [-5, 13, 1]].forEach(([x, z, s]) => tree(x, z, s));
    box(1.9, .55, 4.2, M('#8f2d2d', .35, { metalness: .5 }), 8.9, .3, -4.5); box(1.6, .5, 2.2, M('#9fc8e0', .1, { metalness: .6 }), 8.9, .85, -4.3);
    [[-.9, -3.2], [.9, -3.2], [-.9, -5.8], [.9, -5.8]].forEach(([dx, dz]) => { const w = cyl(.32, .32, .25, dark, 8.9 + dx, .05, dz - 0, 16); w.rotation.z = Math.PI / 2; w.position.y = .32; });

    const curP = new THREE.Vector3(...WP[0][1]), curL = new THREE.Vector3(...WP[0][2]);
    const tp = new THREE.Vector3(), tl = new THREE.Vector3(), eul = new THREE.Euler(), dir = new THREE.Vector3(), n = WP.length;
    const range = () => { const b = sec.current; return Math.max(1, b.offsetHeight - innerHeight); };
    s.api.goto = (i) => scrollTo({ top: sec.current.getBoundingClientRect().top + scrollY + (i / (n - 1)) * range(), behavior: 'smooth' });
    s.api.set = () => {
      wallM.transparent = roofM.transparent = s.xray; wallM.opacity = s.xray ? .14 : 1; roofM.opacity = s.xray ? .08 : 1; wallM.depthWrite = roofM.depthWrite = !s.xray;
      wallM.needsUpdate = roofM.needsUpdate = true;
      oc.enabled = s.free; if (s.free) { cam.position.set(-6, 15, -12); oc.target.set(5.2, 1, 5.6); }
    };
    let down = false, lx = 0, ly = 0, shown = '';
    const pd = (e) => { down = true; lx = e.clientX; ly = e.clientY; }, pu = () => { down = false; };
    const pm = (e) => { if (!down || s.free) return; s.yaw -= (e.clientX - lx) * .004; s.pitch = Math.max(-.6, Math.min(.6, s.pitch - (e.clientY - ly) * .003)); lx = e.clientX; ly = e.clientY; };
    el.addEventListener('pointerdown', pd); addEventListener('pointerup', pu); el.addEventListener('pointermove', pm);
    const rs = () => { r.setSize(el.clientWidth, el.clientHeight); cam.aspect = el.clientWidth / el.clientHeight; cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(rs); ro.observe(el); rs();

    let raf, last = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop); const dt = Math.min((now - last) / 1000, .05); last = now;
      const bb = sec.current.getBoundingClientRect(); if (bb.bottom < 0 || bb.top > innerHeight) return;
      if (s.free) { roof.visible = false; oc.update(); r.render(scene, cam); return; }
      const p = Math.min(1, Math.max(0, -bb.top / range())) * (n - 1), i = Math.min(n - 2, Math.floor(p)), u = sm(p - i);
      tp.fromArray(WP[i][1]).lerp(new THREE.Vector3(...WP[i + 1][1]), u); tl.fromArray(WP[i][2]).lerp(new THREE.Vector3(...WP[i + 1][2]), u);
      const k = 1 - Math.exp(-dt * 6); curP.lerp(tp, k); curL.lerp(tl, k);
      cam.position.copy(curP); dir.copy(curL).sub(curP); eul.set(s.pitch, s.yaw, 0, 'YXZ'); dir.applyEuler(eul); cam.lookAt(curP.clone().add(dir));
      roof.visible = s.xray || cam.position.y < 3;
      const lb = WP[Math.round(p)][0]; if (lb !== shown) { shown = lb; setLabel(lb); }
      const hd = (Math.round((Math.atan2(dir.x, dir.z) * 180) / Math.PI) + 360) % 360;
      if (co.current) co.current.textContent = `${curP.x.toFixed(2)}, ${curP.z.toFixed(2)} m · eye ${curP.y.toFixed(2)} m · ${String(hd).padStart(3, '0')}°`;
      if (bar.current) bar.current.style.width = (p / (n - 1)) * 100 + '%';
      if (dot.current) dot.current.setAttribute('transform', `translate(${curP.x * S},${curP.z * S}) rotate(${180 - hd})`);
      r.render(scene, cam);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener('pointerdown', pd); removeEventListener('pointerup', pu); el.removeEventListener('pointermove', pm); oc.dispose(); r.dispose(); el.removeChild(r.domElement); };
  }, []);

  const flip = (k, v, set) => { st.current[k] = v; set(v); st.current.api.set(); };
  const send = async (e) => {
    e.preventDefault();
    try { await submitEnquiry({ name: f.name, phone: f.phone, email: '', projectType: 'Site visit', message: `Preferred date: ${f.date}` }, CONTACT); setMsg('Request received. We will confirm within a day.'); }
    catch { setMsg('Could not send. Please call or email us directly.'); }
  };

  return (
    <section id="interior" className="tour" ref={sec} style={{ height: `${WP.length * 80 + 100}vh` }}>
      <div className="tour__stage">
        <div ref={mount} className="tour__gl" />
        <div className="tour__top">
          <span>Walk through the home <i>before it’s built</i></span>
          <div>
            <button className={xray ? 'on' : ''} onClick={() => flip('xray', !xray, setXray)}>X-ray</button>
            <button className={free ? 'on' : ''} onClick={() => flip('free', !free, setFree)}>{free ? 'Back to the tour' : 'Explore in 3D'}</button>
            <button className="gold" onClick={() => { setMsg(''); setOpen(true); }}>Book a visit</button>
          </div>
        </div>
        {!free && (<>
          <div className="tour__room"><small>{label === 'Make it yours' ? '07 — Yours' : 'Now viewing'}</small><h3>{label}</h3><code ref={co} /><p>Scroll to move. Drag to look around.</p></div>
          <svg className="tour__plan" viewBox={`-6 -6 ${W * S + 12} ${D * S + 12}`}>
            {ROOMS.map(([nm, x, z, w, d, wp]) => <g key={nm} onClick={() => st.current.api.goto(wp)}><rect x={x * S} y={z * S} width={w * S} height={d * S} /><text x={(x + w / 2) * S} y={(z + d / 2) * S}>{nm}</text></g>)}
            <g ref={dot}><circle r="5" /><path d="M0 0 L-9 -22 L9 -22Z" /></g>
          </svg>
          <div className="tour__bar"><i ref={bar} /></div>
        </>)}
        {open && (
          <div className="tour__modal" onClick={() => setOpen(false)}>
            <form onClick={(e) => e.stopPropagation()} onSubmit={send}>
              <h3>Book a walkthrough in person</h3>
              <input required placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
              <input required placeholder="Phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
              <input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
              <button className="gold">Request a visit</button>{msg && <p>{msg}</p>}
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
