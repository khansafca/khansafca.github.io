import { useLoader } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { BufferAttribute, PlaneGeometry, SRGBColorSpace, TextureLoader, type Group, type MeshBasicMaterial, type MeshLambertMaterial } from 'three';
import { objectSize } from '../box/geometry';
import { rotate } from '../box/project';
import { layout } from '../content/layout';
import { objectIds, objects, type Point } from '../content/objects';
import { scenes } from '../content/scene';
import { assetUrl } from '../lib/assets';
import { drawObjectShadow } from './draw';
import { boxHeight, type View } from './view';

const flat = -Math.PI / 2;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Called every frame while unpacking: light 0–1 inside the box, slide 0–1 for things that stick out over the wall. */
export type ContentsHandle = { update: (light: number, slide: number) => void };

/** The cloth, the mat and the ten packed objects, seen while the flaps open. The real, clickable version replaces it at the end. */
export function Contents({ view, handle, onReady }: { view: View; handle: RefObject<ContentsHandle | null>; onReady: () => void }) {
  const { screen, floorSize: [fw, fh], floorDepth, floorTilt, floorCentre, tilt } = view;
  const photo = useLoader(TextureLoader, assetUrl(scenes[screen].image)!);
  const pictures = useLoader(TextureLoader, objectIds.map((id) => assetUrl(objects[id].image)!));
  for (const texture of [photo, ...pictures]) {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
  }

  const floor = useMemo(() => {
    const { imagePx: [iw, ih], interior: a } = scenes[screen];
    const geometry = new PlaneGeometry(fw, fh);
    const uv = [[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([sx, sy]) => {
      const [x, y] = rotate([(sx * a.w * iw) / 200, (sy * a.h * ih) / 200], a.rot);
      return [a.cx / 100 + x / iw, 1 - (a.cy / 100 + y / ih)];
    });
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
    return geometry;
  }, [screen, fw, fh]);
  const shadows = useMemo(() => pictures.map((picture) => drawObjectShadow(picture.image as HTMLImageElement)), [pictures]);
  useEffect(() => () => floor.dispose(), [floor]);
  useEffect(() => () => shadows.forEach((shadow) => shadow.dispose()), [shadows]);

  const items = objectIds.map((id, index) => {
    const p = layout[screen].objects[id];
    const [w, h] = objectSize(id, p, fw);
    const x = (p.x / 100 - 0.5) * fw, z = (p.y / 100 - 0.5) * fh;
    // half size of the turned picture, to see whether it reaches over a wall
    const c = Math.abs(Math.cos(radians(p.rot))), s = Math.abs(Math.sin(radians(p.rot)));
    const hw = (w * c + h * s) / 2, hh = (w * s + h * c) / 2;
    const inside = (value: number, half: number, size: number) => Math.min(Math.max(value, half - size / 2 + 0.7), size / 2 - half - 0.7);
    const start: Point = [hw * 2 < fw - 1.4 ? inside(x, hw, fw) : x, hh * 2 < fh - 1.4 ? inside(z, hh, fh) : z];
    const lift = fw * (0.004 + p.z * 0.0008);
    return { id, index, p, w, h, at: [x, z] as Point, start, sticksOut: Math.hypot(start[0] - x, start[1] - z) > 0.8, shade: rotate([lift, lift * 1.4], -(tilt + floorTilt)) };
  });

  const groups = useRef<(Group | null)[]>([]);
  const lit = useRef<(MeshLambertMaterial | null)[]>([]);
  const cloth = useRef<MeshLambertMaterial>(null);
  const last = useRef<[number, number]>([0, 0]); // survives re-renders, so nothing jumps back
  useEffect(() => {
    handle.current = {
      update(light, slide) {
        last.current = [light, slide];
        const level = 0.4 + 0.6 * light;
        cloth.current?.color.setScalar(level);
        items.forEach((item, i) => {
          lit.current[i]?.color.setScalar(level);
          const from = item.sticksOut ? item.start : item.at;
          groups.current[i]?.position.set(from[0] + (item.at[0] - from[0]) * slide, 0, from[1] + (item.at[1] - from[1]) * slide);
          // Once it slides out over the wall it must be drawn on top of the wall and the flap behind it.
          const free = item.sticksOut && slide > 0;
          for (const child of groups.current[i]?.children ?? []) {
            const material = (child as unknown as { material: MeshBasicMaterial }).material;
            if (material.depthTest === free) material.depthTest = !free;
          }
        });
      },
    };
    handle.current.update(...last.current);
    onReady();
    return () => { handle.current = null; };
  });

  return (
    <group position={[floorCentre[0], boxHeight - floorDepth, floorCentre[1]]} rotation={[0, radians(-floorTilt), 0]}>
      <mesh geometry={floor} rotation={[flat, 0, 0]} receiveShadow>
        <meshLambertMaterial ref={cloth} map={photo} />
      </mesh>
      {items.map(({ id, index, p, w, h, shade }) => (
        <group key={id} ref={(group) => { groups.current[index] = group; }}>
          <mesh position={[shade[0], 0.05 + p.z * 0.06, shade[1]]} rotation={[flat, 0, radians(-p.rot)]} renderOrder={p.z * 2}>
            <planeGeometry args={[w * 1.2, h * 1.2]} />
            <meshBasicMaterial map={shadows[index]} transparent depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.08 + p.z * 0.06, 0]} rotation={[flat, 0, radians(-p.rot)]} renderOrder={p.z * 2 + 1}>
            <planeGeometry args={[w, h]} />
            <meshLambertMaterial ref={(material) => { lit.current[index] = material; }} map={pictures[index]} transparent depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
