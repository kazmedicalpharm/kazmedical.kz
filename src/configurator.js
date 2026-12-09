// 3D-конструктор кровати: выбор модели и оснащения, опции появляются на модели.
// Единица сцены — 100 мм: кровать 20 × 9, высота ложа 4 или 5.
import {
  Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, BoxGeometry, CylinderGeometry, PlaneGeometry,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShadowMaterial, DirectionalLight, HemisphereLight, PMREMGenerator, Vector3, Vector2,
  NeutralToneMapping, SRGBColorSpace, PCFSoftShadowMap, MathUtils, CanvasTexture, RepeatWrapping, Shape, Path, ExtrudeGeometry,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MODELS, OPTIONS } from './models.js';

const mat = (color, roughness = 0.5, metalness = 0, extra = {}) => new MeshPhysicalMaterial({ color, roughness, metalness, ...extra });
// Ткань матраса: мелкое плетение — карта нормалей рисуется на холсте один раз
function fabricNormal() {
  const n = 256, c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d'), img = g.createImageData(n, n);
  const h = (x, y) => { x = (x + n) % n; y = (y + n) % n; return Math.sin(x * Math.PI / 4) * Math.sin(y * Math.PI / 4) * 0.5 + ((x * 7 + y * 13) % 5) * 0.04; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1);
    const v = new Vector3(-dx * 2, -dy * 2, 1).normalize(), i = (y * n + x) * 4;
    img.data[i] = (v.x * 0.5 + 0.5) * 255; img.data[i + 1] = (v.y * 0.5 + 0.5) * 255; img.data[i + 2] = (v.z * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(10, 10);
  return t;
}
const M = {
  frame: mat('#DED0B2', 0.36, 0.05, { clearcoat: 0.35, clearcoatRoughness: 0.32 }),
  plastic: mat('#F4F4F0', 0.3, 0, { clearcoat: 0.55, clearcoatRoughness: 0.22 }),
  teal: mat('#1396B6', 0.26, 0, { clearcoat: 0.7, clearcoatRoughness: 0.18 }),
  slot: mat('#D6DAD8', 0.45),
  mattress: mat('#0994BA', 0.86, 0, { sheen: 0.35, sheenColor: '#7FDDF5', sheenRoughness: 0.6, normalMap: fabricNormal(), normalScale: new Vector2(0.35, 0.35) }),
  seam: mat('#07799A', 0.7),
  alu: mat('#D3D9DD', 0.2, 0.92),
  chrome: mat('#EEF2F4', 0.07, 1),
  dark: mat('#353D46', 0.5, 0.1, { clearcoat: 0.3 }),
  tyre: mat('#48505A', 0.78),
  red: mat('#D2483A', 0.35, 0, { clearcoat: 0.5 }),
  table: mat('#F2F2EE', 0.28, 0, { clearcoat: 0.45, clearcoatRoughness: 0.25 }),
};

function shadowed(mesh) { mesh.castShadow = true; mesh.receiveShadow = true; return mesh; }
function box(w, h, d, material, r = 0) {
  if (r === 0 && Math.min(w, h, d) >= 0.12) r = Math.min(w, h, d) * 0.18;
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)) : new BoxGeometry(w, h, d);
  return shadowed(new Mesh(g, material));
}
// Труба между двумя точками
function tube(a, b, r, material) {
  const va = new Vector3(...a), vb = new Vector3(...b);
  const len = va.distanceTo(vb);
  const m = shadowed(new Mesh(new CylinderGeometry(r, r, len, 20), material));
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return m;
}
const at = (obj, x, y, z) => { obj.position.set(x, y, z); return obj; };

