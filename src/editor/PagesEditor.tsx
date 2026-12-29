import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { chapters, titleOf } from '../binder/chapters';
import { drawItem, PagePaper, pageSize, type PageSet } from '../binder/PagePaper';
import { rotate } from '../box/project';
import { folderPages, type Item } from '../content/folder-pages';
import type { Point } from '../content/objects';
import { Contents } from '../sections/pieces';
import { button } from './Editor';

const fine = (value: number) => Math.round(value * 1000) / 1000;
const steps = { x: 0.005, y: 0.005, w: 0.01, h: 0.01, rot: 0.5 };
const names = { x: 'Left–right', y: 'Up–down', w: 'Width', h: 'Height', rot: 'Rotation °' };

/** Arrange the pages of the binder: drag, turn, resize and restack their items. The words stay in portfolio.ts. */
export function PagesEditor({ active, choose }: { active: boolean; choose: ReactNode }) {
  const [saved, setSaved] = useState(folderPages);
  const [draft, setDraft] = useState(folderPages);
  const [set, setSet] = useState<PageSet>('spread');
  const [pageId, setPageId] = useState(folderPages.spread[0].id);
  const [selected, setSelected] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [room, setRoom] = useState<Point>([700, 800]);
  const roomRef = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  const pages = draft[set], page = pages.find((one) => one.id === pageId) ?? pages[0], index = pages.indexOf(page);
  const [W, H] = pageSize[set], zoom = Math.min(room[0] / W, room[1] / H, 1.3);
  const item = page.items.find((one) => one.id === selected);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  // In the binder every second page lies on the left; the inside of the cover is the first of them.
  const alternatives = pages.slice(0, index).filter((one) => one.when === 'cv').length;
  const side = set === 'spread' && (index - alternatives) % 2 === 0 ? 'left' : 'right';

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

  const changeItems = useCallback((update: (items: Item[]) => Item[]) => {
    setStatus('');
    setDraft((all) => ({ ...all, [set]: all[set].map((one) => (one.id === page.id ? { ...one, items: update(one.items) } : one)) }));
  }, [set, page.id]);
  const change = useCallback((id: string, update: (one: Item) => Partial<Item>) => changeItems((items) => items.map((one) => (one.id === id ? { ...one, ...update(one) } : one))), [changeItems]);

  const toPage = (event: { clientX: number; clientY: number }): Point => {
    const box = stage.current!.getBoundingClientRect();
    return [(event.clientX - box.left) / zoom, (event.clientY - box.top) / zoom];
  };
  const track = (event: ReactPointerEvent, move: (point: Point, keep: boolean) => void) => {
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    const onMove = (e: Event) => move(toPage(e as PointerEvent), (e as PointerEvent).shiftKey);
    const stop = () => { target.removeEventListener('pointermove', onMove); target.removeEventListener('pointerup', stop); target.removeEventListener('pointercancel', stop); };
    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', stop);
    target.addEventListener('pointercancel', stop);
  };
  /** The top item under a point, measured along the item's own sides. */
  const at = ([x, y]: Point) => page.items.findLast((one) => {
    const [dx, dy] = rotate([x - one.x * W, y - one.y * H], -one.rot);
    return Math.abs(dx) <= (one.w * W) / 2 && Math.abs(dy) <= (one.h * H) / 2;
  });
  const startMove = (event: ReactPointerEvent) => {
    const start = toPage(event), one = at(start);
    setSelected(one?.id ?? null);
    if (one) track(event, ([x, y]) => change(one.id, () => ({ x: fine(one.x + (x - start[0]) / W), y: fine(one.y + (y - start[1]) / H) })));
  };
  const startHandle = (event: ReactPointerEvent, kind: 'resize' | 'rotate') => {
    event.stopPropagation();
    if (!item) return;
    const from = item, centre: Point = [from.x * W, from.y * H], start = toPage(event);
    const angle = ([x, y]: Point) => (Math.atan2(y - centre[1], x - centre[0]) * 180) / Math.PI;
    track(event, (point, keep) => change(from.id, () => {
      if (kind === 'rotate') return { rot: Math.round(((((from.rot + angle(point) - angle(start) + 180) % 360) + 360) % 360 - 180) * 10) / 10 };
      const [dx, dy] = rotate([point[0] - centre[0], point[1] - centre[1]], -from.rot);
      const w = Math.max(0.04, (Math.abs(dx) * 2) / W), h = Math.max(0.02, (Math.abs(dy) * 2) / H);
      return keep ? { w: fine(w), h: fine((w * from.h) / from.w) } : { w: fine(w), h: fine(h) };
    }));
  };
  const restack = (id: string, step: 1 | -1) => changeItems((items) => {
    const from = items.findIndex((one) => one.id === id), to = from + step;
    if (to < 0 || to >= items.length) return items;
    const next = [...items];
    [next[from], next[to]] = [next[to], next[from]];
    return next;
  });

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
      if (event.key === 'Escape') return setSelected(null);
      const step = ({ ArrowLeft: [-0.005, 0], ArrowRight: [0.005, 0], ArrowUp: [0, -0.005], ArrowDown: [0, 0.005] } as Record<string, Point>)[event.key];
      if (!step || !selected) return;
      event.preventDefault();
      change(selected, (one) => ({ x: fine(one.x + step[0]), y: fine(one.y + step[1]) }));
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [active, selected, change]);

  const save = async () => {
    setStatus('Saving…');
    try {
      const response = await fetch('/__save-pages', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(draft) });
      if (!response.ok) throw new Error(await response.text());
      setSaved(draft);
      setStatus('Saved to src/content/folder-pages.ts');
    } catch (error) {
      setStatus(`Not saved: ${error instanceof Error ? error.message : 'unknown error'}`);
    }
  };

  const open = (id: string) => { setPageId(id); setSelected(null); };
  const handle = { width: 16 / zoom, height: 16 / zoom, borderWidth: 2 / zoom };
  return (
    <div className={`${active ? 'flex' : 'hidden'} h-dvh bg-kraft font-ui text-sm font-normal text-cocoa`}>
      <aside className="flex w-72 shrink-0 flex-col gap-4 overflow-y-auto border-r border-brass p-4">
        <h1 className="font-typed text-lg">Layout editor</h1>
        {choose}
        <div className="flex" role="group" aria-label="Page set">
          {(['spread', 'phone'] as const).map((name) => <button key={name} type="button" className={button} aria-pressed={set === name} onClick={() => { setSet(name); open(draft[name][0].id); }}>{name === 'spread' ? 'computer, tablet' : 'phone'}</button>)}
        </div>
        <label>Page
          <select value={page.id} onChange={(event) => open(event.target.value)} className="mt-1 block min-h-9 w-full border border-walnut bg-kraft px-2">
            {pages.map((one, i) => <option key={one.id} value={one.id}>{`${i + 1}. ${titleOf(one) || one.section} (${one.id})${one.when ? `, only with${one.when === 'cv' ? '' : 'out'} the CV` : ''}`}</option>)}
          </select>
        </label>
        <div className="flex gap-2">
          <button type="button" className={button} disabled={!index} onClick={() => open(pages[index - 1].id)}>Previous</button>
          <button type="button" className={button} disabled={index === pages.length - 1} onClick={() => open(pages[index + 1].id)}>Next</button>
        </div>
        <div className="flex flex-col border border-brass" role="group" aria-label="Items, top first">
          {[...page.items].reverse().map((one) => (
            <button key={one.id} type="button" aria-pressed={selected === one.id} onClick={() => setSelected(one.id)} className="px-2 py-1 text-left break-all hover:bg-linen aria-pressed:bg-wine aria-pressed:text-kraft">{one.type}{one.of && `: ${one.of}`}</button>
          ))}
        </div>
        {item && (
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <button type="button" className={button} onClick={() => restack(item.id, 1)}>Forward</button>
              <button type="button" className={button} onClick={() => restack(item.id, -1)}>Backward</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(steps) as (keyof typeof steps)[]).map((key) => (
                <label key={key}>{names[key]}
                  <input type="number" step={steps[key]} value={item[key]} className="w-full border border-walnut px-1 py-0.5"
                    onChange={(event) => { const value = event.target.valueAsNumber; if (Number.isFinite(value) && ((key !== 'w' && key !== 'h') || value > 0)) change(item.id, () => ({ [key]: value })); }} />
                </label>
              ))}
            </div>
            <p>Text grows or shrinks with its box. Hold Shift while resizing to keep the shape.</p>
          </div>
        )}
        <div className="mt-auto flex flex-col gap-2">
          <div className="flex gap-2">
            <button type="button" className={button} onClick={save} disabled={!dirty}>Save</button>
            <button type="button" className={button} disabled={!dirty} onClick={() => { setDraft(saved); setStatus('Back to the last saved pages'); }}>Reset</button>
          </div>
          <p role="status">{status || (dirty ? 'Unsaved changes' : 'No changes')}</p>
        </div>
      </aside>
      <div className="min-w-0 flex-1 bg-cocoa p-8">
        <div ref={roomRef} className="size-full">
          <div ref={stage} data-page-stage onPointerDown={startMove} className="relative mx-auto cursor-move touch-none select-none" style={{ width: W * zoom, height: H * zoom }}>
            <div className="absolute top-0 left-0 origin-top-left" style={{ transform: `scale(${zoom})` }}>
              <div inert className="pointer-events-none">
                <Contents value={chapters}>
                  <PagePaper page={page} set={set} side={side}>
                    {(one) => drawItem(one, one.w * W, one.h * H) || <div className="grid size-full place-content-center border-2 border-dashed border-wine p-1 text-center font-ui text-sm break-all">No content yet: {one.of}</div>}
                  </PagePaper>
                </Contents>
              </div>
              {item && (
                <div className="pointer-events-none absolute border-dashed border-wine" style={{ width: item.w * W, height: item.h * H, left: (item.x - item.w / 2) * W, top: (item.y - item.h / 2) * H, borderWidth: 2 / zoom, transform: `rotate(${item.rot}deg)` }}>
                  <div data-handle="rotate" title="Drag to rotate" onPointerDown={(event) => startHandle(event, 'rotate')} className="pointer-events-auto absolute left-1/2 -translate-x-1/2 cursor-grab touch-none rounded-full border-wine bg-kraft" style={{ ...handle, top: -8 / zoom }} />
                  <div data-handle="resize" title="Drag to resize" onPointerDown={(event) => startHandle(event, 'resize')} className="pointer-events-auto absolute cursor-nwse-resize touch-none border-wine bg-kraft" style={{ ...handle, right: -8 / zoom, bottom: -8 / zoom }} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
