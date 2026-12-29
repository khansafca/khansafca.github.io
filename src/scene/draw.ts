// Everything printed on the box, drawn live from portfolio.ts with the site's own fonts.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { profile, shipping } from '../content/portfolio';
import { code39 } from './code39';

const color = { kraft: '#F3E8DA', wine: '#6B1F27', cocoa: '#3B2419', ink: '#0C0C00', walnut: '#6B4A32', linen: '#E8DDD2', brass: '#B08A4D' };
const px = 40; // canvas pixels per centimetre
const pad = 1; // cm of empty margin, room for the paper's shadow

export const loadFonts = () =>
  Promise.all(['40px "Pinyon Script"', '40px "Special Elite"', '600 40px "Cormorant Garamond"'].map((font) => document.fonts.load(font)));

/** Repeatable randomness, so scuffs and creases never change between visits. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function canvas(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const element = document.createElement('canvas');
  element.width = Math.round(w * px);
  element.height = Math.round(h * px);
  const context = element.getContext('2d')!;
  context.scale(px, px); // draw in centimetres
  paint(context);
  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function fitFont(c: CanvasRenderingContext2D, text: string, font: (size: number) => string, size: number, maxWidth: number) {
  c.font = font(size);
  const width = c.measureText(text).width;
  if (width > maxWidth) c.font = font((size * maxWidth) / width);
}
const typed = (size: number) => `${size}px "Special Elite"`;
const serif = (size: number) => `600 ${size}px "Cormorant Garamond"`;
const script = (size: number) => `${size}px "Pinyon Script"`;

/** A sheet of paper with a soft shadow to the lower right, faint fibres and a crease. */
function paper(c: CanvasRenderingContext2D, w: number, h: number, fill: string, radius: number, seed: number) {
  const random = seeded(seed);
  c.save();
  c.shadowColor = 'rgb(12 12 0 / 0.45)';
  c.shadowBlur = 0.35 * px;
  c.shadowOffsetX = 0.12 * px;
  c.shadowOffsetY = 0.16 * px;
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(0, 0, w, h, radius);
  c.fill();
  c.restore();
  c.save();
  c.clip();
  c.lineWidth = 0.02;
  for (let i = 0; i < w * h * 1.2; i++) {
    const x = random() * w, y = random() * h, a = random() * Math.PI;
    c.strokeStyle = random() > 0.5 ? 'rgb(107 74 50 / 0.10)' : 'rgb(255 255 255 / 0.14)';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * 0.35, y + Math.sin(a) * 0.35);
    c.stroke();
  }
  // one soft crease: a light side and a dark side
  const x0 = w * 0.72;
  for (const [offset, style] of [[0, 'rgb(59 36 25 / 0.16)'], [0.06, 'rgb(255 255 255 / 0.4)']] as const) {
    c.strokeStyle = style;
    c.lineWidth = 0.05;
    c.beginPath();
    c.moveTo(x0 + offset, 0);
    c.quadraticCurveTo(x0 + 0.5 + offset, h * 0.4, x0 + 1.6 + offset, h);
    c.stroke();
  }
  c.restore();
}

export const labelSize = [22, 13.6] as const;

export function drawLabel() {
  const [w, h] = labelSize;
  return canvas(w + pad * 2, h + pad * 2, (c) => {
    c.translate(pad, pad);
    paper(c, w, h, color.kraft, 0.12, 11);
    c.strokeStyle = color.wine;
    c.lineWidth = 0.09;
    c.strokeRect(0.55, 0.55, w - 1.1, h - 1.1);
    c.lineWidth = 0.04;
    c.beginPath();
    c.moveTo(0.55, 4.7); c.lineTo(w - 0.55, 4.7);
    c.moveTo(0.55, 9.4); c.lineTo(w - 0.55, 9.4);
    c.stroke();

    c.fillStyle = color.wine;
    c.font = typed(0.95);
    c.fillText(shipping.labels.to, 1.2, 2);
    c.fillText(shipping.labels.from, 1.2, 6.1);
    c.fillText(shipping.labels.reference, 1.2, 10.8);

    c.fillStyle = color.cocoa;
    fitFont(c, shipping.to, serif, 2.8, w - 7);
    c.fillText(shipping.to, 4.6, 3.6);
    profile.nameLines.forEach((line, index) => {
      fitFont(c, line, serif, 1.55, w - 6);
      c.fillText(line, 4.6, 6.35 + index * 1.4);
    });
    c.font = typed(0.8);
    c.fillText(shipping.fromCity, 4.6, 8.85);
    fitFont(c, shipping.reference, typed, 1.0, 7);
    c.fillText(shipping.reference, 1.2, 12.3);

    const { bars, width } = code39(shipping.reference);
    const left = 8.9, unit = (w - 1.3 - left) / width;
    c.fillStyle = color.ink;
    for (const [x, size] of bars) c.fillRect(left + x * unit, 10, size * unit, 2.6);
  });
}

