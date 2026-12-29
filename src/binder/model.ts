import { boxPicture, objects, type Point } from '../content/objects';

/* ------------------------------------------------------------------
   THE BINDER AS NUMBERS: where everything is and how it moves.
   Sizes are in page px (a page is 640 × 800, on phones 390 × 640). x runs along the page
   from the rings, y up the page, z away from the desk.
   ------------------------------------------------------------------ */
export const tuning = {
  tilt: 25, tiltPhone: 9, tiltFan: 50,        // camera angle in degrees
  lift: { k: 95, c: 17 },                     // stiffness and damping: the binder leaving the box
  cover: { k: 42, c: 11.5 },                  // the cover: heavy board
  page: { k: 62, c: 14.2 },                   // one page
  riffle: { k: 120, c: 20 },                  // several pages one after another
  follow: { k: 420, c: 38 },                  // a page under your finger
  fan: { k: 46, c: 12.5 },
  spin: { k: 130, c: 21 },                    // turning the whole binder with the mouse
  closedSpin: [-16, 3],                       // the closed binder lies a little turned, so its side shows
  bend: 0.17,                                 // how far the free edge runs ahead of the rings
  unwind: 0.85, retie: 0.5,                   // seconds for the string
  between: 0.085,                             // seconds between two pages when flipping through
};

export const segments = 32;
export const tabHeight = 58;
const bar = 48, controls = 64;
const fov = 18;
const rad = Math.PI / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => { const s = clamp(t); return s * s * (3 - 2 * s); };

class Spring {
  v = 0; to: number;
  constructor(public x: number, public k: number, public c: number) { this.to = x; }
  scale = 1; // how large a difference still counts
  set({ k, c }: { k: number; c: number }) { this.k = k; this.c = c; }
  jump() { this.x = this.to; this.v = 0; }
  /** true while it still moves */
  step(dt: number) {
    if (this.x === this.to && !this.v) return false;
    for (let left = dt; left > 1e-6; left -= 1 / 240) {
      const h = Math.min(left, 1 / 240);
      this.v += (this.k * (this.to - this.x) - this.c * this.v) * h;
      this.x += this.v * h;
    }
    if (Math.abs(this.to - this.x) < 0.0009 * this.scale && Math.abs(this.v) < 0.02 * this.scale) this.jump();
    return true;
  }
}

type Pose = { x: number; y: number; k: number; rot: number; tilt: number };
type XYZ = [number, number, number];
export type Goal = 'home' | 'closed' | 'open';
export type Box = { x: number; y: number; w: number; h: number; rot: number };

export class Book {
  // --- sizes ---
  u: number; X0: number; coverW: number; coverH: number; coverX: number; boardW: number; closedGap: number; ring: number;
  buttons: { a: Point; d: number; r: number }; // a on the cover, the other one d further to the right
  // --- what moves ---
  goal: Goal = 'closed';
  fly = new Spring(0, tuning.lift.k, tuning.lift.c);
  cover = new Spring(0, tuning.cover.k, tuning.cover.c);
  fan = new Spring(0, tuning.fan.k, tuning.fan.c);
  yaw = new Spring(0, tuning.spin.k, tuning.spin.c);   // degrees, left-right
  pitch = new Spring(0, tuning.spin.k, tuning.spin.c); // degrees, up-down
  spinning = false;
  /** how high the pile of unturned pages is */
  get pile() { const i = this.sheets.findIndex((s) => s.x < 0.01); return i < 0 ? 0 : this.level(i, false) - 0.7; }
  string = 0; // 0 = tied, 1 = unwound
  sheets: Spring[];
  lead: number[]; // 1 = the free edge runs ahead to the left, -1 = to the right
  private leadTo: number[];
  twist = 0;
  at = 0; // how many sheets lie on the left
  dragging = -1;
  private plan: { sheet: number; to: number; in: number }[] = [];
  private poses!: { home: Pose; closed: Pose; open: Pose; fan: Pose };
  pose!: Pose;
  /** the photo of the folder: size and place on the cover */
  photo: { w: number; h: number; x: number; y: number; turn: number };
  /** the pages of a phone are taller than the binder in the box: it lies there a little squeezed */
  private squeeze: number;
  /** On a phone held sideways the page is taller than the screen: how far it can slide, and how far it has. */
  overflow = 0;
  slid = 0;
  onTurn = () => {};
  onBoard = () => {};