// Логотип на матрасе — белая печать, как на настоящих матрасах Kaz Medical.
// Текстура рисуется один раз из logo-mark.png и названия; пока картинка грузится, печать прозрачная.
let logoTex = null;
function logoTexture() {
  if (logoTex) return logoTex;
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 768;
  logoTex = new CanvasTexture(c);
  logoTex.colorSpace = SRGBColorSpace;
  logoTex.anisotropy = 8;
  const img = new Image();
  img.onload = async () => {
    try { await document.fonts.load('700 120px Onest'); } catch { /* системный шрифт */ }
    const g = c.getContext('2d');
    // знак логотипа белым силуэтом
    const mh = 400, mw = Math.round(mh * img.width / img.height);
    const t = document.createElement('canvas');
    t.width = mw; t.height = mh;
    const tg = t.getContext('2d');
    tg.drawImage(img, 0, 0, mw, mh);
    tg.globalCompositeOperation = 'source-in';
    tg.fillStyle = '#fff';
    tg.fillRect(0, 0, mw, mh);
    g.globalAlpha = 0.93;
    g.drawImage(t, (c.width - mw) / 2, 40);
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.font = '700 150px Onest, Arial, sans-serif';
    g.fillText('Kaz Medical', c.width / 2, 610);
    g.font = '500 64px Onest, Arial, sans-serif';
    g.globalAlpha = 0.8;
    g.fillText('медицинский матрас', c.width / 2, 712);
    logoTex.needsUpdate = true;
  };
  img.src = '/assets/img/logo-mark.png';
  return logoTex;
}
// Печать лежит на верхней грани матраса; «верх» логотипа смотрит к изголовью — читается со стороны ног
function logoDecal(w) {
  const m = new Mesh(new PlaneGeometry(w, w * 0.75), new MeshStandardMaterial({
    map: logoTexture(), transparent: true, roughness: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
  }));
  m.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  m.renderOrder = 2;
  return m;
}

// Секция ложа: рамка, ламели и сегмент матраса. Начало координат — на шарнире, секция идёт по +x (dir = 1) или −x (dir = −1)
function section(len, dir, withMattress, hole = false) {
  const g = new Group();
  const cx = (len / 2) * dir;
  g.add(at(box(len, 0.22, 0.26, M.frame), cx, 0, 4.05));
  g.add(at(box(len, 0.22, 0.26, M.frame), cx, 0, -4.05));
  const n = Math.max(2, Math.round(len / 0.95));
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * len / n) * dir;
    if (hole && Math.abs(x - cx) < 0.9) continue;
    g.add(at(box(0.5, 0.09, 7.9, M.frame), x, 0.06, 0));
  }
  if (withMattress) {
    const m = new Group();
    m.add(at(box(len - 0.08, 0.95, 8.7, M.mattress, 0.28), cx, 0.62, 0));
    m.add(at(new Mesh(new BoxGeometry(len - 0.05, 0.05, 8.74), M.seam), cx, 0.62, 0));
    if (hole) m.add(at(box(2.0, 0.06, 2.0, M.seam, 0.4), cx, 1.1, 0));
    m.userData.unit = true;
    g.add(m);
    g.userData.mattress = m;
  }
  return g;
}

// Спинка кровати: литой пластиковый щит со скруглёнными углами и прорезью-ручкой сверху,
// бирюзовая вставка с обеих сторон. Контур строится в плоскости (z, y) и выдавливается по толщине x.
function roundRect(sh, x, y, w, h, rt, rb = rt) {
  sh.moveTo(x + rb, y);
  sh.lineTo(x + w - rb, y); sh.quadraticCurveTo(x + w, y, x + w, y + rb);
  sh.lineTo(x + w, y + h - rt); sh.quadraticCurveTo(x + w, y + h, x + w - rt, y + h);
  sh.lineTo(x + rt, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - rt);
  sh.lineTo(x, y + rb); sh.quadraticCurveTo(x, y, x + rb, y);
  return sh;
}
function slab(w, h, depth, rt, rb, material, holes = [], bevel = 0.12) {
  const sh = roundRect(new Shape(), -w / 2, 0, w, h, rt, rb);
  for (const [hx, hy, hw, hh] of holes) sh.holes.push(roundRect(new Path(), hx - hw / 2, hy, hw, hh, hh / 2));
  const g = new ExtrudeGeometry(sh, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 14 });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  g.rotateY(Math.PI / 2);
  return shadowed(new Mesh(g, material));
}
function headboard(x, deck, height, face) {
  const g = new Group();
  const y0 = deck - 1.5;
  g.add(at(slab(9.3, height, 0.5, 1.1, 0.35, M.plastic, [[0, height - 1.45, 5.2, 0.62]]), 0, y0, 0));
  for (const side of [1, -1]) g.add(at(slab(7.4, height * 0.34, 0.08, 0.25, 0.25, M.teal, [], 0.03), 0.27 * side * face, y0 + height * 0.14, 0));
  g.position.x = x;
  return g;
}

