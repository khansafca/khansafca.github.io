import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Ambience } from '../ambience/Ambience';
import { floorRect, objectSize } from '../box/geometry';
import { objectAt, useAlphaMaps } from '../box/hit';
import { PackedBox } from '../box/PackedBox';
import { rotate } from '../box/project';
import { layout, type Layout, type Placement } from '../content/layout';
import { objectIds, objects, type ObjectId, type Point } from '../content/objects';
import { ui } from '../content/portfolio';
import { screenPx, screens, type Screen } from '../content/scene';
import { PagesEditor } from './PagesEditor';

const references = import.meta.glob<string>('/docs/reference/*.png', { query: '?url', import: 'default', eager: true });

/** The box floor inside the draft picture (px of 1448 × 1086). Other references are fitted to the whole preview. */
const draftFloor = { x: 172, y: 148, w: 1078, h: 844, iw: 1448, ih: 1086 };

function findReference(screen: Screen) {
  for (const name of [screen, `layout-${screen}`, screen === 'desktop' ? 'desktop-draft' : 'portrait-draft']) {
    const url = references[`/docs/reference/${name}.png`];
    if (url) return { name: `${name}.png`, url, draft: name === 'desktop-draft' };
  }
}

export const round = (value: number) => Math.round(value * 10) / 10;
export const button = 'min-h-9 border border-walnut px-3 py-1 hover:bg-linen disabled:opacity-40 aria-pressed:bg-wine aria-pressed:text-kraft';