export const stickerSize = [12, 7.6] as const;

export function drawSticker() {
  const [w, h] = stickerSize;
  return canvas(w + pad * 2, h + pad * 2, (c) => {
    c.translate(pad, pad);
    paper(c, w, h, color.wine, 0.5, 23);
    c.strokeStyle = color.kraft;
    c.lineWidth = 0.1;
    c.beginPath();
    c.roundRect(0.45, 0.45, w - 0.9, h - 0.9, 0.3);
    c.stroke();
    c.fillStyle = color.kraft;
    c.textAlign = 'center';
    // first word on its own line: HANDLE / WITH CARE
    const [first, ...rest] = shipping.sticker.split(' ');
    fitFont(c, first, typed, 3, w - 2.2);
    c.fillText(first, w / 2, 3.7);
    fitFont(c, rest.join(' '), typed, 2.2, w - 2.2);
    c.fillText(rest.join(' '), w / 2, 6.2);
  });
}

export const lineSize = [34, 9] as const;

/** The invitation. Printed straight on the cardboard, or on a paper slip when it has to cross the tape. */
export function drawInstruction(onPaper: boolean) {
  const [w, h] = lineSize;
  return canvas(w + pad * 2, h + pad * 2, (c) => {
    c.translate(pad, pad);
    if (onPaper) paper(c, w, h, color.linen, 0.1, 37);
    const [first, ...rest] = shipping.instruction.split(/(?<=\.)\s+/);
    c.textAlign = 'center';
    c.fillStyle = onPaper ? color.wine : color.cocoa;
    fitFont(c, first, script, 4, w - 2);
    c.fillText(first, w / 2, 4.3);
    c.fillStyle = color.cocoa;
    fitFont(c, rest.join(' '), typed, 1.75, w - 6);
    c.fillText(rest.join(' '), w / 2, 7.4);
  });
}

/** One flap seen from above. The fold is along the top edge, the cut edge along the bottom. */
export function drawFlap(kraft: CanvasImageSource, w: number, h: number, seed: number) {
  const random = seeded(seed);
  return canvas(w, h, (c) => {
    c.drawImage(kraft, 0, 0, 2048, Math.min(1024, (2048 * h) / w), 0, 0, w, h);
    // corrugation showing faintly through the paper
    for (let x = 0; x < w; x += 0.7) {
      c.fillStyle = 'rgb(59 36 25 / 0.022)';
      c.fillRect(x, 0, 0.35, h);
    }
    const shade = (y0: number, y1: number, from: string, to: string) => {
      const g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, from);
      g.addColorStop(1, to);
      c.fillStyle = g;
      c.fillRect(0, Math.min(y0, y1), w, Math.abs(y1 - y0));
    };
    shade(0, 0.9, 'rgb(59 36 25 / 0.26)', 'rgb(59 36 25 / 0)'); // rounding off at the fold
    c.fillStyle = 'rgb(59 36 25 / 0.16)';
    c.fillRect(0, 0.95, w, 0.07); // score line
    c.fillStyle = 'rgb(243 232 218 / 0.28)';
    c.fillRect(0, 1.02, w, 0.06);
    shade(h, h - 0.5, 'rgb(59 36 25 / 0.2)', 'rgb(59 36 25 / 0)');
    // scuffs, more of them near the outer corners
    c.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const corner = random() < 0.6;
      const x = corner ? (random() < 0.5 ? random() * 3 : w - random() * 3) : random() * w;
      const y = corner ? random() * 2.5 : random() * h;
      const a = random() * Math.PI, length = 0.2 + random() * 0.9;
      c.strokeStyle = random() > 0.45 ? `rgb(243 232 218 / ${0.08 + random() * 0.16})` : `rgb(59 36 25 / ${0.05 + random() * 0.1})`;
      c.lineWidth = 0.03 + random() * 0.07;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * length, y + Math.sin(a) * length);
      c.stroke();
    }
  });
}

/** The cut edge of double-wall board: three paper lines with two waves between them. */
export function drawCutEdge(w: number) {
  return canvas(w, 0.6, (c) => {
    c.fillStyle = color.walnut;
    c.fillRect(0, 0, w, 0.6);
    c.strokeStyle = '#DFA66B';
    c.lineWidth = 0.05;
    for (const y of [0.03, 0.3, 0.57]) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
    }
    for (const middle of [0.165, 0.435]) {
      c.beginPath();
      for (let x = 0; x <= w; x += 0.05) c.lineTo(x, middle + Math.sin(x * 9) * 0.1);
      c.stroke();
    }
  });
}

