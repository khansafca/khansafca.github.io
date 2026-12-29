import type { Screen } from './scene';

/* ------------------------------------------------------------------
   AMBIENT LIGHT: every setting in one place. Change a number, save, watch.

   The light and the curtain are small looping videos in public/assets/light/.
   There is one light for the closed box and one for the open box; they run in step.
   They hold only light: no objects, no box, no desk. Grey changes nothing,
   darker than grey is shade, lighter than grey is sun.
   ------------------------------------------------------------------ */
const set = (shape: 'desktop' | 'portrait') => ({
  closed: { light: `assets/light/closed-${shape}.mp4`, still: `assets/light/closed-still-${shape}.webp` },
  open: { light: `assets/light/light-${shape}.mp4`, still: `assets/light/still-${shape}.webp` },
  curtain: `assets/light/curtain-${shape}.mp4`, // must stay a 60 fps file: with only 30 fps videos, Chrome slows the whole page to 30 fps
});

export const ambience = {
  /** How strong the sun and shade are, 0–100%. 100 = exactly as in the reference videos, 0 = none. */
  strength: 100,
  /** How visible the curtain is, 0–100%. */
  curtain: 100,
  /** Seconds the light takes to fade in when the page is ready, or when it is switched on. */
  fadeIn: 2.5,
  /** How the closed-box light changes into the open-box light: how long, and how many seconds after the click. */
  change: '0.9s ease-in-out 1.15s',

  files: { desktop: set('desktop'), tablet: set('portrait'), phone: set('portrait') } satisfies Record<Screen, ReturnType<typeof set>>,

  /** Golden dust over the whole picture. */
  dust: {
    count: { desktop: 12, tablet: 22, phone: 22 } satisfies Record<Screen, number>,
    size: { desktop: [0.1, 0.19], tablet: [0.22, 0.42], phone: [0.22, 0.42] } satisfies Record<Screen, number[]>, // across, in % of the picture's width
    speed: [0.5, 1.5], // to the right, in % of the picture's width per second
    opacity: 0.85, // of the brightest grain
  },
};