  constructor(public W: number, public H: number, public count: number, public spread: boolean, public still: boolean, from: Box, public width: number, public height: number) {
    const u = (this.u = Math.max(0.72, W / 640));
    this.X0 = 8 * u;
    this.coverX = -26 * u;
    this.coverW = W + 40 * u;
    this.coverH = H + 36 * u;
    this.boardW = W + 34 * u;
    this.ring = 22 * u;
    this.closedGap = 38 * u;
    this.buttons = { a: [W * 0.74 - this.coverX, -H * 0.02], d: W * 0.235, r: 15 * u };
    this.sheets = Array.from({ length: count }, () => new Spring(0, tuning.page.k, tuning.page.c));
    this.lead = this.sheets.map(() => 1);
    this.leadTo = [...this.lead];
    // binder.webp is a picture of this very binder with pages of 640 × 800, seen from above (see boxPicture in objects.ts).
    const { perUnit, middle: [mx, my], turn } = boxPicture, [iw, ih] = objects.folder.imagePx, wide = this.coverW / 680;
    this.photo = { w: (iw / perUnit) * wide, h: (ih / perUnit) * wide, turn: turn * rad, x: mx * wide, y: my * wide };
    this.squeeze = (836 / 680) / (this.coverH / this.coverW);
    this.yaw.scale = this.pitch.scale = 30;
    this.resize(from, width, height);
    if (still) { this.fly.x = this.fly.to = 1; this.pose = this.poses.closed; this.place(); }
  }

  /** x of the middle of the closed binder */
  get middle() { return this.coverX + this.coverW / 2; }
  /** pages that can still be turned: the last one stays on the right */
  get last() { return this.count - 1; }

  resize(from: Box, width: number, height: number) {
    this.width = width; this.height = height;
    const { W, H, u } = this, up = H / 2, tab = this.spread ? tabHeight : 0;
    const tilt = (this.spread ? tuning.tilt : width < 600 ? tuning.tiltPhone : 16) * rad;
    const top = bar + (this.spread ? 14 : 58), room = { left: 10, right: width - 10, top, bottom: height - controls - 6 };
    this.overflow = this.spread || height >= 560 ? 0 : Math.max(0, 640 - (room.bottom - top));
    this.slid = Math.min(this.slid, this.overflow);
    const block = (x0: number, x1: number, y0: number, y1: number, z = 0): XYZ[] => [[x0, y0, z], [x1, y0, z], [x0, y1, z], [x1, y1, z]];
    const edge = 18 * u;
    const closed = this.fit(block(this.coverX, this.boardW, -up - edge, up + edge, this.closedGap + 8), tilt, { ...room, top: bar + 46, bottom: room.bottom - 14 }, this.middle);
    const open = this.spread
      ? this.fit([...block(-W - 44 * u, this.boardW, -up - edge, up + edge), ...block(-W, W, 0, up + tab)], tilt, room, 0)
      : this.fit(block(width < 600 ? 0 : -20, W + this.X0 + 2, -up - 4, up + 4, 20), tilt, { ...room, left: 4, right: width - 4, bottom: room.bottom + this.overflow }, (W + this.X0) / 2);
    const stand = W * 0.9;
    const fan = this.fit([...block(-W * 0.92, W * 0.92, -up, up + tab, W * 0.35), ...block(-W * 0.4, W * 0.4, -up, up + tab, stand), ...block(-W, W, -up - edge, up + edge)], tuning.tiltFan * rad, room, 0);
    // the place in the box, seen from straight above
    const k = from.w / this.photo.w, rot = -(from.rot * rad + this.photo.turn), { x: mx, y: my } = this.photo;
    const home = { x: from.x - width / 2 - k * (mx * Math.cos(rot) - my * Math.sin(rot)), y: height / 2 - from.y - k * (mx * Math.sin(rot) + my * Math.cos(rot)), k, rot, tilt: 0 };
    this.poses = { home, closed, open, fan };
    this.place();
  }

