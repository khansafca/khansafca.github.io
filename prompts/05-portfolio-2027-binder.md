Phase 5 — "Portfolio 2027", the 3D binder.

Reference: docs/reference/binder-flip.webm and docs/reference/binder-pages.json. Extract a frame every 0.25 s with ffmpeg into docs/reference/binder-frames/, study them, then delete that folder. Copy the interaction and the feel only. The video and JSON come from another studio's product, so do not copy their artwork, stickers, food content, title or name.

What the reference shows, and what to build the same way:
a) Closed binder: a hard cover with a small black nameplate, tied shut with a red-and-white string around two buttons. Clicking unwinds the string and the cover swings open on its hinge.
b) Open spread lying on the desk, seen from slightly above (camera tilted about 25°): two pages, six metal binder rings in the spine, coloured numbered tabs along the top edge.
c) Page turn: the page rotates around the rings with a real bend. The free edge leads, the paper curls, and its shadow sweeps across the page beneath.
d) Fan view: the camera tilts further and every page stands up, curved, fanned around the spine, so you can see them all at once.

Build:
1. Click the folder: it lifts out of the box toward the camera, the camera tilts from top-down to about 25° as it arrives, and the closed binder shows the cover "Portfolio 2027" with my name on the black nameplate. Click or tap: the string unwinds, the cover opens.
2. Pages, each a real 3D sheet with a front and a back, in this order: About Me, Work Experience, Projects, Education, Organizations, Committees & Events, Programs Outside University, Certifications, Download CV, Thank You (always last). Tabs numbered 01–10 along the top edge in my palette colours; clicking a tab flips quickly through to that section, page by page.
3. Turning: drag a page corner with mouse or finger and the page follows with its bend; release past halfway to finish the turn, otherwise it falls back. Clicking a page's outer edge, the arrow keys and swiping also turn. A paper sound on each turn (respects the Sound switch).
4. A "Fan" button toggles the fan view; clicking a page in the fan opens that spread.
5. Page content: like the reference JSON, each page is a list of placed items with x, y, w, h (0–1 of the page) and rot. Create src/content/folder-pages.ts in that shape. Item types for my portfolio: polaroid (my photos from public/assets/photos and legacy, caption, clip or tape), paper card (heading in Pinyon Script, body in Cormorant Garamond), typed label (Special Elite on a black strip, like my old site), stat badge, tape strip, stamp (for example "UNJ · PHYSICS · 2025"), logo sticker (UNJ and Mandiri from public/assets/legacy) and link button (Download CV, email, WhatsApp). Items point to content in portfolio.ts by section and field; never copy the text into folder-pages.ts. Page backgrounds come from my palette (linen, kraft, cream, sage tint, wine tint), each page slightly different, like the reference.
6. Each page's content is rendered by the shared section components in src/sections/, the same ones the other objects open.
7. Text must stay sharp: while a page moves it may be a texture, but when a spread is at rest its text is real HTML — selectable, links clickable — aligned exactly with the 3D page.
8. The #edit editor also edits binder pages: choose a page, select an item, drag, rotate, resize, bring forward or back; Save writes src/content/folder-pages.ts.
9. Close (button, Esc or clicking outside): the pages settle, the cover closes, the string reties, and the binder returns to its exact place in the box.
10. Phone: one page at a time at full width, swipe to turn with the same bend; the Fan view becomes a horizontal strip of page thumbnails.
11. prefers-reduced-motion: no bending or camera moves; pages crossfade.

Performance: under 60k triangles for the binder, page textures at most 2048 px, binder code and textures load only on the first click.
When done, show me screenshots of: closed binder, cover opening, a spread, a page mid-turn, the fan view, and the phone view.
