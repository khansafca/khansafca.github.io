import type { BufferAttribute, BufferGeometry } from 'three';

/** The roll, in cm: how tight it starts, and how much thicker every extra layer makes it. */
const core = 0.74, layer = 0.055;
/** Nobody rolls tape perfectly: each layer slips a little sideways, and the roll sits slightly askew. */
const slip = 0.016;
export const skew = 0.045;

export const rollRadius = (rolled: number) => Math.sqrt(core * core + (Math.max(0, rolled) * layer) / Math.PI);

export type Roll = {
  /** Where the roll touches the box; everything to its left still sticks. */
  front: number;
  /** The end the rolling starts from. */
  end: number;
  /** How far the finished roll has rolled on, and how far it has dropped. */
  beyond: number;
  drop: number;
};

/** Winds a flat strip up from its high-x end into a roll lying on top, underside out. `ground` is the height it sticks at. */
export function rollUp(geometry: BufferGeometry, original: Float32Array, { front, end, beyond, drop }: Roll, ground: number) {
  const position = geometry.getAttribute('position') as BufferAttribute;
  const outside = rollRadius(end - front);
  const spin = beyond / outside;
  for (let i = 0; i < position.count; i++) {
    const x = original[i * 3], y = original[i * 3 + 1], z = original[i * 3 + 2];
    const contact = front + z * skew;
    const wound = x - contact; // length of strip between the box and this point
    if (wound <= 0 && !beyond) {
      position.setXYZ(i, x, y, z);
      continue;
    }
    // A spiral: the further along the strip, the deeper inside the roll.
    const radius = Math.sqrt(Math.max(0.01, outside * outside - (wound * layer) / Math.PI));
    const angle = ((2 * Math.PI) / layer) * (outside - radius) + spin;
    const arm = radius - (y - ground) * 0.4;
    position.setXYZ(i, contact - beyond + arm * Math.sin(angle), ground + outside - arm * Math.cos(angle) - drop, z - Math.max(0, wound) * slip);
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
}
