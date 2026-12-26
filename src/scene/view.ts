import { layout } from '../content/layout';
import { scenes, type Screen } from '../content/scene';

/** All 3D sizes are in centimetres: x to the right, z towards the viewer's lap, y up. */
export const boxHeight = 30;
export const boardThickness = 0.6;
export const fov = 18;
export const shadowSoftness = 13;

/** How large the sealed box is, compared with the open box it turns into. */
const arrival: Record<Screen, number> = { desktop: 0.84, tablet: 0.88, phone: 0.9 };

export function viewFor(width: number, height: number) {
  const screen: Screen = width > height ? 'desktop' : width < 600 ? 'phone' : 'tablet';
  const [boxW, boxD] = layout[screen].boxCm;
  const { imagePx: [iw, ih], rim } = scenes[screen];
  const photoWidth = Math.max(width / iw, height / ih) * iw;
  // Same scale as the open-box photo, but always leaving some desk around the box.
  const pxPerCm = Math.min((arrival[screen] * (rim.w / 100) * photoWidth) / boxW, (0.84 * height) / boxD, (0.9 * width) / boxW);
  const visibleCm = height / pxPerCm;
  const cameraY = boxHeight + visibleCm / 2 / Math.tan((fov / 2) * (Math.PI / 180));
  return { screen, boxW, boxD, pxPerCm, cameraY, tilt: rim.rot };
}

export type View = ReturnType<typeof viewFor>;
