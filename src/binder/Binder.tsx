import { Canvas } from '@react-three/fiber';
import { motion, usePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, GalleryHorizontal, X } from 'lucide-react';
import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { fitToCorners } from '../box/project';
import { objects } from '../content/objects';
import { inTheBox, profile, ui } from '../content/portfolio';
import { Glass, GlassButton, spring, Swap } from '../controls/Glass';
import { PageNumbers } from '../controls/PageNumbers';
import { assetUrl } from '../lib/assets';
import type { Sound } from '../scene/sound';
import { Contents, GoTo } from '../sections/pieces';
import { chapters, firstPages, pagesFor, titleOf } from './chapters';
import { Book, tabHeight, type Box } from './model';
import { PagePaper, pageSize, tones, type PageSet } from './PagePaper';
import { print } from './print';
import { Scene, type View } from './Scene';

type Step = 'coming' | 'closed' | 'opening' | 'open' | 'leaving';

function has3D() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}
class Guard extends Component<{ onError: () => void; children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.broken ? null : this.props.children; }
}

/** A CSS colour (also color-mix and variables) as #rrggbb for the 3D scene. */
function plainColor(css: string) {
  const el = document.createElement('i');
  el.style.color = css;
  document.body.append(el);
  const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;
  c.fillStyle = getComputedStyle(el).color;
  el.remove();
  c.fillRect(0, 0, 1, 1);
  return `#${[...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** What is printed on the front board. */
const CoverPrint = ({ w, h }: { w: number; h: number }) => {
  const url = assetUrl('assets/folder/cover.webp');
  return (
    <div className="relative overflow-hidden font-serif text-cocoa" style={{ width: w, height: h, backgroundImage: url && `url("${url}")`, backgroundSize: '107% 113%', backgroundPosition: '50% 92%' }}>
      <div className="paper-grain absolute inset-y-0 left-0 bg-wine" style={{ width: '10.5%', boxShadow: '1px 0 2px rgb(12 12 0 / 0.5)' }} />
      <div className="absolute inset-y-0 bg-[linear-gradient(90deg,rgb(12_12_0/0.25),transparent)]" style={{ left: '10.5%', width: '2.5%' }} />
      <p className="absolute text-center font-script leading-none text-ink" style={{ left: '14%', right: '4%', top: '16%', fontSize: w * 0.158 }}>{inTheBox.folder}</p>
      <div className="absolute bg-ink text-kraft shadow-[1px_2px_4px_rgb(12_12_0/0.5)]" style={{ left: '19%', bottom: '9%', width: '56%', padding: w * 0.008 }}>
        <p className="border border-brass text-center font-typed leading-snug" style={{ fontSize: w * 0.034, padding: `${w * 0.016}px ${w * 0.02}px ${w * 0.01}px` }}>{profile.nameLines.map((line) => <span key={line} className="block">{line}</span>)}</p>
      </div>
    </div>
  );
};

/** "Portfolio 2027": a ring binder that comes out of the box, opens, and is leafed through. */
export default function Binder({ from, width, height, still, onClose, onSound, onShown }: {
  from: Box; width: number; height: number; still: boolean; onClose: () => void; onSound: (name: Sound) => void; onShown: () => void;
}) {
  const [here, remove] = usePresence();
  const spread = width >= 1000 && width > height * 1.15;
  const set: PageSet = width < 600 || (!spread && height < 700) ? 'phone' : 'spread';
  // One page at a time leaves out the list inside the cover: that side is never seen.
  const pages = useMemo(() => pagesFor(set).filter((page) => spread || page.section !== 'contents'), [set, spread]);
  const [W, H] = pageSize[set];
  const starts = useMemo(() => firstPages(pages), [pages]);
  /** Page → how many sheets lie on the left when it is seen. */
  const atPage = useCallback((page: number) => (spread ? page >> 1 : page), [spread]);
  const count = spread ? Math.ceil((pages.length - 1) / 2) : pages.length;

  const [gl, setGl] = useState(has3D);
  const [step, setStep] = useState<Step>(gl ? 'coming' : 'open');
  const book = useMemo(() => {
    const made = new Book(W, H, count, spread, still || !gl, from, width, height);
    return step === 'open' || !gl ? made.skipToOpen() : made; // also when the window changes shape while reading
  }, [W, H, count, spread, still, gl]);
  const [at, setAt] = useState(0);
  const [rest, setRest] = useState(!gl);   // nothing moves: the pages are real HTML
  const [fan, setFan] = useState(false);
  const [drawn, setDrawn] = useState(!gl); // the 3D scene has taken over from the photo
  const [covered, setCovered] = useState(!gl);
  const [named, setNamed] = useState<number>();
  const [veil, setVeil] = useState(false); // reduced motion: a short fade instead of the cover opening
  const view = useRef<View>(undefined);
  const root = useRef<HTMLDivElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  const faces = useRef<(HTMLDivElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const coverPrint = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const tones3D = useMemo(() => {
    const colors = pages.map((page) => plainColor(tones[page.tone]));
    // one page at a time: the backs stay empty
    return spread ? colors : ['', ...colors.flatMap((color) => [color, plainColor('var(--color-linen)')])];
  }, [pages, spread]);

  const sound = useRef(onSound);
  sound.current = onSound;
  const state = useRef({ step, rest, printing: false });
  state.current.step = step;
  state.current.rest = rest;
  const wake = useCallback(() => { setRest(false); view.current?.wake(); }, []);

  useEffect(() => {
    book.onTurn = () => sound.current('paper');
    book.onBoard = () => sound.current('flap');
  }, [book]);
  useEffect(() => { book.resize(from, width, height); setAt(book.at); view.current?.wake(); }, [book, width, height]);

  // --- pages ---
  const tab = spread ? tabHeight : 0, clip = 46 * Math.max(0.72, W / 640);
  const tabWidth = (W - 40) / chapters.length;
  const shownFaces = step !== 'open' || (fan && gl) ? [] : spread ? [at * 2, at * 2 + 1] : [at];
  const current = shownFaces.length ? shownFaces.map((face) => pages[face]).filter(Boolean) : spread ? [pages[at * 2], pages[at * 2 + 1]].filter(Boolean) : [pages[at]];
  const title = [...new Set(current.map(titleOf))].join(' · ');
  const titleAt = (page: number) => [...new Set((spread ? pages.slice(page * 2 - 2, page * 2) : [pages[page - 1]]).map(titleOf))].join(' · ');
  const numbers = width >= 760; // phones have room for the title only

  /** Lays the HTML pages and the tab buttons exactly over the 3D binder. */
  const align = useCallback(() => {
    pages.forEach((_, face) => {
      const el = faces.current[face];
      if (!el) return;
      const side = spread && face % 2 === 0 ? 'left' : 'right';
      if ((spread ? face >> 1 : face) === book.at) el.style.transform = fitToCorners([W, H + tab], book.corners(side, tab));
    });
    if (!spread) return;
    chapters.forEach((_, i) => {
      const button = tabs.current[i], sheet = (starts[i] - 1) >> 1;
      if (!button || starts[i] < 0) return;
      const s = 22 + i * tabWidth, points = book.onSheet(Math.max(0, sheet), s, s + tabWidth - 5, 0, tab - 3);
      const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])], w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
      const wide = Math.max(w, 24), tallest = Math.max(h, 24);
      Object.assign(button.style, { left: `${Math.min(...xs) - (wide - w) / 2}px`, top: `${Math.min(...ys) - (tallest - h)}px`, width: `${wide}px`, height: `${tallest}px` });
    });
  }, [book, pages, spread, tab, W, H, starts, tabWidth]);
  useLayoutEffect(align, [align, at, rest, step, fan, width, height]);

  const onStep = useCallback((busy: boolean) => {
    const now = state.current;
    if (book.landed) return remove?.();
    align();
    if (dim.current) dim.current.style.opacity = String(Math.min(1, Math.max(0, book.fly.x * 1.1))); // the box darkens as the binder comes up
    setAt(book.at);
    if (busy) { if (now.rest) setRest(false); return; }
    setRest(true);
    if (now.step === 'coming') setStep('closed');
    if (now.step === 'opening' && book.cover.x === 1) setStep('open');
  }, [book, align, remove]);

  // --- printing the pages onto the sheets, one at a time and only while nothing moves ---
  useEffect(() => {
    if (!gl) return;
    let gone = false;
    const printed = new Set<number>();
    const sharp = Math.min(set === 'phone' ? 2.4 : 2, 2048 / (H + tab), Math.max(1.6, devicePixelRatio));
    const idle = () => new Promise<void>((done) => { const look = () => (gone || state.current.rest ? done() : setTimeout(look, 60)); setTimeout(look, 0); });
    (async () => {
      try {
        const front = await print(coverPrint.current!, book.coverW, book.coverH, Math.min(2048 / book.coverH, 2));
        while (!gone && !view.current) await new Promise((done) => setTimeout(done, 20));
        if (gone) return;
        view.current!.setCover(front);
      } catch (error) { console.warn('The cover could not be printed', error); }
      setCovered(true);
      const printFace = async (face: number) => {
        const el = faces.current[face]?.querySelector<HTMLElement>('[data-print]');
        if (!el) return;
        try {
          const picture = await print(el, W, H + tab, sharp);
          if (!gone) view.current?.setPage(spread ? face : face * 2 + 1, picture);
        } catch (error) { console.warn('A page could not be printed', error); }
      };
      while (!gone && printed.size < pages.length) {
        await idle();
        if (gone) return;
        // the pages closest to the open spread first
        const here = spread ? book.at * 2 + 1 : book.at;
        const next = pages.map((_, i) => i).filter((i) => !printed.has(i)).sort((a, b) => Math.abs(a - here) - Math.abs(b - here))[0];
        printed.add(next);
        await printFace(next);
      }
      if (!gone && root.current) root.current.dataset.printed = 'all';
    })();
    return () => { gone = true; };
  }, [book, gl]);

  // --- opening and closing ---
  const start = useCallback(() => { if (covered) onShown(); }, [covered, onShown]);
  useEffect(start, [start]);
  const open = () => {
    if (swallow.current) return; // it was turned, not clicked
    if (step !== 'closed' && step !== 'coming') return;
    if (still) { setVeil(true); setTimeout(() => setVeil(false), 180); }
    book.goal = 'open';
    setStep('opening');
    root.current?.parentElement?.focus({ preventScroll: true });
    wake();
  };
  useEffect(() => { if (step === 'closed') opener.current?.focus({ preventScroll: true }); }, [step]);
  useEffect(() => {
    if (here) return;
    setStep('leaving');
    if (still || !gl) { const timer = setTimeout(() => remove?.(), 220); return () => clearTimeout(timer); }
    setFan(false);
    book.goal = 'home';
    wake();
  }, [here]);

  // --- turning ---
  const turnTo = (to: number) => {
    const target = Math.min(book.last, Math.max(0, to));
    if (step !== 'open' || target === book.at) return;
    book.goTo(target);
    setAt(book.at);
    if (gl) wake();
  };
  const leaf = (to: number) => { if (fan) toggleFan(false); turnTo(to); };
  const toChapter = (i: number) => { if (starts[i] >= 0) { if (fan) toggleFan(false); turnTo(atPage(starts[i])); } };
  const toggleFan = (on = !fan) => {
    if (step !== 'open') return;
    setFan(on);
    if (!spread || !gl) return; // one page at a time: a strip of small pages instead
    book.fan.to = on ? 1 : 0;
    sound.current('paper');
    wake();
  };
  const keys = useRef<(event: KeyboardEvent) => void>(() => {});
  keys.current = (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (book.overflow && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) { event.preventDefault(); return slide(event.key === 'ArrowDown' ? 60 : -60); }
    const to = { ArrowRight: book.at + 1, PageDown: book.at + 1, ArrowLeft: book.at - 1, PageUp: book.at - 1, Home: 0, End: book.last }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (step === 'closed') { if (to > 0) open(); } else if (!fan || !spread) turnTo(to);
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => keys.current(event);
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  // --- mouse and finger ---
  const hold = useRef<{ x: number; y: number; way?: 1 | -1; edge: boolean; id: number; from: number; sliding?: boolean; lastY: number; started: boolean; last: number; time: number; speed: number }>(undefined);
  const swallow = useRef(false); // a drag is not a click

  // Turning the whole binder to look at it from the side.
  const spin = useRef<{ id: number; x: number; y: number; started: boolean }>(undefined);
  const onDown = (event: PointerEvent) => {
    swallow.current = false;
    if (event.button || !event.isPrimary) return;
    const el = event.target as HTMLElement, edge = el.closest<HTMLElement>('[data-turn]'), page = el.closest<HTMLElement>('[data-face]');
    const mouse = event.pointerType === 'mouse';
    // With a mouse the book can be taken anywhere except at the outer edge of a page; a finger on a page turns the page.
    if (gl && step !== 'leaving' && !edge && !el.closest('[data-keep], nav') && (!page || mouse)) {
      spin.current = { id: event.pointerId, x: event.clientX, y: event.clientY, started: false };
      return;
    }
    if (step !== 'open' || fan) return;
    if (!edge && (mouse || !page)) return;
    hold.current = { x: event.clientX, y: event.clientY, way: edge ? (Number(edge.dataset.turn) as 1 | -1) : undefined, edge: !!edge, id: event.pointerId, from: 0, lastY: event.clientY, started: false, last: event.clientX, time: event.timeStamp, speed: 0 };
  };
  const onMove = (event: PointerEvent) => {
    const s = spin.current;
    if (s && s.id === event.pointerId) {
      if (!s.started && Math.hypot(event.clientX - s.x, event.clientY - s.y) < 6) return;
      if (!s.started) { s.started = true; swallow.current = true; setNamed(undefined); root.current?.setPointerCapture(event.pointerId); }
      book.look((event.clientX - s.x) * 0.22, (event.clientY - s.y) * 0.18);
      s.x = event.clientX; s.y = event.clientY;
      return view.current?.wake();
    }
    const h = hold.current;
    if (!h || h.id !== event.pointerId) return;
    const dx = event.clientX - h.x, dy = event.clientY - h.y;
    if (!h.started) {
      if (book.overflow && !h.edge && (h.sliding || (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)))) {
        slide(h.lastY - event.clientY);
        h.lastY = event.clientY;
        h.sliding = true;
        swallow.current = true;
        return;
      }
      if (Math.abs(dx) < 8 || (!h.edge && Math.abs(dx) < Math.abs(dy) * 1.3)) return;
      const way = dx < 0 ? 1 : -1, [x, y] = book.unproject([h.x, h.y]);
      swallow.current = true;
      h.way = way;
      h.from = x;
      if (still) { hold.current = undefined; return turnTo(book.at + way); }
      if (!book.startDrag(way, spread || way > 0 ? x : W, y)) { hold.current = undefined; return; }
      h.started = true;
      root.current?.setPointerCapture(event.pointerId);
      wake();
    }
    const time = Math.max(1, event.timeStamp - h.time);
    h.speed = h.speed * 0.6 + ((event.clientX - h.last) / time) * 0.4;
    h.last = event.clientX; h.time = event.timeStamp;
    // One page at a time, the finger has only half the way: the page runs ahead of it. Going back, the page comes in from outside the screen.
    const [x] = book.unproject([event.clientX, event.clientY]);
    if (spread) book.drag(x);
    else if (h.way! > 0) book.drag(h.from - (h.from - x) * 1.9);
    else book.drag(-W + (Math.max(0, dx) / width) * W * 2.1);
    view.current?.wake();
  };
  const slide = (by: number) => {
    if (step !== 'open' || fan || !book.overflow) return;
    book.slide(by);
    align();
    view.current?.wake();
  };
  const onUp = (event: PointerEvent) => {
    spin.current = undefined;
    setTimeout(() => { swallow.current = false; }, 60); // after a finger there is no click to swallow
    const h = hold.current;
    hold.current = undefined;
    if (!h?.started) return;
    const flick = event.pointerType !== 'mouse' && Math.abs(h.speed) > 0.35 ? -Math.sign(h.speed) : 0;
    book.drop(event.type === 'pointercancel' ? -h.way! : flick);
    setAt(book.at);
    view.current?.wake();
  };
  const onClick = (event: React.MouseEvent) => {
    if (swallow.current) { swallow.current = false; return; }
    const el = event.target as HTMLElement;
    if (el.closest('button, a, [data-keep]')) return;
    const edge = el.closest<HTMLElement>('[data-turn]');
    if (edge) return turnTo(book.at + Number(edge.dataset.turn));
    if (el.closest('[data-face]')) return;
    const hit = view.current?.pick(event.clientX, event.clientY);
    if (step === 'closed' || step === 'coming') return hit ? open() : onClose();
    if (step !== 'open') return;
    if (!hit) return onClose();
    if (fan && hit.kind === 'page') { toggleFan(false); turnTo(hit.side === 'front' ? hit.sheet : hit.sheet + 1); }
  };

  const listed = useMemo(() => chapters.map(({ id, number, title }) => ({ id, number, title })), []);
  const go = useCallback((id: string) => toChapterRef.current(chapters.findIndex((chapter) => chapter.id === id)), []);
  const toChapterRef = useRef(toChapter);
  toChapterRef.current = toChapter;

  const curl = (way: 1 | -1) => (way > 0 ? at < book.last : at > 0) && (
    <div data-turn={way} data-screen-only className={`group absolute bottom-0 z-10 w-[9%] cursor-grab touch-none ${way > 0 ? 'right-0' : 'left-0'}`} style={{ top: tab }}>
      {(['top', 'bottom'] as const).map((end) => (
        <span key={end} className={`absolute size-24 ${end === 'top' ? 'top-0' : 'bottom-0'} ${way > 0 ? 'right-0' : 'left-0'}`}>
          <span className="absolute size-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100" style={{ [end]: 0, [way > 0 ? 'right' : 'left']: 0,
            background: `linear-gradient(to ${end} ${way > 0 ? 'right' : 'left'}, transparent 44%, rgb(12 12 0 / 0.28) 47%, var(--color-linen) 52%, var(--color-kraft) 70%)` }} />
        </span>
      ))}
    </div>
  );
  const phoneTabs = !spread && step === 'open';

  return (
    <motion.div ref={root} data-binder={step} data-rest={rest || undefined} data-at={at} className="absolute inset-0 touch-pinch-zoom overflow-hidden select-none"
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onClick={onClick} onWheel={(event) => slide(event.deltaY)} onMouseDown={(event) => { if (spin.current && event.detail < 2) event.preventDefault(); /* a double click still selects text */ }} onDragStart={(event) => event.preventDefault()}
      initial={still && { opacity: 0 }} animate={{ opacity: (still || !gl) && !here ? 0 : 1 }} transition={{ duration: 0.2 }}>
      <div ref={dim} className="absolute inset-0 bg-ink/75" style={{ opacity: gl && !still ? 0 : 1 }} />

      {/* the photo from the box holds the place until the 3D binder is drawn */}
      {!drawn && !still && covered && (
        <img src={assetUrl(objects.folder.image)} alt="" draggable={false} className="absolute max-w-none" style={{ width: from.w, height: from.h, left: from.x - from.w / 2, top: from.y - from.h / 2, rotate: `${from.rot}deg` }} />
      )}
      {gl && (
        <Guard onError={() => { setGl(false); setStep('open'); setRest(true); setDrawn(true); setCovered(true); }}>
          <motion.div className="absolute inset-0" animate={{ opacity: veil ? 0 : 1 }} transition={{ duration: 0.18 }}>
            <Canvas aria-hidden flat dpr={[1, 2]} frameloop="demand" shadows="percentage" gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: covered ? 1 : 0 }}
              onCreated={({ gl: renderer }) => renderer.domElement.addEventListener('webglcontextlost', () => { if (root.current?.isConnected) { setGl(false); setStep('open'); setRest(true); } })}>
              <Scene book={book} tones={tones3D} onView={(v) => { view.current = v; }} onStep={onStep} onFirst={() => setDrawn(true)} />
            </Canvas>
          </motion.div>
        </Guard>
      )}

      {/* the printing plate of the cover, never seen itself */}
      {gl && <div aria-hidden inert className="pointer-events-none invisible absolute top-0 left-0"><div ref={coverPrint}><CoverPrint w={book.coverW} h={book.coverH} /></div></div>}

      {/* the pages as HTML: seen, selectable and clickable while the binder lies still */}
      <Contents value={listed}>
        <GoTo value={go}>
          {pages.map((page, face) => {
            const side = spread && face % 2 === 0 ? 'left' : 'right', shown = shownFaces.includes(face) && rest && !(fan && !spread);
            const own = chapters.map((chapter, i) => ({ ...chapter, i })).filter(({ i }) => starts[i] > 0 && (starts[i] - 1) >> 1 === (face - 1) >> 1); // a tab shows on both sides of its sheet
            return (
              <div key={page.id} ref={(el) => { faces.current[face] = el; }} data-face={face} role="group" aria-label={titleOf(page)} inert={!shown}
                className="absolute top-0 left-0 origin-top-left cursor-grab touch-pinch-zoom select-text active:cursor-grabbing"
                style={{ width: W, height: H + tab, visibility: shown ? 'visible' : 'hidden', opacity: shown ? 1 : 0, transition: still ? 'opacity 0.25s, visibility 0.25s' : undefined,
                  clipPath: gl ? `inset(0 ${side === 'left' ? clip : 0}px 0 ${side === 'right' ? clip : 0}px)` : undefined }}>
                <div data-print style={{ width: W, height: H + tab, paddingTop: tab, position: 'relative' }}>
                  {spread && own.map((chapter) => {
                    const s = 22 + chapter.i * tabWidth;
                    return <span key={chapter.id} aria-hidden className={`absolute flex items-start justify-center pt-2 font-typed text-lg leading-none ${chapter.tab}`} style={{ top: 3, height: tab, width: tabWidth - 5, left: side === 'right' ? s : W - s - tabWidth + 5 }}>{chapter.number}</span>;
                  })}
                  <PagePaper page={page} set={set} side={side} />
                </div>
                {side === 'right' ? curl(1) : curl(-1)}
              </div>
            );
          })}
        </GoTo>
      </Contents>

      {(step === 'closed' || step === 'coming') && (
        <button ref={opener} type="button" onClick={open} className="absolute left-1/2 -translate-x-1/2 cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-kraft" aria-label={ui.openBinder}
          style={{ top: 72, bottom: 70, width: Math.min(width * 0.9, (height - 142) * 0.78) }} />
      )}

      {gl && step === 'closed' && <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 bg-linen px-4 pt-2.5 pb-1.5 font-typed text-base whitespace-nowrap text-cocoa shadow-[2px_3px_6px_rgb(12_12_0/0.45)]">{ui.binderHint}</p>}

      {/* the numbered tabs */}
      {spread && step === 'open' && (
        <nav aria-label={inTheBox.folder}>
          {chapters.map((chapter, i) => (
            <button key={chapter.id} ref={(el) => { tabs.current[i] = el; }} type="button" aria-label={`${chapter.number} ${chapter.title}`} aria-current={current.some((page) => page.section === chapter.id) || undefined}
              onClick={() => toChapter(i)} onPointerEnter={(event) => event.pointerType === 'mouse' && setNamed(i)} onPointerLeave={() => setNamed(undefined)}
              onFocus={(event) => event.currentTarget.matches(':focus-visible') && setNamed(i)} onBlur={() => setNamed(undefined)}
              className="absolute z-10 cursor-pointer hover:bg-kraft/20 focus-visible:outline-kraft">
              {!gl && <span aria-hidden className={`flex size-full items-center justify-center font-typed ${chapter.tab}`}>{chapter.number}</span>}
              {named === i && rest && <span aria-hidden className="pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 bg-linen px-2.5 pt-1.5 pb-0.5 font-typed text-sm whitespace-nowrap text-cocoa shadow-[2px_3px_6px_rgb(12_12_0/0.45)]">{chapter.title}</span>}
            </button>
          ))}
        </nav>
      )}
      {phoneTabs && (
        <nav aria-label={inTheBox.folder} data-keep className="absolute inset-x-0 flex justify-center" style={{ top: 52 }}>
          {chapters.map((chapter, i) => {
            const active = current[0]?.section === chapter.id;
            return <button key={chapter.id} type="button" aria-label={`${chapter.number} ${chapter.title}`} aria-current={active || undefined} onClick={() => toChapter(i)}
              className={`mx-px flex h-11 max-w-16 flex-1 cursor-pointer items-center justify-center pt-1 font-typed text-base focus-visible:-outline-offset-4 focus-visible:outline-current ${chapter.tab} ${active ? '' : 'translate-y-1.5'}`}>{chapter.number}</button>;
          })}
        </nav>
      )}

      {/* phones: the fan is a strip of small pages */}
      {fan && !spread && step === 'open' && <Strip key="strip" pages={pages} set={set} at={at} width={width} height={height} listed={listed} onPick={(i) => { setFan(false); turnTo(i); }} />}

      {step === 'open' && (
        <div data-keep className="absolute inset-x-0 bottom-2 z-20 flex justify-center">
          <Glass className="max-w-full text-base">
            <GlassButton className="" aria-label={ui.previousPage} title={ui.previousPage} disabled={at === 0} onClick={() => leaf(book.at - 1)}><ArrowLeft size={20} aria-hidden /></GlassButton>
            {numbers && <PageNumbers page={at + 1} total={book.last + 1} titleOf={titleAt} onPage={(page) => leaf(page - 1)} />}
            {!numbers && <PageTitle title={title} at={at} />}
            <GlassButton className="" aria-label={ui.nextPage} title={ui.nextPage} disabled={at === book.last} onClick={() => leaf(book.at + 1)}><ArrowRight size={20} aria-hidden /></GlassButton>
            {numbers && <PageTitle title={title} at={at} wide />}
            {(gl || !spread) && <GlassButton className="px-4 max-sm:px-3" filled={fan} aria-pressed={fan} onClick={() => toggleFan()}><Swap name={fan ? 'book' : 'fan'}>{fan ? <BookOpen size={20} aria-hidden /> : <GalleryHorizontal size={20} aria-hidden />}</Swap>{ui.fan}</GlassButton>}
            <GlassButton className="" aria-label={ui.closeBinder} title={ui.closeBinder} onClick={onClose}><X size={20} aria-hidden /></GlassButton>
          </Glass>
        </div>
      )}
    </motion.div>
  );
}

/** The name of the open page; a new name comes in from the side the page came from. */
function PageTitle({ title, at, wide }: { title: string; at: number; wide?: boolean }) {
  const [last, setLast] = useState({ at, way: 1 });
  if (last.at !== at) setLast({ at, way: at > last.at ? 1 : -1 });
  return (
    <p role="status" className={`overflow-hidden text-center font-typed text-sm leading-tight ${wide ? 'w-72 border-x border-kraft/25 px-3 py-1' : 'w-32'}`}>
      <motion.span key={title} className="block pt-1" initial={{ opacity: 0, x: 18 * last.way }} animate={{ opacity: 1, x: 0 }} transition={spring.swap}>{title}</motion.span>
    </p>
  );
}

function Strip({ pages, set, at, width, height, listed, onPick }: { pages: ReturnType<typeof pagesFor>; set: PageSet; at: number; width: number; height: number; listed: { id: string; number: string; title: string }[]; onPick: (i: number) => void }) {
  const [W, H] = pageSize[set], small = Math.min((width * 0.56) / W, ((height - 230) / H) * 0.8);
  const here = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => { here.current?.scrollIntoView({ inline: 'center', block: 'nearest' }); here.current?.focus({ preventScroll: true }); }, []);
  return (
    <div data-keep className="absolute inset-x-0 z-10 flex touch-pan-x items-center gap-4 overflow-x-auto bg-ink/85 px-[22%]" style={{ top: 102, bottom: 60, scrollSnapType: 'x proximity' }}>
      <Contents value={listed}>
        {pages.map((page, i) => (
          <button key={page.id} ref={i === at ? here : undefined} type="button" aria-label={titleOf(page)} aria-current={i === at || undefined} onClick={() => onPick(i)}
            className="relative shrink-0 cursor-pointer text-left shadow-[2px_4px_10px_rgb(12_12_0/0.5)] aria-[current]:outline-3 aria-[current]:outline-offset-3 aria-[current]:outline-brass focus-visible:outline-4 focus-visible:outline-kraft" style={{ width: W * small, height: H * small, scrollSnapAlign: 'center' }}>
            <span aria-hidden inert className="pointer-events-none absolute top-0 left-0 block origin-top-left" style={{ scale: small } as CSSProperties}><PagePaper page={page} set={set} side="right" /></span>
          </button>
        ))}
      </Contents>
    </div>
  );
}
