import type { CSSProperties, ReactNode } from 'react';
import { assetUrl } from '../lib/assets';

// Small paper pieces shared by every section. A section adapts to the width of the paper it lies on
// (container queries: @xl, @3xl), so the same one fits the folder, a phone and, later, the other objects.

export const paperLink = 'text-wine underline decoration-1 underline-offset-4 hover:text-cocoa';

/** Black typewriter strip, like the company names on the old folder pages. */
export function Tag({ children, turn = 0, className = '' }: { children: ReactNode; turn?: number; className?: string }) {
  return (
    <span className={`inline-block ${className}`} style={{ rotate: `${turn}deg` }}>
      <span className="bg-ink box-decoration-clone px-2 pt-1 pb-0.5 font-typed leading-[1.75] text-kraft">{children}</span>
    </span>
  );
}

export const Script = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <h2 className={`font-script text-6xl leading-[0.95] text-ink @xl:text-7xl @3xl:text-8xl ${className}`}>{children}</h2>
);

export const Typed = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <p className={`font-typed text-base leading-snug text-walnut ${className}`}>{children}</p>
);

/** A printed photo with a paper border, held by tape or a clip. Shows nothing while the file is missing. */
export function Photo({ src, caption, turn = 0, hold = 'tape', className = '', position, ratio = '4 / 5' }: {
  src: string; caption: string; turn?: number; hold?: 'tape' | 'clip'; className?: string; position?: string; ratio?: string;
}) {
  const url = assetUrl(src);
  if (!url) return null;
  return (
    <figure className={`relative ${className}`} style={{ rotate: `${turn}deg` }}>
      <div className="bg-kraft p-2.5 shadow-[2px_4px_9px_rgb(12_12_0/0.38)]">
        <img src={url} alt={caption} draggable={false} className="w-full object-cover" style={{ aspectRatio: ratio, objectPosition: position }} />
      </div>
      <Held by={hold} />
    </figure>
  );
}

export function Held({ by, style }: { by: 'tape' | 'clip'; style?: CSSProperties }) {
  const url = assetUrl(`assets/folder/${by}.webp`);
  if (!url) return null;
  return by === 'tape'
    ? <img src={url} alt="" draggable={false} className="pointer-events-none absolute -top-4 left-1/2 w-28 max-w-none -translate-x-1/2 -rotate-3 opacity-85 drop-shadow-[1px_1px_1px_rgb(12_12_0/0.25)]" style={style} />
    : <img src={url} alt="" draggable={false} className="pointer-events-none absolute -top-10 left-[62%] w-14 max-w-none rotate-2 drop-shadow-[2px_3px_3px_rgb(12_12_0/0.4)]" style={style} />;
}

/** A loose piece of paper on the page. */
export function Slip({ children, turn = 0, tone = 'bg-kraft', className = '' }: { children: ReactNode; turn?: number; tone?: string; className?: string }) {
  return (
    <div className={`paper-grain relative p-5 shadow-[2px_4px_8px_rgb(12_12_0/0.3)] ${tone} ${className}`} style={{ rotate: `${turn}deg` }}>
      {children}
    </div>
  );
}
