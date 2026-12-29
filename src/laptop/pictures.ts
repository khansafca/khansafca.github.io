import { floorRect, objectSize } from '../box/geometry';
import { layout } from '../content/layout';
import { objectIds, objects } from '../content/objects';
import { scenes, type Screen } from '../content/scene';
import { assetUrl } from '../lib/assets';
import { body } from './model';

// Pictures for the 3D scene, drawn once in the browser from files that the box has already loaded.
const color = { kraft: '#f3e8da', cocoa: '#3b2419', ink: '#0c0c00', slate: '#696a70', linen: '#e8ddd2' };
export const silver = '#dbd8d4'; // sampled from laptop.webp

function sheet(w: number, h: number) {
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
  return [canvas, canvas.getContext('2d')!] as const;
}
const images = new Map<string, Promise<HTMLImageElement>>();
function load(path: string) {
  if (!images.has(path)) {
    const image = new Image();
    image.src = assetUrl(path) ?? '';
    const ready = image.decode().then(() => image);
    ready.catch(() => images.delete(path)); // try again next time
    images.set(path, ready);
  }
  return images.get(path)!;
}

/** The open box as it looks at this moment, seen from above, but without the laptop. */
export async function boxFromAbove(screen: Screen, width: number, height: number) {
  const scale = Math.min(2560 / Math.max(width, height), 3);
  const [canvas, c] = sheet(width * scale, height * scale);
  const inside = objectIds.filter((id) => id !== 'laptop').sort((a, b) => layout[screen].objects[a].z - layout[screen].objects[b].z);
  const [box, ...images] = await Promise.all([load(scenes[screen].image), ...inside.map((id) => load(objects[id].image))]);
  c.scale(scale, scale);
  const cover = (source: CanvasImageSource, w: number, h: number) => {
    const s = Math.max(width / w, height / h);
    c.drawImage(source, (width - w * s) / 2, (height - h * s) / 2, w * s, h * s);
  };
  cover(box, box.naturalWidth, box.naturalHeight);
  const floor = floorRect(screen, width, height);
  c.save();
  c.translate(floor.x, floor.y);
  c.rotate((floor.rot * Math.PI) / 180);
  inside.forEach((id, i) => {
    const p = layout[screen].objects[id], [w, h] = objectSize(id, p, floor.w), lift = floor.w * (0.004 + p.z * 0.0008) * scale;
    c.save();
    c.translate((p.x / 100 - 0.5) * floor.w, (p.y / 100 - 0.5) * floor.h);
    c.rotate((p.rot * Math.PI) / 180);
    Object.assign(c, { shadowColor: 'rgb(12 12 0 / 0.5)', shadowBlur: lift * 2.2, shadowOffsetX: lift, shadowOffsetY: lift * 1.4 }); // canvas shadows ignore rotation
    c.drawImage(images[i], -w / 2, -h / 2, w, h);
    c.restore();
  });
  c.restore();
  // The daylight that lies over the box right now (see Ambience.tsx).
  for (const light of document.querySelectorAll<HTMLVideoElement | HTMLImageElement>('[data-light]')) {
    const video = light instanceof HTMLVideoElement, name = light.dataset.light;
    if (name === 'closed' || (video && light.readyState < 2)) continue;
    c.globalCompositeOperation = name === 'curtain' ? 'screen' : 'hard-light';
    c.globalAlpha = Number(getComputedStyle(light).opacity);
    if (getComputedStyle(light).visibility === 'visible') cover(light, video ? light.videoWidth : light.naturalWidth, video ? light.videoHeight : light.naturalHeight);
  }
  return canvas;
}