// Колесо с вилкой и педалью тормоза
function caster() {
  const g = new Group();
  const wheel = shadowed(new Mesh(new CylinderGeometry(0.56, 0.56, 0.42, 28), M.tyre));
  wheel.rotation.x = Math.PI / 2;
  wheel.position.y = 0.56;
  g.add(wheel);
  for (const z of [-0.23, 0.23]) {
    const hub = shadowed(new Mesh(new CylinderGeometry(0.36, 0.36, 0.06, 24), M.plastic));
    hub.rotation.x = Math.PI / 2;
    hub.position.set(0, 0.56, z);
    g.add(hub);
  }
  g.add(at(box(0.34, 0.55, 0.62, M.plastic, 0.12), 0, 1.05, 0));
  g.add(at(box(0.5, 0.1, 0.22, M.red, 0.04), 0.42, 1.0, 0));
  return g;
}

function buildBed(model, angle) {
  const deck = model.deck;
  const bed = new Group();
  const parts = { units: {} };
  // Регистрирует деталь опции; детали, уже вложенные в секцию (матрас), остаются на месте
  const add = (key, obj) => { obj.userData.unit = true; (parts.units[key] ||= []).push(obj); if (!obj.parent) bed.add(obj); return obj; };

  // Рама и продольные лонжероны
  bed.add(at(box(19.6, 0.5, 0.36, M.frame), 0, deck - 0.42, 4.25));
  bed.add(at(box(19.6, 0.5, 0.36, M.frame), 0, deck - 0.42, -4.25));
  for (const x of [-9.6, 0, 9.6]) bed.add(at(box(0.36, 0.4, 8.5, M.frame), x, deck - 0.42, 0));

  // Ножки: длинные без колёс, короткие с колёсами — длину меняет анимация
  parts.legs = [];
  for (const x of [-9.3, 9.3]) for (const z of [-4.05, 4.05]) {
    const leg = new Group();
    const post = box(0.42, 1, 0.42, M.frame);
    post.position.y = -0.5;
    leg.add(post);
    const foot = at(box(0.6, 0.12, 0.6, M.dark, 0.05), 0, -1.02, 0);
    leg.add(foot);
    leg.position.set(x, deck - 0.6, z);
    leg.userData.foot = foot;
    bed.add(leg);
    parts.legs.push(leg);
    add('wheels', at(caster(), x, 0, z));
  }

  // Ложе по секциям
  const xs = -9.8;
  if (model.sections === 1) {
    const s = section(19.6, 1, true);
    s.position.set(xs, deck, 0);
    bed.add(s);
    s.userData.mattress.add(at(logoDecal(3.4), 3.4, 1.105, 0));
    add('mattress', s.userData.mattress);
  } else if (model.sections === 2) {
    const hinge = xs + 7.2;
    const back = section(7.2, -1, true);
    back.position.set(hinge, deck, 0);
    const rest = section(12.4, 1, true);
    rest.position.set(hinge, deck, 0);
    bed.add(back, rest);
    back.userData.mattress.add(at(logoDecal(3.4), -3.9, 1.105, 0));
    add('mattress', back.userData.mattress);
    add('mattress', rest.userData.mattress);
    parts.back = back;
  } else {
    const h1 = xs + 6.6, h2 = h1 + 2.6, h3 = h2 + 3.6;
    const back = section(6.6, -1, true);
    back.position.set(h1, deck, 0);
    const seat = section(2.6, 1, true, true);
    seat.position.set(h1, deck, 0);
    const thigh = section(3.6, 1, true);
    thigh.position.set(h2, deck, 0);
    const legs = section(h3 > 0 ? 9.8 - h3 : 6.6, 1, true);
    legs.position.set(3.6, 0, 0);
    thigh.add(legs);
    bed.add(back, seat, thigh);
    back.userData.mattress.add(at(logoDecal(3.4), -3.6, 1.105, 0));
    for (const s of [back, seat, thigh, legs]) add('mattress', s.userData.mattress);
    parts.back = back;
    parts.thigh = thigh;
    parts.legsSec = legs;
  }

  // Спинки
  bed.add(headboard(-10.25, deck, 5.6, -1));
  bed.add(headboard(10.25, deck, 4.4, 1));

  // Санитарный контейнер под сиденьем
  if (model.included.includes('sanitary')) {
    const box1 = box(2.4, 0.8, 2.6, M.plastic, 0.12);
    add('sanitary', at(box1, -9.8 + 6.6 + 1.3, deck - 1.25, 0));
  }
  // Электропривод: актуаторы под рамой и пульт на шнуре
  if (model.included.includes('motor')) {
    const g = new Group();
    g.add(at(box(3.2, 0.55, 0.6, M.dark, 0.15), -4.2, deck - 1.05, 1.4));
    g.add(at(box(3.2, 0.55, 0.6, M.dark, 0.15), 2.2, deck - 1.05, -1.4));
    g.add(at(box(1.6, 0.9, 1.2, M.dark, 0.18), -0.8, deck - 1.15, 0));
    g.add(tube([-1.6, deck + 0.1, 4.45], [-1.6, deck + 1.4, 4.75], 0.04, M.dark));
    g.add(at(box(0.36, 1.3, 0.18, M.plastic, 0.08), -1.6, deck + 1.95, 4.8));
    add('motor', g);
  }

  // Боковые ограждения в головной части, с обеих сторон
  for (const z of [-4.75, 4.75]) {
    const g = new Group();
    const y1 = deck + 1.25, y2 = deck + 2.55;
    for (const x of [-8.2, -1.2]) g.add(tube([x, deck + 0.1, z], [x, y2, z], 0.13, M.alu));
    g.add(tube([-8.9, y1, z], [-0.5, y1, z], 0.12, M.alu));
    g.add(tube([-8.9, y2, z], [-0.5, y2, z], 0.12, M.alu));
    for (const x of [-6.4, -4.7, -3.0]) g.add(tube([x, y1, z], [x, y2, z], 0.07, M.alu));
    g.add(at(box(0.3, 0.32, 0.22, M.red, 0.06), -8.2, deck + 0.3, z));
    add('rails', g);
  }

  // Стойка для подтягивания: вертикаль у изголовья, дуга над кроватью, ручка-треугольник
  {
    const g = new Group();
    const top = deck + 11;
    g.add(tube([-10.95, deck - 1.2, 0], [-10.95, top, 0], 0.17, M.frame));
    g.add(tube([-10.95, top, 0], [-4.4, top - 0.6, 0], 0.15, M.frame));
    g.add(tube([-4.6, top - 0.6, 0], [-4.6, top - 3.4, 0], 0.07, M.dark));
    g.add(tube([-4.6, top - 3.4, -0.9], [-4.6, top - 3.4, 0.9], 0.11, M.dark));
    g.add(tube([-4.6, top - 3.4, -0.9], [-4.6, top - 2.5, 0], 0.11, M.dark));
    g.add(tube([-4.6, top - 3.4, 0.9], [-4.6, top - 2.5, 0], 0.11, M.dark));
    add('trapeze', g);
  }

  // Инфузионная стойка в углу изголовья
  {
    const g = new Group();
    const top = deck + 12.2;
    g.add(tube([-10.95, deck - 1.2, 4.3], [-10.95, top, 4.3], 0.09, M.chrome));
    g.add(tube([-10.95, top - 0.2, 3.6], [-10.95, top - 0.2, 5.0], 0.06, M.chrome));
    for (const z of [3.6, 5.0]) g.add(tube([-10.95, top - 0.2, z], [-10.95, top + 0.25, z], 0.05, M.chrome));
    add('iv', g);
  }

  // Столик для кормления поперёк кровати
  {
    const g = new Group();
    const y = deck + 3.3;
    for (const z of [-5.05, 5.05]) {
      g.add(tube([1.0, deck - 0.3, z], [1.0, y - 0.15, z], 0.14, M.alu));
      g.add(at(box(0.6, 0.3, 0.5, M.plastic, 0.08), 1.0, y - 0.2, z));
    }
    g.add(at(box(4.0, 0.3, 10.6, M.table, 0.12), 1.0, y, 0));
    g.add(at(box(3.6, 0.05, 9.8, M.slot, 0.02), 1.0, y + 0.17, 0));
    add('table', g);
  }

  return { bed, parts };
}

