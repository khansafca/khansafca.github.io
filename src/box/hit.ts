import { useEffect, useRef, type RefObject } from 'react';
import type { ScreenLayout } from '../content/layout';
import { objectIds, objects, type ObjectId, type Point } from '../content/objects';
import { assetUrl } from '../lib/assets';
import { objectSize, type floorRect } from './geometry';
import { rotate } from './project';

type AlphaMaps = RefObject<Partial<Record<ObjectId, ImageData>>>;

/** Small copies of the images, to tell whether a click hits the object or a see-through part. */
export function useAlphaMaps(): AlphaMaps {
  const maps = useRef<Partial<Record<ObjectId, ImageData>>>({});
  useEffect(() => {
    for (const id of objectIds) {
      const url = assetUrl(objects[id].image);
      if (!url) continue;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = Math.round((200 * img.naturalHeight) / img.naturalWidth);
        const context = canvas.getContext('2d', { willReadFrequently: true })!;
        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        maps.current[id] = context.getImageData(0, 0, canvas.width, canvas.height);
      };
      img.src = url;
    }
  }, []);
  return maps;
}

/** The topmost object under a point. The point is measured from the middle of the box floor, along the floor's own sides. */
export function objectAt(point: Point, placements: ScreenLayout['objects'], floor: ReturnType<typeof floorRect>, alpha: AlphaMaps) {
  return [...objectIds].sort((a, b) => placements[b].z - placements[a].z).find((id) => {
    const p = placements[id];
    const [w, h] = objectSize(id, p, floor.w);
    const [x, y] = rotate([point[0] - (p.x / 100 - 0.5) * floor.w, point[1] - (p.y / 100 - 0.5) * floor.h], -p.rot);
    const u = x / w + 0.5, v = y / h + 0.5;
    if (u < 0 || v < 0 || u >= 1 || v >= 1) return false;
    const map = alpha.current[id];
    return !map || map.data[(Math.floor(v * map.height) * map.width + Math.floor(u * map.width)) * 4 + 3] > 20;
  });
}
