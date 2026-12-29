import { areaRect } from '../box/geometry';
import { openView } from '../box/openView';
import { rotate } from '../box/project';
import { layout } from '../content/layout';
import type { Screen } from '../content/scene';

/** All 3D sizes are in centimetres: x to the right, z towards the viewer's lap, y up. */
export const boxHeight = 30;
export const boardThickness = 0.6;
export const fov = 18;
export const shadowSoftness = 13;

/** How large the sealed box is, compared with the open box it turns into. */
const arrival: Record<Screen, number> = { desktop: 0.84, tablet: 0.88, phone: 0.9 };

const distance = (visibleCm: number) => visibleCm / 2 / Math.tan((fov / 2) * (Math.PI / 180));

export function viewFor(width: number, height: number) {
  const screen: Screen = width > height ? 'desktop' : width < 600 ? 'phone' : 'tablet';
  const [boxW, boxD] = layout[screen].boxCm;
  const rim = areaRect(screen, 'rim', width, height), floor = areaRect(screen, 'interior', width, height);
  // Same scale as the open-box photo, but always leaving some desk around the box.
  const pxPerCm = Math.min((arrival[screen] * rim.w) / boxW, (0.84 * height) / boxD, (0.9 * width) / boxW);

  // Where the camera ends: the 3D rim lands exactly on the rim in the zoomed photo.
  const zoom = openView(screen, width, height);
  const openPxPerCm = (zoom.zoom * rim.w) / boxW;
  const openDistance = distance(height / openPxPerCm);
  const openCamera = {
    x: (width / 2 - (zoom.zoom * rim.x + zoom.x)) / openPxPerCm,
    y: boxHeight + openDistance,
    z: (height / 2 - (zoom.zoom * rim.y + zoom.y)) / openPxPerCm,
  };
  // How the open-box photo would lie over the sealed box: same place, but as small as the box is before the camera moves.
  const small = (pxPerCm * boxW) / rim.w;
  const arrive = { zoom: small, x: width / 2 - small * rim.x, y: height / 2 - small * rim.y };
  const floorPxPerCm = (zoom.zoom * floor.w) / boxW;
  return {
    screen, boxW, boxD, pxPerCm, tilt: rim.rot, zoom, arrive,
    camera: { x: 0, y: boxHeight + distance(height / pxPerCm), z: 0 },
    openCamera,
    /** How far below the rim the cloth lies, so it looks as deep as in the photo. */
    floorDepth: openDistance * (rim.w / floor.w - 1),
    /** Middle of the cloth, in box coordinates, so it also lands exactly on the photo. */
    floorCentre: rotate([
      openCamera.x + (zoom.zoom * floor.x + zoom.x - width / 2) / floorPxPerCm,
      openCamera.z + (zoom.zoom * floor.y + zoom.y - height / 2) / floorPxPerCm,
    ], -rim.rot),
    floorTilt: floor.rot - rim.rot,
    floorSize: [boxW, (boxW * floor.h) / floor.w] as [number, number],
  };
}

export type View = ReturnType<typeof viewFor>;