/** The inside of a cardboard wall: daylight from the top left, darker towards the floor and the corners. */
async function drawWall(w: number, h: number, side: 'back' | 'left' | 'right') {
  const px = 34, [canvas, c] = sheet(w * px, h * px), [W, H] = [canvas.width, canvas.height];
  const board = await load('assets/scene/kraft.webp');
  const tile = H * 1.2, high = tile * (board.naturalHeight / board.naturalWidth);
  for (let x = 0; x < W; x += tile) for (let y = 0; y < H; y += high) c.drawImage(board, x, y, tile, high);
  const shade = (gradient: CanvasGradient, stops: [number, string][], mode: GlobalCompositeOperation = 'multiply') => {
    stops.forEach(([at, tone]) => gradient.addColorStop(at, tone));
    c.globalCompositeOperation = mode;
    c.fillStyle = gradient;
    c.fillRect(0, 0, W, H);
  };
  // the corrugation shows a little through the paper
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = 'rgb(107 74 50 / 0.07)';
  for (let x = 0; x < W; x += px * 0.62) c.fillRect(x, 0, px * 0.24, H);
  // the crease where the flap folds, and the tape seam in the back
  c.fillStyle = 'rgb(59 36 25 / 0.35)';
  c.fillRect(0, px * 0.5, W, px * 0.09);
  shade(c.createLinearGradient(0, 0, 0, H), [[0, 'rgb(107 74 50 / 0)'], [0.45, 'rgb(107 74 50 / 0.2)'], [1, 'rgb(59 36 25 / 0.78)']]);
  const edge = Math.min(0.24, 6 / w);
  shade(c.createLinearGradient(0, 0, W, 0), [[0, 'rgb(59 36 25 / 0.62)'], [edge, 'rgb(107 74 50 / 0.12)'], [0.5, 'rgb(107 74 50 / 0)'], [1 - edge, 'rgb(107 74 50 / 0.08)'], [1, 'rgb(59 36 25 / 0.5)']]);
  if (side === 'left') { c.fillStyle = 'rgb(59 36 25 / 0.3)'; c.fillRect(0, 0, W, H); }
  // sun falling in over the left edge
  if (side !== 'left') {
    c.globalCompositeOperation = 'soft-light';
    c.filter = `blur(${px * 0.7}px)`; // Safari ignores this; the edge is only sharper there
    c.fillStyle = 'rgb(243 232 218 / 0.75)';
    for (const [x, wide] of side === 'back' ? [[0.16, 0.13], [0.34, 0.3], [0.7, 0.09]] : [[0.2, 0.5]]) {
      c.beginPath();
      c.moveTo(W * x, -9); c.lineTo(W * (x + wide), -9); c.lineTo(W * (x + wide) + H * 0.62, H * 0.86); c.lineTo(W * x + H * 0.62, H * 0.86);
      c.fill();
    }
    c.filter = 'none';
  }
  c.globalCompositeOperation = 'source-over';
  return canvas;
}

/** Soft shadow under the laptop. */
function drawShadow() {
  const [canvas, c] = sheet(256, 256);
  for (let i = 0; i < 26; i++) {
    c.fillStyle = 'rgb(12 12 0 / 0.05)';
    c.beginPath(); c.roundRect(4 + i * 1.6, 4 + i * 1.6, 248 - i * 3.2, 248 - i * 3.2, 40 - i); c.fill();
  }
  return canvas;
}

/** The metal of the base: keyboard well and trackpad. Same places as in laptop.webp. */
function drawDeck() {
  const k = 64, [canvas, c] = sheet(body.w * k, body.d * k);
  c.scale(k, k);
  const g = c.createLinearGradient(0, 0, body.w, body.d);
  g.addColorStop(0, '#e3e0dc'); g.addColorStop(0.55, silver); g.addColorStop(1, '#cfccc8');
  c.fillStyle = g; c.fillRect(0, 0, body.w, body.d);
  const well = keyboard.well;
  c.fillStyle = '#c4c1bd'; c.beginPath(); c.roundRect(well.x, well.y, well.w, well.h, 0.5); c.fill();
  c.strokeStyle = 'rgb(12 12 0 / 0.22)'; c.lineWidth = 0.05; c.stroke();
  c.beginPath(); c.roundRect(body.w / 2 - 6.6, well.y + well.h + 0.55, 13.2, 7.9, 0.45);
  c.strokeStyle = 'rgb(12 12 0 / 0.55)'; c.lineWidth = 0.045; c.stroke();
  // the lid keeps the light from the back of the base
  const shade = c.createLinearGradient(0, 0, 0, 5);
  shade.addColorStop(0, 'rgb(59 36 25 / 0.5)'); shade.addColorStop(0.2, 'rgb(59 36 25 / 0.2)'); shade.addColorStop(1, 'rgb(59 36 25 / 0)');
  c.fillStyle = shade; c.fillRect(0, 0, body.w, 5);
  return canvas;
}

