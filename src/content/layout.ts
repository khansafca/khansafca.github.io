// Where each object sits in the box, per screen size.
// x, y = the object's centre, in % of the box interior (0 = left/top wall, 100 = right/bottom wall)
// w    = the object's width, in % of the box interior width (height follows the image's proportions)
// rot  = rotation in degrees (positive = clockwise)
// z    = stacking order (higher sits on top)
//
// Desktop values were measured from docs/reference/desktop-draft.png (the first ChatGPT image).
// notebook, sticky, envelope and diploma are not in that image, so they are tucked under or on top of others as a start.
// Tablet and phone are first guesses. Arrange all three in the /#edit editor; Save rewrites this file.

import type { ObjectId } from './objects';

export type Placement = { x: number; y: number; w: number; rot: number; z: number };
export type ScreenLayout = { boxCm: [number, number]; objects: Record<ObjectId, Placement> };

export const layout: Record<'desktop' | 'tablet' | 'phone', ScreenLayout> = {
  desktop: {
    boxCm: [50, 35],
    objects: {
      laptop:    { x: 27.5, y: 22.5, w: 55,   rot: -2, z: 3 },
      shirt:     { x: 76.5, y: 18.5, w: 41.5, rot: 1,  z: 1 },
      glasses:   { x: 87,   y: 32,   w: 23,   rot: 4,  z: 6 },
      nametag:   { x: 51.5, y: 48,   w: 21,   rot: -3, z: 7 },
      phone:     { x: 10.5, y: 72,   w: 15.5, rot: -3, z: 5 },
      card:      { x: 29,   y: 70,   w: 20,   rot: -4, z: 5 },
      earphones: { x: 26,   y: 88,   w: 12,   rot: 6,  z: 5 },
      usb:       { x: 43,   y: 91,   w: 14,   rot: 5,  z: 5 },
      pen:       { x: 59,   y: 76,   w: 3.2,  rot: -6, z: 6 },
      folder:    { x: 80,   y: 62,   w: 39,   rot: 1,  z: 4 },
      notebook:  { x: 61,   y: 30,   w: 22,   rot: 8,  z: 0 },
      sticky:    { x: 88,   y: 82,   w: 12,   rot: -6, z: 8 },
      envelope:  { x: 72,   y: 52,   w: 30,   rot: -3, z: 2 },
      diploma:   { x: 40,   y: 61,   w: 50,   rot: 3,  z: 1 },
    },
  },
  tablet: {
    boxCm: [35, 50],
    objects: {
      laptop:    { x: 48,   y: 17,   w: 84,   rot: -2, z: 3 },
      folder:    { x: 28,   y: 52,   w: 50,   rot: -2, z: 4 },
      shirt:     { x: 73,   y: 47,   w: 50,   rot: 2,  z: 2 },
      glasses:   { x: 76,   y: 38,   w: 30,   rot: 5,  z: 6 },
      nametag:   { x: 55,   y: 66,   w: 24,   rot: -4, z: 7 },
      notebook:  { x: 82,   y: 66,   w: 32,   rot: 6,  z: 3 },
      sticky:    { x: 38,   y: 72,   w: 20,   rot: -7, z: 6 },
      phone:     { x: 13,   y: 84,   w: 20,   rot: -3, z: 5 },
      card:      { x: 34,   y: 86,   w: 26,   rot: -5, z: 5 },
      earphones: { x: 55,   y: 85,   w: 16,   rot: 8,  z: 5 },
      usb:       { x: 70,   y: 91,   w: 19,   rot: 4,  z: 5 },
      pen:       { x: 88,   y: 84,   w: 4.5,  rot: -10, z: 6 },
      envelope:  { x: 74,   y: 79,   w: 46,   rot: -2, z: 4 },
      diploma:   { x: 50,   y: 33,   w: 82,   rot: 1,  z: 2 },
    },
  },
  phone: {
    boxCm: [35, 50],
    objects: {
      laptop:    { x: 48,   y: 17,   w: 86,   rot: -2, z: 3 },
      folder:    { x: 28,   y: 52,   w: 52,   rot: -2, z: 4 },
      shirt:     { x: 73,   y: 47,   w: 52,   rot: 2,  z: 2 },
      glasses:   { x: 76,   y: 38,   w: 32,   rot: 5,  z: 6 },
      nametag:   { x: 55,   y: 66,   w: 26,   rot: -4, z: 7 },
      notebook:  { x: 82,   y: 66,   w: 34,   rot: 6,  z: 3 },
      sticky:    { x: 38,   y: 72,   w: 22,   rot: -7, z: 6 },
      phone:     { x: 14,   y: 84,   w: 22,   rot: -3, z: 5 },
      card:      { x: 35,   y: 86,   w: 28,   rot: -5, z: 5 },
      earphones: { x: 56,   y: 85,   w: 18,   rot: 8,  z: 5 },
      usb:       { x: 71,   y: 91,   w: 20,   rot: 4,  z: 5 },
      pen:       { x: 88,   y: 84,   w: 5,    rot: -10, z: 6 },
      envelope:  { x: 74,   y: 79,   w: 48,   rot: -2, z: 4 },
      diploma:   { x: 50,   y: 33,   w: 84,   rot: 1,  z: 2 },
    },
  },
};
