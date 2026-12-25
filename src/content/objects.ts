// The 14 objects in the box. Listed once here; layout.ts says where each one sits.
// sizeCm = real-world size seen from above (width × height), used for placeholders and scale.
// The laptop is open, so its size includes the lid seen from above.
// image = file in public/assets/objects/. Until it exists, a labelled placeholder is drawn.

export const objectIds = [
  'laptop', 'folder', 'phone', 'card', 'nametag', 'shirt', 'notebook',
  'pen', 'glasses', 'earphones', 'sticky', 'envelope', 'usb', 'diploma',
] as const;

export type ObjectId = (typeof objectIds)[number];

export type BoxObject = {
  id: ObjectId;
  label: string;
  sizeCm: [number, number];
  image: string;
  clickable: boolean;
};

export const objects: Record<ObjectId, BoxObject> = {
  laptop:    { id: 'laptop',    label: 'Laptop',            sizeCm: [31, 34],   image: 'assets/objects/laptop.png',        clickable: true },
  folder:    { id: 'folder',    label: 'Document folder',   sizeCm: [24, 31],   image: 'assets/objects/folder.png',        clickable: true },
  phone:     { id: 'phone',     label: 'Smartphone',        sizeCm: [7.2, 14.7], image: 'assets/objects/phone.png',        clickable: true },
  card:      { id: 'card',      label: 'Business card',     sizeCm: [9, 5.5],   image: 'assets/objects/business-card.png', clickable: true },
  nametag:   { id: 'nametag',   label: 'Name tag',          sizeCm: [9, 26],    image: 'assets/objects/nametag.png',       clickable: true },
  shirt:     { id: 'shirt',     label: 'Shirt and tie',     sizeCm: [28, 25],   image: 'assets/objects/shirt-tie.png',     clickable: false },
  notebook:  { id: 'notebook',  label: 'Notebook',          sizeCm: [15, 21],   image: 'assets/objects/notebook.png',      clickable: false },
  pen:       { id: 'pen',       label: 'Pen',               sizeCm: [1.4, 14],  image: 'assets/objects/pen.png',           clickable: false },
  glasses:   { id: 'glasses',   label: 'Glasses',           sizeCm: [14, 5],    image: 'assets/objects/glasses.png',       clickable: false },
  earphones: { id: 'earphones', label: 'Earphones',         sizeCm: [6, 5],     image: 'assets/objects/earphones.png',     clickable: false },
  sticky:    { id: 'sticky',    label: 'Sticky notes',      sizeCm: [7.6, 7.6], image: 'assets/objects/sticky-notes.png',  clickable: false },
  envelope:  { id: 'envelope',  label: 'Envelope',          sizeCm: [22, 11],   image: 'assets/objects/envelope.png',      clickable: true },
  usb:       { id: 'usb',       label: 'USB drive',         sizeCm: [7, 2.4],   image: 'assets/objects/usb.png',           clickable: true },
  diploma:   { id: 'diploma',   label: 'Diploma',           sizeCm: [30, 4],    image: 'assets/objects/diploma.png',       clickable: true },
};