  /** Straight to the open binder, without the way there. */
  skipToOpen() {
    this.goal = 'open';
    this.string = 1;
    for (const spring of [this.fly, this.cover]) { spring.to = 1; spring.jump(); }
    this.place();
    return this;
  }

  private get distance() { return this.height / 2 / Math.tan((fov / 2) * rad); }
  get camera() { const d = this.distance, t = this.pose.tilt; return { fov, d, position: [0, -Math.sin(t) * d, Math.cos(t) * d] as XYZ, up: [0, Math.cos(t), Math.sin(t)] as XYZ }; }

  /** The point the binder turns about, in the world. */
  get pivot(): XYZ {
    const c = smooth(this.cover.x), x = this.spread ? this.middle * (1 - c) : this.middle, { pose } = this;
    return [pose.x + pose.k * x * Math.cos(pose.rot), pose.y + pose.k * x * Math.sin(pose.rot), 0];
  }
  /** Turned about the pivot by the mouse: first left-right, then up-down. */
  private spin([x, y, z]: XYZ, back = false): XYZ {
    const a = this.yaw.x * rad, b = this.pitch.x * rad, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    if (back) { const Y = y * cb + z * sb, Z = -y * sb + z * cb; return [x * ca - Z * sa, Y, x * sa + Z * ca]; }
    const X = x * ca + z * sa, Z = -x * sa + z * ca;
    return [X, y * cb - Z * sb, y * sb + Z * cb];
  }
  /** Page px → screen px. */
  project([x, y, z]: XYZ, pose = this.pose): Point {
    const c = Math.cos(pose.rot), s = Math.sin(pose.rot), d = this.distance;
    let X = pose.x + pose.k * (x * c - y * s), Y = pose.y + pose.k * (x * s + y * c), Z = pose.k * z * this.depth(pose);
    if (pose === this.pose && (this.yaw.x || this.pitch.x)) {
      const [px, py] = this.pivot;
      [X, Y, Z] = this.spin([X - px, Y - py, Z]);
      X += px; Y += py;
    }
    const far = d + Y * Math.sin(pose.tilt) - Z * Math.cos(pose.tilt);
    return [this.width / 2 + (X * d) / far, this.height / 2 - ((Y * Math.cos(pose.tilt) + Z * Math.sin(pose.tilt)) * d) / far];
  }
  /** Screen px → page px on the level z of the open binder. */
  unproject([sx, sy]: Point, z = 0): Point {
    const { x, y, k, tilt } = this.pose, d = this.distance, [px, py] = this.pivot;
    const a = (sx - this.width / 2) / d, b = (this.height / 2 - sy) / d, c = Math.cos(tilt), s = Math.sin(tilt);
    const eye = this.spin([-px, -s * d - py, c * d], true), way = this.spin([a, b * c + s, b * s - c], true);
    const t = (z * k - eye[2]) / way[2];
    return [(eye[0] + way[0] * t + px - x) / k, (eye[1] + way[1] * t + py - y) / k];
  }
  /** Turn the whole binder, in degrees. */
  look(yaw: number, pitch: number) {
    this.yaw.to = clamp(this.yaw.to + yaw, -62, 62);
    this.pitch.to = clamp(this.pitch.to + pitch, -24, 34);
    this.spinning = true;
  }
  get stretch() { return mix(this.squeeze, 1, clamp(this.fly.x)); }
  /** The binder is flat like the photo while it lies in the box and gets its thickness on the way up. */
  depth(pose = this.pose) { return pose === this.pose ? mix(0.01, 1, smooth(this.fly.x * 1.4)) : 1; }

  private fit(points: XYZ[], tilt: number, room: { left: number; right: number; top: number; bottom: number }, middle: number): Pose {
    let low = 0.05, high = 3, best!: Pose;
    const x = (room.left + room.right) / 2 - this.width / 2;
    for (let i = 0; i < 22; i++) {
      const k = (low + high) / 2, pose = { x: x - middle * k, y: 0, k, rot: 0, tilt };
      let box = { l: 0, r: 0, t: 0, b: 0 };
      for (let n = 0; n < 4; n++) {
        const at = points.map((p) => this.project(p, pose));
        box = { l: Math.min(...at.map((p) => p[0])), r: Math.max(...at.map((p) => p[0])), t: Math.min(...at.map((p) => p[1])), b: Math.max(...at.map((p) => p[1])) };
        pose.y += ((box.t + box.b) / 2 - (room.top + room.bottom) / 2) / Math.cos(tilt);
      }
      if (box.b - box.t <= room.bottom - room.top && box.l >= room.left && box.r <= room.right) { low = k; best = pose; } else high = k;
      best ??= pose;
    }
    return best;
  }

