/* Undangan pop-up Coffee Wedding. Sumber untuk popup.min.js (lihat README, bagian "Undangan pop-up"). */
import {
 AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, Group,
 HemisphereLight, Matrix4, Mesh, MeshLambertMaterial, MeshBasicMaterial, MirroredRepeatWrapping, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry,
 PointLight, Raycaster, Scene, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer, AdditiveBlending, Fog,
} from 'three';

const PI = Math.PI, W = 1.5, T = .07, REST = .055;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, out = t => 1 - (1 - t) ** 3, span = (t, a, b) => clamp((t - a) / (b - a));
const BULBS = [[.154, .228], [.835, .23], [.888, .248], [.759, .28], [.235, .281], [.676, .319], [.326, .322], [.592, .344], [.418, .346], [.808, .347], [.507, .353], [.72, .427], [.134, .483], [.623, .49], [.531, .528], [.229, .53], [.432, .55], [.331, .552]];

export async function create(canvas, {base = '/img/', onpick = () => {}, still = false, low = false, ver = ''} = {}) {
 const gl = new WebGLRenderer({canvas, antialias: true, powerPreference: 'low-power'});
 gl.outputColorSpace = SRGBColorSpace; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
 const scene = new Scene(); scene.background = new Color('#d9cbb8'); scene.fog = new Fog('#d9cbb8', 9, 16); const DAY = new Color('#d9cbb8'), DUSK = new Color('#2c2233');
 const cam = new PerspectiveCamera(30, 1, .1, 40), loader = new TextureLoader(), aniso = Math.min(8, gl.capabilities.getMaxAnisotropy());
 const load = async n => { const t = await loader.loadAsync(`${base}${n}.webp${ver}`); t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; return t; };
 const names = ['meja', 'sampul', 'lantai', 'latar', 'lengkung', 'lampu', 'pasangan', 'cheers', 'booth', 'bar-1', 'bar-2', 'tamu', 'foto', 'kado', 'gelas', 'bunga', 'pita'];
 const tex = Object.fromEntries(await Promise.all(names.map(async n => [n, await load('wp-' + n)])));

 /* ---------- cahaya ---------- */
 const hemi = new HemisphereLight('#fff6e8', '#efdcc6', 2.5), sun = new DirectionalLight('#ffe9cc', 1.55), fill = new AmbientLight('#7a5aa0', 0);
 sun.position.set(-3, 5, 2.7); sun.castShadow = true; sun.shadow.mapSize.setScalar(low ? 1024 : 2048);
 Object.assign(sun.shadow.camera, {left: -3.2, right: 3.2, top: 2.8, bottom: -2.8, near: .5, far: 12}); sun.shadow.radius = 5; sun.shadow.bias = -.0012; sun.shadow.normalBias = .012;
 scene.add(hemi, sun, fill);
 const lamps = [[-.85, 1.15, .45], [.1, 1.3, .5], [.9, 1.2, .55], [0, .9, 1.7]].map(p => { const l = new PointLight('#ffb765', 0, 4, 1.6); l.position.set(...p); scene.add(l); return l; });

 /* ---------- meja ---------- */
 tex.meja.wrapS = tex.meja.wrapT = MirroredRepeatWrapping; tex.meja.repeat.set(7, 7); tex.meja.offset.set(-3, -3);
 const table = new Mesh(new PlaneGeometry(8.9 * 7, 4.97 * 7), new MeshLambertMaterial({map: tex.meja, color: '#e2dbd4'})); table.rotation.x = -PI / 2; table.position.z = -.42; table.receiveShadow = true; scene.add(table);

 /* ---------- buku ---------- */
 const book = new Group(), left = new Group(); left.position.y = T; book.add(left); scene.add(book);
 const wine = new MeshLambertMaterial({color: '#4c0f1d', side: DoubleSide}), pages = new MeshLambertMaterial({color: '#efe4d0'});
 const box = (parent, x, y, w, h, d, m) => { const b = new Mesh(new BoxGeometry(w, h, d), m); b.position.set(x, y, 0); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
 box(book, .77, .011, 1.54, .022, 2.07, wine); box(book, .745, T - .025, 1.49, .049, 1.99, pages);
 box(left, -.77, .011 - T, 1.54, .022, 2.07, wine); box(left, -.745, -.025, 1.49, .049, 1.99, pages);
 const quad = (pts, uvs, m) => {
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pts.flat()), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uvs.flat()), 2));
  g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const q = new Mesh(g, m); q.receiveShadow = true; return q;
 };
 const floor = new MeshLambertMaterial({map: tex.lantai}), y = .002;
 book.add(quad([[0, T + y, 1], [W - .01, T + y, 1], [W - .01, T + y, -1], [0, T + y, -1]], [[.5, 0], [1, 0], [1, 1], [.5, 1]], floor));
 left.add(quad([[-W + .01, y, 1], [0, y, 1], [0, y, -1], [-W + .01, y, -1]], [[0, 0], [.5, 0], [.5, 1], [0, 1]], floor));
 left.add(quad([[0, -T - y, 1.035], [-1.54, -T - y, 1.035], [-1.54, -T - y, -1.035], [0, -T - y, -1.035]], [[0, 0], [1, 0], [1, 1], [0, 1]], new MeshLambertMaterial({map: tex.sampul, side: DoubleSide})));
 /* punggung buku: melengkung di antara dua sampul */
 const spineGeo = new BufferGeometry(), SEG = 8; spineGeo.setAttribute('position', new BufferAttribute(new Float32Array((SEG + 1) * 6), 3));
 { const ix = []; for (let i = 0; i < SEG; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); spineGeo.setIndex(ix); }
 const spine = new Mesh(spineGeo, wine); spine.castShadow = true; spine.frustumCulled = false; book.add(spine);

 /* ---------- lapisan kertas ---------- */
 const paper = (map, extra = {}) => new MeshLambertMaterial({map, alphaTest: .5, alphaToCoverage: true, side: DoubleSide, ...extra});
 const picks = [], folds = [], flaps = [];
 const mark = (m, id) => { m.castShadow = m.receiveShadow = true; m.userData.id = id; if (id) picks.push(m); return m; };
 /* lipatan V: dua sisi kertas yang sama, engselnya menempel di halaman kiri dan kanan */
 const half = (w, h, side) => { const g = new PlaneGeometry(w / 2, h); g.translate(w / 4, h / 2, 0); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, .5 + side * uv.getX(i) / 2); return g; };
 const fold = (id, map, w, h, z, dir, alpha) => {
  const m = paper(map), f = {w, h, z, dir, alpha, m, R: mark(new Mesh(half(w, h, 1), m), id), L: mark(new Mesh(half(w, h, -1), m), id), lift: 0};
  for (const p of [f.R, f.L]) { p.matrixAutoUpdate = false; p.frustumCulled = false; book.add(p); } folds.push(f); return f;
 };
 const latar = fold('', tex.latar, 2.86, 1.44, -.72, -1, 80), lampu = fold('lampu', tex.lampu, 2.74, 1.51, -.46, -1, 84), arch = fold('', tex.lengkung, 1.28, 1.27, -.26, -1, 79);
 const couple = fold('pasangan', tex.pasangan, .53, .9, -.1, 1, 80);
 /* lembar berdiri: terangkat dari halaman saat buku dibuka */
 const flap = (id, page, map, w, h, x, z, yaw, delay = 0) => {
  const g = new Group(), t = new Group(), geo = new PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
  const p = mark(new Mesh(geo, paper(map)), id); g.position.set(x, (page === 'L' ? 0 : T) + .006, z); g.rotation.y = yaw * PI / 180; t.add(p); g.add(t); (page === 'L' ? left : book).add(g);
  const f = {id, g, t, p, delay, lean: 0, lift: 0, y: g.position.y}; flaps.push(f); return f;
 };
 const booth = flap('booth', 'R', tex.booth, 1.02, .955, .92, .16, -9);
 const barGeo = new PlaneGeometry(.649, .307); barGeo.translate(.0045, .482, -.04);
 const bar = mark(new Mesh(barGeo, paper(tex['bar-1'])), 'booth'); booth.t.add(bar);
 flap('', 'L', tex.kado, .74, .5, -1.02, -.34, 12, .02);
 const tamu = flap('', 'L', tex.tamu, .82, .8, -.86, .14, 10, .05), foto = flap('foto', 'L', tex.foto, .245, .55, -.36, .6, 14, .1);
 flap('', 'L', tex.bunga, .98, .343, -.97, .8, 6, .12); flap('', 'R', tex.bunga, .98, .343, 1.0, .82, -6, .12);

 /* gelas kecil dengan nama yang ikut berubah */
 const cupCanvas = document.createElement('canvas'); cupCanvas.width = tex.gelas.image.width; cupCanvas.height = tex.gelas.image.height;
 const cupTex = new CanvasTexture(cupCanvas); cupTex.colorSpace = SRGBColorSpace; cupTex.anisotropy = aniso;
 const gelas = flap('gelas', 'R', cupTex, .26, .39, .36, .62, -6, .1);
 const setNames = (a = '', b = '') => {
  const c = cupCanvas.getContext('2d'), {width: w, height: h} = cupCanvas; c.clearRect(0, 0, w, h); c.drawImage(tex.gelas.image, 0, 0); c.fillStyle = '#6E1420'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const t = a && b ? `${a[0]} & ${b[0]}`.toUpperCase() : a || b ? (a || b)[0].toUpperCase() : '♡'; c.font = `400 ${w * (t.length > 1 ? .12 : .2)}px "Momo Trust Display",sans-serif`; c.fillText(t, w * .497, h * .54); cupTex.needsUpdate = true; dirty = true;
 };

 /* ---------- pita: meluncur lepas mengikuti tepi buku ---------- */
 const rg = new PlaneGeometry(2.06, .66, 90, 6), rp = rg.attributes.position, r0 = Float32Array.from(rp.array);
 const ribbon = new Mesh(rg, paper(tex.pita)); ribbon.castShadow = true; ribbon.frustumCulled = false; scene.add(ribbon);
 const drape = (s, th) => {
  const L = -.765, H = 2 * T + .012, edge = L + 1.555, e2 = edge + H;
  for (let i = 0; i < rp.count; i++) {
   const u = r0[i * 3] + s, v = r0[i * 3 + 1]; let x = u, yy;
   const top = X => 2 * T + .014 + (X - L) * Math.sin(th);
   const lowL = L - .015, drop = top(edge);
   if (u < lowL) { const d = lowL - u; x = lowL - .004 + Math.max(0, d - H); yy = Math.max(.002, H - d); }
   else if (u <= edge) yy = top(u);
   else { const d = u - edge; yy = Math.max(.008, drop - d); x = edge + .004 + Math.max(0, d - drop); if (yy <= .009) yy += .014 * (1 + Math.sin(u * 7)) * clamp(d - drop, 0, .3); }
   const k = clamp(s / 2.2);
   /* simpulnya sedikit menonjol dari sampul */
   const bow = Math.max(0, 1 - Math.hypot(r0[i * 3] / .38, v / .3)); rp.setXYZ(i, x, yy + bow * .045, -v + .08 + k * (.22 * Math.sin(u * 2.4) + .35 * k));
  }
  rp.needsUpdate = true; rg.computeVertexNormals();
 };

 /* ---------- pendar lampu, uap, kelopak ---------- */
 const dot = (stops, s = 64) => { const c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'), g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); stops.forEach(([o, k]) => g.addColorStop(o, k)); x.fillStyle = g; x.fillRect(0, 0, s, s); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; };
 const glowTex = dot([[0, 'rgba(255,240,200,1)'], [.16, 'rgba(255,205,120,.85)'], [.4, 'rgba(255,160,70,.25)'], [1, 'rgba(255,140,50,0)']]);
 const glows = BULBS.map(([u, v], i) => { const s = new Sprite(new SpriteMaterial({map: glowTex, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0})); s.scale.setScalar(.2); s.userData = {u, v, i}; book.add(s); return s; });
 const steamTex = dot([[0, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]);
 const steam = [0, 1, 2].map(i => { const s = new Sprite(new SpriteMaterial({map: steamTex, depthWrite: false, transparent: true, opacity: 0})); s.userData.i = i; booth.t.add(s); return s; });
 const petalShape = new PlaneGeometry(.045, .03, 2, 1); { const p = petalShape.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * .5); petalShape.computeVertexNormals(); }
 const petalTex = dot([[0, '#fffaf2'], [.8, '#fbe6e0'], [.82, 'rgba(251,230,224,0)'], [1, 'rgba(251,230,224,0)']]);
 const petals = Array.from({length: low ? 7 : 12}, (_, i) => { const m = new Mesh(petalShape, new MeshLambertMaterial({map: petalTex, alphaTest: .4, side: DoubleSide})); m.userData = {a: i * 2.4, x: ((i * .618) % 1 - .5) * 3.4, z: ((i * .381) % 1 - .5) * 1.8, p: i / 12}; m.visible = false; scene.add(m); return m; });
 const heartTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#b52c3b'; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(66, 106); x.bezierCurveTo(10, 66, 22, 20, 50, 28); x.bezierCurveTo(62, 32, 66, 44, 65, 50); x.bezierCurveTo(72, 22, 112, 20, 106, 54); x.bezierCurveTo(102, 76, 82, 92, 62, 108); x.stroke(); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; })();
 const heart = new Sprite(new SpriteMaterial({map: heartTex, transparent: true, opacity: 0, depthTest: false})); heart.scale.setScalar(.17); book.add(heart);

 /* ---------- mekanisme lipatan ---------- */
 const dR = new Vector3(), dL = new Vector3(), c = new Vector3(), n = new Vector3(), M = new Matrix4(), Z = new Vector3(0, 0, 1);
 let theta = REST, dirty = true;
 function pose(now = 0) {
  const phi = PI - theta, o = clamp(theta / PI);
  left.rotation.z = -phi; book.position.x = mix(-.765, 0, ease(span(o, .02, .98)));
  { const p = spineGeo.attributes.position, ex = -T * Math.sin(phi), ey = T - T * Math.cos(phi); for (let i = 0; i <= SEG; i++) { const k = i / SEG, b = Math.sin(k * PI) * .035 * (1 - o); for (const s of [0, 1]) p.setXYZ(i * 2 + s, ex * k - b, .001 + ey * k, s ? 1.035 : -1.035); } p.needsUpdate = true; spineGeo.computeVertexNormals(); }
  const inside = theta > REST + .004;
  for (const f of folds) {
   const a = f.alpha * PI / 180, sa = Math.sin(a), ca = Math.cos(a) * f.dir;
   dR.set(sa, 0, ca); dL.set(-sa * Math.cos(phi), sa * Math.sin(phi), ca); c.crossVectors(dR, dL).multiplyScalar(-Math.sign(ca)).normalize();
   for (const [mesh, d] of [[f.R, dR], [f.L, dL]]) { n.crossVectors(d, c); M.makeBasis(d, c, n); M.setPosition(0, T + .004 + f.lift, f.z); mesh.matrix.copy(M); mesh.visible = inside; mesh.matrixWorldNeedsUpdate = true; }
  }
  for (const f of flaps) { const r = ease(span(o, .3 + f.delay, .9 + f.delay)); f.t.rotation.x = -(PI / 2) * (1 - r) + .001 - .03 * r + f.lean; f.g.position.y = f.y + f.lift; f.g.visible = inside; }
  /* pendar menempel di bohlam, mengikuti kedua sisi kertas */
  for (const s of glows) { const {u, v, i} = s.userData, side = u > .5 ? lampu.R : lampu.L; s.position.set(Math.abs(u - .5) * lampu.w, (1 - v) * lampu.h, 0).applyMatrix4(side.matrix); s.position.z += .03; s.visible = inside; s.material.opacity = lightOn * clamp(lightOn * 18 - i) * mix(.3, 1, night) * (still ? 1 : .88 + .12 * Math.sin(now * .0021 + i * 1.7)); s.scale.setScalar(mix(.15, .3, night)); }
 }

 /* ---------- kamera: tiap bidikan menyebut apa yang harus muat ---------- */
 const SHOTS = {
  tutup: {t: [0, .05, .02], az: 0, el: 56, w: 1.9, h: 2.2}, buka: {t: [0, .47, .02], az: 0, el: 24, w: 3.9, h: 2.5},
  booth: {t: [.92, .56, .16], az: 7, el: 13, w: 1.25, h: 1.12}, pasangan: {t: [0, .62, -.1], az: -3, el: 11, w: 1.15, h: 1.15}, gelas: {t: [.36, .3, .6], az: 5, el: 15, w: .72, h: .62}, foto: {t: [-.36, .36, .6], az: -9, el: 13, w: .9, h: .8},
 };
 let vw = 1, vh = 1, inset = {x: 0, y: 0, tutup: .64, buka: .86, fokus: .74};
 const solve = name => {
  const s = SHOTS[name], tall = vh > vw, fh = Math.tan(cam.fov * PI / 360), as = vw / vh, focus = !['tutup', 'buka'].includes(name), room = focus ? inset.fokus : name === 'tutup' && tall ? Math.min(.64, 1 - (vw > 760 ? 580 : 425) / vh) : inset[name];
  const d = Math.max(s.h / 2 / fh / room, (tall && name === 'buka' ? 3.12 : s.w) / 2 / (fh * as) / (name === 'tutup' ? (tall ? .74 : .62) : focus && !tall ? .5 : name === 'buka' ? .97 : .9));
  /* saat mendekat, sisakan ruang catatan: samping di desktop, bawah di HP */
  return {x: s.t[0], y: s.t[1], z: s.t[2], az: s.az * PI / 180, el: (s.el + (tall && name === 'buka' ? 9 : 0)) * PI / 180, d, ox: focus && !tall ? -.17 : 0, oy: focus && tall ? -.15 : name === 'tutup' ? inset.y : name === 'buka' ? (tall ? .02 : .015) : 0};
 };
 let shot = 'tutup', now0 = null, from = null, camT = 1, camDur = 1, sway = new Vector2(), swayT = new Vector2();
 const apply = v => {
  const az = v.az + sway.x * .05, el = v.el - sway.y * .025; cam.position.set(v.x + Math.sin(az) * Math.cos(el) * v.d, v.y + Math.sin(el) * v.d, v.z + Math.cos(az) * Math.cos(el) * v.d);
  cam.lookAt(v.x, v.y, v.z); cam.setViewOffset(vw, vh, v.ox * vw, -v.oy * vh, vw, vh);
 };
 const move = (name, dur = 1500) => { shot = name; from = now0 && {...now0}; camT = 0; camDur = still ? 1 : dur; dirty = true; };

 /* ---------- keadaan ---------- */
 let night = 0, nightTo = 0, lightOn = 0, lightTo = 0, opening = null, opened = false, stopped = false, last = 0, raf = 0, slide = 0, cheer = null, flip = null, serve = 0, wig = null, flash = 0, resolveOpen = null, awake = true, hov = null;
 const setPose = map => { couple.m.map = map; couple.m.needsUpdate = false; };
 function light() {
  hemi.intensity = mix(2.5, .55, night); hemi.color.set('#fff6e8').lerp(new Color('#a99ad6'), night); sun.intensity = mix(1.55, .5, night); sun.color.set('#ffe9cc').lerp(new Color('#8f86c4'), night);
  scene.background.copy(DAY).lerp(DUSK, night); scene.fog.color.copy(scene.background); if (now0) { scene.fog.near = now0.d + 1.3; scene.fog.far = now0.d + 6.5; }
 lamps.forEach((l, i) => { l.intensity = lightOn * mix(.1, 1.35, night) * [1, .7, 1, 1.1][i]; });
 }
 function finish() { theta = PI; slide = 3.1; opened = true; opening = null; lightTo = 1; if (still) lightOn = 1; ribbon.visible = false; gl.shadowMap.needsUpdate = true; resolveOpen?.(); resolveOpen = null; }
 function frame(t) {
  raf = 0; if (stopped || !awake) return;
  const dt = Math.min(90, t - (last || t)); last = t; let busy = dirty, shade = dirty; dirty = false;
  if (opening !== null) {
   opening += dt / 3000; const k = opening;
   slide = 3.1 * ease(span(k, 0, .62)); theta = mix(REST, PI, ease(span(k, .2, .93))); drape(slide, theta < .2 ? theta : REST); ribbon.visible = k < .7;
   if (k > .82) lightTo = 1; busy = shade = true; if (k >= 1) finish();
  } else if (!opened && !still) { theta = REST + .022 * (1 + Math.sin(t * .0011)); drape(0, theta); busy = true; shade = true; }
  if (camT < 1 || !now0) { camT = Math.min(1, camT + dt / camDur); const g = solve(shot), k = ease(camT); now0 = from ? Object.fromEntries(Object.keys(g).map(i => [i, mix(from[i], g[i], k)])) : g; busy = true; }
  if (Math.abs(night - nightTo) > .002) { night += Math.sign(nightTo - night) * Math.min(dt / 1300, Math.abs(nightTo - night)); if (still) night = nightTo; busy = true; }
  if (Math.abs(lightOn - lightTo) > .002) { lightOn += Math.sign(lightTo - lightOn) * Math.min(dt / 1100, Math.abs(lightTo - lightOn)); busy = true; }
  sway.lerp(swayT, 1 - Math.exp(-dt / 320));
  /* pasangan: kertasnya terlipat ke tengah lalu terbuka dengan pose baru */
  if (flip) { flip.k = Math.min(1, flip.k + dt / (still ? 1 : 520)); couple.alpha = mix(80, 6, Math.sin(flip.k * PI)); if (flip.k >= .5 && !flip.done) { setPose(flip.map); flip.done = true; } busy = shade = true; if (flip.k >= 1) { couple.alpha = 80; flip = null; } }
  if (cheer) { cheer.k += dt / 3600; const k = cheer.k; heart.material.opacity = clamp(k * 6 - .9) * clamp((1 - k) * 5); heart.position.set(0, .82 + out(clamp(k * 1.4)) * .24, .1); if (k >= 1) { cheer = null; heart.material.opacity = 0; flip = {k: 0, map: tex.pasangan}; } busy = true; }
  if (serve > 0) { serve -= dt; if (serve <= 0) { bar.material.map = tex['bar-1']; } busy = shade = true; }
  for (const f of flaps) { const up = hov === f.id && f.id || f.held ? 1 : 0, L = up * (f.id === 'gelas' && f.held ? .12 : .018); if (Math.abs(f.lift - L) > .0006) { f.lift += (L - f.lift) * (1 - Math.exp(-dt / 130)); busy = shade = true; } f.lean = 0; }
  { const L = hov === 'pasangan' ? .018 : 0; if (Math.abs(couple.lift - L) > .0006) { couple.lift += (L - couple.lift) * (1 - Math.exp(-dt / 130)); busy = shade = true; } }
  if (wig) { wig.k += dt / 900; const f = flaps.find(f => f.id === wig.id); if (f) f.lean = Math.sin(wig.k * PI * 3) * .06 * (1 - wig.k); busy = shade = true; if (wig.k >= 1) wig = null; }
  if (opened && !still) {
   busy = true;
   steam.forEach(s => { const k = (t * .00022 + s.userData.i / 3) % 1; s.position.set(.075 + Math.sin(k * 7 + s.userData.i) * .012, .43 + k * .2, .03); s.scale.setScalar(.05 + k * .09); s.material.opacity = .55 * Math.sin(k * PI); });
   const gust = t * .00006;
   for (const p of petals) { const d = p.userData, k = (gust + d.p) % 1, on = k < .5; p.visible = on; if (on) { const f = k * 2; p.position.set(d.x + Math.sin(f * 6 + d.a) * .2 + f * .3, 2.1 * (1 - f) + .03, d.z + Math.cos(f * 5 + d.a) * .15); p.rotation.set(f * 9 + d.a, f * 7, f * 5); } }
  }
  flash = Math.max(0, flash - dt / 420);
  if (busy || flash > 0) {
   light(); hemi.intensity += flash * 6; pose(t); apply(now0); cam.updateMatrixWorld();
   if (shade) gl.shadowMap.needsUpdate = true; gl.render(scene, cam);
  }
  raf = requestAnimationFrame(frame);
 }
 const wake = () => { if (!raf && !stopped && awake) { last = 0; raf = requestAnimationFrame(frame); } };

 /* ---------- menyentuh kertas: bagian transparan tidak ikut terkena ---------- */
 const ray = new Raycaster(), pt = new Vector2(), alpha = new Map();
 const solid = (map, uv) => { let a = alpha.get(map); if (!a) { const s = document.createElement('canvas'); s.width = s.height = 96; const x = s.getContext('2d', {willReadFrequently: true}); x.drawImage(map.image, 0, 0, 96, 96); a = x.getImageData(0, 0, 96, 96).data; alpha.set(map, a); } return a[(Math.min(95, Math.floor((1 - uv.y) * 96)) * 96 + Math.min(95, Math.floor(uv.x * 96))) * 4 + 3] > 90; };
 const pick = e => {
  const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
  if (!opened) return Math.abs(pt.x) < .8 ? 'buku' : null;
  ray.setFromCamera(pt, cam); const all = [];
  book.traverseVisible(o => { if (o.isMesh && o.material.alphaTest) all.push(o); });
  let best = null; for (const h of ray.intersectObjects(all, false)) if (h.uv && solid(h.object.material.map, h.uv)) { best = h.object.userData.id; break; }
  if (best) return best;
  /* bohlam kecil diberi jangkauan sentuh yang wajar */
  const v = new Vector3(); for (const g of glows) { g.getWorldPosition(v).project(cam); if (Math.hypot((v.x - pt.x) * r.width / 2, (v.y - pt.y) * r.height / 2) < 24) return 'lampu'; }
  return null;
 };
 canvas.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const id = pick(e); hov = id; canvas.style.cursor = id ? 'pointer' : ''; const r = canvas.getBoundingClientRect(); if (!still) { swayT.set((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); dirty = true; } });
 canvas.addEventListener('pointerleave', () => { hov = null; swayT.set(0, 0); });
 canvas.addEventListener('click', e => onpick(pick(e)));

 const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; vw = w; vh = h; gl.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.5 : 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (camT >= 1) { from = null; now0 = null; camT = 1; now0 = solve(shot); } dirty = true; wake(); };
 new ResizeObserver(size).observe(canvas); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stopped = true; });
 drape(0, REST); setNames(); size();
 gl.compile(scene, cam);
 return {
  open() { if (opened) return Promise.resolve(); return new Promise(r => { resolveOpen = r; move('buka', 2700); if (still) finish(); else opening = 0; dirty = true; wake(); }); },
  skip() { if (opening !== null) { opening = 1; camT = Math.max(camT, .97); dirty = true; } },
  close() { opened = false; opening = null; theta = REST; slide = 0; lightTo = lightOn = 0; nightTo = 0; ribbon.visible = true; drape(0, REST); cheer = flip = null; heart.material.opacity = 0; setPose(tex.pasangan); couple.alpha = 80; petals.forEach(p => { p.visible = false; }); steam.forEach(s => { s.material.opacity = 0; }); move('tutup', 900); wake(); },
  look(id) { flaps.forEach(f => { f.held = f.id === id && id === 'gelas'; }); move(SHOTS[id] ? id : opened ? 'buka' : 'tutup', 1300); wake(); },
  cheers() { if (cheer || flip) return; cheer = {k: 0}; flip = {k: 0, map: tex.cheers}; dirty = true; wake(); },
  serve() { bar.material.map = tex['bar-2']; serve = 5200; dirty = true; wake(); },
  shoot() { flash = still ? 0 : 1; dirty = true; wake(); },
  hint(id) { if (opened && !still && !wig) wig = {id, k: 0}; },
  night(v) { nightTo = v ? 1 : 0; wake(); }, isNight: () => nightTo === 1, setNames,
  inset(v) { Object.assign(inset, v); if (camT >= 1) { now0 = solve(shot); dirty = true; } },
  run(v) { awake = v; if (v) wake(); else { cancelAnimationFrame(raf); raf = 0; } },
  still() { theta = opened ? PI : REST; if (!now0) now0 = solve(shot); light(); pose(0); apply(now0); gl.shadowMap.needsUpdate = true; gl.render(scene, cam); },
  spot(v) { const p = new Vector3(...v).add(book.position).project(cam); return [(p.x + 1) / 2, (1 - p.y) / 2]; },
 };
}
