import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { ambience } from '../content/ambience';
import type { Screen } from '../content/scene';
import { assetUrl } from '../lib/assets';
import { timing } from '../scene/timing';
import type { View } from '../scene/view';
import { Dust } from './Dust';

type Place = View['zoom'];
const here: Place = { x: 0, y: 0, zoom: 1 };
const layer = 'ambient-layer absolute inset-0 size-full object-cover';
const video = { muted: true, loop: true, playsInline: true, disablePictureInPicture: true, disableRemotePlayback: true, preload: 'auto', tabIndex: -1 };

function useTabHidden() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return hidden;
}

/** Plays a video while `on`. A phone in low-power mode may refuse to start on its own; then the first tap starts it. */
function usePlay(ref: RefObject<HTMLVideoElement | null>, on: boolean) {
  useEffect(() => {
    const element = ref.current;
    if (!element || !on) { element?.pause(); return; }
    const play = () => { element.play().catch(() => {}); };
    play();
    addEventListener('pointerdown', play);
    return () => removeEventListener('pointerdown', play);
  }, [ref, on]);
}

/** Sun and shade. It keeps time with the curtain, so changing from one light to the other never shows a jump. */
function Light({ name, files, still, on, clock, style }: {
  name: string; files: { light: string; still: string }; still: boolean; on: boolean; clock: RefObject<HTMLVideoElement | null>; style: CSSProperties;
}) {
  const own = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [light, frame] = [assetUrl(files.light), assetUrl(files.still)];
  usePlay(own, on);
  const keepTime = () => {
    const [mine, lead] = [own.current!, clock.current];
    if (!on || mine.seeking) return;
    if (lead && lead.readyState >= 2) {
      const gap = Math.abs(mine.currentTime - lead.currentTime);
      if (Math.min(gap, lead.duration - gap) > 0.12) { mine.currentTime = lead.currentTime; return; }
    }
    setPlaying(true);
  };
  const showVideo = playing && !still;
  return (
    <>
      {/* The still is the video's first picture, so nobody sees the change from one to the other. */}
      {frame && !showVideo && <img src={frame} alt="" draggable={false} data-light={name} className={`${layer} mix-blend-hard-light`} style={style} />}
      {!still && light && <video ref={own} src={light} {...video} data-light={name} onTimeUpdate={keepTime} className={`${layer} mix-blend-hard-light ${showVideo ? '' : 'invisible'}`} style={style} />}
    </>
  );
}

/**
 * Daylight over the box, from the sealed box to the open one: moving sun and shade, the curtain, and dust.
 * The videos have the same shape as the box photo, so they always line up with it.
 * There are two lights, because the open flaps catch the sun differently. While the flaps open, the open-box light
 * fades in exactly over the box, the closed-box light stays around it, and both grow as the camera comes closer.
 * Every layer lies directly on the box and moves by itself: a wrapper with a transform would cut the blend modes
 * off from what lies below.
 */
export function Ambience({ box, loadOpen = true, screen, width, height, still, sharpness = 1, view }: {
  box: 'closed' | 'opening' | 'open'; loadOpen?: boolean; screen: Screen; width: number; height: number; still: boolean; sharpness?: number;
  view?: Pick<View, 'zoom' | 'arrive'>;
}) {
  const { closed, open, curtain } = ambience.files[screen];
  const cloth = assetUrl(curtain);
  const hidden = useTabHidden();
  const clock = useRef<HTMLVideoElement>(null);
  const [closedGone, setClosedGone] = useState(box === 'open');
  usePlay(clock, !still && !hidden);
  useEffect(() => {
    if (box !== 'open') return setClosedGone(false);
    const timer = setTimeout(() => setClosedGone(true), 1200);
    return () => clearTimeout(timer);
  }, [box]);

  // Where each layer lies before and after the camera moves.
  const place = ({ x, y, zoom }: Place) => `translate(${x}px, ${y}px) scale(${zoom})`;
  const sealed = box === 'closed';
  const [from, to] = [view?.arrive ?? here, view?.zoom ?? here];
  const grow = to.zoom / from.zoom;
  const around = { zoom: grow, x: to.x - grow * from.x, y: to.y - grow * from.y }; // the desk grows as much as the box
  const seconds = box === 'open' ? 0 : 1.6;

  const change = box === 'opening' ? ambience.change : box === 'open' ? '1s ease-in-out' : `${ambience.fadeIn}s ease-in-out`;
  const style = (opacity: number, at: Place, fade = `${ambience.fadeIn}s ease-in-out`): CSSProperties => ({
    opacity, transform: view && place(at), transformOrigin: '0 0',
    transition: `opacity ${fade}, --hole ${change}, --edge 1s ease-in-out, transform ${seconds}s cubic-bezier(0.35, 0.1, 0.25, 1) ${seconds && timing.cameraAt}s`,
  });
  // The soft border between the two lights, in % of each picture.
  const soft = 7;
  const ramp = (side: string, start: number, size: number, inside: string, outside: string) =>
    `linear-gradient(to ${side}, ${outside} ${start}%, ${inside} ${start + (soft * size) / 100}%, ${inside} ${start + size - (soft * size) / 100}%, ${outside} ${start + size}%)`;
  const hole = 'rgb(0 0 0 / var(--hole))', edge = 'rgb(0 0 0 / var(--edge))';
  const size = from.zoom * 100;
  const closedMask = view && {
    '--hole': sealed ? 0 : 1, maskComposite: 'exclude, intersect',
    maskImage: `linear-gradient(#000, #000), ${ramp('right', (from.x / width) * 100, size, hole, 'transparent')}, ${ramp('bottom', (from.y / height) * 100, size, hole, 'transparent')}`,
  };
  const openMask = view && {
    '--edge': box === 'open' ? 1 : 0, maskComposite: 'intersect',
    maskImage: `${ramp('right', 0, 100, '#000', edge)}, ${ramp('bottom', 0, 100, '#000', edge)}`,
  };
  const strength = ambience.strength / 100;
  return (
    <div aria-hidden data-ambience={still ? 'still' : hidden ? 'paused' : 'moving'} className="contents">
      {!closedGone && <Light name="closed" files={closed} still={still} on={!hidden} clock={clock} style={{ ...style(box === 'open' ? 0 : strength, sealed ? here : around, change), ...closedMask }} />}
      {(loadOpen || box !== 'closed') && <Light name="open" files={open} still={still} on={!hidden && box !== 'closed'} clock={clock} style={{ ...style(sealed ? 0 : strength, sealed ? from : to, change), ...openMask }} />}
      {!still && cloth && <video ref={clock} src={cloth} {...video} data-light="curtain" className={`${layer} mix-blend-screen`} style={style(ambience.curtain / 100, sealed ? here : to)} />}
      {!still && <Dust screen={screen} width={width} height={height} sharpness={sharpness} paused={hidden} style={style(1, sealed ? here : to)} />}
    </div>
  );
}
