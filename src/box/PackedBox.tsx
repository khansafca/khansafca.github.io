import type { ReactNode } from 'react';
import type { Placement, ScreenLayout } from '../content/layout';
import { objectIds, objects, type ObjectId, type Point } from '../content/objects';
import { scenes, type Screen } from '../content/scene';
import { assetUrl } from '../lib/assets';
import { floorRect, objectSize } from './geometry';
import { fitToCorners, rotate } from './project';

/** What the visitor is doing: the object under the mouse rises, a picked-up object leaves its place. */
export type Handling = { lifted?: ObjectId; picked?: ObjectId; still: boolean };

function BoxedObject({ id, p, floor, showArea, handling }: { id: ObjectId; p: Placement; floor: ReturnType<typeof floorRect>; showArea?: boolean; handling?: Handling }) {
  const { image, label, area, clickable, sizeCm } = objects[id];
  const url = assetUrl(image);
  const [w, h] = objectSize(id, p, floor.w);
  // Light comes from the top-left of the screen, so undo the box tilt for the shadow.
  const up = handling?.lifted === id;
  const lift = floor.w * (0.004 + p.z * 0.0008 + (up ? 0.011 : 0));
  const [sx, sy] = rotate([lift, lift * 1.4], -floor.rot);
  const time = 200 + Math.sqrt(sizeCm[0] * sizeCm[1]) * 6; // big things rise more slowly than small ones
  const corners = area?.corners.map(([x, y]) => [(x / 100) * w, (y / 100) * h] as Point);
  return (
    <div
      data-object={id}
      className="pointer-events-none absolute"
      style={{ left: `${p.x}%`, top: `${p.y}%`, zIndex: p.z, filter: `drop-shadow(${sx}px ${sy}px ${lift * 1.1}px rgb(12 12 0 / ${up ? 0.4 : 0.5}))`, visibility: handling?.picked === id ? 'hidden' : undefined, transition: handling && `filter ${time}ms ease-out` }}
    >
      <div className="absolute" style={{ width: w, height: h, left: -w / 2, top: -h / 2, transform: `rotate(${p.rot}deg) scale(${up && !handling.still ? 1.035 : 1})`, transition: handling && `transform ${time}ms cubic-bezier(0.3, 1.5, 0.55, 1)` }}>
        {url ? (
          <img src={url} alt={handling && clickable ? '' : label} draggable={false} className="size-full max-w-none" />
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

/** The open box photo with every object in place. `under` sits between the photo and the objects, `over` above them, `light` on top of everything. */
export function PackedBox({ screen, placements, width, height, showAreas, fade, under, over, handling, light }: {
  screen: Screen; placements: ScreenLayout['objects']; width: number; height: number;
  showAreas?: boolean; fade?: boolean; under?: ReactNode; over?: ReactNode; handling?: Handling; light?: ReactNode;
}) {
  const floor = floorRect(screen, width, height);
  return (
    <div className="relative overflow-hidden bg-walnut" style={{ width, height }}>
      <img src={assetUrl(scenes[screen].image)} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
      <div className="absolute" style={{ left: floor.x - floor.w / 2, top: floor.y - floor.h / 2, width: floor.w, height: floor.h, transform: `rotate(${floor.rot}deg)` }}>
        {under}
        <div className="absolute inset-0 isolate" style={{ opacity: fade ? 0.6 : 1 }}>
          {objectIds.map((id) => <BoxedObject key={id} id={id} p={placements[id]} floor={floor} showArea={showAreas} handling={handling} />)}
        </div>
        {over}
      </div>
      {light}
    </div>
  );
}