export function createConfigurator(container, { model = 'basic', onChange } = {}) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 1, 300);
  camera.position.set(35, 23, 32);
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.6;
  scene.add(new HemisphereLight('#ffffff', '#aebcc4', 0.3));
  const sun = new DirectionalLight('#fffaf2', 2.3);
  sun.position.set(-14, 32, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const fill = new DirectionalLight('#eaf4ff', 0.55);
  fill.position.set(26, 12, -8);
  scene.add(fill);
  const rim = new DirectionalLight('#ffffff', 0.7);
  rim.position.set(-20, 14, -26);
  scene.add(rim);
  // Мягкое затенение под кроватью — как в студии, где кровать стоит на полу
  {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(20,32,44,0.5)'); gr.addColorStop(0.55, 'rgba(20,32,44,0.22)'); gr.addColorStop(1, 'rgba(20,32,44,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const ao = new Mesh(new PlaneGeometry(28, 15), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }));
    ao.rotation.x = -Math.PI / 2;
    ao.position.y = 0.02;
    scene.add(ao);
  }
  const ground = new Mesh(new PlaneGeometry(120, 120), new ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 7, 0);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 34;
  controls.maxDistance = 70;
  controls.minPolarAngle = 0.55;
  controls.maxPolarAngle = 1.42;
  controls.update();

  const state = { model: null, on: {}, back: 35, knee: 14, current: null };
  const anim = { back: 35, knee: 14 };

  function setModel(id) {
    const m = MODELS.find((x) => x.id === id) || MODELS[0];
    if (state.current) {
      scene.remove(state.current.bed);
      state.current.bed.traverse((o) => o.geometry && o.geometry.dispose());
    }
    state.model = m;
    state.on = {};
    for (const k of Object.keys(OPTIONS)) state.on[k] = m.included.includes(k);
    state.current = buildBed(m, state.back);
    // Новая модель «собирается»: детали вырастают из нуля
    for (const [k, list] of Object.entries(state.current.parts.units)) for (const u of list) {
      u.userData.k = k;
      u.userData.s = state.on[k] ? 0.001 : 0;
      u.scale.setScalar(Math.max(u.userData.s, 0.001));
      u.visible = state.on[k];
    }
    anim.back = 0;
    anim.knee = 0;
    scene.add(state.current.bed);
    onChange && onChange(snapshotState());
  }
  function set(key, on) {
    if (!state.model || state.model.included.includes(key)) return;
    state.on[key] = !!on;
    onChange && onChange(snapshotState());
  }
  function setBack(deg) { state.back = deg; }
  const snapshotState = () => ({ model: state.model, on: { ...state.on } });

  // Камера отъезжает на узком или высоком холсте, чтобы кровать со стойками помещалась целиком
  function resize() {
    const w = container.clientWidth || 600, h = container.clientHeight || 420;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const dir = camera.position.clone().sub(controls.target).normalize();
    const dist = 50 * Math.max(1, 1.3 / camera.aspect);
    camera.position.copy(controls.target).addScaledVector(dir, dist);
    controls.minDistance = dist * 0.7;
    controls.maxDistance = dist * 1.4;
  }
  new ResizeObserver(resize).observe(container);
  resize();

  function tick() {
    const p = state.current && state.current.parts;
    if (p) {
      for (const list of Object.values(p.units)) for (const u of list) {
        const target = state.on[u.userData.k] ? 1 : 0;
        u.userData.s += (target - u.userData.s) * 0.16;
        if (Math.abs(target - u.userData.s) < 0.002) u.userData.s = target;
        u.visible = u.userData.s > 0.01;
        // лёгкий «пружинящий» рост
        const s = u.userData.s;
        u.scale.setScalar(Math.max(0.001, s < 1 ? s * (1 + 0.12 * Math.sin(s * Math.PI)) : 1));
      }
      // Ножки: короче, когда стоят колёса
      const deck = state.model.deck;
      const wheelS = (p.units.wheels || [])[0]?.userData.s || 0;
      const full = deck - 0.6, short = deck - 0.6 - 1.45;
      const len = MathUtils.lerp(full, short, wheelS);
      for (const leg of p.legs) {
        leg.children[0].scale.y = len;
        leg.children[0].position.y = -len / 2;
        leg.userData.foot.position.y = -len - 0.02;
        leg.userData.foot.visible = wheelS < 0.5;
      }
      // Спинка и колени
      anim.back += (state.back - anim.back) * 0.08;
      anim.knee += (state.knee - anim.knee) * 0.08;
      if (p.back) p.back.rotation.z = -MathUtils.degToRad(anim.back);
      if (p.thigh) {
        p.thigh.rotation.z = MathUtils.degToRad(anim.knee);
        p.legsSec.rotation.z = -MathUtils.degToRad(anim.knee * 1.55);
      }
    }
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  setModel(model);
  tick();
  return {
    setModel, set, setBack,
    get state() { return snapshotState(); },
    snapshot: () => renderer.domElement.toDataURL('image/png'),
    controls,
  };
}

