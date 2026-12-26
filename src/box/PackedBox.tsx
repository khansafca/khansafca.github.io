import type { ReactNode } from 'react';
import type { Placement, ScreenLayout } from '../content/layout';
import { objectIds, objects, type ObjectId, type Point } from '../content/objects';
import { scenes, type Screen } from '../content/scene';
import { assetUrl } from '../lib/assets';
import { fitToCorners, rotate } from './project';

/** Position of the box floor, in pixels, when the photo covers a width × height view. */
export function floorRect(screen: Screen, width: number, height: number) {
  const { imagePx: [iw, ih], interior } = scenes[screen];
  const scale = Math.max(width / iw, height / ih);
  const pw = iw * scale, ph = ih * scale;
  const w = (interior.w / 100) * pw, h = (interior.h / 100) * ph;
  return { x: (width - pw) / 2 + (interior.cx / 100) * pw, y: (height - ph) / 2 + (interior.cy / 100) * ph, w, h, rot: interior.rot };
}

/** An object's image size in pixels on a floor of the given width. */
export function objectSize(id: ObjectId, p: Placement, floorWidth: number): [number, number] {
  const [iw, ih] = objects[id].imagePx;
  const w = (p.w / 100) * floorWidth;
  return [w, (w * ih) / iw];
}

export function BoxedObject({ id, p, floor, showArea }: { id: ObjectId; p: Placement; floor: ReturnType<typeof floorRect>; showArea?: boolean }) {
  const { image, label, area } = objects[id];
  const url = assetUrl(image);
  const [w, h] = objectSize(id, p, floor.w);
  // Light comes from the top-left of the screen, so undo the box tilt for the shadow.
  const lift = floor.w * (0.004 + p.z * 0.0008);
  const [sx, sy] = rotate([lift, lift * 1.4], -floor.rot);
  const corners = area?.corners.map(([x, y]) => [(x / 100) * w, (y / 100) * h] as Point);
  return (
    <div
      data-object={id}
      className="pointer-events-none absolute"
      style={{ left: `${p.x}%`, top: `${p.y}%`, zIndex: p.z, filter: `drop-shadow(${sx}px ${sy}px ${lift * 1.1}px rgb(12 12 0 / 0.5))` }}
    >
      <div className="absolute" style={{ width: w, height: h, left: -w / 2, top: -h / 2, transform: `rotate(${p.rot}deg)` }}>
        {url ? (
          <img src={url} alt={label} draggable={false} className="size-full max-w-none" />
        ) : (
          <div className="grid size-full place-items-center bg-linen font-typed text-cocoa">{label}</div>
        )}
        {url && area && corners && showArea && (
          <div className="absolute top-0 left-0 origin-top-left" style={{ width: area.flatPx[0], height: area.flatPx[1], transform: fitToCorners(area.flatPx, corners) }}>
            <div className="absolute inset-0 grid place-items-center border-4 border-dashed border-wine bg-brass/40 text-center font-ui font-semibold text-ink" style={{ fontSize: area.flatPx[0] / 14 }}>
              {area.use}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** The open box photo with every object in place. `under` sits between the photo and the objects, `over` above them. */
export function PackedBox({ screen, placements, width, height, showAreas, fade, under, over }: {
  screen: Screen; placements: ScreenLayout['objects']; width: number; height: number;
  showAreas?: boolean; fade?: boolean; under?: ReactNode; over?: ReactNode;
}) {
  const floor = floorRect(screen, width, height);
  return (
    <div className="relative overflow-hidden bg-walnut" style={{ width, height }}>
      <img src={assetUrl(scenes[screen].image)} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
      <div className="absolute" style={{ left: floor.x - floor.w / 2, top: floor.y - floor.h / 2, width: floor.w, height: floor.h, transform: `rotate(${floor.rot}deg)` }}>
        {under}
        <div className="absolute inset-0 isolate" style={{ opacity: fade ? 0.6 : 1 }}>
          {objectIds.map((id) => <BoxedObject key={id} id={id} p={placements[id]} floor={floor} showArea={showAreas} />)}
        </div>
        {over}
      </div>
    </div>
  );
}
