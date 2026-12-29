import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { BackSide, Matrix4, PlaneGeometry, SRGBColorSpace, TextureLoader, type DirectionalLight, type Group, type Mesh, type MeshBasicMaterial, type MeshLambertMaterial, type Texture } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { assetUrl } from '../lib/assets';
import type { ContentsHandle } from './Contents';
import * as draw from './draw';
import { rollRadius, rollUp, skew } from './peel';
import type { Sound } from './sound';
import { atRest, openAngle, pullTo, spring, springs, timing } from './timing';
import { boardThickness as t, boxHeight, shadowSoftness, type View } from './view';

const flat = -Math.PI / 2;
const radians = (degrees: number) => (degrees * Math.PI) / 180;
const between = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));

type Print = { map: Texture; size: readonly [number, number]; at: [number, number]; turn: number; scale?: number };

/** Places a printed sheet flat on the lid, in box coordinates. The drawing has 1 cm of margin all round. */
const printMatrix = ({ at: [x, z], turn, scale = 1 }: Print, y: number) =>
  new Matrix4().makeTranslation(x, y, z)
    .multiply(new Matrix4().makeRotationY(radians(-turn)))
    .multiply(new Matrix4().makeRotationX(flat))
    .multiply(new Matrix4().makeScale(scale, scale, scale));