  private place() {
    const { home, closed, open, fan } = this.poses, c = smooth(this.cover.x), f = this.fan.x, l = this.fly.x;
    const at = (key: keyof Pose) => mix(home[key], mix(mix(closed[key], open[key], c), fan[key], f), l);
    this.pose = { x: at('x'), y: at('y') + this.slid * c * l, k: at('k'), rot: at('rot'), tilt: at('tilt') };
  }

  slide(by: number) {
    this.slid = clamp(this.slid + by, 0, this.overflow);
    this.place();
  }

  // --- the pages ---
  /** Turn to a spread, page by page. */
  goTo(at: number) {
    const to = clamp(Math.round(at), 0, this.last);
    if (to === this.at) return;
    const steps = Math.abs(to - this.at), way = to > this.at ? 1 : -1;
    const pace = steps > 1 ? tuning.riffle : tuning.page;
    let wait = 0;
    for (let n = 0; n < steps; n++) {
      const sheet = way > 0 ? this.at + n : this.at - 1 - n;
      this.sheets[sheet].set(pace);
      this.plan = this.plan.filter((step) => step.sheet !== sheet);
      this.plan.push({ sheet, to: way > 0 ? 1 : 0, in: wait });
      wait += tuning.between;
    }
    this.at = to;
    this.slid = 0;
    if (this.still) { this.plan = []; this.sheets.forEach((sheet, i) => { sheet.to = i < to ? 1 : 0; sheet.jump(); }); this.onTurn(); }
  }

  private grab = { at: 1, from: 0 };
  /** Take hold of the page on the right (way 1) or on the left (way -1). x, y = where, in page px. */
  startDrag(way: 1 | -1, x: number, y: number) {
    const sheet = way > 0 ? this.at : this.at - 1;
    if (sheet < 0 || sheet >= this.last || this.still) return false;
    this.dragging = sheet;
    this.grab = { at: clamp(Math.abs(x) / this.W, 0.35, 1.02), from: way > 0 ? 0 : 1 };
    this.sheets[sheet].set(tuning.follow);
    this.leadTo[sheet] = way;
    this.twist = clamp((y / this.H) * 2, -1, 1);
    this.onTurn();
    return true;
  }
  drag(x: number) {
    if (this.dragging < 0) return;
    this.sheets[this.dragging].to = clamp(Math.acos(clamp(x / (this.W * this.grab.at), -1, 1)) / Math.PI, 0.004, 0.996);
  }
  /** Past halfway the page falls over, otherwise back. A quick swipe also counts. */
  drop(flick = 0) {
    const i = this.dragging;
    if (i < 0) return;
    const sheet = this.sheets[i], over = flick ? flick > 0 : sheet.to > 0.5;
    this.dragging = -1;
    sheet.set(tuning.page);
    sheet.to = over ? 1 : 0;
    this.leadTo[i] = over ? 1 : -1;
    this.at = over ? i + 1 : i;
  }

