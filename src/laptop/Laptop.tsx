import { Canvas } from '@react-three/fiber';
import { motion, usePresence } from 'framer-motion';
import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { fitToCorners } from '../box/project';
import type { Point } from '../content/objects';
import { boxHeight, type View } from '../scene/view';
import { Desktop } from './Desktop';
import { stage as makeStage, timing, type From } from './model';
import { boxFromAbove, drawAhead, wall } from './pictures';
import { Scene, type Handle, type Pictures } from './Scene';

/** Called when the mouse comes near. */
export const prepare = (view: View) => void drawAhead(view.boxW, view.boxD, boxHeight).catch(() => {});

function has3D() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}
class Guard extends Component<{ onError: () => void; children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.broken ? null : this.props.children; }
}

/** "Projects": the camera goes into the box and stops in front of the laptop. On phones the desktop fills the screen instead. */
export default function Laptop({ from, view, width, height, still, onClose }: { from: From; view: View; width: number; height: number; still: boolean; onClose: () => void }) {
  const [here, remove] = usePresence();
  const [open, setOpen] = useState<string>();
  const [gl, setGl] = useState(has3D);
  const swing = gl && width >= 700 && height >= 560;

  // Esc closes the project first, then the laptop.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); setOpen(undefined); } };
    addEventListener('keydown', onKey, true);
    return () => removeEventListener('keydown', onKey, true);
  }, [open]);

  const desktop = <Desktop still={still} open={open} onOpen={setOpen} />;
  if (swing) return <Swing {...{ from, view, width, height, still, onClose, here }} remove={() => remove?.()} onBroken={() => setGl(false)}>{desktop}</Swing>;
  return <Flat {...{ from, width, height, still, here }} remove={() => remove?.()}>{desktop}</Flat>;
}

type Shared = { from: From; width: number; height: number; still: boolean; here: boolean; remove: () => void; children: ReactNode };

/** Phones: the screen of the laptop grows until it fills the phone. */
function Flat({ from, width, height, still, here, remove, children }: Shared) {
  const small = still ? { opacity: 0 } : { opacity: 0, x: from.x - width / 2, y: from.y - height / 2, scale: from.w / width / 1.3, rotate: from.rot - 10 };
  return (
    <motion.div data-laptop={here ? 'open' : 'leaving'} className="absolute inset-0 bg-ink pt-[52px] max-sm:pt-[52px]" initial={small} animate={here ? { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 } : small}
      transition={still ? { duration: 0.2 } : { type: 'spring', stiffness: 210, damping: 27 }} onAnimationComplete={() => { if (!here) remove(); }}>
      <div className="relative size-full">{children}</div>
    </motion.div>
  );
}

function Swing({ from, view, width, height, still, here, remove, onClose, onBroken, children }: Shared & { view: View; onClose: () => void; onBroken: () => void }) {
  const stage = useMemo(() => makeStage(view, width, height, from), [view, width, height]);
  const [pictures, setPictures] = useState<Pictures>();
  const [shown, setShown] = useState(false);     // the 3D box covers the photo
  const [arrived, setArrived] = useState(false);
  const handle = useRef<Handle>(undefined);
  const glass = useRef<HTMLDivElement>(null);
  const at = useRef({ t: 0, wait: 3, here, gone: false });
  at.current.here = here;

  useEffect(() => {
    let gone = false;
    Promise.all([boxFromAbove(view.screen, width, height), wall(view.boxW, boxHeight, 'back'), wall(view.boxD, boxHeight, 'left'), wall(view.boxD, boxHeight, 'right'), document.fonts.ready])
      .then(([above, back, left, right]) => { if (!gone) setPictures({ above, back, left, right }); }, () => { if (!gone) onBroken(); });
    return () => { gone = true; };
  }, [view, width, height]);

  /** Moves time on. The first frames stay at the start, so that everything is ready before the camera leaves. */
  const tick = useCallback((seconds: number) => {
    const now = at.current;
    if (now.wait > 0) { now.wait -= 1; return { t: now.t, more: true }; }
    if (still) now.t = 1;
    else now.t = Math.min(1, Math.max(0, now.t + (now.here ? seconds / timing.swing : -seconds / timing.back)));
    return { t: now.t, more: now.here ? now.t < 1 : now.t > 0 && !still };
  }, [still]);

  const onDrawn = useCallback((corners: Point[], t: number) => {
    const { screen } = stage, el = glass.current;
    if (el) {
      el.style.transform = t === 1 ? `translate(${screen.x}px, ${screen.y}px)` : fitToCorners([screen.w, screen.h], corners); // at rest on whole pixels, so text is sharp
      el.style.opacity = String(stage.pose(t).desktop);
      el.style.visibility = stage.pose(t).desktop > 0 ? 'visible' : 'hidden';
    }
    const now = at.current;
    if (now.wait === 0) setShown(true);
    setArrived(t === 1);
    if (!now.here && t === 0 && !now.gone) { now.gone = true; setShown(false); setTimeout(remove, 200); }
  }, [stage, remove]);

  useEffect(() => {
    if (here) return;
    setArrived(false);
    if (still || !pictures) { setShown(false); const timer = setTimeout(remove, 220); return () => clearTimeout(timer); }
    handle.current?.wake();
  }, [here]);

  const { lidRect: lid } = stage;
  return (
    <div data-laptop={arrived ? 'open' : here ? 'coming' : 'leaving'} className={`absolute inset-0 overflow-hidden transition-opacity ${shown ? 'opacity-100' : 'opacity-0'}`} style={{ transitionDuration: still ? '200ms' : '180ms' }}
      onClick={(event) => {
        const { clientX: x, clientY: y } = event;
        if (arrived && !glass.current?.contains(event.target as Node) && (x < lid.x || x > lid.x + lid.w) && y < lid.y + lid.h) onClose(); // beside the laptop
      }}>
      {pictures && (
        <Guard onError={onBroken}>
          <Canvas aria-hidden flat dpr={[1, 2]} frameloop="demand" gl={{ antialias: true, powerPreference: 'high-performance' }} style={{ position: 'absolute', inset: 0, background: 'var(--color-cocoa)' }}
            onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => { if (gl.domElement.isConnected) onBroken(); })}>
            <Scene view={view} stage={stage} width={width} height={height} pictures={pictures} onHandle={(made) => { handle.current = made; }} tick={tick} onDrawn={onDrawn} />
          </Canvas>
        </Guard>
      )}
      <div ref={glass} inert={!arrived} className="invisible absolute top-0 left-0 origin-top-left overflow-hidden" style={{ width: stage.screen.w, height: stage.screen.h }}>{children}</div>
    </div>
  );
}
