import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { contact, profile, shipping, ui } from '../content/portfolio';
import { cv, listUrl } from '../lib/assets';
import type DeskSceneType from '../scene/DeskScene';
import { viewFor } from '../scene/view';

const barLink = 'inline-flex min-h-11 items-center px-3 hover:underline underline-offset-4 focus-visible:outline-kraft';

function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** The arrival: a sealed box on a desk. Without JavaScript or 3D, the name and links below still work. */
export function Home() {
  const [Scene, setScene] = useState<ComponentType<Parameters<typeof DeskSceneType>[0]>>();
  const [size, setSize] = useState<[number, number]>();
  const [ready, setReady] = useState(false);
  const [lifted, setLifted] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (!hasWebGL()) return;
    const measure = () => setSize([document.documentElement.clientWidth, innerHeight]);
    measure();
    addEventListener('resize', measure);
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const onCalm = () => setStill(calm.matches);
    onCalm();
    calm.addEventListener('change', onCalm);
    let gone = false;
    // The 3D code loads after the page itself; if it fails, the plain page stays.
    import('../scene/DeskScene').then((module) => { if (!gone) setScene(() => module.default); }, () => {});
    return () => {
      gone = true;
      removeEventListener('resize', measure);
      calm.removeEventListener('change', onCalm);
    };
  }, []);

  const view = useMemo(() => size && viewFor(...size), [size]);
  const onReady = useCallback(() => setReady(true), []);

  return (
    <main className="fixed inset-0 overflow-hidden bg-cocoa text-kraft">
      <nav className="absolute top-0 right-0 z-20 flex bg-cocoa/85 font-ui text-base font-medium">
        {cv && <a className={barLink} href={cv.url} download>{ui.downloadCv}</a>}
        <a className={barLink} href={`mailto:${contact.email}`}>{ui.contact}</a>
        <a className={barLink} href={listUrl}>{ui.viewAsList}</a>
      </nav>

      <div className={ready ? 'sr-only' : 'absolute inset-0 grid place-content-center gap-4 p-6 text-center'}>
        <h1 className="font-script text-5xl leading-tight sm:text-7xl">
          {profile.nameLines.map((line) => <span key={line} className="block">{line} </span>)}
        </h1>
        <p className="font-typed">{profile.title}</p>
      </div>

      {Scene && view && (
        <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}>
          <Scene view={view} lifted={lifted} still={still} onReady={onReady} />
          {/* daylight falling off towards the lower right */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgb(243_232_218/0.10),transparent_38%,rgb(12_12_0/0.32))]" />
        </div>
      )}

      {ready && view && (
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