  private facing: Goal = 'home';
  /** Moves everything on by dt seconds. Returns true while something moves. */
  step(dt: number) {
    const { goal, still } = this;
    let busy = false;
    const down = goal !== 'open';
    if (down) {
      this.fan.to = 0;
      if (this.at) { this.at = 0; const far = this.sheets.filter((s) => s.to > 0).length; this.plan = this.sheets.slice(0, far).map((_, i) => ({ sheet: i, to: 0, in: (far - 1 - i) * 0.03 })); this.sheets.forEach((s) => s.set(tuning.riffle)); if (far) this.onTurn(); }
    }
    for (const step of this.plan) {
      step.in -= dt;
      if (step.in > 0) continue;
      const sheet = this.sheets[step.sheet];
      sheet.to = step.to;
      this.leadTo[step.sheet] = step.to ? 1 : -1;
      if (!down) this.onTurn();
    }
    if (this.plan.length) { busy = true; this.plan = this.plan.filter((step) => step.in > 0); }

    const flat = Math.max(0, ...this.sheets.map((s) => s.x)) < 0.3 && this.fan.x < 0.3;
    const cover = goal === 'open' ? (this.string > 0.93 ? 1 : 0) : flat && !this.plan.length ? 0 : this.cover.to;
    if (cover !== this.cover.to) { this.cover.to = cover; this.cover.set(cover ? tuning.cover : { k: 70, c: 16.6 }); this.onBoard(); }
    const untied = goal === 'open' ? this.fly.x > 0.9 : this.cover.x > 0.04;
    const string = clamp(this.string + (untied ? dt / tuning.unwind : -dt / tuning.retie));
    if (string !== this.string) { this.string = string; busy = true; }
    const fly = goal === 'home' && this.string < 0.02 && this.cover.x < 0.02 ? 0 : goal === 'home' ? this.fly.to : 1;
    if (fly !== this.fly.to) { this.fly.to = fly; this.fly.set(fly ? tuning.lift : { k: 105, c: 20 }); busy = true; }

    // Lying closed it shows its side; reading and going home it lies straight. In between you can turn it as you like.
    const facing = goal === 'open' && this.string < 0.93 ? this.facing : goal;
    if (facing !== this.facing) { this.facing = facing; [this.yaw.to, this.pitch.to] = facing === 'closed' ? tuning.closedSpin : [0, 0]; }
    if (still) { this.yaw.jump(); this.pitch.jump(); }
    const turned = [this.yaw, this.pitch].map((spring) => spring.step(dt));
    this.spinning = turned.some(Boolean);
    if (still) {
      this.fly.to = 1; this.fly.jump();
      this.string = this.cover.to = goal === 'open' ? 1 : 0;
      this.cover.jump(); this.fan.jump();
    }
    for (const spring of [this.fly, this.cover, this.fan, ...this.sheets]) busy = spring.step(dt) || busy;
    this.sheets.forEach(({ x }, i) => { this.lead[i] = x < 0.02 || x > 0.98 ? this.leadTo[i] : mix(this.leadTo[i], this.lead[i], Math.exp(-dt * 9)); });
    if (this.dragging < 0) this.twist *= Math.exp(-dt * 7);
    this.place();
    return busy || this.dragging >= 0;
  }
  get landed() { return this.goal === 'home' && this.fly.to === 0 && this.fly.x === 0; }

  // --- the shape of one sheet ---
  level(i: number, left: boolean) {
    const open = Math.min(2.2, 18 / this.count), shut = (this.closedGap - 3) / (this.count + 1);
    const gap = mix(shut, open, clamp(this.cover.x));
    return 1.2 + (left ? i + 1 : this.count - i) * gap;
  }
  /** The curve of sheet i at height v (−0.5 bottom … 0.5 top): x and z for every segment, from the rings to the free edge. */
  curve(i: number, v: number, out: Float32Array) {
    const p = clamp(this.sheets[i].x, -0.02, 1.02), up = Math.sin(Math.PI * clamp(p)), f = this.fan.x;
    const bend = tuning.bend * this.lead[i] * up, turn = p + (this.dragging === i || this.twist ? this.twist * v * 0.09 * up : 0);
    const angle = mix(168, 13, (i + 0.5) / this.count) * rad, lean = 0.3 * Math.cos(angle) + 0.07;
    const root = mix(Math.PI * (turn - bend), angle + lean, f), tip = mix(Math.PI * (turn + bend), angle - lean * 1.2, f);
    let x = this.X0 * Math.cos(root), z = mix(this.level(i, false), this.level(i, true), clamp(p)) + up * this.ring * 0.4 + f * this.ring * 0.4 * Math.sin(angle);
    const step = this.W / segments;
    for (let j = 0; j <= segments; j++) {
      out[j * 2] = x; out[j * 2 + 1] = z;
      const a = root + ((tip - root) * (j + 0.5)) / segments;
      x += Math.cos(a) * step; z += Math.sin(a) * step;
    }
  }
  /** The corners on the screen of a page lying flat: top-left, top-right, bottom-right, bottom-left. */
  corners(side: 'left' | 'right', extra = 0): [Point, Point, Point, Point] {
    const z = side === 'right' ? this.level(this.at, false) : this.at ? this.level(this.at - 1, true) : 0.8;
    const [a, b] = side === 'right' ? [this.X0, this.X0 + this.W] : [-this.X0 - this.W, -this.X0];
    const up = this.H / 2;
    return [this.project([a, up + extra, z]), this.project([b, up + extra, z]), this.project([b, -up, z]), this.project([a, -up, z])];
  }
  /** A piece of the top edge of sheet i (s0…s1 px from the rings, y0…y1 above the page) on the screen. */
  onSheet(i: number, s0: number, s1: number, y0: number, y1: number): Point[] {
    const line = new Float32Array((segments + 1) * 2);
    this.curve(i, 0.5, line);
    const at = (s: number): [number, number] => {
      const t = clamp(s / this.W) * segments, j = Math.min(segments - 1, Math.floor(t)), r = t - j;
      return [mix(line[j * 2], line[j * 2 + 2], r), mix(line[j * 2 + 1], line[j * 2 + 3], r)];
    };
    const [xa, za] = at(s0), [xb, zb] = at(s1), up = this.H / 2;
    return [this.project([xa, up + y1, za]), this.project([xb, up + y1, zb]), this.project([xb, up + y0, zb]), this.project([xa, up + y0, za])];
  }

