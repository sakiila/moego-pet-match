import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Station } from '../../engine/salon';

/** 工位上正在进行的动效：洗澡 / SPA 冒泡泡、吹干风线、修剪闪光。 */
export type SceneActivity = 'bath' | 'spa' | 'dry' | 'snip';
export interface SceneGuest {
  stickerSrc: string;
  /** 正被拖走：原位置隐藏。 */
  hidden?: boolean;
}
export interface SceneSpot {
  guest: SceneGuest | null;
  locked?: boolean;
  /** 选中或拖动中的客人可以送到这里：地面亮圈。 */
  target?: boolean;
  activity?: SceneActivity;
}
export interface SalonSceneView {
  stations: Record<Station, SceneSpot>;
  seats: (SceneGuest | null)[];
  vip: SceneGuest | null;
  /** 泡泡溢出：洗澡池被泡泡盖住。 */
  bubbles: boolean;
}

export interface ScenePoint { x: number; y: number }
export interface SceneRect { left: number; top: number; width: number; height: number }
/** 一个位置在画布上的投影：头顶（放圆环与名牌）和可点范围（CSS 像素，相对画布左上角）。 */
export interface SceneAnchor { head: ScenePoint; rect: SceneRect }
export interface SalonSceneAnchors {
  stations: Record<Station, SceneAnchor>;
  seats: SceneAnchor[];
  vip: SceneAnchor;
}

const STATIONS: Station[] = ['bath', 'dry', 'trim', 'accessory'];
/** 房间范围（世界坐标，x 向右、z 朝镜头、y 向上）。 */
const ROOM = { x: 4.3, zBack: -7.4, zFront: 7.8, wall: 2.4 };
const STATION_AT: Record<Station, THREE.Vector3> = {
  bath: new THREE.Vector3(-2.15, 0, -4.6),
  dry: new THREE.Vector3(2.15, 0, -4.6),
  trim: new THREE.Vector3(-2.15, 0, 0.4),
  accessory: new THREE.Vector3(2.15, 0, 0.4),
};
/** 各工位上贴纸立牌底座的高度（站在浴缸里、桌面上…）。 */
const STAND_Y: Record<Station, number> = { bath: 0.55, dry: 0.12, trim: 1.02, accessory: 0.86 };
const BENCH_Z = 5.7;
const BENCH_SEAT_Y = 0.62;
/** 长椅上的立牌比工位上的小一号。 */
const SEAT_SCALE = 0.72;
const STICKER = 2.25;
/** 镜头：方位角与俯角（度）。 */
const CAMERA = { azimuth: 0, elevation: 48 };

type Palette = ReturnType<typeof readPalette>;

function readPalette(el: Element) {
  const style = getComputedStyle(el);
  const color = (name: string, fallback: string) => new THREE.Color(style.getPropertyValue(`--salon3d-${name}`).trim() || fallback);
  return {
    floor: color('floor', '#e2b27c'), floorLine: color('floor-line', '#c9965f'), wall: color('wall', '#fbf1e2'), wainscot: color('wainscot', '#d9a46c'),
    wood: color('wood', '#c98a52'), woodLight: color('wood-light', '#e8c191'), tub: color('tub', '#4f9be6'), tubRim: color('tub-rim', '#ffffff'),
    water: color('water', '#bfe3ff'), dryer: color('dryer', '#ff8a2b'), metal: color('metal', '#9aa3ad'), matDry: color('mat-dry', '#ffd36b'),
    trim: color('trim', '#f59bb5'), stool: color('stool', '#f07aa0'), accessoryMat: color('accessory-mat', '#8fd3b0'),
    bows: [color('bow-a', '#f272a0'), color('bow-b', '#4f7be6'), color('bow-c', '#e8504a')],
    cushion: color('cushion', '#f3e6d2'), vip: color('vip', '#ffd24a'), leaf: color('leaf', '#6dbb5a'), pot: color('pot', '#ffffff'),
    bubble: color('bubble', '#e8f6ff'), wind: color('wind', '#7cc8ff'), target: color('target', '#ffb547'), shadow: color('shadow', '#6b4a2a'),
    sky: color('sky', '#fff8ee'), light: color('light', '#fff3df'),
  };
}

const mat = (color: THREE.Color, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...extra });

