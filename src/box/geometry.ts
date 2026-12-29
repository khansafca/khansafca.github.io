import type { Placement } from '../content/layout';
import { objects, type ObjectId } from '../content/objects';
import { scenes, type Area, type Screen } from '../content/scene';

/** Where a part of the box photo lands, in pixels, when the photo covers a width × height view. */
export function areaRect(screen: Screen, part: 'interior' | 'rim', width: number, height: number) {
  const { imagePx: [iw, ih], [part]: area } = scenes[screen] as { imagePx: [number, number] } & Record<'interior' | 'rim', Area>;
  const scale = Math.max(width / iw, height / ih);
  const pw = iw * scale, ph = ih * scale;
  const w = (area.w / 100) * pw, h = (area.h / 100) * ph;
  return { x: (width - pw) / 2 + (area.cx / 100) * pw, y: (height - ph) / 2 + (area.cy / 100) * ph, w, h, rot: area.rot };
}

/** Position of the box floor, in pixels. */
export const floorRect = (screen: Screen, width: number, height: number) => areaRect(screen, 'interior', width, height);

/** An object's image size on a floor of the given width (same unit as the floor). */
export function objectSize(id: ObjectId, p: Placement, floorWidth: number): [number, number] {
  const [iw, ih] = objects[id].imagePx;
  const w = (p.w / 100) * floorWidth;
  return [w, (w * ih) / iw];
}
