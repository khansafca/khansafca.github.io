// Where each object sits in the box, per screen size. The /#edit editor rewrites this file on Save.
// x, y = the object's centre, in % of the box floor (0 = left/top wall, 100 = right/bottom wall)
// w    = the object's width, in % of the floor width (height follows the image)
// rot  = rotation in degrees (positive = clockwise), added to any tilt already in the photo
// z    = stacking order (higher sits on top)

import type { ObjectId } from './objects';
import type { Screen } from './scene';

export type Placement = { x: number; y: number; w: number; rot: number; z: number };
export type ScreenLayout = { boxCm: [number, number]; objects: Record<ObjectId, Placement> };
export type Layout = Record<Screen, ScreenLayout>;

export const layout: Layout = {
  desktop: {
    boxCm: [50, 37.7],
    objects: {
      laptop:    { x: 26.5,  y: 24.1,  w: 56,    rot: 0.6,   z: 3 },
      folder:    { x: 76.8,  y: 64.5,  w: 36.4,  rot: 1.4,   z: 4 },
      phone:     { x: 10,    y: 73.9,  w: 16.9,  rot: 0,     z: 5 },
      card:      { x: 28.1,  y: 69.9,  w: 21.9,  rot: 0,     z: 6 },
      nametag:   { x: 51.1,  y: 47.6,  w: 22.7,  rot: 0,     z: 9 },
      shirt:     { x: 76.6,  y: 25.1,  w: 43.3,  rot: 0,     z: 1 },
      glasses:   { x: 86.1,  y: 36.3,  w: 23.6,  rot: 13.1,  z: 10 },
      earphones: { x: 28.3,  y: 87.2,  w: 15.2,  rot: 17.8,  z: 2 },
      pen:       { x: 58.6,  y: 77.2,  w: 5.5,   rot: 1.2,   z: 8 },
      usb:       { x: 42.1,  y: 92.8,  w: 14.7,  rot: 0,     z: 7 },
    },
  },
  tablet: {
    boxCm: [35, 63.2],
    objects: {
      laptop:    { x: 47.5,  y: 14.1,  w: 86,    rot: 6.4,   z: 1 },
      folder:    { x: 71.9,  y: 47.9,  w: 48.8,  rot: 9.8,   z: 3 },
      phone:     { x: 16.8,  y: 83.4,  w: 27.4,  rot: 0.9,   z: 4 },
      card:      { x: 71.1,  y: 75.6,  w: 31.4,  rot: 2.7,   z: 5 },
      nametag:   { x: 46.8,  y: 69.9,  w: 30.5,  rot: -4.2,  z: 8 },
      shirt:     { x: 35.5,  y: 53.3,  w: 62,    rot: -19.5, z: 2 },
      glasses:   { x: 27.5,  y: 61.9,  w: 33.1,  rot: -23.7, z: 9 },
      earphones: { x: 79.9,  y: 92.5,  w: 22.5,  rot: 40.3,  z: 6 },
      pen:       { x: 74.3,  y: 84.4,  w: 8.1,   rot: 79.5,  z: 10 },
      usb:       { x: 50.4,  y: 94.3,  w: 21.8,  rot: -20.3, z: 7 },
    },
  },
  phone: {
    boxCm: [35, 63.2],
    objects: {
      laptop:    { x: 49.6,  y: 13.2,  w: 86,    rot: 6.4,   z: 1 },
      folder:    { x: 70,    y: 45.6,  w: 48.8,  rot: 9.8,   z: 3 },
      phone:     { x: 16.8,  y: 83.4,  w: 27.4,  rot: 0.9,   z: 4 },
      card:      { x: 73.9,  y: 72.7,  w: 31.4,  rot: 2.7,   z: 5 },
      nametag:   { x: 47.5,  y: 67,    w: 30.5,  rot: -4.2,  z: 8 },
      shirt:     { x: 33.2,  y: 52.3,  w: 62,    rot: -12.6, z: 2 },
      glasses:   { x: 25.3,  y: 60.1,  w: 33.1,  rot: -14.6, z: 9 },
      earphones: { x: 80.2,  y: 90,    w: 22.5,  rot: 23,    z: 6 },
      pen:       { x: 73.4,  y: 81.5,  w: 8.1,   rot: 79.5,  z: 10 },
      usb:       { x: 50.1,  y: 92.5,  w: 21.8,  rot: -20.3, z: 7 },
    },
  },
};