// ---------- Интерфейс конструктора на странице ----------
// <section data-configurator data-model="basic" data-models="light,basic,...">
export function initConfigurators() {
  document.querySelectorAll('[data-configurator]').forEach((root) => {
    const ids = (root.dataset.models || MODELS.map((m) => m.id).join(',')).split(',');
    const stage = root.querySelector('.cfg-canvas');
    const tabs = root.querySelector('.cfg-models');
    const title = root.querySelector('.cfg-title');
    const kind = root.querySelector('.cfg-kind');
    const incl = root.querySelector('.cfg-incl');
    const opts = root.querySelector('.cfg-opts');
    const angle = root.querySelector('.cfg-angle input');
    const angleBox = root.querySelector('.cfg-angle');
    const summary = root.querySelector('.cfg-summary');
    const hint = root.querySelector('.cfg-hint');

    const check = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m3 7.5 2.6 2.6L11 4.6"/></svg>';
    let shown = null;
    const render = (st) => {
      const m = st.model;
      const chosen = m.options.filter((k) => st.on[k]).map((k) => OPTIONS[k].name);
      if (summary) summary.innerHTML = `<b>${m.name}</b>${chosen.length ? ` + ${chosen.join(', ').toLowerCase()}` : ', базовая комплектация'}`;
      root.dataset.config = JSON.stringify({ model: m.id, options: m.options.filter((k) => st.on[k]) });
      if (shown === m.id) {
        opts.querySelectorAll('[data-opt]').forEach((i) => { i.checked = !!st.on[i.dataset.opt]; i.closest('.cfg-opt').classList.toggle('on', i.checked); });
        return;
      }
      shown = m.id;
      if (tabs) tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', b.dataset.m === m.id));
      if (title) title.textContent = m.name;
      if (kind) kind.textContent = m.kind;
      incl.innerHTML = m.included.map((k) => `<li>${check}<span>${OPTIONS[k].name}</span></li>`).join('') + (m.kit || []).filter((n) => !/Матрас|Инфузионная|Столик/.test(n)).map((n) => `<li>${check}<span>${n}</span></li>`).join('');
      opts.innerHTML = m.options.map((k) => `
        <label class="cfg-opt${st.on[k] ? ' on' : ''}">
          <input type="checkbox" data-opt="${k}"${st.on[k] ? ' checked' : ''}>
          <span class="box">${check}</span>
          <span><b>${OPTIONS[k].name}</b><small>${OPTIONS[k].note}</small></span>
        </label>`).join('');
      if (angleBox) angleBox.hidden = m.sections === 1;
    };

    if (tabs) tabs.innerHTML = ids.map((id) => { const m = MODELS.find((x) => x.id === id); return `<button type="button" role="tab" data-m="${id}">${m.name.replace('Kaz Medical ', '')}</button>`; }).join('');
    const cfg = createConfigurator(stage, { model: root.dataset.model || ids[0], onChange: render });
    root._cfg = cfg;
    tabs && tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) cfg.setModel(b.dataset.m); });
    opts.addEventListener('change', (e) => { const i = e.target.closest('[data-opt]'); if (i) cfg.set(i.dataset.opt, i.checked); });
    angle && angle.addEventListener('input', () => cfg.setBack(+angle.value));
    cfg.controls.addEventListener('start', () => hint && hint.classList.add('gone'));
  });
}

window.KMConfigurator = { initConfigurators, createConfigurator, MODELS, OPTIONS };
initConfigurators();