export function LayoutEditor({ active, choose }: { active: boolean; choose: ReactNode }) {
  const [saved, setSaved] = useState<Layout>(layout);
  const [draft, setDraft] = useState<Layout>(layout);
  const [screen, setScreen] = useState<Screen>('desktop');
  const [selected, setSelected] = useState<ObjectId | null>(null);
  const [showReference, setShowReference] = useState(false);
  const [showAreas, setShowAreas] = useState(false);
  const [showLight, setShowLight] = useState(true);
  const [status, setStatus] = useState('');
  const [room, setRoom] = useState<[number, number]>([800, 600]);
  const roomRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const alpha = useAlphaMaps();

  const [width, height] = screenPx[screen];
  const zoom = Math.min(room[0] / width, room[1] / height, 1);
  const floor = floorRect(screen, width, height);
  const placements = draft[screen].objects;
  const reference = findReference(screen);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setRoom([entry.contentRect.width, entry.contentRect.height]));
    observer.observe(roomRef.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  const change = useCallback((id: ObjectId, update: (p: Placement) => Partial<Placement>) => {
    setStatus('');
    setDraft((all) => {
      const p = all[screen].objects[id];
      return { ...all, [screen]: { ...all[screen], objects: { ...all[screen].objects, [id]: { ...p, ...update(p) } } } };
    });
  }, [screen]);

  /** Mouse position measured from the middle of the box floor, along the floor's own sides. */
  const toFloor = (event: { clientX: number; clientY: number }): Point => {
    const box = stageRef.current!.getBoundingClientRect();
    return rotate([(event.clientX - box.left) / zoom - floor.x, (event.clientY - box.top) / zoom - floor.y], -floor.rot);
  };
  const centre = (p: Placement): Point => [(p.x / 100 - 0.5) * floor.w, (p.y / 100 - 0.5) * floor.h];

  const hit = (point: Point) => objectAt(point, placements, floor, alpha);

  const track = (event: ReactPointerEvent, move: (point: Point) => void) => {
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    const onMove = (e: Event) => move(toFloor(e as PointerEvent));
    const stop = () => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', stop);
      target.removeEventListener('pointercancel', stop);
    };
    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', stop);
    target.addEventListener('pointercancel', stop);
  };

  const startMove = (event: ReactPointerEvent) => {
    const start = toFloor(event);
    const id = hit(start);
    setSelected(id ?? null);
    if (!id) return;
    const from = placements[id];
    track(event, ([x, y]) => change(id, () => ({
      x: round(from.x + ((x - start[0]) / floor.w) * 100),
      y: round(from.y + ((y - start[1]) / floor.h) * 100),
    })));
  };

  const startHandle = (event: ReactPointerEvent, kind: 'resize' | 'rotate') => {
    event.stopPropagation();
    if (!selected) return;
    const id = selected, from = placements[id], [cx, cy] = centre(from), [sx, sy] = toFloor(event);
    const angle = (x: number, y: number) => (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
    track(event, ([x, y]) => change(id, () => {
      if (kind === 'resize') return { w: round(Math.max(2, (from.w * Math.hypot(x - cx, y - cy)) / Math.hypot(sx - cx, sy - cy))) };
      const turned = from.rot + angle(x, y) - angle(sx, sy);
      return { rot: round(((((turned + 180) % 360) + 360) % 360) - 180) };
    }));
  };

  /** Swap with the next object up or down, then number the stack 1 to 10. */
  const restack = (id: ObjectId, step: 1 | -1) => {
    setStatus('');
    setDraft((all) => {
      const items = all[screen].objects;
      const order = [...objectIds].sort((a, b) => items[a].z - items[b].z);
      const from = order.indexOf(id), to = from + step;
      if (to < 0 || to >= order.length) return all;
      [order[from], order[to]] = [order[to], order[from]];
      const next = { ...items };
      order.forEach((key, index) => { next[key] = { ...items[key], z: index + 1 }; });
      return { ...all, [screen]: { ...all[screen], objects: next } };
    });
  };

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === 'Escape') return setSelected(null);
      const step = ({ ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] } as Record<string, Point>)[event.key];
      if (!step || !selected) return;
      event.preventDefault();
      change(selected, (p) => ({ x: round(p.x + step[0]), y: round(p.y + step[1]) }));
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [selected, change, active]);

  const save = async () => {
    setStatus('Saving…');
    try {
      const response = await fetch('/__save-layout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(draft) });
      if (!response.ok) throw new Error(await response.text());
      setSaved(draft);
      setStatus('Saved to src/content/layout.ts');
    } catch (error) {
      setStatus(`Not saved: ${error instanceof Error ? error.message : 'unknown error'}`);
    }
  };

  const p = selected && placements[selected];
  const [sw, sh] = selected && p ? objectSize(selected, p, floor.w) : [0, 0];
  const handle = { width: 16 / zoom, height: 16 / zoom, borderWidth: 2 / zoom };

  const selection: ReactNode = selected && p && (
    <div className="pointer-events-none absolute z-50" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
      <div className="absolute border-dashed border-wine" style={{ width: sw, height: sh, left: -sw / 2, top: -sh / 2, borderWidth: 2 / zoom, transform: `rotate(${p.rot}deg)` }}>
        <div data-handle="rotate" title="Drag to rotate" onPointerDown={(e) => startHandle(e, 'rotate')}
          className="pointer-events-auto absolute left-1/2 -translate-x-1/2 cursor-grab touch-none rounded-full border-wine bg-kraft" style={{ ...handle, top: 8 / zoom }} />
        <div data-handle="resize" title="Drag to resize" onPointerDown={(e) => startHandle(e, 'resize')}
          className="pointer-events-auto absolute cursor-nwse-resize touch-none border-wine bg-kraft" style={{ ...handle, right: -8 / zoom, bottom: -8 / zoom }} />
      </div>
    </div>
  );

  const f = draftFloor;
  const under: ReactNode = showReference && reference && (reference.draft ? (
    <img src={reference.url} alt="" draggable={false} className="absolute max-w-none opacity-70"
      style={{ width: `${(f.iw / f.w) * 100}%`, height: `${(f.ih / f.h) * 100}%`, left: `${(-f.x / f.w) * 100}%`, top: `${(-f.y / f.h) * 100}%` }} />
  ) : (
    <img src={reference.url} alt="" draggable={false} className="absolute max-w-none object-cover opacity-70"
      style={{ width, height, left: floor.w / 2 - floor.x, top: floor.h / 2 - floor.y, transformOrigin: `${floor.x}px ${floor.y}px`, transform: `rotate(${-floor.rot}deg)` }} />
  ));

  return (
    <div className={`${active ? 'flex' : 'hidden'} h-dvh bg-kraft font-ui text-sm font-normal text-cocoa`}>
      <aside className="flex w-72 shrink-0 flex-col gap-4 overflow-y-auto border-r border-brass p-4">
        <h1 className="font-typed text-lg">Layout editor</h1>
        {choose}
        <div className="flex" role="group" aria-label="Screen size">
          {screens.map((name) => <button key={name} type="button" className={button} aria-pressed={screen === name} onClick={() => setScreen(name)}>{name}</button>)}
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={showReference && !!reference} disabled={!reference} onChange={(e) => setShowReference(e.target.checked)} />
          {reference ? `Show ${reference.name}` : `No reference yet: add docs/reference/${screen}.png`}
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={showAreas} onChange={(e) => setShowAreas(e.target.checked)} /> Show text areas
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={showLight} onChange={(e) => setShowLight(e.target.checked)} /> {ui.ambientLight}
        </label>
        <div className="flex flex-col border border-brass" role="group" aria-label="Objects, top first">
          {[...objectIds].sort((a, b) => placements[b].z - placements[a].z).map((id) => (
            <button key={id} type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}
              className="px-2 py-1 text-left hover:bg-linen aria-pressed:bg-wine aria-pressed:text-kraft">{objects[id].label}</button>
          ))}
        </div>
        {selected && p && (
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <button type="button" className={button} onClick={() => restack(selected, 1)}>Forward</button>
              <button type="button" className={button} onClick={() => restack(selected, -1)}>Backward</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {([['x', 'Left–right %'], ['y', 'Up–down %'], ['w', 'Width %'], ['rot', 'Rotation °']] as const).map(([key, name]) => (
                <label key={key}>{name}
                  <input type="number" step={0.5} value={p[key]} className="w-full border border-walnut px-1 py-0.5"
                    onChange={(e) => { const value = e.target.valueAsNumber; if (Number.isFinite(value) && (key !== 'w' || value > 0)) change(selected, () => ({ [key]: value })); }} />
                </label>
              ))}
            </div>
          </div>
        )}
        <div className="mt-auto flex flex-col gap-2">
          <div className="flex gap-2">
            <button type="button" className={button} onClick={save} disabled={!dirty}>Save</button>
            <button type="button" className={button} disabled={!dirty} onClick={() => { setDraft(saved); setStatus('Back to the last saved layout'); }}>Reset</button>
          </div>
          <p role="status">{status || (dirty ? 'Unsaved changes' : 'No changes')}</p>
        </div>
      </aside>
      <div className="min-w-0 flex-1 p-4">
        <div ref={roomRef} className="size-full overflow-hidden">
          <div ref={stageRef} data-stage onPointerDown={startMove} className="cursor-move touch-none select-none"
            style={{ width, height, transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
            <PackedBox screen={screen} placements={placements} width={width} height={height} showAreas={showAreas} fade={showReference && !!reference} under={under} over={selection}
              light={showLight && <Ambience key={screen} box="open" screen={screen} width={width} height={height} still={matchMedia('(prefers-reduced-motion: reduce)').matches} sharpness={devicePixelRatio} />} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** The /#edit page: arrange the objects in the box, or the pages of the binder. Both keep their unsaved changes. */
export function Editor() {
  const [what, setWhat] = useState<'box' | 'pages'>('box');
  const choose = (
    <div className="flex" role="group" aria-label="What to edit">
      {(['box', 'pages'] as const).map((name) => <button key={name} type="button" className={button} aria-pressed={what === name} onClick={() => setWhat(name)}>{name === 'box' ? 'Box' : 'Binder pages'}</button>)}
    </div>
  );
  return (
    <>
      <LayoutEditor active={what === 'box'} choose={choose} />
      <PagesEditor active={what === 'pages'} choose={choose} />
    </>
  );
}
