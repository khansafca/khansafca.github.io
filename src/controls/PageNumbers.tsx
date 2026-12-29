import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { ui } from '../content/portfolio';
import { GlassButton, spring } from './Glass';

type Item = number | 'back' | 'forward';
const jump = 5;

/** Up to eight pages all show; after that always seven places (first, last, the current page with its neighbours, and two gaps), so the row keeps its width. */
function range(page: number, total: number): Item[] {
  const row = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (total <= 8) return row(1, total);
  if (page <= 4) return [...row(1, 5), 'forward', total];
  if (page >= total - 3) return [1, 'back', ...row(total - 4, total)];
  return [1, 'back', page - 1, page, page + 1, 'forward', total];
}

/** A number that has left the row can no longer be clicked while it fades. */
function Place({ children }: { children: ReactNode }) {
  const here = useIsPresent();
  return (
    <motion.li layout="position" inert={!here} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
      transition={{ layout: spring.glide, scale: spring.glide, opacity: { duration: 0.16 } }}>
      {children}
    </motion.li>
  );
}

/** Page numbers with a wine-red marker that glides to the open page. After the Pagination of beui.dev. */
export function PageNumbers({ page, total, titleOf, onPage }: { page: number; total: number; titleOf: (page: number) => string; onPage: (page: number) => void }) {
  return (
    <ul aria-label={ui.pages} className="relative flex items-center">
      <AnimatePresence mode="popLayout" initial={false}>
        {range(page, total).map((item) => {
          if (typeof item !== 'number') {
            const back = item === 'back', Icon = back ? ChevronsLeft : ChevronsRight;
            const label = (back ? ui.pagesBack : ui.pagesForward).replace('{n}', String(jump));
            return (
              <Place key={item}>
                <GlassButton className="group" aria-label={label} title={label} onClick={() => onPage(Math.min(total, Math.max(1, page + (back ? -jump : jump))))}>
                  <span aria-hidden className="transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0">…</span>
                  <Icon size={18} aria-hidden className="absolute inset-0 m-auto opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100" />
                </GlassButton>
              </Place>
            );
          }
          const current = item === page;
          return (
            <Place key={item}>
              <span className="relative block">
                {current && <motion.span aria-hidden layoutId="current" transition={spring.glide} className="absolute inset-1 rounded-full bg-wine shadow-[inset_1px_1px_0_rgb(243_232_218/0.35)]" />}
                <GlassButton className="tabular-nums" aria-label={`${ui.page} ${item}: ${titleOf(item)}`} title={titleOf(item)} aria-current={current ? 'page' : undefined} onClick={() => onPage(item)}>{item}</GlassButton>
              </span>
            </Place>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
