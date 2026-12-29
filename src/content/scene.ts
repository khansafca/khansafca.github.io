// The empty-box photos and where the box floor sits in each one.
// interior is measured in % of the photo: centre (cx, cy), size (w, h) and tilt in degrees.
// layout.ts positions are percentages of this floor area.
// rim is the top edge of the box, where the flaps fold; the sealed 3D box is sized and tilted to match it.

export const screens = ['desktop', 'tablet', 'phone'] as const;
export type Screen = (typeof screens)[number];

export type Area = { cx: number; cy: number; w: number; h: number; rot: number };
export type Scene = {
  image: string;
  imagePx: [number, number];
  interior: Area;
  rim: Area;
};

const landscape: Scene = {
  image: 'assets/scene/box-desktop.webp',
  imagePx: [2560, 1440],
  interior: { cx: 49.7, cy: 51.1, w: 53.6, h: 71.7, rot: 0 },
  rim: { cx: 50, cy: 50.2, w: 55.8, h: 73.5, rot: 0 },
};

const portrait: Scene = {
  image: 'assets/scene/box-portrait.webp',
  imagePx: [1440, 2560],
  interior: { cx: 48.1, cy: 51.9, w: 65.4, h: 66.5, rot: -5.7 },
  rim: { cx: 48, cy: 50.6, w: 69, h: 68.8, rot: -6.4 },
};

export const scenes: Record<Screen, Scene> = { desktop: landscape, tablet: portrait, phone: portrait };

/** Preview sizes used by the layout editor. */
export const screenPx: Record<Screen, [number, number]> = { desktop: [1440, 900], tablet: [834, 1194], phone: [390, 844] };
