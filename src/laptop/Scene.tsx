import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Point } from '../content/objects';
import { boxHeight, type View as BoxView } from '../scene/view';
import { body, hinge, screenCm, type Stage } from './model';
import { deck, keyboard, legends, silver, softShadow } from './pictures';

export type Pictures = { above: HTMLCanvasElement; back: HTMLCanvasElement; left: HTMLCanvasElement; right: HTMLCanvasElement };

function rounded(w: number, h: number, r: number, x = -w / 2, y = -h / 2, into: THREE.Shape | THREE.Path = new THREE.Shape()) {
  into.moveTo(x + r, y).lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false).lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false)
    .lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false).lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return into as THREE.Shape;
}

/** The grey strip along the foot of the lid: it follows the round corners. */
function foot(w: number, h: number, r: number) {
  const inset = r - Math.sqrt(Math.max(0, r * r - (r - h) ** 2)), x = w / 2, end = Math.asin((r - h) / r);
  return new THREE.Shape().moveTo(-x + r, -h / 2).lineTo(x - r, -h / 2).absarc(x - r, r - h / 2, r, -Math.PI / 2, -end, false).lineTo(-x + inset, h / 2).absarc(-x + r, r - h / 2, r, Math.PI + end, Math.PI * 1.5, false);
}

/** Builds the inside of the box and the laptop once. */
function build(view: BoxView, stage: Stage, width: number, height: number, pictures: Pictures, sharp: number) {
  const root = new THREE.Group(), trash: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(thing: T) => { trash.push(thing); return thing; };
  const map = (canvas: HTMLCanvasElement) => {
    const texture = keep(new THREE.CanvasTexture(canvas));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = sharp;
    return texture;
  };
  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const mesh = new THREE.Mesh(keep(geometry), keep(material));
    parent.add(mesh);
    return mesh;
  };

  // --- the box: the photo lies on the floor and around the rim, exactly where it was seen from above ---
  const above = map(pictures.above), { zoom } = view;
  const photo = () => new THREE.MeshBasicMaterial({ map: above });
  const perCm = 1 / (stage.at(1, 0, boxHeight)[0] - stage.at(0, 0, boxHeight)[0]);
  const project = (geometry: THREE.BufferGeometry, up: number) => {
    const { position, uv } = geometry.attributes, one = perCm * ((stage.at(1, 0, boxHeight)[0] - stage.at(0, 0, boxHeight)[0]) / (stage.at(1, 0, up)[0] - stage.at(0, 0, up)[0]));
    for (let i = 0; i < uv.count; i++) {
      const x = width / 2 + position.getX(i) * one, y = height / 2 - position.getY(i) * one;
      uv.setXY(i, (x - zoom.x) / zoom.zoom / width, 1 - (y - zoom.y) / zoom.zoom / height);
    }
    return geometry;
  };
  const [x0, z0] = stage.at(zoom.x, zoom.y, boxHeight), [x1, z1] = stage.at(zoom.x + width * zoom.zoom, zoom.y + height * zoom.zoom, boxHeight);
  const { boxW, boxD } = view;
  const corners = (grow = 0): Point[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const [x, z] = stage.inBox((a * boxW) / 2 + a * grow, (b * boxD) / 2 + b * grow); return [x, -z]; });
  const outside = new THREE.Shape([[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]].map(([x, y]) => new THREE.Vector2(x, y)));
  outside.holes.push(new THREE.Path(corners().map(([x, y]) => new THREE.Vector2(x, y))));
  const around = add(root, project(new THREE.ShapeGeometry(outside), boxHeight), photo());
  around.rotation.x = -Math.PI / 2;
  around.position.y = boxHeight;
  const floor = add(root, project(new THREE.ShapeGeometry(new THREE.Shape(corners(0.6).map(([x, y]) => new THREE.Vector2(x, y)))), 0), photo());
  floor.rotation.x = -Math.PI / 2;

  const box = new THREE.Group(); // the walls stand straight in the box, which may lie turned on the desk
  box.position.set(stage.rim[0], 0, stage.rim[1]);
  box.rotation.y = stage.turn;
  root.add(box);
  const wall = (w: number, picture: HTMLCanvasElement, x: number, z: number, turn: number) => {
    const mesh = add(box, new THREE.PlaneGeometry(w, boxHeight), new THREE.MeshBasicMaterial({ map: map(picture) })); // seen from the inside only
    mesh.position.set(x, boxHeight / 2, z);
    mesh.rotation.y = turn;
  };
  wall(boxW, pictures.back, 0, -boxD / 2, 0);
  wall(boxD, pictures.left, -boxW / 2, 0, Math.PI / 2);
  wall(boxD, pictures.right, boxW / 2, 0, -Math.PI / 2);
  // it gets darker where the walls meet the floor
  const dusk = new THREE.MeshBasicMaterial({ map: map(softShadow()), transparent: true, depthWrite: false, opacity: 0 });

  // --- the laptop; one daylight from the top left ---
  const sun = new THREE.DirectionalLight('#fff6e8', 1.75), day = new THREE.HemisphereLight('#fffaf2', '#b08a4d', 1.75);
  sun.position.set(-40, 80, 34);
  root.add(sun, day);
  const laptop = new THREE.Group();
  laptop.scale.setScalar(stage.size);
  root.add(laptop);
  const under = add(laptop, new THREE.PlaneGeometry(body.w + 5, body.d + 5), dusk);
  under.rotation.x = -Math.PI / 2;
  under.position.set(0.5, 0.06, body.d / 2 + 0.5);

  const metal = () => new THREE.MeshLambertMaterial({ color: silver });
  const base = add(laptop, new THREE.ExtrudeGeometry(rounded(body.w - 0.16, body.d - 0.16, body.r, undefined, -body.d + 0.08), { depth: body.h - 0.16, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3, curveSegments: 10 }), metal());
  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.08;
  const topShape = new THREE.ShapeGeometry(rounded(body.w - 0.2, body.d - 0.2, body.r, undefined, -body.d + 0.1), 10);
  for (let i = 0, { position, uv } = topShape.attributes; i < uv.count; i++) uv.setXY(i, position.getX(i) / body.w + 0.5, 1 + position.getY(i) / body.d);
  const top = add(laptop, topShape, new THREE.MeshLambertMaterial({ map: map(deck()) }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = body.h + 0.005;

  // all keys in one piece, with the printed letters laid over them
  const keys = new THREE.ExtrudeGeometry(keyboard.keys.map(({ x, y, w, h }) => rounded(w - 0.08, h - 0.08, 0.16, x + 0.04, -y - h + 0.04)), { depth: 0.05, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2, curveSegments: 4 });
  for (let i = 0, { position, uv } = keys.attributes; i < uv.count; i++) uv.setXY(i, position.getX(i) / keyboard.w, 1 + position.getY(i) / keyboard.h);
  const board = add(laptop, keys, new THREE.MeshLambertMaterial({ map: map(legends()) }));
  board.rotation.x = -Math.PI / 2;
  board.position.set(keyboard.well.x + 0.12 - body.w / 2, body.h, keyboard.well.y + 0.12);

  const lid = new THREE.Group();
  lid.position.set(0, body.h, hinge);
  laptop.add(lid);
  const joint = add(laptop, new THREE.CylinderGeometry(0.42, 0.42, body.w - 6, 20), new THREE.MeshLambertMaterial({ color: '#2a2a2d' }));
  joint.rotation.z = Math.PI / 2;
  joint.position.set(0, body.h, hinge - 0.2);
  const shell = add(lid, new THREE.ExtrudeGeometry(rounded(body.w - 0.12, body.lid - 0.12, body.r, undefined, 0.06), { depth: 0.38, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 10 }), metal());
  shell.position.z = -0.5;
  const glass = add(lid, new THREE.ShapeGeometry(rounded(body.w - 0.26, body.lid - 0.2, body.r - 0.1, undefined, 0.07), 10), new THREE.MeshBasicMaterial({ color: '#0b0b0a' }));
  glass.position.z = 0.004;
  const strip = add(lid, new THREE.ShapeGeometry(foot(body.w - 0.26, body.strip, body.r - 0.1), 8), new THREE.MeshLambertMaterial({ color: '#77767a' }));
  strip.position.set(0, body.strip / 2 + 0.07, 0.012);
  const eye = add(lid, new THREE.CircleGeometry(0.1, 16), new THREE.MeshBasicMaterial({ color: '#26262b' }));
  eye.position.set(0, body.lid - body.top / 2, 0.012);
  const screen = add(lid, new THREE.PlaneGeometry(screenCm.w, screenCm.h), new THREE.MeshBasicMaterial({ color: '#f0ebe5' })); // blank, as in the photo; the desktop comes over it
  screen.position.set(0, body.lid - body.top - screenCm.h / 2, 0.014);

  return {
    root, dispose: () => trash.forEach((thing) => thing.dispose()),
    /** Puts everything where it is at moment t (0 = seen from above, 1 = in front of the laptop) and returns the corners of the screen in px. */
    update(t: number, camera: THREE.PerspectiveCamera): Point[] {
      const { camera: c, laptop: l, shade } = stage.pose(t);
      laptop.position.set(l.x, l.y, l.z);
      laptop.rotation.y = l.turn;
      lid.rotation.x = -l.lean;
      dusk.opacity = shade * 0.8;
      camera.rotation.order = 'YXZ';
      camera.rotation.set(c.down, c.turn, 0);
      camera.position.set(c.shift[0], c.shift[1], c.away).applyEuler(camera.rotation).add(new THREE.Vector3(...c.focus));
      camera.fov = (2 * Math.atan(c.seen / 2 / c.away) * 180) / Math.PI;
      camera.near = Math.max(0.5, c.away * 0.02);
      camera.far = c.away + 400;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      root.updateMatrixWorld();
      return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => {
        const p = new THREE.Vector3((a * screenCm.w) / 2, (b * screenCm.h) / 2, 0).applyMatrix4(screen.matrixWorld).project(camera);
        return [((p.x + 1) / 2) * width, ((1 - p.y) / 2) * height];
      });
    },
  };
}