export const tapeWidth = 4.8;

/** Brown packing tape: slightly see-through, with wrinkles and torn ends. */
export function drawTape(length: number) {
  const random = seeded(71);
  return canvas(length, tapeWidth, (c) => {
    c.beginPath();
    const teeth = 14;
    for (let i = 0; i <= teeth; i++) c.lineTo(i % 2 ? 0.25 : 0.05, (i / teeth) * tapeWidth);
    for (let i = teeth; i >= 0; i--) c.lineTo(length - (i % 2 ? 0.25 : 0.05), (i / teeth) * tapeWidth);
    c.closePath();
    c.clip();
    c.fillStyle = 'rgb(122 78 40 / 0.82)';
    c.fillRect(0, 0, length, tapeWidth);
    // the seam pressing through from below
    c.fillStyle = 'rgb(59 36 25 / 0.3)';
    c.fillRect(0, tapeWidth / 2 - 0.12, length, 0.2);
    c.fillStyle = 'rgb(243 232 218 / 0.14)';
    c.fillRect(0, tapeWidth / 2 + 0.1, length, 0.12);
    for (let i = 0; i < length * 1.3; i++) {
      const x = random() * length, y = random() * tapeWidth, long = 0.6 + random() * 3.5;
      c.strokeStyle = random() > 0.4 ? `rgb(243 232 218 / ${0.05 + random() * 0.16})` : `rgb(59 36 25 / ${0.06 + random() * 0.12})`;
      c.lineWidth = 0.03 + random() * 0.09;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + long / 2, y + (random() - 0.5) * 0.5, x + long, y + (random() - 0.5) * 0.7);
      c.stroke();
    }
    c.fillStyle = 'rgb(243 232 218 / 0.35)';
    c.fillRect(0, 0, length, 0.05);
    c.fillStyle = 'rgb(59 36 25 / 0.35)';
    c.fillRect(0, tapeWidth - 0.05, length, 0.05);
  });
}

/** The pale, sticky side of the tape, or the blank back of a sheet; `margin` is left empty all round. */
export function drawBack(w: number, h: number, margin = 0) {
  const random = seeded(29);
  return canvas(w, h, (c) => {
    c.beginPath();
    c.rect(margin, margin, w - margin * 2, h - margin * 2);
    c.clip();
    c.fillStyle = color.kraft;
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgb(176 138 77 / 0.3)';
    c.fillRect(0, 0, w, h);
    // faint fibres pulled off the cardboard
    for (let i = 0; i < w * h * 0.5; i++) {
      c.fillStyle = `rgb(107 74 50 / ${0.04 + random() * 0.12})`;
      c.fillRect(random() * w, random() * h, 0.2 + random() * 1.2, 0.03 + random() * 0.06);
    }
  });
}

/** Blurs whatever `paint` draws into a soft dark shape. Uses canvas shadows because Safari has no canvas blur. */
function softShape(w: number, h: number, blur: number, density: number, paint: (c: CanvasRenderingContext2D) => void) {
  const element = document.createElement('canvas');
  element.width = Math.ceil(w);
  element.height = Math.ceil(h);
  const c = element.getContext('2d')!;
  c.shadowColor = `rgb(12 12 0 / ${density})`;
  c.shadowBlur = blur;
  c.shadowOffsetX = element.width * 2; // the shape itself is drawn off to the side
  c.translate(-element.width * 2, 0);
  paint(c);
  const texture = new CanvasTexture(element);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Dark, soft patch where the box meets the desk. */
export const drawContactShadow = (w: number, d: number, spread: number) =>
  softShape((w + spread * 2) * 6, (d + spread * 2) * 6, spread * 4.5, 0.75, (c) => c.fillRect(spread * 6, spread * 6, w * 6, d * 6));

/** The shadow under the rolled-up tape, `length` cm long. The drawing has 1.5 cm of room all round. */
export const drawRollShadow = (length: number) =>
  softShape(5 * 16, (length + 3) * 16, 18, 0.7, (c) => c.fillRect(24, 24, 2 * 16, length * 16));

/** Soft shadow in the shape of a cut-out object. The drawing is 1.2 times the object's size. */
export function drawObjectShadow(image: HTMLImageElement) {
  const w = 220, h = (w * image.naturalHeight) / image.naturalWidth;
  return softShape(w * 1.2, h * 1.2, 9, 0.6, (c) => c.drawImage(image, w * 0.1, h * 0.1, w, h));
}
