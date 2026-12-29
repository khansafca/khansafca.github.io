import { AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sun, SunDim, Volume2, VolumeX } from 'lucide-react';
import { Component, useCallback, useEffect, useMemo, useRef, useState, type ComponentProps, type ComponentType, type ReactNode } from 'react';
import { Ambience } from '../ambience/Ambience';
import { OpenBox } from '../box/OpenBox';
import type { ObjectId } from '../content/objects';
import { contact, profile, shipping, ui } from '../content/portfolio';
import { Glass, GlassButton, GlassLink, spring, Swap } from '../controls/Glass';
import { Notice } from '../controls/Notice';
import { cv, listUrl } from '../lib/assets';
import type DeskSceneType from '../scene/DeskScene';
import { play, prepareSound, wakeSound, type Sound } from '../scene/sound';
import { viewFor } from '../scene/view';

const barItem = 'px-4 max-sm:px-2.5';

function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** If the 3D scene breaks (a lost download, an old graphics driver), show the open box instead of a blank page. */
class SceneGuard extends Component<{ onError: () => void; children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.broken ? null : this.props.children; }
}

/** Remembered from last time; otherwise on for computers and off for phones. */
function soundAtStart() {
  try {
    const saved = localStorage.getItem('sound');
    if (saved) return saved === 'on';
  } catch { /* private mode */ }
  return matchMedia('(hover: hover)').matches;
}

