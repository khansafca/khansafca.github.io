Phase 4 — pack the box, and the layout editor.
Read src/content/objects.ts and src/content/layout.ts. Place all 10 objects inside the box using layout.ts for the current screen size (desktop, tablet or phone): x and y are the object's centre as a percentage of the box interior, w its width as a percentage of the interior width, rot in degrees, z the stacking order.
If an object's image is missing from public/assets/objects/, draw a placeholder: a rounded rectangle at the object's real-world proportions (objects.ts), in a muted tone from the palette, with its label typed in Special Elite. Replacing the placeholder must only need the WebP to be added.
The box photo and the floor position come from src/content/scene.ts. The name tag is shown exactly as in nametag.webp.
Objects sit at slightly different heights by z; each casts a soft shadow from the top-left light.
Hover on an object that holds something: it lifts, its shadow grows and softens, and a small typed label (Special Elite) says what is inside, not what the object is: laptop "Projects", name tag "Work Experience", business card "About Me", phone "Organizational Experience", USB drive "Certificates", shirt and tie "Education", earphones "Music Player", folder "Portfolio 2027" (everything together). The words live in inTheBox in src/content/portfolio.ts.
These eight get the pointer cursor, keyboard focus and a real accessible button named with the same label. The glasses and the pen are packing details: no label, no lift, no pointer cursor, no keyboard focus, not clickable.
Add the one-time hint and the full HR shortcut bar.

Layout editor (dev only, like the #edit editor on my old site):
- Opens at /#edit while `npm run dev` runs. It must not exist in the production build.
- Click to select an object; drag to move; a corner handle to resize (keeps proportions); a top handle to rotate; buttons for bring forward / send backward; arrow keys nudge by 0.5 %.
- A switch for desktop / tablet / phone that also resizes the preview to 1440×900, 834×1194 or 390×844.
- A toggle that shows the matching docs/reference/*.png faintly behind the box, so I can line objects up with it.
- Save writes src/content/layout.ts through a small Vite dev-server plugin (POST to a dev-only endpoint), keeping the file readable and formatted. Reset reloads the last saved file.
When done, tell me exactly how to open the editor and what to try.