type Key = { x: number; y: number; w: number; h: number; text: string; top?: string; word?: 'left' | 'right' };
const pitch = 1.86, gap = 0.2, lines = 6;
const units = 14.5;
export const keyboard = {
  w: units * pitch, h: lines * pitch,
  well: { x: (body.w - units * pitch) / 2 - 0.1, y: 1.75, w: units * pitch + 0.02, h: lines * pitch + 0.02 },
  keys: [] as Key[],
};
{
  const key = (row: number, x: number, w: number, text: string, more: Partial<Key> = {}) => keyboard.keys.push({ x: x * pitch, y: row * pitch, w: w * pitch - gap, h: pitch - gap, text, ...more });
  key(0, 0, 1.5, 'esc', { word: 'left' });
  for (let i = 1; i <= 12; i++) key(0, i + 0.5, 1, `F${i}`);
  key(0, 13.5, 1, '');
  [...'`1234567890-='].forEach((text, i) => key(1, i, 1, text, { top: '~!@#$%^&*()_+'[i] }));
  key(1, 13, 1.5, 'delete', { word: 'right' });
  key(2, 0, 1.5, 'tab', { word: 'left' });
  [...'QWERTYUIOP[]\\'].forEach((text, i) => key(2, i + 1.5, 1, text, { top: { '[': '{', ']': '}', '\\': '|' }[text] }));
  key(3, 0, 1.75, 'caps lock', { word: 'left' });
  [...`ASDFGHJKL;'`].forEach((text, i) => key(3, i + 1.75, 1, text, { top: { ';': ':', "'": '"' }[text] }));
  key(3, 12.75, 1.75, 'return', { word: 'right' });
  key(4, 0, 2.25, 'shift', { word: 'left' });
  [...'ZXCVBNM,./'].forEach((text, i) => key(4, i + 2.25, 1, text, { top: { ',': '<', '.': '>', '/': '?' }[text] }));
  key(4, 12.25, 2.25, 'shift', { word: 'right' });
  (['fn', 'control', 'option'] as const).forEach((text, i) => key(5, i, 1, text, { word: 'left' }));
  key(5, 3, 1.25, 'command', { word: 'left' }); key(5, 4.25, 5, ''); key(5, 9.25, 1.25, 'command', { word: 'right' }); key(5, 10.5, 1, 'option', { word: 'right' });
  const half = (pitch - gap) / 2 - 0.02, low = 5 * pitch + half + 0.04;
  const arrow = (x: number, y: number, text: string) => keyboard.keys.push({ x: x * pitch, y, w: pitch - gap, h: half, text });
  arrow(11.5, low, '◂'); arrow(12.5, 5 * pitch, '▴'); arrow(12.5, low, '▾'); arrow(13.5, low, '▸');
}

/** What is printed on the keys, for the whole keyboard at once. */
function drawLegends() {
  const k = 110, [canvas, c] = sheet(keyboard.w * k, keyboard.h * k);
  c.scale(k, k);
  c.fillStyle = '#23252b'; c.fillRect(0, 0, keyboard.w, keyboard.h);
  c.fillStyle = color.kraft;
  const font = (size: number) => { c.font = `500 ${size}px "Hanken Grotesk", sans-serif`; };
  for (const { x, y, w, h, text, top, word } of keyboard.keys) {
    if (word) {
      font(0.36);
      c.textAlign = word; c.textBaseline = 'alphabetic';
      c.fillText(text, word === 'left' ? x + 0.2 : x + w - 0.2, y + h - 0.24);
    } else {
      c.textAlign = 'center'; c.textBaseline = 'middle';
      font(/^F\d/.test(text) ? 0.32 : '◂▴▾▸'.includes(text) ? 0.42 : 0.66);
      c.fillText(text, x + w / 2, y + h * (top ? 0.7 : 0.53));
      if (top) { font(0.5); c.fillText(top, x + w / 2, y + h * 0.31); }
    }
  }
  return canvas;
}

// These never change, so they are drawn once and kept.
const kept = new Map<string, HTMLCanvasElement | Promise<HTMLCanvasElement>>();
const once = <T extends HTMLCanvasElement | Promise<HTMLCanvasElement>>(name: string, draw: () => T) => {
  if (!kept.has(name)) kept.set(name, draw());
  return kept.get(name) as T;
};
export const wall = (w: number, h: number, side: 'back' | 'left' | 'right') => once(`${side} ${w} ${h}`, () => drawWall(w, h, side));
export const softShadow = () => once('shadow', drawShadow);
export const deck = () => once('deck', drawDeck);
export const legends = () => once('legends', drawLegends);

/** Draws them one by one while the mouse is on its way to the laptop, so the click finds everything ready. */
export async function drawAhead(boxW: number, boxD: number, high: number) {
  const pause = () => new Promise((done) => setTimeout(done, 30));
  await document.fonts.ready;
  await Promise.all(objectIds.filter((id) => id !== 'laptop').map((id) => load(objects[id].image)));
  for (const draw of [() => wall(boxW, high, 'back'), () => wall(boxD, high, 'left'), () => wall(boxD, high, 'right'), softShadow, deck, legends]) { await draw(); await pause(); }
}
