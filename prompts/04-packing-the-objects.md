Phase 4 — pack the box.
Place all 14 objects from public/assets/objects/ inside the box using the positions, sizes and rotations from the Figma frames (layer names obj-*). Real-world scale. Objects overlap and sit at slightly different heights; each casts a soft shadow from the top-left light.
Hover: lift, bigger softer shadow, a typed label (Special Elite) naming the object. Only clickable objects get the pointer cursor and keyboard focus.
Make every clickable object a real accessible button (label, focus ring, Enter to open).
Add the one-time hint and the full HR shortcut bar.
Positions live in src/content/layout.ts (desktop, tablet, phone), not inside components.