function box(w: number, h: number, d: number, material: THREE.Material, radius = 0.12) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 2, h / 2, d / 2)), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cylinder(rTop: number, rBottom: number, h: number, material: THREE.Material, segments = 24) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, segments), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function place<T extends THREE.Object3D>(obj: T, x: number, y: number, z: number) {
  obj.position.set(x, y, z);
  return obj;
}

/** 木地板：纯色底加木条缝，用 Canvas 画成可平铺贴图。 */
function floorTexture(p: Palette) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = `#${p.floor.getHexString()}`;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = `#${p.floorLine.getHexString()}`;
  ctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 64);
    ctx.lineTo(256, i * 64);
    ctx.stroke();
    const seam = (i * 97) % 256;
    ctx.beginPath();
    ctx.moveTo(seam, i * 64);
    ctx.lineTo(seam, i * 64 + 64);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 4);
  return texture;
}

/** 立牌脚下的柔和接地阴影。 */
function blobTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
  g.addColorStop(0, 'rgba(0,0,0,0.45)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function plant(p: Palette, scale = 1) {
  const group = new THREE.Group();
  group.add(place(cylinder(0.26, 0.2, 0.42, mat(p.pot)), 0, 0.21, 0));
  const leaf = mat(p.leaf);
  for (const [x, y, z, r] of [[0, 0.62, 0, 0.3], [0.18, 0.54, 0.1, 0.22], [-0.17, 0.56, -0.06, 0.22], [0.02, 0.82, 0.04, 0.2]]) {
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), leaf);
    mesh.castShadow = true;
    group.add(place(mesh, x, y, z));
  }
  group.scale.setScalar(scale);
  return group;
}

function room(p: Palette) {
  const group = new THREE.Group();
  const width = ROOM.x * 2;
  const depth = ROOM.zFront - ROOM.zBack;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), new THREE.MeshStandardMaterial({ map: floorTexture(p), roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = (ROOM.zBack + ROOM.zFront) / 2;
  floor.receiveShadow = true;
  group.add(floor);
  const wall = mat(p.wall);
  const wainscot = mat(p.wainscot);
  // 后墙与左墙（镜头从右前方看过来）。
  group.add(place(box(width + 0.3, ROOM.wall, 0.3, wall, 0.06), 0, ROOM.wall / 2, ROOM.zBack - 0.15));
  group.add(place(box(width + 0.3, 0.9, 0.36, wainscot, 0.06), 0, 0.45, ROOM.zBack - 0.1));
  group.add(place(box(0.3, ROOM.wall, depth, wall, 0.06), -ROOM.x - 0.15, ROOM.wall / 2, floor.position.z));
  group.add(place(box(0.36, 0.9, depth, wainscot, 0.06), -ROOM.x - 0.1, 0.45, floor.position.z));
  // 工作区与等候区之间的矮木栏。
  const rail = mat(p.wood);
  group.add(place(box(width - 0.4, 0.5, 0.18, rail, 0.06), 0, 0.25, 3.4));
  for (const x of [-3.9, -1.95, 0, 1.95, 3.9]) group.add(place(box(0.22, 0.72, 0.22, rail, 0.05), x, 0.36, 3.4));
  for (const [x, z, s] of [[-3.8, -6.8, 0.9], [0, -6.9, 0.8], [3.8, -6.8, 0.9], [-3.85, -2.2, 0.8], [3.85, 2.6, 0.75], [-3.85, 7.3, 0.75]]) group.add(place(plant(p, s), x, 0, z));
  return group;
}

function bath(p: Palette) {
  const group = new THREE.Group();
  group.add(place(box(2.5, 0.9, 1.9, mat(p.tub), 0.22), 0, 0.45, 0));
  group.add(place(box(2.6, 0.14, 2.0, mat(p.tubRim), 0.07), 0, 0.92, 0));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), mat(p.water, { transparent: true, opacity: 0.9 }));
  water.rotation.x = -Math.PI / 2;
  group.add(place(water, 0, 0.86, 0));
  const metal = mat(p.metal, { metalness: 0.3, roughness: 0.4 });
  group.add(place(cylinder(0.06, 0.06, 2.1, metal), -1.15, 1.05, -0.8));
  const head = cylinder(0.24, 0.1, 0.16, mat(p.tub));
  head.rotation.z = Math.PI / 2.4;
  group.add(place(head, -0.95, 2.05, -0.8));
  return group;
}

