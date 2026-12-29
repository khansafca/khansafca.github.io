import { useLayoutEffect, useRef, type ReactNode } from 'react';

/** Makes its content as large as fits in w × h (never larger than `max`), so nothing is ever cut off. */
export function Fit({ w, h, max = 1, children, className = '' }: { w: number; h: number; max?: number; children: ReactNode; className?: string }) {
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const fit = () => {
      const el = inner.current;
      if (!el) return;
      let low = 0.3, high = max;
      const fits = (scale: number) => {
        el.style.width = `${w / scale}px`;
        return el.offsetHeight * scale <= h + 0.5 && el.scrollWidth <= w / scale + 1;
      };
      if (fits(high)) low = high;
      else for (let i = 0; i < 9; i++) { const middle = (low + high) / 2; if (fits(middle)) low = middle; else high = middle; }
      el.style.width = `${w / low}px`;
      el.style.transform = `translateY(-50%) scale(${low})`;
    };
    fit();
    let gone = false;
    document.fonts.ready.then(() => !gone && fit());
    return () => { gone = true; };
  });
  return (
    <div className={`relative ${className}`} style={{ width: w, height: h }}>
      <div ref={inner} className="@container absolute top-1/2 left-0 origin-left">{children}</div>
    </div>
  );
}