// Printed things and tape must not receive shadows: with this soft-shadow type that would also make them cast one.
function Printed({ print, inside, lift }: { print: Print; inside: Matrix4; lift: number }) {
  const matrix = useMemo(() => inside.clone().invert().multiply(printMatrix(print, boxHeight + t + lift)), [print, inside, lift]);
  return (
    <mesh matrix={matrix} matrixAutoUpdate={false}>
      <planeGeometry args={[print.size[0] + 2, print.size[1] + 2]} />
      <meshLambertMaterial map={print.map} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}

/** One lid flap, drawn from its fold outwards. */
function Flap({ length, depth, y, map, edge, side }: { length: number; depth: number; y: number; map: Texture; edge: Texture; side: Texture }) {
  const geometry = useMemo(() => new RoundedBoxGeometry(length, t, depth, 3, 0.18), [length, depth]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  // faces: right, left, top, bottom, front (cut edge), back (fold)
  // The inside of an open flap faces away from the light but catches daylight bouncing off the desk and the other flaps.
  return (
    <mesh geometry={geometry} position={[0, y + t / 2, depth / 2]} castShadow receiveShadow>
      {[edge, edge, map, side, edge, side].map((texture, index) => <meshLambertMaterial key={index} attach={`material-${index}`} map={texture} emissiveMap={texture} emissive="#fff" emissiveIntensity={index === 3 ? 0.5 : index === 2 ? 0 : 0.2} />)}
    </mesh>
  );
}

export function ShippingBox({ view, lifted, still, opening, contents, onSound, onOpened }: {
  view: View; lifted: boolean; still: boolean; opening: boolean;
  contents: RefObject<ContentsHandle | null>; onSound: (sound: Sound) => void; onOpened: () => void;
}) {
  const { boxW, boxD, screen, tilt } = view;
  const portrait = screen !== 'desktop';
  const kraft = useLoader(TextureLoader, assetUrl('assets/scene/kraft.webp')!);
  kraft.colorSpace = SRGBColorSpace;

  // The two outer flaps are the long ones; they meet on a seam along the box's longer side.
  // The lid is built with the seam along x, then turned a quarter for the tall box.
  const seam = Math.max(boxW, boxD), across = Math.min(boxW, boxD);
  const lidTurn = portrait ? Math.PI / 2 : 0;

  const maps = useMemo(() => {
    const image = kraft.image as HTMLImageElement;
    return {
      flapA: draw.drawFlap(image, seam, across / 2, 5),
      flapB: draw.drawFlap(image, seam, across / 2, 9),
      inner: draw.drawFlap(image, across, across / 2, 13),
      edge: draw.drawCutEdge(12),
      tape: draw.drawTape(seam + 1),
      label: draw.drawLabel(),
      sticker: draw.drawSticker(),
      line: draw.drawInstruction(portrait),
      contact: draw.drawContactShadow(boxW, boxD, 12),
    };
  }, [kraft, seam, across, boxW, boxD, portrait]);
  useEffect(() => () => Object.values(maps).forEach((map) => map.dispose()), [maps]);

  /** What sticks to which flap. On the tall box, the label and the slip lie across the tape and come off with it. */
  const prints = useMemo(() => {
    const { label, sticker, line } = maps;
    const flaps: [Print[], Print[]] = portrait
      ? [[], [{ map: sticker, size: draw.stickerSize, at: [9.3, 2.6], turn: -6 }]]
      : [
          [{ map: label, size: draw.labelSize, at: [-10.4, -10.3], turn: -1.8 }, { map: sticker, size: draw.stickerSize, at: [14.6, -10.6], turn: 5 }],
          [{ map: line, size: draw.lineSize, at: [0, 10.6], turn: -0.8, scale: 1.06 }],
        ];
    const onTape: Print[] = portrait
      ? [{ map: label, size: draw.labelSize, at: [-0.6, -17], turn: 2.6, scale: 1.32 }, { map: line, size: draw.lineSize, at: [0.2, 18.6], turn: -1.6, scale: 0.9 }]
      : [];
    return { flaps, onTape };
  }, [maps, portrait]);

  /** The tape and everything on it, as bendable sheets in lid coordinates. */
  const strips = useMemo(() => {
    const toLid = new Matrix4().makeRotationY(-lidTurn);
    // `width` is how far it reaches across the seam; `margin` is the empty edge around a printed sheet.
    const strip = (geometry: PlaneGeometry, matrix: Matrix4, map: Texture, width: number, margin: number) => {
      const { width: w, height: h } = geometry.parameters;
      geometry.applyMatrix4(matrix);
      geometry.computeBoundingBox();
      const { min, max } = geometry.boundingBox!;
      return {
        geometry, map, width, start: max.x - margin, middle: (min.z + max.z) / 2,
        back: draw.drawBack(w, h, margin), shadow: draw.drawRollShadow(width),
        original: Float32Array.from(geometry.getAttribute('position').array),
      };
    };
    return [
      strip(new PlaneGeometry(seam + 1, draw.tapeWidth, 520, 2), new Matrix4().makeTranslation(0, boxHeight + t + 0.03, 0).multiply(new Matrix4().makeRotationX(flat)), maps.tape, draw.tapeWidth, 0),
      ...prints.onTape.map((print) => strip(new PlaneGeometry(print.size[0] + 2, print.size[1] + 2, 8, 170), toLid.clone().multiply(printMatrix(print, boxHeight + t + 0.09)), print.map, print.size[0] * (print.scale ?? 1), 1)),
    ];
  }, [maps, prints, seam, lidTurn]);
  useEffect(() => () => strips.forEach((strip) => [strip.geometry, strip.back, strip.shadow].forEach((item) => item.dispose())), [strips]);

  const box = useRef<Group>(null);
  const contact = useRef<Mesh>(null);
  const stripMaterials = useRef<(MeshLambertMaterial | null)[]>([]);
  const backs = useRef<(Mesh | null)[]>([]);
  const rollShadows = useRef<(Mesh | null)[]>([]);
  const outer = useRef<(Group | null)[]>([]);
  const inner = useRef<(Group | null)[]>([]);
  const run = useRef({ time: 0, played: 0, finished: false, hover: spring(), outer: [spring(), spring()], inner: [spring(), spring()], slide: spring(), dive: spring() });
  const { invalidate, scene, camera } = useThree();

  const placeCamera = (dive: number) => {
    const from = view.camera, to = view.openCamera;
    camera.up.set(0, 0, -1);
    camera.position.set(from.x + (to.x - from.x) * dive, from.y + (to.y - from.y) * dive, from.z + (to.z - from.z) * dive);
    camera.rotation.set(flat, 0, 0);
  };
  useLayoutEffect(() => {
    placeCamera(run.current.dive.value);
    invalidate();
  });

  useFrame((_, delta) => {
    const r = run.current;
    // After a pause the first frame can report a long gap; never jump further than a tenth of a second.
    const dt = Math.min(delta, 0.1);

    const target = lifted && !opening && !still ? 1 : 0;
    const height = pullTo(r.hover, target, springs.hover, dt);
    if (box.current) box.current.position.y = height * 1.4;
    if (contact.current) {
      contact.current.scale.setScalar(1 + height * 0.03);
      (contact.current.material as MeshBasicMaterial).opacity = 1 - height * 0.35;
    }
    const sun = scene.getObjectByName('daylight') as DirectionalLight | undefined;
    if (sun) sun.shadow.radius = shadowSoftness + height * 6;

    if (!opening) {
      if (!atRest(r.hover, target)) invalidate();
      return;
    }
    if (r.finished) return;
    r.time += r.time === 0 ? 1 / 60 : dt;
    const { time } = r;

    // sounds, each once
    const cues: [number, Sound][] = [[0, 'tape'], [timing.outerFlapsAt, 'flap'], [timing.outerFlapsAt + timing.secondFlapDelay, 'flap'], [timing.innerFlapsAt, 'flap'], [timing.innerFlapsAt + timing.secondFlapDelay, 'flap']];
    while (r.played < cues.length && time >= cues[r.played][0]) onSound(cues[r.played++][1]);

    // 1. the tape: one end lifts, then it winds up into a small roll that runs along the seam and drops off the box
    const end = seam / 2 + 0.5, travel = seam + 2.5;
    const u = between(time, 0, timing.tapeLasts);
    const front = end - travel * (u ** 1.4 + 0.007 * Math.sin(u * Math.PI * 4)); // not quite steady, like a hand
    const after = Math.max(0, time - timing.tapeLasts);
    const beyond = after * travel * 1.4;
    const drop = 490 * Math.max(0, after - 0.03) ** 2;
    const gone = between(after, 0.1, 0.26);
    strips.forEach((strip, i) => {
      const material = stripMaterials.current[i], back = backs.current[i], shadow = rollShadows.current[i];
      if (!material || !back || !shadow) return;
      const visible = gone < 1;
      material.visible = back.visible = visible;
      if (visible) rollUp(strip.geometry, strip.original, { front, end, beyond, drop }, boxHeight + t + 0.03);
      material.opacity = (back.material as MeshLambertMaterial).opacity = 1 - gone;
      const radius = rollRadius(end - front);
      shadow.visible = visible && front < strip.start;
      shadow.position.x = front + strip.middle * skew - beyond + radius * (portrait ? -0.35 : 0.35);
      shadow.scale.x = radius * 1.15;
      (shadow.material as MeshBasicMaterial).opacity = between(strip.start - front, 0, 3) * (1 - between(after, 0, 0.06));
    });

    // 2. the flaps, each around its own fold
    [0, 1].forEach((i) => {
      const wait = i * timing.secondFlapDelay;
      if (time > timing.outerFlapsAt + wait) pullTo(r.outer[i], 1, springs.outerFlap, dt);
      if (time > timing.innerFlapsAt + wait) pullTo(r.inner[i], 1, springs.innerFlap, dt);
      if (outer.current[i]) outer.current[i].rotation.x = -radians(openAngle.outer) * r.outer[i].value;
      if (inner.current[i]) inner.current[i].rotation.x = -radians(openAngle.inner) * r.inner[i].value;
    });

    // 3. daylight reaches the contents, and what sticks out slides up over the edge
    if (time > timing.contentsAt) pullTo(r.slide, 1, springs.contents, dt);
    const light = Math.min(1, (r.outer[0].value + r.outer[1].value + r.inner[0].value + r.inner[1].value) / 4);
    contents.current?.update(light, r.slide.value);

    // 4. the camera goes down into the box
    if (time > timing.cameraAt) pullTo(r.dive, 1, springs.camera, dt);
    placeCamera(r.dive.value);
    if (time > timing.cameraAt && Math.abs(1 - r.dive.value) < 0.004) {
      r.dive.value = 1;
      placeCamera(1);
      r.finished = true;
      onOpened();
    }
    invalidate();
  });

  const wall = (w: number, d: number, x: number, z: number) => (
    <mesh position={[x, boxHeight / 2, z]} castShadow receiveShadow>
      <boxGeometry args={[w, boxHeight, d]} />
      <meshLambertMaterial map={kraft} />
    </mesh>
  );

  return (
    <group rotation={[0, radians(-tilt), 0]}>
      <mesh ref={contact} position={[0.5, 0.05, 0.6]} rotation={[flat, 0, 0]}>
        <planeGeometry args={[boxW + 24, boxD + 24]} />
        <meshBasicMaterial map={maps.contact} transparent depthWrite={false} />
      </mesh>
      <group ref={box}>
        {wall(boxW, t, 0, -(boxD - t) / 2)}
        {wall(boxW, t, 0, (boxD - t) / 2)}
        {wall(t, boxD - t * 2, -(boxW - t) / 2, 0)}
        {wall(t, boxD - t * 2, (boxW - t) / 2, 0)}
        <group rotation={[0, lidTurn, 0]}>
          {[0, 1].map((i) => {
            const turn = i * Math.PI;
            const frame = new Matrix4().makeRotationY(lidTurn + turn).multiply(new Matrix4().makeTranslation(0, boxHeight, -across / 2));
            return (
              <group key={i} rotation={[0, turn, 0]}>
                <group ref={(group) => { outer.current[i] = group; }} position={[0, boxHeight, -across / 2]}>
                  <Flap length={seam} depth={across / 2 - 0.1} y={0} map={i ? maps.flapB : maps.flapA} edge={maps.edge} side={kraft} />
                  {prints.flaps[i].map((print, n) => <Printed key={n} print={print} inside={frame} lift={0.05} />)}
                </group>
                <group rotation={[0, Math.PI / 2, 0]}>
                  <group ref={(group) => { inner.current[i] = group; }} position={[0, boxHeight - 0.02, -seam / 2 + 0.05]}>
                    <Flap length={across - 0.5} depth={across / 2 - 1} y={-t} map={maps.inner} edge={maps.edge} side={kraft} />
                  </group>
                </group>
              </group>
            );
          })}
          {strips.map((strip, i) => (
            <group key={i}>
              {/* what still sticks to the box */}
              <mesh geometry={strip.geometry} renderOrder={40 + i} frustumCulled={false}>
                <meshLambertMaterial ref={(material) => { stripMaterials.current[i] = material; }} map={strip.map} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1 - i} />
              </mesh>
              <mesh ref={(mesh) => { rollShadows.current[i] = mesh; }} position={[0, boxHeight + t + 0.14, strip.middle]} rotation={[flat, 0, skew]} renderOrder={45}>
                <planeGeometry args={[5, strip.width + 3]} />
                <meshBasicMaterial map={strip.shadow} transparent opacity={0} depthWrite={false} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
              {/* the roll: only its pale underside faces out. Drawn see-through before the click, so nothing has to load then. */}
              <mesh ref={(mesh) => { backs.current[i] = mesh; }} geometry={strip.geometry} renderOrder={50 + i} frustumCulled={false}>
                <meshLambertMaterial map={strip.back} emissiveMap={strip.back} emissive="#fff" emissiveIntensity={0.22} side={BackSide} transparent opacity={0} alphaTest={0.02} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
