/* ------------------------------------------------------------------
   UNPACKING: every timing in one place. Change a number, save, watch.

   Seconds after the click:
     0.00   one end of the tape lifts and it winds itself into a roll
     1.00   the roll reaches the other end and drops off the box
     1.02   first long flap opens   (second one 0.10 s later)
     1.48   first short flap opens  (second one 0.10 s later)
     1.88   things that stick out of the box (the laptop lid) slide up
     2.25   the camera starts to move down into the box
     about 3.9  the camera arrives and the open box is ready

   Springs: `pull` is how strongly it moves (higher = faster),
   `drag` is how much it is slowed (lower = more overshoot).
   Angles: 90 = standing straight up, more = leaning outwards.
   ------------------------------------------------------------------ */
export const timing = {
  tapeLasts: 1,
  outerFlapsAt: 1.02,
  innerFlapsAt: 1.48,
  secondFlapDelay: 0.1,
  contentsAt: 1.88,
  cameraAt: 2.25,
};

export const springs = {
  hover: { pull: 130, drag: 17 },
  outerFlap: { pull: 62, drag: 10.5 },
  innerFlap: { pull: 78, drag: 11.5 },
  contents: { pull: 60, drag: 12 },
  camera: { pull: 22, drag: 9.4 },
};

export const openAngle = { outer: 106, inner: 119 };

export type Spring = { value: number; speed: number };
export const spring = (): Spring => ({ value: 0, speed: 0 });

/** Moves a spring towards its target; small fixed steps keep it the same on slow and fast screens. */
export function pullTo(s: Spring, target: number, { pull, drag }: { pull: number; drag: number }, seconds: number) {
  const steps = Math.max(1, Math.ceil(seconds * 120)), dt = seconds / steps;
  for (let i = 0; i < steps; i++) {
    s.speed += ((target - s.value) * pull - s.speed * drag) * dt;
    s.value += s.speed * dt;
  }
  return s.value;
}
export const atRest = (s: Spring, target: number) => Math.abs(target - s.value) < 0.001 && Math.abs(s.speed) < 0.01;
