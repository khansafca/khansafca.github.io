import { objectIds } from '../content/objects.ts';
import { screens } from '../content/scene.ts';
import type { Layout, Placement } from '../content/layout.ts';

const keys = ['x', 'y', 'w', 'rot', 'z'] as const;

/** Throws unless every screen has every object with sensible numbers. */
export function checkLayout(value: unknown): Layout {
  const data = value as Layout;
  for (const screen of screens) {
    const { boxCm, objects } = data?.[screen] ?? {};
    if (!Array.isArray(boxCm) || boxCm.length !== 2 || !boxCm.every(Number.isFinite)) throw new Error(`${screen}: boxCm is wrong`);
    for (const id of objectIds) {
      const p = objects?.[id];
      if (!p || !keys.every((key) => Number.isFinite(p[key])) || p.w <= 0) throw new Error(`${screen}: ${id} is missing or wrong`);
    }
  }
  return data;
}

/** The full text of src/content/layout.ts, tidy enough to edit by hand. */
export function formatLayout(layout: Layout) {
  const row = (id: string, p: Placement) =>
    `      ${`${id}:`.padEnd(11)}{ ${keys.map((key) => `${key}: ${`${+p[key].toFixed(1)}${key === 'z' ? '' : ','}`.padEnd(key === 'z' ? 0 : 6)}`).join(' ')} },`;
  const screen = (name: (typeof screens)[number]) =>
    [`  ${name}: {`, `    boxCm: [${layout[name].boxCm.join(', ')}],`, '    objects: {', ...objectIds.map((id) => row(id, layout[name].objects[id])), '    },', '  },'].join('\n');
  return `// Where each object sits in the box, per screen size. The /#edit editor rewrites this file on Save.
// x, y = the object's centre, in % of the box floor (0 = left/top wall, 100 = right/bottom wall)
// w    = the object's width, in % of the floor width (height follows the image)
// rot  = rotation in degrees (positive = clockwise), added to any tilt already in the photo
// z    = stacking order (higher sits on top)

import type { ObjectId } from './objects';
import type { Screen } from './scene';

export type Placement = { x: number; y: number; w: number; rot: number; z: number };
export type ScreenLayout = { boxCm: [number, number]; objects: Record<ObjectId, Placement> };
export type Layout = Record<Screen, ScreenLayout>;

export const layout: Layout = {
${screens.map(screen).join('\n')}
};
`;
}
