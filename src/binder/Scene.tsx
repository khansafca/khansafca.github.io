import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { assetUrl } from '../lib/assets';
import { objects } from '../content/objects';
import { holes } from './PagePaper';
import { segments, tabHeight, type Book } from './model';

const color = { kraft: '#f3e8da', wine: '#6b1f27', cocoa: '#3b2419', brass: '#b08a4d', board: '#e6c08c' };
const flat = Math.PI; // three.js divides light by π: with this much in total, a page lying flat has exactly its own colours
const rows = 4;
const endless = new THREE.Sphere(new THREE.Vector3(), 1e6);

export type Hit = { kind: 'page'; sheet: number; side: 'front' | 'back' } | { kind: 'board' };
/** What the binder component can ask of the 3D scene. */
export type View = {
  wake: () => void;
  pick: (x: number, y: number) => Hit | undefined;
  setPage: (face: number, picture: HTMLCanvasElement) => void;
  setCover: (picture: HTMLCanvasElement) => void;
};

function roundedBoard(w: number, h: number, r: number) {
  const shape = new THREE.Shape(), y = h / 2;
  shape.moveTo(r, -y).lineTo(w - r, -y).absarc(w - r, -y + r, r, -Math.PI / 2, 0, false).lineTo(w, y - r).absarc(w - r, y - r, r, 0, Math.PI / 2, false)
    .lineTo(r, y).absarc(r, y - r, r, Math.PI / 2, Math.PI, false).lineTo(0, -y + r).absarc(r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}
/** Texture coordinates 0…1 over a w × h board. */
function stretch(geometry: THREE.BufferGeometry, w: number, h: number) {
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / w, position.getY(i) / h + 0.5);
  return geometry;
}

function twine() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const c = canvas.getContext('2d')!;
  c.fillStyle = color.kraft; c.fillRect(0, 0, 64, 64);
  c.strokeStyle = color.wine; c.lineWidth = 21;
  for (const x of [-64, 0, 64]) { c.beginPath(); c.moveTo(x, 70); c.lineTo(x + 64, -6); c.stroke(); }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
