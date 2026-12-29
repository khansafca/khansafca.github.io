import { inTheBox } from './portfolio.ts';

// The 10 objects in the box. Listed once here; layout.ts says where each one sits.
// label   = what the object is (layout editor, image description).
// hoverLabel = the typed label on hover: what is inside, not what the object is. The words are in portfolio.ts.
// clickable  = false for the glasses and the pen: decoration, without label, hover or keyboard focus.
// image   = file in public/assets/objects/ (WebP, transparent, trimmed, longest side ≤ 1300 px).
// imagePx = size of that file. Update it if you replace the image with one of another shape.
// sizeCm  = approximate real size of the whole image area (width × height), for reference.
// area    = where code draws real text on top of the image. Corners are measured in % of the image,
//           in the order top-left, top-right, bottom-right, bottom-left. flatPx is the size the content
//           is designed at before it is fitted into those corners.
// Most photos are already slightly turned, so keep rot in layout.ts small.

export const objectIds = [
  'laptop', 'folder', 'phone', 'card', 'nametag', 'shirt', 'glasses', 'earphones', 'pen', 'usb',
] as const;

export type ObjectId = (typeof objectIds)[number];
export type Point = [x: number, y: number];
export type TextArea = { use: string; corners: [Point, Point, Point, Point]; flatPx: [number, number] };

export type BoxObject = {
  id: ObjectId;
  label: string;
  sizeCm: [number, number];
  image: string;
  imagePx: [number, number];
  hoverLabel?: string;
  clickable: boolean;
  area?: TextArea;
};

// binder.webp is a picture of the 3D binder itself, so what lies in the box is what comes out of it.
// perUnit = image px per page px, middle = the page px in the middle of the image, turn = degrees clockwise.
export const boxPicture = { perUnit: 1.3, middle: [319.6, 14.99] as Point, turn: 6.7 };

export const objects: Record<ObjectId, BoxObject> = {
  laptop: {
    id: 'laptop', label: 'Laptop', sizeCm: [37, 39.8], image: 'assets/objects/laptop.webp', imagePx: [1209, 1300], hoverLabel: inTheBox.laptop, clickable: true,
    area: { use: 'Screen: desktop and case studies', corners: [[2.2, 18], [83.3, 2.6], [83.4, 34], [12.6, 46.6]], flatPx: [1280, 800] },
  },
  folder: {
    id: 'folder', label: 'Ring binder', sizeCm: [27.4, 32.4], image: 'assets/objects/binder.webp', imagePx: [1037, 1227], hoverLabel: inTheBox.folder, clickable: true,
  },
  phone: {
    id: 'phone', label: 'Smartphone', sizeCm: [9.6, 16.3], image: 'assets/objects/phone.webp', imagePx: [530, 900], hoverLabel: inTheBox.phone, clickable: true,
    area: { use: 'Screen: organizational experience', corners: [[1.6, 7.8], [71.5, 1], [98.3, 91.7], [28.9, 99.2]], flatPx: [390, 844] },
  },
  card: {
    id: 'card', label: 'Business card', sizeCm: [9.7, 5.8], image: 'assets/objects/business-card.webp', imagePx: [1200, 718], hoverLabel: inTheBox.card, clickable: true,
    area: { use: 'Whole card: the back side, About Me', corners: [[0, 22.1], [93.3, 0], [100, 77.7], [6.6, 99.9]], flatPx: [900, 450] },
  },
  // The name tag's photo and text are part of the image. Keep them exactly as they are; draw nothing on top.
  nametag: { id: 'nametag', label: 'Name tag', sizeCm: [10, 26], image: 'assets/objects/nametag.webp', imagePx: [501, 1300], hoverLabel: inTheBox.nametag, clickable: true },
  shirt: { id: 'shirt', label: 'Shirt and tie', sizeCm: [28, 23.4], image: 'assets/objects/shirt-tie.webp', imagePx: [1300, 1088], hoverLabel: inTheBox.shirt, clickable: true },
  glasses: { id: 'glasses', label: 'Glasses', sizeCm: [14, 5.5], image: 'assets/objects/glasses.webp', imagePx: [900, 355], clickable: false },
  earphones: { id: 'earphones', label: 'Earphones', sizeCm: [10, 10.7], image: 'assets/objects/earphones.webp', imagePx: [1213, 1300], hoverLabel: inTheBox.earphones, clickable: true },
  pen: { id: 'pen', label: 'Pen', sizeCm: [3.1, 14], image: 'assets/objects/pen.webp', imagePx: [197, 900], clickable: false },
  usb: { id: 'usb', label: 'USB drive', sizeCm: [7, 2.5], image: 'assets/objects/usb.webp', imagePx: [700, 252], hoverLabel: inTheBox.usb, clickable: true },
};