function dryer(p: Palette) {
  const group = new THREE.Group();
  const mat0 = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.08, 32), mat(p.matDry));
  mat0.receiveShadow = true;
  group.add(place(mat0, 0, 0.04, 0));
  const metal = mat(p.metal, { metalness: 0.3, roughness: 0.4 });
  group.add(place(cylinder(0.32, 0.38, 0.1, metal), 1.45, 0.05, -0.55));
  group.add(place(cylinder(0.05, 0.05, 1.9, metal), 1.45, 1.0, -0.55));
  const head = cylinder(0.32, 0.36, 0.75, mat(p.dryer));
  head.rotation.z = Math.PI / 2;
  head.rotation.y = -0.45;
  group.add(place(head, 1.2, 2.0, -0.42));
  return group;
}

function trimTable(p: Palette) {
  const group = new THREE.Group();
  group.add(place(box(2.3, 0.18, 1.6, mat(p.trim), 0.08), 0, 0.95, 0));
  const metal = mat(p.metal, { metalness: 0.3, roughness: 0.4 });
  for (const [x, z] of [[-1, -0.65], [1, -0.65], [-1, 0.65], [1, 0.65]]) group.add(place(cylinder(0.05, 0.05, 0.9, metal), x, 0.45, z));
  group.add(place(box(2.3, 1.1, 0.14, mat(p.trim), 0.06), 0, 1.55, -0.78));
  group.add(place(cylinder(0.36, 0.36, 0.16, mat(p.stool)), 1.4, 0.62, 1.15));
  group.add(place(cylinder(0.05, 0.05, 0.55, metal), 1.4, 0.28, 1.15));
  return group;
}

function accessoryTable(p: Palette) {
  const group = new THREE.Group();
  group.add(place(box(2.3, 0.8, 1.6, mat(p.woodLight), 0.1), 0, 0.4, 0));
  group.add(place(box(2.1, 0.06, 1.4, mat(p.accessoryMat), 0.03), 0, 0.82, 0));
  const shelf = mat(p.wood);
  group.add(place(box(2.3, 1.5, 0.16, shelf, 0.06), 0, 1.5, -0.86));
  group.add(place(box(2.1, 0.08, 0.36, shelf, 0.03), 0, 1.75, -0.7));
  p.bows.forEach((color, i) => {
    const bow = new THREE.Group();
    const m = mat(color);
    const wingL = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 12), m);
    wingL.rotation.z = Math.PI / 2;
    const wingR = wingL.clone();
    wingR.rotation.z = -Math.PI / 2;
    bow.add(place(wingL, -0.14, 0, 0), place(wingR, 0.14, 0, 0), new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), m));
    group.add(place(bow, -0.6 + i * 0.6, 1.95, -0.66));
  });
  return group;
}

/** 木长椅：普通座位加最右侧的金色 VIP 座。 */
function bench(p: Palette, seats: number) {
  const group = new THREE.Group();
  const xs = seatXs(seats);
  const width = ROOM.x * 2 - 0.6;
  const wood = mat(p.wood);
  group.add(place(box(width, 0.42, 1.1, wood, 0.08), 0, 0.21, BENCH_Z));
  group.add(place(box(width, 1.0, 0.2, wood, 0.08), 0, 0.85, BENCH_Z - 0.6));
  xs.forEach((x, i) => {
    const vip = i === xs.length - 1;
    group.add(place(box(seatStep(seats) * 0.9, 0.16, 0.92, mat(vip ? p.vip : p.cushion), 0.07), x, 0.5, BENCH_Z));
  });
  return group;
}

const SEAT_SPAN = ROOM.x * 2 - 0.9;
const seatStep = (seats: number) => SEAT_SPAN / (seats + 1);

function seatXs(seats: number) {
  const step = seatStep(seats);
  return Array.from({ length: seats + 1 }, (_, i) => -SEAT_SPAN / 2 + step * (i + 0.5));
}

/** 贴纸立牌：小圆木底座、接地阴影和始终面向镜头的贴纸；贴纸以底边为轴轻轻摇晃。 */
class Standee {
  readonly group = new THREE.Group();
  private readonly sticker: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private src: string | null = null;
  readonly phase = Math.random() * Math.PI * 2;

