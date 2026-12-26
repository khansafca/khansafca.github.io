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
      laptop:    { x: 27.4,  y: 22.5,  w: 55.6,  rot: 1,     z: 3 },
      folder:    { x: 77.7,  y: 64.3,  w: 36,    rot: 1,     z: 4 },
      phone:     { x: 10,    y: 73.5,  w: 17.9,  rot: 1,     z: 5 },
      card:      { x: 28.2,  y: 65.3,  w: 22.8,  rot: -9.1,  z: 6 },
      nametag:   { x: 51.9,  y: 47.7,  w: 23,    rot: 0,     z: 9 },
      shirt:     { x: 76.8,  y: 22.7,  w: 42.4,  rot: 0,     z: 1 },
      glasses:   { x: 84.7,  y: 27.3,  w: 23.5,  rot: 2.5,   z: 10 },
      earphones: { x: 26.8,  y: 85.6,  w: 15.8,  rot: 0,     z: 2 },
      pen:       { x: 59.1,  y: 76.7,  w: 5.9,   rot: 2,     z: 8 },
      usb:       { x: 42.7,  y: 92.8,  w: 15.5,  rot: -3.5,  z: 7 },
    },
  },
  tablet: {
    boxCm: [35, 63.2],
    objects: {
      laptop:    { x: 48.4,  y: 15.2,  w: 84,    rot: 3,     z: 1 },
      folder:    { x: 28.9,  y: 54.5,  w: 52,    rot: 2,     z: 5 },
      phone:     { x: 83.6,  y: 84.9,  w: 26,    rot: 2,     z: 2 },
      card:      { x: 23.4,  y: 80.1,  w: 33,    rot: 2,     z: 4 },
      nametag:   { x: 58.5,  y: 57.7,  w: 33,    rot: -8.6,  z: 9 },
      shirt:     { x: 68.6,  y: 41.1,  w: 60,    rot: 2,     z: 3 },
      glasses:   { x: 81.4,  y: 62.9,  w: 33,    rot: 10.8,  z: 10 },
      earphones: { x: 48.8,  y: 90.1,  w: 23,    rot: 61,    z: 6 },
      pen:       { x: 10.1,  y: 64.4,  w: 8.4,   rot: 3.2,   z: 8 },
      usb:       { x: 17.7,  y: 92.7,  w: 22,    rot: -2,    z: 7 },
    },
  },
  phone: {
    boxCm: [35, 63.2],
    objects: {
      laptop:    { x: 48.6,  y: 14.8,  w: 84,    rot: 3,     z: 1 },
      folder:    { x: 30,    y: 57.4,  w: 52,    rot: 2,     z: 3 },
      phone:     { x: 82.4,  y: 82.4,  w: 26,    rot: 0.7,   z: 4 },
      card:      { x: 22,    y: 84.2,  w: 33,    rot: 2,     z: 6 },
      nametag:   { x: 60,    y: 55.9,  w: 33,    rot: -3.9,  z: 9 },
      shirt:     { x: 67.5,  y: 41.9,  w: 60,    rot: 2,     z: 2 },
      glasses:   { x: 78,    y: 60,    w: 33,    rot: 4,     z: 10 },
      earphones: { x: 54,    y: 90.2,  w: 23,    rot: 82.3,  z: 5 },
      pen:       { x: 13.8,  y: 66.7,  w: 8.4,   rot: 1.1,   z: 8 },
      usb:       { x: 23.1,  y: 92.9,  w: 22,    rot: -2,    z: 7 },
    },
  },
};
