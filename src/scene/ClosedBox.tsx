import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { SRGBColorSpace, TextureLoader, type DirectionalLight, type Group, type Mesh, type MeshBasicMaterial, type Texture } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { assetUrl } from '../lib/assets';
import * as draw from './draw';
import { boardThickness as t, boxHeight, shadowSoftness, type View } from './view';

const flat = -Math.PI / 2;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

// Printed things and tape must not receive shadows: with this soft-shadow type that would also make them cast one.
/** Something thin lying on top of the box. Size includes the 1 cm margin the drawing leaves for its shadow. */
function Printed({ map, size: [w, h], at: [x, z], turn = 0, scale = 1, lift = 0.05 }: {
  map: Texture; size: readonly [number, number]; at: [number, number]; turn?: number; scale?: number; lift?: number;
}) {
  return (
    <mesh position={[x, boxHeight + t + lift, z]} rotation={[flat, 0, radians(-turn)]} scale={scale}>
      <planeGeometry args={[w + 2, h + 2]} />
      <meshLambertMaterial map={map} transparent polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}

/** One lid flap on its fold. `turn` 0 = closed; phase 3 swings it open around the fold. */
function Flap({ length, depth, y, map, edge, side }: { length: number; depth: number; y: number; map: Texture; edge: Texture; side: Texture }) {
  const geometry = useMemo(() => new RoundedBoxGeometry(length, t, depth, 3, 0.18), [length, depth]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  // faces: right, left, top, bottom, front (cut edge), back (fold)
  return (
    <mesh geometry={geometry} position={[0, y + t / 2, depth / 2]} castShadow receiveShadow>
      {[edge, edge, map, side, edge, side].map((texture, index) => (
        <meshLambertMaterial key={index} attach={`material-${index}`} map={texture} />
      ))}
    </mesh>
  );
}

export function ClosedBox({ view, lifted, still }: { view: View; lifted: boolean; still: boolean }) {
  const { boxW, boxD, screen, tilt } = view;
  const portrait = screen !== 'desktop';
  const kraft = useLoader(TextureLoader, assetUrl('assets/scene/kraft.webp')!);
  kraft.colorSpace = SRGBColorSpace;

  // The two outer flaps are the long ones; they meet on a seam along the box's longer side.
  const seam = Math.max(boxW, boxD), across = Math.min(boxW, boxD);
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

  const box = useRef<Group>(null);
  const contact = useRef<Mesh>(null);
  const motion = useRef({ height: 0, speed: 0 });
  const invalidate = useThree((state) => state.invalidate);
  const scene = useThree((state) => state.scene);
  useEffect(() => invalidate(), [lifted, maps, invalidate]);

  useFrame((_, delta) => {
    const m = motion.current, step = Math.min(delta, 1 / 30);
    const target = lifted ? 1 : 0;
    if (still) m.height = 0;
    else {
      // a heavy spring: settles in about half a second with a very small overshoot
      m.speed += ((target - m.height) * 130 - m.speed * 17) * step;
      m.height += m.speed * step;
    }
    if (box.current) box.current.position.y = m.height * 1.4;
    if (contact.current) {
      contact.current.scale.setScalar(1 + m.height * 0.03);
      (contact.current.material as MeshBasicMaterial).opacity = 1 - m.height * 0.35;
    }
    const sun = scene.getObjectByName('daylight') as DirectionalLight | undefined;
    if (sun) sun.shadow.radius = shadowSoftness + m.height * 6;
    if (!still && (Math.abs(target - m.height) > 0.001 || Math.abs(m.speed) > 0.001)) invalidate();
    else m.height = still ? 0 : target;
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
        <mesh position={[0, t / 2, 0]} receiveShadow>
          <boxGeometry args={[boxW - t * 2, t, boxD - t * 2]} />
          <meshLambertMaterial map={kraft} />
        </mesh>
        {/* lid and everything along the seam: built lengthways, then turned for the tall box */}
        <group rotation={[0, portrait ? Math.PI / 2 : 0, 0]}>
          {[0, Math.PI].map((turn, index) => (
            <group key={turn} rotation={[0, turn, 0]}>
              <group name={`outer-flap-${index}`} position={[0, boxHeight, -across / 2]}>
                <Flap length={seam} depth={across / 2 - 0.1} y={0} map={index ? maps.flapB : maps.flapA} edge={maps.edge} side={kraft} />
              </group>
              <group rotation={[0, Math.PI / 2, 0]}>
                <group name={`inner-flap-${index}`} position={[0, boxHeight, -seam / 2 + t]}>
                  <Flap length={across - t * 2 - 0.4} depth={across / 2 - 1} y={-t} map={maps.inner} edge={maps.edge} side={kraft} />
                </group>
              </group>
            </group>
          ))}
          <mesh name="tape" position={[0, boxHeight + t + 0.03, 0]} rotation={[flat, 0, 0]}>
            <planeGeometry args={[seam + 1, draw.tapeWidth, 48, 1]} />
            <meshLambertMaterial map={maps.tape} transparent polygonOffset polygonOffsetFactor={-1} />
          </mesh>
        </group>
        {portrait ? (
          <>
            <Printed map={maps.label} size={draw.labelSize} at={[-0.6, -17]} turn={2.6} scale={1.32} />
            <Printed map={maps.sticker} size={draw.stickerSize} at={[8.2, 2.6]} turn={-6} lift={0.06} />
            <Printed map={maps.line} size={draw.lineSize} at={[0.2, 18.6]} turn={-1.6} scale={0.9} />
          </>
        ) : (
          <>
            <Printed map={maps.label} size={draw.labelSize} at={[-10.4, -10.3]} turn={-1.8} />
            <Printed map={maps.sticker} size={draw.stickerSize} at={[14.6, -10.6]} turn={5} />
            <Printed map={maps.line} size={draw.lineSize} at={[0, 10.6]} turn={-0.8} scale={1.06} />
          </>
        )}
      </group>
    </group>
  );
}