  constructor(p: Palette, blob: THREE.Texture) {
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.2), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, color: p.shadow }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.01;
    const disc = cylinder(0.62, 0.66, 0.16, mat(p.woodLight));
    disc.position.y = 0.08;
    const geometry = new THREE.PlaneGeometry(STICKER, STICKER);
    geometry.translate(0, STICKER / 2, 0);
    this.sticker = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.08 }));
    this.sticker.position.y = 0.12;
    this.group.add(shadow, disc, this.sticker);
    this.group.visible = false;
  }

  set(guest: SceneGuest | null, textures: (src: string) => THREE.Texture) {
    this.group.visible = !!guest && !guest.hidden;
    if (!guest || guest.stickerSrc === this.src) return;
    this.src = guest.stickerSrc;
    this.sticker.material.map = textures(guest.stickerSrc);
    this.sticker.material.needsUpdate = true;
  }

  frame(camera: THREE.Camera, t: number, motion: boolean) {
    this.sticker.quaternion.copy(camera.quaternion);
    if (motion) this.sticker.rotateZ(Math.sin(t * 2.2 + this.phase) * 0.05);
  }
}

/** 一组循环动画的小粒子（泡泡、风线、闪光），只在对应动效进行时显示。 */
class Particles {
  readonly group = new THREE.Group();
  private readonly items: { mesh: THREE.Mesh; seed: number }[] = [];

  constructor(count: number, geometry: THREE.BufferGeometry, material: THREE.Material, private readonly move: (seed: number, t: number, out: THREE.Object3D) => void) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geometry, material);
      this.group.add(mesh);
      this.items.push({ mesh, seed: i / count });
    }
    this.group.visible = false;
  }

  frame(t: number) {
    if (!this.group.visible) return;
    for (const { mesh, seed } of this.items) this.move(seed, t, mesh);
  }
}

export interface SalonScene {
  update(view: SalonSceneView): void;
  dispose(): void;
}

/**
 * 美容台的 3D 等距小店：固定斜俯视角的正交镜头，道具全用代码建模，客人是贴纸立牌。
 * 只负责画；圆环、名牌、点按与拖拽由 DOM 叠层按 onAnchors 给出的投影位置处理。
 */