/** A steel ball in the same daylight, used to colour the rings. */
function steel() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const c = canvas.getContext('2d')!, g = c.createRadialGradient(44, 40, 4, 62, 64, 70);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.16, '#d9d6d0'); g.addColorStop(0.45, '#8b8a8a'); g.addColorStop(0.72, '#4a4643'); g.addColorStop(0.9, '#7d766e'); g.addColorStop(1, '#3b342f');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Builds every part of the binder once. `update` puts the parts where the model says. */
function build(book: Book, tones: string[], onLoad: () => void) {
  const { W, H, u, X0, coverW, coverH, coverX, boardW } = book;
  const root = new THREE.Group(), pages = new THREE.Group(), trash: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(thing: T) => { trash.push(thing); return thing; };
  root.add(pages);
  const mesh = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, shadow = true) => {
    const m = new THREE.Mesh(keep(geometry), keep(material));
    m.castShadow = shadow; m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // --- light: one daylight from the top-left ---
  const sun = new THREE.DirectionalLight('#ffffff', 1), day = new THREE.AmbientLight('#ffffff', flat * 0.56);
  const way = new THREE.Vector3(-0.46, 0.5, 1).normalize();
  sun.intensity = (flat * 0.44) / way.z;
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 2.5;
  sun.shadow.bias = -0.0012;

  // --- cardboard ---
  const loader = new THREE.TextureLoader();
  const load = (path: string, done?: () => void) => {
    const texture = keep(loader.load(assetUrl(path) ?? '', () => { done?.(); onLoad(); }));
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };
  const boardMap = load('assets/folder/cover.webp');
  boardMap.offset.set(0.03, 0.03); boardMap.repeat.set(0.94, 0.88);
  const board = () => new THREE.MeshLambertMaterial({ color: '#ffffff', map: boardMap });
  const edge = () => new THREE.MeshLambertMaterial({ color: color.board });
  const bevel = { bevelEnabled: true, bevelThickness: 1.2, bevelSize: 1.2, bevelSegments: 2, curveSegments: 6 };
  const slab = (parent: THREE.Object3D, w: number) => {
    const shape = roundedBoard(w, coverH, 13 * u), body = mesh(parent, new THREE.ExtrudeGeometry(shape, { depth: 5.6, ...bevel }), edge());
    body.position.z = 1.2;
    return shape;
  };
  const face = (parent: THREE.Object3D, shape: THREE.Shape, w: number, z: number, material: THREE.Material) => { const m = mesh(parent, stretch(new THREE.ShapeGeometry(shape, 6), w, coverH), material, false); m.position.z = z; return m; };

  const back = new THREE.Group();
  back.position.set(coverX, 0, -8);
  root.add(back);
  face(back, slab(back, boardW - coverX), boardW - coverX, 8.05, board());
  // the cloth over the hinge
  const cloth = mesh(root, new THREE.PlaneGeometry(17 * u - coverX, coverH - 4), new THREE.MeshLambertMaterial({ color: color.wine }), false);
  cloth.position.set((17 * u + coverX) / 2, 0, 0.5);
  const spine = mesh(root, new THREE.BoxGeometry(6 * u, coverH - 6, 1), new THREE.MeshLambertMaterial({ color: color.wine }));

  const cover = new THREE.Group();
  root.add(cover);
  const shape = slab(cover, coverW);
  const front = face(cover, shape, coverW, 8.05, board());
  const inside = board(); inside.side = THREE.BackSide;
  face(cover, shape, coverW, -0.05, inside);

  // --- rings ---
  const chrome = keep(new THREE.MeshMatcapMaterial({ matcap: keep(steel()) }));
  const hoop = keep(new THREE.TorusGeometry(book.ring, 2.7 * u, 10, 36));
  const rings = holes.map((y) => {
    const ring = new THREE.Mesh(hoop, chrome);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, (0.5 - y) * H, 9 * u);
    ring.castShadow = true;
    root.add(ring);
    return ring;
  });

  // --- the closing: a strap on the back board, two buttons and the string ---
  const { a, d, r } = book.buttons;
  const button = (parent: THREE.Object3D, x: number, y: number, z: number, down = false) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.x = down ? -Math.PI / 2 : Math.PI / 2;
    parent.add(group);
    mesh(group, new THREE.CylinderGeometry(r * 0.55, r * 0.55, 6 * u, 20), new THREE.MeshLambertMaterial({ color: color.cocoa })).position.y = 3 * u;
    mesh(group, new THREE.CylinderGeometry(r * 1.16, r * 1.24, 2.6 * u, 36), new THREE.MeshLambertMaterial({ color: color.wine })).position.y = 12 * u;
    mesh(group, new THREE.SphereGeometry(r * 0.34, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: color.brass })).position.y = 13 * u;
  };
  button(cover, a[0], a[1], 8);
  const strap = new THREE.Group();
  root.add(strap);
  const strapLength = boardW - (a[0] + coverX + d) + r * 2, strapShape = new THREE.Shape(), half = r * 1.9;
  strapShape.moveTo(-1, -half).lineTo(strapLength - half, -half).absarc(strapLength - half, 0, half, -Math.PI / 2, Math.PI / 2, false).lineTo(-1, half);
  mesh(strap, new THREE.ExtrudeGeometry(strapShape, { depth: 1.6, bevelEnabled: false, curveSegments: 14 }), new THREE.MeshLambertMaterial({ color: color.cocoa })).position.z = -1.6;
  button(strap, boardW - (a[0] + coverX + d), a[1] * 0, -1.6, true);
  strap.position.y = a[1];
  const strapSide = mesh(root, new THREE.BoxGeometry(1.6, half * 2, 1), new THREE.MeshLambertMaterial({ color: color.cocoa }));
  strapSide.position.set(boardW + 1, a[1], 0);

  const twineMap = keep(twine());
  const string = mesh(cover, new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ map: twineMap }));
  let drawn = -1;
  const drawString = () => {
    if (drawn === book.string) return;
    drawn = book.string;
    const path = new THREE.CatmullRomCurve3(book.stringPath().map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    string.geometry.dispose();
    string.geometry = new THREE.TubeGeometry(path, 190, 2.5 * u, 6);
    string.geometry.boundingSphere = endless;
    twineMap.repeat.set(path.getLength() / (13 * u), 1);
  };

  // --- the pages: front and back of a sheet share one bent surface ---
  const tab = book.spread ? tabHeight : 0, tall = H + tab;
  const line = new Float32Array((segments + 1) * 2);
  const index: number[] = [];
  for (let r = 0; r < rows; r++) for (let j = 0; j < segments; j++) { const n = r * (segments + 1) + j, m = n + segments + 1; index.push(n, m, n + 1, m, m + 1, n + 1); }
  // Until its picture arrives a page is plain paper; the strip for the tabs above it stays see-through.
  const blank = document.createElement('canvas');
  blank.width = 4; blank.height = tall;
  const ink = blank.getContext('2d')!;
  ink.fillStyle = '#ffffff'; ink.fillRect(0, tab, 4, H);
  const blankMap = keep(new THREE.CanvasTexture(blank));
  blankMap.colorSpace = THREE.SRGBColorSpace;
  const paper = (tone: string, side: THREE.Side) => new THREE.MeshLambertMaterial({ color: tone, side, map: blankMap, alphaTest: 0.5 });
  const sheets = Array.from({ length: book.count }, (_, i) => {
    const position = new THREE.BufferAttribute(new Float32Array((segments + 1) * (rows + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const sides = ([1, -1] as const).map((way) => {
      const geometry = new THREE.BufferGeometry(), uv = new Float32Array((segments + 1) * (rows + 1) * 2);
      for (let r = 0, n = 0; r <= rows; r++) for (let j = 0; j <= segments; j++) { uv[n++] = way > 0 ? j / segments : 1 - j / segments; uv[n++] = 1 - r / rows; }
      geometry.setAttribute('position', position);
      geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geometry.setIndex(index);
      geometry.boundingSphere = endless;
      const m = mesh(pages, geometry, paper(tones[i * 2 + (way > 0 ? 1 : 2)] ?? color.kraft, way > 0 ? THREE.FrontSide : THREE.BackSide));
      m.frustumCulled = false;
      m.userData = { sheet: i, side: way > 0 ? 'front' : 'back' };
      return m;
    });
    sides[1].geometry.setAttribute('normal', sides[0].geometry.getAttribute('normal') ?? new THREE.BufferAttribute(new Float32Array(position.count * 3), 3));
    return { position, sides, shape: '' };
  });
  const bend = (i: number) => {
    const sheet = sheets[i], p = sheet.position.array as Float32Array;
    const key = [book.sheets[i].x, book.lead[i], book.fan.x, book.level(i, false), book.sheets[i].x > 0 && book.sheets[i].x < 1 ? book.twist : 0].join();
    if (key === sheet.shape) return;
    sheet.shape = key;
    for (let r = 0, n = 0; r <= rows; r++) {
      const y = H / 2 + tab - (tall * r) / rows;
      if (!r || book.twist) book.curve(i, y / H, line);
      for (let j = 0; j <= segments; j++) { p[n++] = line[j * 2]; p[n++] = y; p[n++] = line[j * 2 + 1]; }
    }
    sheet.position.needsUpdate = true;
    sheet.sides[0].geometry.computeVertexNormals();
    sheet.sides[1].geometry.setAttribute('normal', sheet.sides[0].geometry.getAttribute('normal'));
  };
  // the thickness of the pages that are not turned yet
  const edges = document.createElement('canvas');
  edges.width = 4; edges.height = 64;
  const lines = edges.getContext('2d')!;
  for (let y = 0; y < 64; y++) { lines.fillStyle = y % 4 === 0 ? '#b9a68f' : y % 4 === 2 ? '#e8ddd2' : color.kraft; lines.fillRect(0, y, 4, 1); }
  const edgeMap = keep(new THREE.CanvasTexture(edges));
  edgeMap.colorSpace = THREE.SRGBColorSpace;
  const block = mesh(root, new THREE.BoxGeometry(W - 1, H - 1, 1), new THREE.MeshLambertMaterial({ map: edgeMap }));
  block.position.x = X0 + W / 2;
  // the box's own faces run the lines along the edge on two sides only; turn them on the other two
  { const { uv } = block.geometry.attributes; for (let i = 0; i < 8; i++) uv.setXY(i, uv.getY(i), uv.getX(i)); }

  // the page glued to the inside of the cover
  const lining = book.spread ? mesh(cover, new THREE.PlaneGeometry(W, tall), paper(tones[0], THREE.BackSide), false) : undefined;
  if (lining) {
    lining.position.set(X0 - 4 * u + W / 2, tab / 2, -0.8);
    const { uv } = lining.geometry.attributes;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    lining.userData = { sheet: -1, side: 'back' };
  }

  // --- the photo of the folder, exactly as it lies in the box ---
  const photo = book.still ? undefined : mesh(root, new THREE.PlaneGeometry(book.photo.w, book.photo.h), new THREE.MeshBasicMaterial({ map: load(objects.folder.image), transparent: true, depthTest: false }), false);
  const unsqueeze = new THREE.Group();
  root.add(unsqueeze);
  if (photo) { unsqueeze.add(photo); photo.position.set(book.photo.x, book.photo.y, book.closedGap + 10); photo.rotation.z = book.photo.turn; photo.renderOrder = 10; photo.receiveShadow = false; }

  const desk = mesh(root, new THREE.PlaneGeometry(9000, 9000), new THREE.ShadowMaterial({ color: '#0c0c00', opacity: 0.5 }), false);
  desk.position.z = -12;

  const solid = [back, cloth, spine, cover, ...rings, strap, strapSide];
  const pivot = new THREE.Vector3(), round = new THREE.Quaternion(), euler = new THREE.Euler();
  const update = (scene: { camera: THREE.PerspectiveCamera }) => {
    const { pose, camera: eye } = book, c = book.cover.x, fly = book.fly.x;
    const { camera } = scene;
    camera.fov = eye.fov; camera.aspect = book.width / book.height; camera.near = eye.d * 0.2; camera.far = eye.d * 3;
    camera.position.set(...eye.position); camera.up.set(...eye.up); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
    // Turning the binder is done by walking round it: the daylight stays on the pages as it is.
    const [px, py, pz] = book.pivot;
    pivot.set(px, py, pz);
    round.setFromEuler(euler.set((book.pitch.x * Math.PI) / 180, (book.yaw.x * Math.PI) / 180, 0, 'XYZ')).invert();
    camera.position.sub(pivot).applyQuaternion(round).add(pivot);
    camera.quaternion.premultiply(round);
    root.position.set(pose.x, pose.y, 0);
    root.rotation.z = pose.rot;
    unsqueeze.scale.y = 1 / book.stretch;
    root.scale.set(pose.k, pose.k * book.stretch, pose.k * book.depth());
    // the sun stays where it is while the binder comes up
    const reach = Math.max(book.width, book.height) * 0.75;
    sun.position.copy(way).multiplyScalar(reach * 2.2);
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: reach * 0.4, far: reach * 4.5 });
    sun.shadow.camera.updateProjectionMatrix();

    const showing = fly > 0.12 || !photo; // under the photo until it has left the box
    solid.forEach((part) => { part.visible = showing; });
    if (photo) {
      const seen = 1 - Math.min(1, Math.max(0, (fly - 0.3) / 0.45));
      photo.visible = seen > 0;
      (photo.material as THREE.MeshBasicMaterial).opacity = seen;
    }
    (desk.material as THREE.ShadowMaterial).opacity = 0.5 * Math.min(1, Math.max(0, fly));
    desk.visible = showing;

    cover.position.set(THREE.MathUtils.lerp(coverX, -4 * u, c), 0, book.closedGap * (1 - c));
    cover.rotation.y = -Math.PI * c;
    spine.scale.z = Math.max(0.01, (book.closedGap + 16) * (1 - c));
    spine.position.set(coverX - 1, 0, -8 + spine.scale.z / 2);
    spine.visible = showing && c < 0.9;
    const off = Math.min(1, c * 2.4);
    strap.position.x = boardW + 1; strap.position.z = THREE.MathUtils.lerp(book.closedGap + 9.6, -9.5, off);
    strap.rotation.y = -Math.PI * (1 - off * 2 * 0.995);
    strap.visible = showing && off < 0.94; // folded away under the binder
    strapSide.scale.z = Math.max(0.01, (book.closedGap + 18) * (1 - off));
    strapSide.position.z = -9 + strapSide.scale.z / 2;
    if (showing) drawString();
    string.visible = c < 0.75;
    sheets.forEach((sheet, i) => {
      sheet.sides.forEach((m) => { m.visible = showing; });
      if (showing) bend(i);
    });
    if (lining) lining.visible = c > 0.002;
    block.visible = showing && book.fan.x < 0.02 && book.pile > 0.5;
    block.scale.z = Math.max(0.01, book.pile);
    block.position.z = block.scale.z / 2;
  };

  const setMap = (m: THREE.Mesh, picture: HTMLCanvasElement, gl: THREE.WebGLRenderer) => {
    const texture = keep(new THREE.CanvasTexture(picture));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    gl.initTexture(texture);
    picture.width = picture.height = 0; // it is on the graphics card now
    const material = m.material as THREE.MeshLambertMaterial;
    material.map = texture; material.color.set('#ffffff'); material.needsUpdate = true;
  };
  return {
    root, sun, day, update, pages, desk, photo,
    setPage: (faceIndex: number, picture: HTMLCanvasElement, gl: THREE.WebGLRenderer) => {
      const m = faceIndex === 0 ? lining : sheets[(faceIndex - 1) >> 1]?.sides[(faceIndex - 1) & 1];
      if (m) setMap(m, picture, gl);
    },
    setCover: (picture: HTMLCanvasElement, gl: THREE.WebGLRenderer) => { front.material = (front.material as THREE.MeshLambertMaterial).clone(); keep(front.material as THREE.Material); setMap(front, picture, gl); },
    dispose: () => { trash.forEach((thing) => thing.dispose()); string.geometry.dispose(); },
  };
}

export function Scene({ book, tones, onView, onStep, onFirst }: { book: Book; tones: string[]; onView: (view: View) => void; onStep: (busy: boolean) => void; onFirst: () => void }) {
  const { gl, scene, camera, invalidate } = useThree();
  const parts = useMemo(() => build(book, tones, () => invalidate()), [book]);
  useEffect(() => {
    scene.add(parts.root, parts.sun, parts.day);
    const ray = new THREE.Raycaster(), at = new THREE.Vector2();
    onView({
      wake: invalidate,
      pick: (x, y) => {
        at.set((x / book.width) * 2 - 1, 1 - (y / book.height) * 2);
        ray.setFromCamera(at, camera);
        const hit = ray.intersectObject(parts.pages, true)[0];
        if (hit) return { kind: 'page', ...(hit.object.userData as { sheet: number; side: 'front' | 'back' }) };
        const [px, py] = book.unproject([x, y]);
        const left = book.cover.x > 0.5 ? -book.W - 44 * book.u : book.coverX;
        if (px > left && px < book.boardW && Math.abs(py) < book.coverH / 2) return { kind: 'board' };
      },
      setPage: (face, picture) => { parts.setPage(face, picture, gl); invalidate(); },
      setCover: (picture) => { parts.setCover(picture, gl); invalidate(); },
    });
    if (import.meta.env.DEV) Object.assign(window, { binder: { book, gl, scene, camera, parts } });
    invalidate();
    return () => { scene.remove(parts.root, parts.sun, parts.day); parts.dispose(); };
  }, [parts]);

  const frames = useMemo(() => ({ drawn: 0, idle: true }), []);
  useFrame((_, dt) => {
    const busy = book.step(frames.idle ? 1 / 60 : Math.min(dt, 1 / 20)); // the first frame after a rest has a meaningless dt
    frames.idle = !busy && !book.spinning;
    parts.update({ camera: camera as THREE.PerspectiveCamera });
    if (frames.drawn++ === 1) onFirst();
    if (busy || book.spinning || frames.drawn < 3) invalidate();
    onStep(busy);
  });
  return null;
}