export type Handle = { wake: () => void };

/** `onFrame` says how far the swing is; it returns the moment to draw and whether there is more to come. */
export function Scene({ view, stage, width, height, pictures, onHandle, tick, onDrawn }: {
  view: BoxView; stage: Stage; width: number; height: number; pictures: Pictures;
  onHandle: (handle: Handle) => void; tick: (seconds: number) => { t: number; more: boolean }; onDrawn: (corners: Point[], t: number) => void;
}) {
  const { gl, camera, invalidate } = useThree();
  const made = useMemo(() => build(view, stage, width, height, pictures, gl.capabilities.getMaxAnisotropy()), [view, stage, width, height, pictures, gl]);
  useEffect(() => () => made.dispose(), [made]);
  useEffect(() => {
    if (import.meta.env.DEV) Object.assign(window, { laptop: { made, camera, gl } });
    onHandle({ wake: () => invalidate() });
    invalidate();
  }, [made, camera, gl, invalidate, onHandle]);
  useFrame((_, seconds) => {
    const { t, more } = tick(Math.min(seconds, 1 / 20)); // after a pause the swing goes on instead of jumping
    onDrawn(made.update(t, camera as THREE.PerspectiveCamera), t);
    if (more) invalidate();
  });
  return <primitive object={made.root} />;
}
