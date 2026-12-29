import { rotate } from '../box/project';
import type { Point } from '../content/objects';
import { boxHeight, fov, type View } from '../scene/view';

/* ------------------------------------------------------------------
   THE LAPTOP: sizes, timing and motion in one place.

   The camera starts exactly above the box, where the photo was taken: far away with a long lens, so nothing has
   perspective yet. It dives into the box, swings down and stops in front of the screen. The laptop sinks to
   the floor of the box meanwhile and turns straight; its lid comes up from 133° (as in the photo) to `lid`.
   World: centimetres, x to the right, z towards the bottom of the screen, y up, floor of the box at 0.
   ------------------------------------------------------------------ */
export const timing = {
  swing: 1.6,       // seconds from above the box to in front of the laptop
  back: 1.35,       // and back again
  dive: [0, 0.86],  // part of the swing in which the camera comes closer
  turn: [0.14, 1],  // part of the swing in which it turns from looking down to looking ahead
  settle: [0.04, 0.9], // part in which the laptop goes to its place and the lid moves
  screen: [0.5, 0.85], // part in which the desktop appears on the screen
};
export const lid = 106;        // how far the lid is open in the end, in degrees
const feet = 0.15;              // the laptop stands this far above the cloth
export const hinge = 0.4;      // the lid stands this far in front of the back edge
export const near = 25;        // from the camera to the screen in the end, in cm: closer = more perspective

/** A 13-inch laptop, in cm. The origin is the middle of the hinge. */
export const body = { w: 30.4, d: 21.5, h: 1, lid: 20.9, r: 1.1, side: 0.75, top: 0.85, strip: 0.75 };
export const screenCm = { w: body.w - 2 * body.side, h: (body.w - 2 * body.side) / 1.6 };
const screenMiddle = body.lid - body.top - screenCm.h / 2;

// Measured in laptop.webp (1209 × 1300 px): middle of the hinge, width of the base and its angle.
const photo = { size: [1209, 1300], hinge: [590, 560], base: 951, angle: -9.9, lid: 133 };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const zoom = (a: number, b: number, t: number) => a * (b / a) ** t;
/** Slow start, soft landing; `t` within part [from, to] of the whole. */
export const part = (t: number, [from, to]: number[]) => {
  const x = Math.min(1, Math.max(0, (t - from) / (to - from))) ** 0.86;
  return x ** 3 * (x * (x * 6 - 15) + 10);
};

export type From = { x: number; y: number; w: number; h: number; rot: number };

export function stage(view: View, width: number, height: number, from: From) {
  const perCm = height / (2 * Math.tan((fov / 2) * (Math.PI / 180)) * (view.openCamera.y - boxHeight)); // px per cm at the rim
  const far = boxHeight / (view.floorDepth / (view.openCamera.y - boxHeight)); // so far away that a 30 cm deep box looks as it does in the photo
  /** A point of the screen at a certain height above the floor, seen from the start. */
  const at = (x: number, y: number, up: number): Point => {
    const k = (far + boxHeight - up) / far / perCm;
    return [(x - width / 2) * k, (y - height / 2) * k];
  };
  const turn = (-view.tilt * Math.PI) / 180;
  const rim: Point = [-view.openCamera.x, -view.openCamera.z]; // middle of the rim
  /** From box coordinates to the world. */
  const inBox = (x: number, z: number): Point => { const [a, b] = rotate([x, z], view.tilt); return [rim[0] + a, rim[1] + b]; };

  // --- the laptop ---
  const up = boxHeight - 5; // it starts on top of everything else
  const offset = rotate([(photo.hinge[0] / photo.size[0] - 0.5) * from.w, (photo.hinge[1] / photo.size[1] - 0.5) * from.h], from.rot);
  const start = at(from.x + offset[0], from.y + offset[1], up);
  const size = (((photo.base / photo.size[0]) * from.w) / perCm) * ((far + boxHeight - up) / far) / body.w;
  const lean = ((lid - 90) * Math.PI) / 180;
  const end = inBox(0, -view.boxD / 2 + body.lid * size * Math.sin(lean) + 2.2);

  // --- where the lid lies on the screen in the end: below the bar, with a strip of keyboard under it ---
  const bar = 58;
  const px = Math.min((height * 0.872 - bar) / body.lid, (width * 0.9) / body.w);
  const spare = height * 0.872 - bar - px * body.lid;
  const lidTop = bar + spare * 0.45;
  const w = Math.round(screenCm.w * px), h = Math.round(screenCm.h * px);
  const screen = { w, h, x: Math.round((width - w) / 2), y: Math.round(lidTop + body.top * px) };
  const seen = (screenCm.h * size * height) / h; // cm that fit in the height of the window at the screen
  const middle = body.h + screenMiddle * Math.cos(lean);
  const back = screenMiddle * Math.sin(lean) - hinge;
  const target = [end[0] + Math.sin(turn) * -back * size, middle * size + feet, end[1] + Math.cos(turn) * -back * size];
  const shift = [((width / 2 - (screen.x + w / 2)) * seen) / height, ((screen.y + h / 2 - height / 2) * seen) / height];

  return {
    size, screen, turn, inBox, rim, at,
    lidRect: { x: (width - body.w * px) / 2, y: lidTop, w: body.w * px, h: body.lid * px },
    pose(t: number) {
      const dive = part(t, timing.dive), swing = part(t, timing.turn), settle = part(t, timing.settle);
      const startTurn = (-(from.rot + photo.angle) * Math.PI) / 180;
      return {
        camera: {
          focus: [mix(0, target[0], dive), mix(boxHeight, target[1], dive), mix(0, target[2], dive)],
          shift: [shift[0] * dive, shift[1] * dive],
          away: zoom(far, near, dive),
          seen: zoom(height / perCm, seen, dive),
          down: mix(-Math.PI / 2, -lean, swing),
          turn: turn * swing,
        },
        laptop: {
          x: mix(start[0], end[0], settle), y: mix(up, feet, settle), z: mix(start[1], end[1], settle),
          turn: mix(startTurn, turn, settle), lean: (mix(photo.lid, lid, settle) - 90) * (Math.PI / 180),
        },
        shade: settle,
        desktop: part(t, timing.screen),
      };
    },
  };
}
export type Stage = ReturnType<typeof stage>;