/** Sealed box on a desk → unpacking → open box. Without JavaScript or 3D, the name and links still work. */
export function Home() {
  const [Scene, setScene] = useState<ComponentType<ComponentProps<typeof DeskSceneType>>>();
  const [size, setSize] = useState<[number, number]>();
  const [ready, setReady] = useState(false);
  const [lifted, setLifted] = useState(false);
  const [still, setStill] = useState(false);
  const [sound, setSound] = useState(false);
  const [ambient, setAmbient] = useState(true);
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'open'>('sealed');
  const [prepared, setPrepared] = useState(false);
  const [lightNext, setLightNext] = useState(false);
  const [picked, setPicked] = useState<ObjectId>();
  const [sceneGone, setSceneGone] = useState(false);
  const inside = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const measure = () => setSize([document.documentElement.clientWidth, innerHeight]);
    measure();
    addEventListener('resize', measure);
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const onCalm = () => setStill(calm.matches);
    onCalm();
    calm.addEventListener('change', onCalm);
    setSound(soundAtStart());
    try { setAmbient(localStorage.getItem('light') !== 'off'); } catch { /* private mode */ }
    let gone = false;
    // The 3D code loads after the page itself; if it fails, the plain page and Skip still work.
    if (hasWebGL()) import('../scene/DeskScene').then((module) => { if (!gone) setScene(() => module.default); }, () => {});
    return () => {
      gone = true;
      removeEventListener('resize', measure);
      calm.removeEventListener('change', onCalm);
    };
  }, []);

  const view = useMemo(() => size && viewFor(...size), [size]);
  const onReady = useCallback(() => setReady(true), []);
  const open = useCallback(() => setPhase('open'), []);
  const soundOn = useRef(sound);
  soundOn.current = sound;
  const onSound = useCallback((name: Sound) => { if (soundOn.current) play(name); }, []);

  const unpack = () => {
    if (sound) wakeSound();
    setLifted(false);
    setPhase(still ? 'open' : 'opening');
  };
  const toggleAmbient = () => {
    setAmbient(!ambient);
    try { localStorage.setItem('light', ambient ? 'off' : 'on'); } catch { /* private mode */ }
  };
  const toggleSound = () => {
    const next = !sound;
    if (next) wakeSound();
    setSound(next);
    try { localStorage.setItem('sound', next ? 'on' : 'off'); } catch { /* private mode */ }
  };

  useEffect(() => {
    if (phase !== 'open') return;
    inside.current?.focus({ preventScroll: true });
    // The 3D scene has done its work once the open box has faded in over it.
    const timer = setTimeout(() => setSceneGone(true), 700);
    return () => clearTimeout(timer);
  }, [phase]);

  // Draw the open box invisibly while the visitor looks at the sealed one, so the click responds at once.
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      setPrepared(true);
      if (soundOn.current) prepareSound();
    }, 400);
    // The light for the open box loads later, when everything on screen has arrived.
    const later = setTimeout(() => setLightNext(true), 3000);
    return () => { clearTimeout(timer); clearTimeout(later); };
  }, [ready]);

  const [width, height] = size ?? [0, 0];
  return (
    <main className="fixed inset-0 overflow-hidden bg-cocoa text-kraft">
      <nav className="absolute top-1 right-1 z-20 flex flex-wrap justify-end gap-1.5 text-base max-sm:gap-1 max-sm:text-sm sm:top-2 sm:right-2">
        <AnimatePresence initial={false}>
          {picked && (
            <Glass key="back" initial={{ opacity: 0, x: 24, scale: 0.85 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 24, scale: 0.85 }} transition={spring.swap}>
              <GlassButton className={barItem} onClick={() => setPicked(undefined)}><ArrowLeft size={18} className="max-sm:hidden" aria-hidden />{ui.backToBox}</GlassButton>
            </Glass>
          )}
        </AnimatePresence>
        <Glass>
          {phase !== 'open' && <GlassButton className={`${barItem} needs-js`} onClick={open}>{ui.skip}</GlassButton>}
          {cv && <GlassLink className={barItem} href={cv.url} download>{ui.downloadCv}</GlassLink>}
          <GlassLink className={barItem} href={`mailto:${contact.email}`}>{ui.contact}</GlassLink>
          <GlassLink className={barItem} href={listUrl}>{ui.viewAsList}</GlassLink>
        </Glass>
        <Glass className="needs-js">
          <GlassButton className="" aria-label={ui.sound} title={ui.sound} aria-pressed={sound} onClick={toggleSound}>
            <Swap name={sound ? 'on' : 'off'}>{sound ? <Volume2 size={20} aria-hidden /> : <VolumeX size={20} className="opacity-70" aria-hidden />}</Swap>
          </GlassButton>
          <GlassButton className="" aria-label={ui.ambientLight} title={ui.ambientLight} aria-pressed={ambient} onClick={toggleAmbient}>
            <Swap name={ambient ? 'on' : 'off'}>{ambient ? <Sun size={20} aria-hidden /> : <SunDim size={20} className="opacity-70" aria-hidden />}</Swap>
          </GlassButton>
        </Glass>
      </nav>
      <Notice show={phase === 'sealed'} />

      <div className={ready || phase === 'open' ? 'sr-only' : 'absolute inset-0 grid place-content-center gap-4 p-6 text-center'}>
        <h1 className="font-script text-5xl leading-tight sm:text-7xl">
          {profile.nameLines.map((line) => <span key={line} className="block">{line} </span>)}
        </h1>
        <p className="font-typed">{profile.title}</p>
      </div>

      {Scene && view && !sceneGone && (
        <div className={`absolute inset-0 isolate transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}>
          <SceneGuard onError={open}><Scene view={view} lifted={lifted} still={still} opening={phase === 'opening'} onReady={onReady} onSound={onSound} onOpened={open} /></SceneGuard>
        </div>
      )}

      {view && (prepared || phase !== 'sealed') && (
        <OpenBox key={view.screen} region={inside} view={view} width={width} height={height} open={phase === 'open'} still={still} picked={picked} onPick={setPicked} onSound={onSound} />
      )}

      {/* One daylight over the sealed box, the unpacking and the open box. It moves along with the camera. */}
      {view && ambient && (ready || phase === 'open') && (
        <Ambience key={`light-${view.screen}`} box={phase === 'sealed' ? 'closed' : phase} loadOpen={lightNext} screen={view.screen} width={width} height={height} still={still}
          sharpness={view.zoom.zoom * Math.min(devicePixelRatio, view.screen === 'phone' ? 1.5 : 2)} view={view} />
      )}

      {/* daylight falling off towards the lower right; the moving light brings its own */}
      {(ready || phase === 'open') && <div className={`pointer-events-none absolute inset-0 transition-opacity duration-[2.5s] ${ambient ? 'opacity-0' : ''} bg-[linear-gradient(135deg,rgb(243_232_218/0.10),transparent_38%,rgb(12_12_0/0.32))]`} />}

      {ready && view && phase === 'sealed' && (
        <>
          {/* The label drawn on the box, as text for screen readers */}
          <div className="sr-only">
            <p>{shipping.labels.to}: {shipping.to}</p>
            <p>{shipping.labels.from}: {shipping.from}, {shipping.fromCity}</p>
            <p>{shipping.labels.reference} {shipping.reference}</p>
            <p>{shipping.sticker}</p>
          </div>
          <button
            type="button"
            aria-label={shipping.instruction}
            className="absolute top-1/2 left-1/2 z-10 cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-kraft"
            style={{ width: view.boxW * view.pxPerCm, height: view.boxD * view.pxPerCm, transform: `translate(-50%, -50%) rotate(${view.tilt}deg)` }}
            onClick={unpack}
            onPointerEnter={(event) => event.pointerType === 'mouse' && setLifted(true)}
            onPointerLeave={() => setLifted(false)}
            onFocus={(event) => event.currentTarget.matches(':focus-visible') && setLifted(true)}
            onBlur={() => setLifted(false)}
          />
        </>
      )}
    </main>
  );
}
