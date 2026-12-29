import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ComponentType, type MouseEvent, type ComponentProps, type PointerEvent, type RefObject } from 'react';
import type BinderType from '../binder/Binder';
import type LaptopType from '../laptop/Laptop';
import { layout } from '../content/layout';
import { objectIds, objects, type ObjectId, type Point } from '../content/objects';
import { ui } from '../content/portfolio';
import { assetUrl } from '../lib/assets';
import type { Sound } from '../scene/sound';
import type { View } from '../scene/view';
import { floorRect, objectSize } from './geometry';
import { objectAt, useAlphaMaps } from './hit';
import { PackedBox } from './PackedBox';
import { rotate } from './project';

// The binder loads when the folder is clicked for the first time, the laptop when the mouse gets there.
const loadBinder = () => import('../binder/Binder').then((module) => module.default);
const loadLaptop = () => import('../laptop/Laptop');

const barHeight = 48;
const finger = 44; // smallest comfortable tap target, in px
const clickable = objectIds.filter((id) => objects[id].clickable);
const paper = 'bg-linen text-cocoa shadow-[2px_3px_6px_rgb(12_12_0/0.45)]';

function hintSeen() {
  try { return localStorage.getItem('hint') === 'seen'; } catch { return false; }
}

/** The open box: objects that hold something rise, say what is inside and can be picked up. The glasses and the pen just lie there. */
export function OpenBox({ view, width, height, open, still, picked, onPick, onSound, region }: {
  view: View; width: number; height: number; open: boolean; still: boolean;
  picked?: ObjectId; onPick: (id?: ObjectId) => void; onSound: (name: Sound) => void; region: RefObject<HTMLDivElement | null>;
}) {
  const { screen, zoom: { x: zx, y: zy, zoom } } = view;
  const floor = floorRect(screen, width, height);
  const placements = layout[screen].objects;
  const alpha = useAlphaMaps();
  const [lifted, setLifted] = useState<ObjectId>();
  const [away, setAway] = useState<ObjectId>(); // stays set until a picked-up object is back in its place
  const [hint, setHint] = useState(false);
  const [Binder, setBinder] = useState<ComponentType<ComponentProps<typeof BinderType>>>();
  const [Laptop, setLaptop] = useState<ComponentType<ComponentProps<typeof LaptopType>>>();
  const buttons = useRef<Partial<Record<ObjectId, HTMLButtonElement | null>>>({});
  const closeUp = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => setHint(!hintSeen()), 900);
    return () => clearTimeout(timer);
  }, [open]);
  const closeHint = () => {
    setHint(false);
    try { localStorage.setItem('hint', 'seen'); } catch { /* private mode */ }
  };

  const before = useRef(picked);
  useEffect(() => {
    if (before.current === picked) return;
    const last = before.current;
    before.current = picked;
    if (!picked) {
      putDown.current = last;
      return;
    }
    closeUp.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onPick();
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [picked, onPick]);

  const putDown = useRef<ObjectId>(undefined);
  const isBack = () => {
    setAway(undefined);
    if (putDown.current) buttons.current[putDown.current]?.focus({ preventScroll: true });
    putDown.current = undefined;
  };

  const loading = useRef(false);
  const takeFolder = useCallback(() => setAway('folder'), []);
  const pick = async (id: ObjectId) => {
    if (loading.current) return;
    if (id === 'folder') {
      loading.current = true;
      const loaded = Binder ?? (await loadBinder().catch(() => undefined));
      loading.current = false;
      if (loaded) setBinder(() => loaded);
      else setAway(id);
    } else if (id === 'laptop') {
      loading.current = true;
      const loaded = Laptop ?? (await loadLaptop().catch(() => undefined))?.default;
      loading.current = false;
      if (loaded) setLaptop(() => loaded); // the laptop stays in the box; the camera goes to it
      else setAway(id);
    } else setAway(id); // the binder says itself when it has taken the folder's place
    setLifted(undefined);
    closeHint();
    onPick(id);
  };

  // --- which object is under the mouse or finger ---
  const at = (x: number, y: number) =>
    objectAt(rotate([(x - zx) / zoom - floor.x, (y - zy) / zoom - floor.y], -floor.rot), placements, floor, alpha);
  /** A finger is less exact than a mouse, so a near miss still counts. */
  const near = (x: number, y: number) => {
    const exact = at(x, y);
    if (exact) return exact;
    // Look a little further each time: the closest object wins, so a tap beside the pen does not open its neighbour.
    for (const reach of [4, 8, finger / 4, 16, finger / 2]) {
      const around = Array.from({ length: 12 }, (_, i) => at(x + reach * Math.cos((i * Math.PI) / 6), y + reach * Math.sin((i * Math.PI) / 6)));
      const found = around.find((id) => id && objects[id].clickable) ?? around.find((id) => id);
      if (found) return found;
    }
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const id = at(event.clientX, event.clientY);
    setLifted(id && objects[id].clickable ? id : undefined);
    if (id === 'laptop' && lifted !== id) loadLaptop().then((module) => module.prepare(view), () => {}); // the mouse is on its way: get ready
  };
  const onClick = (event: MouseEvent) => {
    const { pointerType } = event.nativeEvent as globalThis.PointerEvent;
    const own = (event.target as HTMLElement).closest<HTMLElement>('[data-open]')?.dataset.open as ObjectId | undefined;
    // detail 0 = Enter, Space or a screen reader: the focused button itself was pressed.
    const id = event.detail === 0 ? own : pointerType === 'mouse' ? at(event.clientX, event.clientY) : near(event.clientX, event.clientY) ?? own;
    if (id && objects[id].clickable) pick(id);
  };

  /** Where an object lies on the screen: its middle, size and rotation. */
  const onScreen = (id: ObjectId) => {
    const p = placements[id];
    const [w, h] = objectSize(id, p, floor.w * zoom);
    const [dx, dy] = rotate([(p.x / 100 - 0.5) * floor.w, (p.y / 100 - 0.5) * floor.h], floor.rot);
    return { x: zx + zoom * (floor.x + dx), y: zy + zoom * (floor.y + dy), w, h, rot: p.rot + floor.rot };
  };

  const tag = (id: ObjectId) => {
    const { x, y, w, h, rot } = onScreen(id);
    const half = (objects[id].hoverLabel ?? '').length * 5 + 16;
    const left = Math.min(Math.max(x, half), width - half);
    // On a big object the label lies on its lower edge, so it never hides a neighbour; under a small one it hangs below.
    if (h > 130) return { left, top: y + (h / 2) * Math.cos((rot * Math.PI) / 180) - Math.min(72, h * 0.2) };
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => rotate([(sx * w) / 2, (sy * h) / 2] as Point, rot));
    const bottom = y + Math.max(...corners.map((c) => c[1]));
    return { left, top: Math.min(bottom + 6, height - 40) };
  };

  const atLeastFinger = (value: number) => Math.max(value, finger / zoom);
  const targets = (
    <div className="absolute inset-0">
      {clickable.map((id) => {
        const p = placements[id];
        const [w, h] = objectSize(id, p, floor.w);
        return (
          <button key={id} ref={(button) => { buttons.current[id] = button; }} type="button" data-open={id} aria-label={objects[id].hoverLabel}
            className="absolute cursor-[inherit] rounded-sm focus-visible:shadow-[0_0_0_7px_var(--color-kraft)] focus-visible:outline-4 focus-visible:outline-offset-0 focus-visible:outline-wine"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: atLeastFinger(w), height: atLeastFinger(h), transform: `translate(-50%, -50%) rotate(${p.rot}deg)` }}
            onFocus={(event) => event.currentTarget.matches(':focus-visible') && setLifted(id)}
            onBlur={() => setLifted(undefined)} />
        );
      })}
    </div>
  );

  // --- a picked-up object, held in front of the box ---
  const held = picked && (() => {
    const from = onScreen(picked);
    const scale = Math.min((width * 0.84) / from.w, ((height - barHeight) * 0.74) / from.h);
    return { from, w: from.w * scale, h: from.h * scale, start: { x: from.x - width / 2, y: from.y - (height + barHeight) / 2, scale: 1 / scale, rotate: from.rot } };
  })();

  return (
    <>
      <div ref={region} tabIndex={-1} role="region" aria-label={ui.insideTheBox} inert={!open || !!picked}
        onPointerMove={onMove} onPointerLeave={() => setLifted(undefined)} onClick={onClick}
        className={`absolute inset-0 outline-none transition-opacity duration-500 starting:opacity-0 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'} ${lifted ? 'cursor-pointer' : 'cursor-default'}`}>
        <div className="origin-top-left" style={{ width, height, transform: `translate(${zx}px, ${zy}px) scale(${zoom})` }}>
          <PackedBox screen={screen} placements={placements} width={width} height={height} over={targets} handling={{ lifted, picked: away, still }} />
        </div>
        {open && lifted && !away && (
          <span key={lifted} aria-hidden className={`pointer-events-none absolute z-[11] -translate-x-1/2 px-3 pt-2 pb-1 font-typed text-base whitespace-nowrap transition-opacity duration-200 starting:opacity-0 ${paper}`} style={tag(lifted)}>
            {objects[lifted].hoverLabel}
          </span>
        )}
      </div>

      <AnimatePresence onExitComplete={isBack}>
        {picked === 'folder' && Binder && held && (
          <div key="folder" ref={closeUp} role="dialog" aria-label={objects.folder.hoverLabel} tabIndex={-1} className="absolute inset-0 z-10 outline-none">
            <Binder from={held.from} width={width} height={height} still={still} onClose={() => onPick()} onSound={onSound} onShown={takeFolder} />
          </div>
        )}
        {picked === 'laptop' && Laptop && held && (
          <div key="laptop" ref={closeUp} role="dialog" aria-label={objects.laptop.hoverLabel} tabIndex={-1} className="absolute inset-0 z-10 outline-none">
            <Laptop from={held.from} view={view} width={width} height={height} still={still} onClose={() => onPick()} />
          </div>
        )}
        {picked && !(picked === 'folder' && Binder) && !(picked === 'laptop' && Laptop) && held && (
          <div key={picked} ref={closeUp} role="dialog" aria-label={objects[picked].hoverLabel} tabIndex={-1} onClick={() => onPick()} className="absolute inset-0 z-10 cursor-pointer outline-none">
            <motion.div className="absolute inset-0 bg-ink/65" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />
            <motion.img src={assetUrl(objects[picked].image)} alt="" draggable={false}
              className="absolute max-w-none drop-shadow-[10px_16px_18px_rgb(12_12_0/0.5)]"
              style={{ width: held.w, height: held.h, left: (width - held.w) / 2, top: (height + barHeight - held.h) / 2 }}
              initial={still ? { opacity: 0 } : held.start}
              animate={still ? { opacity: 1 } : { x: 0, y: -14, scale: 1, rotate: 0 }}
              exit={still ? { opacity: 0 } : held.start}
              transition={still ? { duration: 0.2 } : { type: 'spring', stiffness: 150, damping: 20 }} />
            <motion.p className={`absolute bottom-5 left-1/2 -translate-x-1/2 px-4 pt-2.5 pb-1.5 font-typed text-lg whitespace-nowrap ${paper}`}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              {objects[picked].hoverLabel}
            </motion.p>
          </div>
        )}
      </AnimatePresence>

      {open && !picked && (
        <div role="status" className={`pointer-events-none absolute z-10 flex p-3 ${screen === 'desktop' ? 'top-0 left-0 w-56' : 'inset-x-0 bottom-0 justify-center'}`}>
          {hint && (
            <div className={`pointer-events-auto flex items-center gap-1 pl-4 font-typed text-base leading-snug transition-opacity duration-300 starting:opacity-0 ${paper}`}>
              <p className="pt-3 pb-2">{ui.hint}</p>
              <button type="button" aria-label={ui.closeHint} onClick={closeHint} className="grid size-11 shrink-0 cursor-pointer place-items-center"><X size={18} aria-hidden /></button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
