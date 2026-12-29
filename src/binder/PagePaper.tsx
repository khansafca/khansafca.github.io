import type { ReactNode } from 'react';
import type { Item, Page, Tone } from '../content/folder-pages';
import { link, picture, piece, readText } from '../sections/pieces';
import { Held, Tag } from '../sections/parts';
import { assetUrl } from '../lib/assets';
import { Fit } from './Fit';

/** The size a page is designed at, in px. */
export const pageSize = { spread: [640, 800], phone: [390, 640] } as const;
export type PageSet = keyof typeof pageSize;
export const holes = [0.12, 0.2, 0.46, 0.54, 0.8, 0.88]; // the six ring holes, from the top

const cream = 'var(--color-kraft)';
const mix = (color: string, percent: number) => `color-mix(in srgb, var(--color-${color}) ${percent}%, ${cream})`;
export const tones: Record<Tone, string> = { cream, linen: 'var(--color-linen)', kraft: mix('brass', 34), sage: mix('olive', 26), wine: mix('wine', 20) };

const paperTone = { plain: '', cream: 'bg-kraft', linen: 'bg-linen', dark: 'bg-cocoa' };
const shade = 'shadow-[2px_4px_8px_rgb(12_12_0/0.32)]';

/** What one item looks like, w × h px. Nothing at all while its content is missing. */
export function drawItem(item: Item, w: number, h: number): ReactNode {
  switch (item.type) {
    case 'heading': {
      const text = readText(item.of);
      return text && <Fit w={w} h={h} max={3}><h2 className="font-script text-6xl leading-[1.05] text-ink">{text}</h2></Fit>;
    }
    case 'label': {
      const text = readText(item.of);
      return text && <Fit w={w} h={h} max={2}><p className="text-center text-lg"><Tag>{text}</Tag></p></Fit>;
    }
    case 'card': {
      const content = piece(item.of, item.from, item.to);
      if (!content) return null;
      const paper = item.paper ?? 'cream';
      if (paper === 'plain') return <Fit w={w} h={h} max={1.35}>{content}</Fit>;
      const pad = Math.min(26, w * 0.07);
      return (
        <div className={`paper-grain relative size-full ${paperTone[paper]} ${shade}`} style={{ padding: pad }}>
          <Fit w={w - pad * 2} h={h - pad * 2} max={1.35}>{content}</Fit>
          {item.hold && <Held by={item.hold} />}
        </div>
      );
    }
    case 'polaroid': {
      const photo = picture(item.of), url = photo && assetUrl(photo.src);
      if (!photo || !url) return null;
      const edge = Math.min(14, w * 0.05), foot = Math.max(34, h * 0.13);
      const body = (
        <figure className={`relative size-full bg-kraft brightness-[1.03] ${shade}`} style={{ padding: `${edge}px ${edge}px 0` }}>
          <img src={url} alt={photo.caption} draggable={false} className="w-full object-cover" style={{ height: h - foot - edge, objectPosition: item.focus }} />
          <figcaption style={{ height: foot }}><Fit w={w - edge * 2} h={foot} max={1.1}><p className="py-1 text-center font-typed text-base leading-tight text-cocoa">{photo.caption}</p></Fit></figcaption>
        </figure>
      );
      return (
        <>
          {photo.href ? <a href={photo.href} target="_blank" rel="noreferrer" className="block size-full">{body}</a> : body}
          <Held by={item.hold ?? 'tape'} />
        </>
      );
    }
    case 'badge': {
      const content = piece(item.of);
      return content && (
        <div className={`paper-grain size-full bg-linen p-1.5 ${shade}`}>
          <div className="size-full border border-brass outline outline-offset-2 outline-brass/60"><Fit w={w - 14} h={h - 14} max={1.3}><div className="px-2 py-1 text-center">{content}</div></Fit></div>
        </div>
      );
    }
    case 'tape': {
      const url = assetUrl('assets/folder/tape.webp');
      return url && <img src={url} alt="" draggable={false} className="size-full opacity-90 drop-shadow-[1px_1px_1px_rgb(12_12_0/0.25)]" />;
    }
    case 'stamp': {
      const text = readText(item.of);
      return text && (
        <div className="size-full border-[3px] border-current p-1 text-wine opacity-75">
          <div className="size-full border border-current"><Fit w={w - 16} h={h - 16} max={3}><p className="px-2 pt-1 text-center font-typed text-base leading-tight">{text}</p></Fit></div>
        </div>
      );
    }
    case 'logo': {
      const small = item.of?.startsWith('education') ? 'unj' : 'mandiri';
      const url = assetUrl(`assets/folder/${small}.webp`) ?? assetUrl(readText(item.of));
      return url && <img src={url} alt="" draggable={false} className="size-full object-contain drop-shadow-[1px_2px_2px_rgb(12_12_0/0.35)]" />;
    }
    case 'link': {
      const to = link(item.of);
      return to && (
        <a href={to.href} download={to.download || undefined} className={`flex size-full items-center justify-center bg-wine text-kraft hover:bg-cocoa ${shade}`}>
          <Fit w={w} h={h} max={1.2}>
            <span className="block px-4 py-2 text-center">
              <span className={`block font-typed leading-tight ${to.text ? 'text-sm' : 'text-lg'}`}>{to.label}</span>
              {to.text && <span className="block font-ui text-lg leading-snug font-medium whitespace-nowrap">{to.text}</span>}
            </span>
          </Fit>
        </a>
      );
    }
  }
}

/** One page of the binder: a sheet of paper with its items. x, y are the middle of an item. */
export function PagePaper({ page, set, side, children }: { page: Page; set: PageSet; side: 'left' | 'right'; children?: (item: Item) => ReactNode }) {
  const [W, H] = pageSize[set], u = W / 640;
  const inner = side === 'right' ? 'left' : 'right';
  return (
    <div className="paper-grain relative overflow-hidden font-serif text-lg font-medium text-cocoa" style={{ width: W, height: H, backgroundColor: tones[page.tone] }}>
      {page.lines && <div aria-hidden className="absolute inset-0 opacity-25" style={{ backgroundImage: page.lines === 'grid'
        ? 'linear-gradient(var(--color-brass) 1px, transparent 1px), linear-gradient(90deg, var(--color-brass) 1px, transparent 1px)'
        : 'linear-gradient(var(--color-brass) 1px, transparent 1px)', backgroundSize: '26px 26px' }} />}
      {/* the paper bends down into the rings */}
      <div aria-hidden className="absolute inset-y-0" style={{ [inner]: 0, width: 90 * u, background: `linear-gradient(to ${inner}, transparent, rgb(12 12 0 / 0.2))` }} />
      {holes.map((y) => <span key={y} aria-hidden className="absolute rounded-full bg-cocoa" style={{ [inner]: 14 * u - 5, top: y * H - 5.5, width: 11, height: 11 }} />)}
      {page.items.map((item) => {
        const w = item.w * W, h = item.h * H, content = children ? children(item) : drawItem(item, w, h);
        return content && (
          <div key={item.id} data-item={item.id} className="absolute" style={{ left: item.x * W - w / 2, top: item.y * H - h / 2, width: w, height: h, transform: `rotate(${item.rot}deg)` }}>{content}</div>
        );
      })}
    </div>
  );
}
