import type { Item, Page } from '../content/folder-pages.ts';

type Pages = { spread: Page[]; phone: Page[] };
const types = ['polaroid', 'card', 'heading', 'label', 'badge', 'tape', 'stamp', 'logo', 'link'];
const tones = ['cream', 'linen', 'kraft', 'sage', 'wine'];
const plain = /^[\w .&%-]+$/; // no quotes or line breaks can get into the file

/** Throws unless every page and item looks right. */
export function checkPages(value: unknown): Pages {
  const data = value as Pages;
  for (const set of ['spread', 'phone'] as const) {
    const pages = data?.[set];
    if (!Array.isArray(pages) || !pages.length) throw new Error(`${set}: no pages`);
    const ids = new Set<string>();
    for (const page of pages) {
      const words = [page.id, page.section, page.when, page.lines].filter((word) => word !== undefined);
      if (!words.every((word) => typeof word === 'string' && plain.test(word)) || !tones.includes(page.tone) || !Array.isArray(page.items)) throw new Error(`${set}: page ${page.id} is wrong`);
      if (ids.has(page.id)) throw new Error(`${set}: two pages are called ${page.id}`);
      ids.add(page.id);
      for (const item of page.items) {
        const text = [item.id, item.of, item.hold, item.paper, item.focus].filter((word) => word !== undefined);
        const numbers = [item.x, item.y, item.w, item.h, item.rot, item.from ?? 0, item.to ?? 0];
        if (!types.includes(item.type) || !text.every((word) => typeof word === 'string' && plain.test(word)) || !numbers.every(Number.isFinite) || item.w <= 0 || item.h <= 0) throw new Error(`${page.id}: ${item.id} is wrong`);
      }
    }
  }
  return data;
}

const text = (key: string, value?: string) => (value === undefined ? '' : `${key}: '${value}', `);
const number = (key: string, value: number | undefined, digits: number) => (value === undefined ? '' : `${key}: ${+value.toFixed(digits)}, `);
const row = (i: Item) =>
  `      { ${text('id', i.id)}${text('type', i.type)}${text('of', i.of)}${number('from', i.from, 0)}${number('to', i.to, 0)}${text('paper', i.paper)}${text('hold', i.hold)}${text('focus', i.focus)}` +
  `${number('x', i.x, 3)}${number('y', i.y, 3)}${number('w', i.w, 3)}${number('h', i.h, 3)}${number('rot', i.rot, 1)}`.replace(/, $/, ' },');
const page = (p: Page) => [`    { ${text('id', p.id)}${text('section', p.section)}${text('tone', p.tone)}${text('lines', p.lines)}${text('when', p.when)}items: [`, ...p.items.map(row), '    ] },'].join('\n');

/** The full text of src/content/folder-pages.ts, tidy enough to edit by hand. */
export const formatPages = (pages: Pages) => `// The pages of the binder "Portfolio 2027". The /#edit editor ("Binder pages") rewrites this file on Save.
// Every page is a sheet of paper with items placed on it; items later in a list lie on top.
// x, y = the item's middle, w, h = its size, all as part of the page (0 = left/top edge, 1 = right/bottom edge)
// rot  = rotation in degrees (positive = clockwise)
// of   = where the words or the photo come from: a path in portfolio.ts, e.g. 'projects.0.description'.
//        Never write portfolio text here. An item whose content is missing is simply not drawn.
// hold = 'tape' or 'clip'; paper = the slip a card is written on ('plain' = straight on the page)
// focus = which part of a photo stays in view; from, to = only some lines of a list
// when = a page that is only there with ('cv') or without ('no cv') the CV PDF in public/files/
// spread = computers and tablets (pages of 640 × 800), phone = phones (pages of 390 × 640)

export type Section = 'contents' | 'about' | 'work' | 'projects' | 'education' | 'organizations' | 'committees' | 'programs' | 'certifications' | 'cv' | 'thanks';
export type Tone = 'cream' | 'linen' | 'kraft' | 'sage' | 'wine';
export type Item = {
  id: string; type: 'polaroid' | 'card' | 'heading' | 'label' | 'badge' | 'tape' | 'stamp' | 'logo' | 'link'; of?: string;
  from?: number; to?: number; paper?: 'plain' | 'cream' | 'linen'; hold?: 'tape' | 'clip'; focus?: string;
  x: number; y: number; w: number; h: number; rot: number;
};
export type Page = { id: string; section: Section; tone: Tone; lines?: 'grid' | 'ruled'; when?: 'cv' | 'no cv'; items: Item[] };

export const folderPages: { spread: Page[]; phone: Page[] } = {
  spread: [
${pages.spread.map(page).join('\n')}
  ],
  phone: [
${pages.phone.map(page).join('\n')}
  ],
};
`;