  /** The string, from the button on the cover: wound in figures of eight, then its loose end. Points on the cover. */
  stringPath(): XYZ[] {
    const { a: [ax, ay], d, r } = this.buttons, top = 8 + 5 * this.u;
    const reach = Math.acos((2 * r) / d), wound: XYZ[] = [];
    const arc = (cx: number, from: number, to: number, z: number) => { for (let n = 0; n <= 12; n++) { const t = from + ((to - from) * n) / 12; wound.push([cx + r * Math.cos(t), ay + r * Math.sin(t), z]); } };
    for (let loop = 0; loop < 2; loop++) {
      arc(ax, 2 * Math.PI - reach, reach, top + loop * 2.4);
      arc(ax + d, Math.PI + reach, 3 * Math.PI - reach, top + 1.2 + loop * 2.4);
    }
    arc(ax, 2 * Math.PI - reach, Math.PI * 0.9, top + 5);
    const eased = smooth(this.string), length = (p: XYZ, q: XYZ) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    let total = 0;
    for (let n = 1; n < wound.length; n++) total += length(wound[n - 1], wound[n]);
    let left = mix(total, r * 1.2, eased);
    const path: XYZ[] = [wound[0]];
    let way: Point = [0, -1];
    for (let n = 1; n < wound.length && left > 0; n++) {
      const l = length(wound[n - 1], wound[n]), t = Math.min(1, left / l), p = wound[n - 1], q = wound[n];
      way = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      if (l > r) for (let s = 1; s < 5; s++) if ((s / 5) < t) path.push([mix(p[0], q[0], s / 5), mix(p[1], q[1], s / 5), mix(p[2], q[2], s / 5)]);
      path.push([mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)]);
      left -= l;
    }
    // the loose end leaves along the last direction and sinks towards the bottom of the cover
    const loose = mix(120, 210, eased) * this.u, lift = Math.sin(Math.PI * this.string) * 55 * this.u, soft = mix(16, 60, Math.sin(Math.PI * this.string)) * this.u;
    let [x, y, z] = path[path.length - 1];
    for (let n = 1; n <= 16; n++) {
      const s = (loose * n) / 16, e = Math.exp(-s / soft), sway = Math.sin(s / (26 * this.u)) * 0.35;
      const dx = way[0] * e + (sway + 0.1) * (1 - e), dy = way[1] * e - (1 - e), l = Math.hypot(dx, dy) || 1;
      x += (dx / l) * (loose / 16); y += (dy / l) * (loose / 16);
      path.push([x, y, mix(z, 10, clamp(n / 6)) + lift * Math.sin((n / 16) * 2.2)]);
    }
    return path;
  }
}
