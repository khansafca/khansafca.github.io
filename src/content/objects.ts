// The 10 objects in the box. Listed once here; layout.ts says where each one sits.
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
  clickable: boolean;
  area?: TextArea;
};

export const objects: Record<ObjectId, BoxObject> = {
  laptop: {
    id: 'laptop', label: 'Laptop', sizeCm: [37, 39.8], image: 'assets/objects/laptop.webp', imagePx: [1209, 1300], clickable: true,
    area: { use: 'Screen: desktop and case studies', corners: [[2.2, 18], [83.3, 2.6], [83.4, 34], [12.6, 46.6]], flatPx: [1280, 800] },
  },
  folder: {
    id: 'folder', label: 'Document folder', sizeCm: [27.4, 38.1], image: 'assets/objects/folder.webp', imagePx: [934, 1300], clickable: true,
    area: { use: 'Cover: where the papers slide out', corners: [[17.9, 16.1], [99.5, 22.5], [86.6, 99.9], [4.3, 92.6]], flatPx: [760, 1000] },
  },
  phone: {
    id: 'phone', label: 'Smartphone', sizeCm: [9.6, 16.3], image: 'assets/objects/phone.webp', imagePx: [530, 900], clickable: true,
    area: { use: 'Screen: contact buttons', corners: [[1.6, 7.8], [71.5, 1], [98.3, 91.7], [28.9, 99.2]], flatPx: [390, 844] },
  },
  card: {
    id: 'card', label: 'Business card', sizeCm: [9.7, 5.8], image: 'assets/objects/business-card.webp', imagePx: [1200, 718], clickable: true,
    area: { use: 'Whole card: the back side', corners: [[0, 22.1], [93.3, 0], [100, 77.7], [6.6, 99.9]], flatPx: [900, 450] },
  },
  // The name tag's photo and text are part of the image. Keep them exactly as they are; draw nothing on top.
  nametag: { id: 'nametag', label: 'Name tag', sizeCm: [10, 26], image: 'assets/objects/nametag.webp', imagePx: [501, 1300], clickable: true },
  shirt: { id: 'shirt', label: 'Shirt and tie', sizeCm: [28, 23.4], image: 'assets/objects/shirt-tie.webp', imagePx: [1300, 1088], clickable: false },
  glasses: { id: 'glasses', label: 'Glasses', sizeCm: [14, 5.5], image: 'assets/objects/glasses.webp', imagePx: [900, 355], clickable: false },
  earphones: { id: 'earphones', label: 'Earphones', sizeCm: [10, 10.7], image: 'assets/objects/earphones.webp', imagePx: [1213, 1300], clickable: false },
  pen: { id: 'pen', label: 'Pen', sizeCm: [3.1, 14], image: 'assets/objects/pen.webp', imagePx: [197, 900], clickable: false },
  usb: { id: 'usb', label: 'USB drive', sizeCm: [7, 2.5], image: 'assets/objects/usb.webp', imagePx: [700, 252], clickable: true },
};