export function createSalonScene(container: HTMLElement, onAnchors: (anchors: SalonSceneAnchors) => void): SalonScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.prepend(renderer.domElement);

  const p = readPalette(container);
  const scene = new THREE.Scene();
  scene.background = p.sky;
  scene.add(new THREE.HemisphereLight(p.light, p.floor, 1.6));
  const sun = new THREE.DirectionalLight(p.light, 1.9);
  sun.position.set(-6, 12, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9, near: 1, far: 40 });
  sun.shadow.bias = -0.0008;
  sun.shadow.radius = 4;
  scene.add(sun);

  const blob = blobTexture();
  scene.add(room(p));
  const props: Record<Station, THREE.Group> = { bath: bath(p), dry: dryer(p), trim: trimTable(p), accessory: accessoryTable(p) };
  for (const station of STATIONS) scene.add(place(props[station], STATION_AT[station].x, 0, STATION_AT[station].z));

  const loader = new THREE.TextureLoader();
  const cache = new Map<string, THREE.Texture>();
  const textures = (src: string) => {
    let texture = cache.get(src);
    if (!texture) {
      texture = loader.load(src);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      cache.set(src, texture);
    }
    return texture;
  };

  const stands = Object.fromEntries(STATIONS.map((station) => {
    const standee = new Standee(p, blob);
    const at = STATION_AT[station];
    standee.group.position.set(at.x, STAND_Y[station], at.z + (station === 'bath' ? 0.1 : 0));
    scene.add(standee.group);
    return [station, standee];
  })) as Record<Station, Standee>;

  // 工位地面的亮圈：可以把客人送到这里。
  const targets = Object.fromEntries(STATIONS.map((station) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.25, 40), new THREE.MeshBasicMaterial({ color: p.target, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(STATION_AT[station].x, STAND_Y[station] + 0.03, STATION_AT[station].z);
    ring.visible = false;
    scene.add(ring);
    return [station, ring];
  })) as Record<Station, THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>>;

  // 动效粒子。
  const bubbleMaterial = new THREE.MeshStandardMaterial({ color: p.bubble, transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.1, emissive: p.bubble, emissiveIntensity: 0.25 });
  const bubbleGeometry = new THREE.SphereGeometry(0.16, 14, 10);
  const bathAt = STATION_AT.bath;
  const washing = new Particles(14, bubbleGeometry, bubbleMaterial, (seed, t, o) => {
    const k = (t * 0.45 + seed) % 1;
    const angle = seed * Math.PI * 2 * 3;
    o.position.set(bathAt.x + Math.cos(angle) * 0.9, 0.95 + k * 2.1, bathAt.z + Math.sin(angle) * 0.6);
    o.scale.setScalar(0.6 + seed * 0.9 + Math.sin(k * Math.PI) * 0.3);
  });
  const overflow = new Particles(10, bubbleGeometry, bubbleMaterial, (seed, t, o) => {
    const angle = seed * Math.PI * 2;
    o.position.set(bathAt.x + Math.cos(angle) * 1.15, 1.05 + Math.sin(t * 2 + seed * 9) * 0.06 + (seed % 0.3), bathAt.z + Math.sin(angle) * 0.85);
    o.scale.setScalar(2.1 + (seed * 7) % 0.8);
  });
  const dryAt = STATION_AT.dry;
  const windMaterial = new THREE.MeshBasicMaterial({ color: p.wind, transparent: true, opacity: 0.75, depthWrite: false });
  const wind = new Particles(6, new THREE.CapsuleGeometry(0.035, 0.42, 4, 6), windMaterial, (seed, t, o) => {
    const k = (t * 1.3 + seed) % 1;
    const from = new THREE.Vector3(dryAt.x + 0.9, 1.95 + (seed - 0.5) * 0.5, dryAt.z - 0.3);
    const to = new THREE.Vector3(dryAt.x - 0.2, 1.1 + (seed - 0.5) * 0.9, dryAt.z + 0.2);
    o.position.lerpVectors(from, to, k);
    o.lookAt(to);
    o.rotateX(Math.PI / 2);
    o.scale.setScalar(1 - k * 0.6);
  });
  const trimAt = STATION_AT.trim;
  const sparkle = new Particles(4, new THREE.OctahedronGeometry(0.12), new THREE.MeshBasicMaterial({ color: p.vip }), (seed, t, o) => {
    const angle = seed * Math.PI * 2 + t * 2;
    o.position.set(trimAt.x + Math.cos(angle) * 0.9, STAND_Y.trim + 1.1 + Math.sin(t * 6 + seed * 6) * 0.3, trimAt.z + 0.3 + Math.sin(angle) * 0.3);
    o.rotation.set(t * 3, t * 2, 0);
    o.scale.setScalar(0.6 + Math.abs(Math.sin(t * 8 + seed * 5)));
  });
  for (const particles of [washing, overflow, wind, sparkle]) scene.add(particles.group);

  let benchGroup: THREE.Group | null = null;
  let seatStands: Standee[] = [];
  let seatCount = -1;
  const buildBench = (seats: number) => {
    if (benchGroup) scene.remove(benchGroup);
    for (const s of seatStands) scene.remove(s.group);
    benchGroup = bench(p, seats);
    scene.add(benchGroup);
    seatStands = seatXs(seats).map((x) => {
      const standee = new Standee(p, blob);
      standee.group.position.set(x, BENCH_SEAT_Y, BENCH_Z + 0.05);
      standee.group.scale.setScalar(SEAT_SCALE);
      scene.add(standee.group);
      return standee;
    });
    seatCount = seats;
  };

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const az = THREE.MathUtils.degToRad(CAMERA.azimuth);
  const el = THREE.MathUtils.degToRad(CAMERA.elevation);
  const focus = new THREE.Vector3(0, 0.6, (ROOM.zBack + ROOM.zFront) / 2);
  camera.position.copy(focus).add(new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(40));
  camera.lookAt(focus);

  let size = { width: 1, height: 1 };
  /** 让整个房间刚好放进画布：先在镜头坐标里量出房间外框，再按画布比例补足。 */
  const fit = () => {
    camera.updateMatrixWorld();
    const view = camera.matrixWorldInverse;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const x of [-ROOM.x, ROOM.x]) for (const z of [ROOM.zBack, ROOM.zFront]) for (const y of [0, ROOM.wall]) {
      const v = new THREE.Vector3(x, y, z).applyMatrix4(view);
      minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x); minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    }
    // 宽度优先铺满（竖屏），高度不够时再整体缩小。
    const w = (maxX - minX) * 0.97;
    let halfW = w / 2;
    let halfH = halfW * (size.height / size.width);
    const needH = (maxY - minY) / 2;
    if (halfH < needH * 0.9) {
      const k = (needH * 0.9) / halfH;
      halfW *= k;
      halfH *= k;
    }
    const cx = (minX + maxX) / 2;
    // 多出的竖向空间多留给上方，放后排客人头顶的圆环。
    const cy = (minY + maxY) / 2 + Math.max(0, halfH - needH) * 0.3;
    Object.assign(camera, { left: cx - halfW, right: cx + halfW, top: cy + halfH, bottom: cy - halfH });
    camera.updateProjectionMatrix();
  };

  const project = (v: THREE.Vector3): ScenePoint => {
    const ndc = v.clone().project(camera);
    return { x: (ndc.x + 1) / 2 * size.width, y: (1 - ndc.y) / 2 * size.height };
  };
  const rectOf = (center: THREE.Vector3, half: THREE.Vector3): SceneRect => {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const sx of [-1, 1]) for (const sy of [0, 1]) for (const sz of [-1, 1]) {
      const pt = project(new THREE.Vector3(center.x + sx * half.x, center.y + sy * half.y, center.z + sz * half.z));
      minX = Math.min(minX, pt.x); maxX = Math.max(maxX, pt.x); minY = Math.min(minY, pt.y); maxY = Math.max(maxY, pt.y);
    }
    return { left: minX, top: minY, width: maxX - minX, height: maxY - minY };
  };
  // 贴纸始终正对镜头，头顶要沿镜头的「上」方向量，而不是世界的竖直方向。
  const up = new THREE.Vector3();
  const anchorFor = (base: THREE.Vector3, scale: number, half: THREE.Vector3): SceneAnchor => ({
    head: project(new THREE.Vector3(base.x, base.y + 0.12 * scale, base.z).addScaledVector(up.set(0, 1, 0).applyQuaternion(camera.quaternion), STICKER * scale * 0.96)),
    rect: rectOf(new THREE.Vector3(base.x, 0, base.z), half),
  });
  const emitAnchors = () => {
    const stationHalf = new THREE.Vector3(1.15, 2.6, 1.1);
    const seatHalf = new THREE.Vector3(Math.min(0.75, seatStep(seatCount) / 2), 2.0, 0.55);
    const seats = seatStands.map((s) => anchorFor(s.group.position, SEAT_SCALE, seatHalf));
    onAnchors({
      stations: Object.fromEntries(STATIONS.map((station) => [station, anchorFor(stands[station].group.position, 1, stationHalf)])) as Record<Station, SceneAnchor>,
      seats: seats.slice(0, -1),
      vip: seats[seats.length - 1],
    });
  };

  const resize = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    size = { width, height };
    renderer.setSize(width, height, false);
    fit();
    if (seatCount >= 0) emitAnchors();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clock = new THREE.Clock();
  let current: SalonSceneView | null = null;
  renderer.setAnimationLoop(() => {
    if (document.visibilityState === 'hidden') return;
    const t = clock.getElapsedTime();
    const motion = !motionQuery.matches;
    const at = motion ? t : 0.6;
    for (const station of STATIONS) {
      stands[station].frame(camera, at, motion);
      const ring = targets[station];
      if (ring.visible) ring.material.opacity = motion ? 0.55 + Math.sin(t * 5) * 0.3 : 0.8;
    }
    for (const s of seatStands) s.frame(camera, at, motion);
    for (const particles of [washing, overflow, wind, sparkle]) particles.frame(at);
    renderer.render(scene, camera);
  });

  return {
    update(view) {
      current = view;
      if (view.seats.length !== seatCount) {
        buildBench(view.seats.length);
        resize();
      }
      for (const station of STATIONS) {
        const spot = view.stations[station];
        stands[station].set(spot.guest, textures);
        targets[station].visible = !!spot.target;
        // 未解锁的工位只留地上的位置，道具等开放后才摆出来。
        props[station].visible = !spot.locked;
      }
      view.seats.forEach((guest, i) => seatStands[i].set(guest, textures));
      seatStands[seatStands.length - 1].set(view.vip, textures);
      const activity = (station: Station) => current?.stations[station].activity;
      washing.group.visible = activity('bath') === 'bath' || activity('bath') === 'spa';
      overflow.group.visible = view.bubbles;
      wind.group.visible = activity('dry') === 'dry';
      sparkle.group.visible = activity('trim') === 'snip' || activity('accessory') === 'snip';
      if (sparkle.group.visible) sparkle.group.position.x = activity('accessory') === 'snip' && activity('trim') !== 'snip' ? STATION_AT.accessory.x - STATION_AT.trim.x : 0;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      });
      for (const texture of cache.values()) texture.dispose();
      blob.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
