import { useEffect, useRef, type CSSProperties } from 'react';
import { ambience } from '../content/ambience';
import type { Screen } from '../content/scene';

const { dust } = ambience;
const frameGap = 1000 / 31; // the grains are so slow that 30 pictures a second look smooth

const between = ([from, to]: number[]) => from + Math.random() * (to - from);
const smooth = (value: number) => { const t = Math.min(1, Math.max(0, value)); return t * t * (3 - 2 * t); };

/** One soft golden dot, drawn once and then stamped for every grain. */
function drawGrain() {
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const c = dot.getContext('2d')!;
  const glow = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, 'rgb(243 232 218)');
  glow.addColorStop(0.16, 'rgb(176 138 77)');
  glow.addColorStop(0.36, 'rgb(176 138 77 / 0.6)');
  glow.addColorStop(1, 'rgb(176 138 77 / 0)');
  c.fillStyle = glow;
  c.fillRect(0, 0, 32, 32);
  return dot;
}

/** Fills the whole picture. `sharpness` = canvas pixels per CSS pixel. */
export function Dust({ screen, width, height, sharpness, paused, style }: { screen: Screen; width: number; height: number; sharpness: number; paused: boolean; style: CSSProperties }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const grains = useRef<{ x: number; y: number; speed: number; size: number; phase: number; wave: number }[]>([]);
  const clock = useRef(0);

  useEffect(() => {
    const element = canvas.current!;
    element.width = Math.round(width * sharpness);
    element.height = Math.round(height * sharpness);
    const c = element.getContext('2d')!;
    const dot = drawGrain();
    grains.current = Array.from({ length: dust.count[screen] }, (_, i) => grains.current[i] ?? {
      x: Math.random() * 100, y: Math.random() * 100, speed: between(dust.speed), size: between(dust.size[screen]), phase: Math.random() * 6.28, wave: 0.12 + Math.random() * 0.16,
    });

    const draw = (seconds: number) => {
      clock.current += seconds;
      const time = clock.current;
      c.clearRect(0, 0, element.width, element.height);
      c.globalCompositeOperation = 'lighter';
      for (const grain of grains.current) {
        grain.x += grain.speed * seconds;
        if (grain.x > 100) { grain.x = 0; grain.y = Math.random() * 100; }
        const y = grain.y + Math.sin(time * grain.wave + grain.phase) * 1.5;
        // Grains fade near the edges of the picture, so none ever pops in or out.
        const edge = smooth(Math.min(grain.x, 100 - grain.x) / 5);
        const shimmer = 0.65 + 0.35 * Math.sin(time * grain.wave * 3 + grain.phase * 2);
        c.globalAlpha = dust.opacity * edge * shimmer;
        const across = (grain.size / 100) * element.width * 3; // the visible core is about a third of the dot
        c.drawImage(dot, (grain.x / 100) * element.width - across / 2, (y / 100) * element.height - across / 2, across, across);
      }
    };

    draw(0);
    if (paused) return;
    let last = performance.now(), request = 0;
    const loop = (now: number) => {
      request = requestAnimationFrame(loop);
      if (now - last < frameGap) return;
      draw(Math.min(0.1, (now - last) / 1000));
      last = now;
    };
    request = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(request);
  }, [screen, width, height, sharpness, paused]);

  return <canvas ref={canvas} className="ambient-layer absolute inset-0 size-full mix-blend-plus-lighter" style={style} />;
}
