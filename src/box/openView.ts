import { layout } from '../content/layout';
import { objectIds, type Point } from '../content/objects';
import type { Screen } from '../content/scene';
import { floorRect, objectSize } from './geometry';
import { rotate } from './project';

/** How far to zoom into the open-box photo: as close as possible with every object still on screen. */
export function openView(screen: Screen, width: number, height: number) {
  const floor = floorRect(screen, width, height);
  const points: Point[] = [];
  const add = ([x, y]: Point) => {
    const [px, py] = rotate([x, y], floor.rot);
    points.push([floor.x + px, floor.y + py]);
  };
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    add([(sx * floor.w) / 2, (sy * floor.h) / 2]);
    for (const id of objectIds) {
      const p = layout[screen].objects[id];
      const [w, h] = objectSize(id, p, floor.w);
      const [cx, cy] = rotate([(sx * w) / 2, (sy * h) / 2], p.rot);
      add([(p.x / 100 - 0.5) * floor.w + cx, (p.y / 100 - 0.5) * floor.h + cy]);
    }
  }
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
  const bar = 48, margin = 8; // room for the shortcut bar and a little air
  const zoom = Math.max(1, Math.min((width - margin * 2) / (right - left), (height - bar - margin) / (bottom - top)));
  const clamp = (value: number, size: number) => Math.min(0, Math.max(size - size * zoom, value));
  return {
    zoom,
    x: clamp(width / 2 - (zoom * (left + right)) / 2, width),
    y: clamp((bar + height - margin) / 2 - (zoom * (top + bottom)) / 2, height),
  };
}
