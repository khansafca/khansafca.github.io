Read CLAUDE.md, docs/brief.md, docs/reference/README.md, src/content/objects.ts, src/content/layout.ts and src/content/portfolio.ts before anything else. Then make a plan only. Do not write code until I approve the plan.

PROJECT
"The Career Delivery Box", the personal portfolio of Khansa Farras Callista Armandsyah (Data Analyst & Scientist, Machine Learning Engineer).
The visitor plays the hiring team receiving a new colleague's moving-in box. They should feel they are physically unpacking a carefully prepared introduction to a future teammate. It must still let a busy recruiter find the CV and contact details in under 10 seconds.

STACK
Vite + React + TypeScript, Tailwind CSS, React Three Fiber + @react-three/drei for the 3D scene, Framer Motion for 2D overlays, Lucide React only for on-screen controls. Static build deployed to GitHub Pages at base '/career-box/' (vite.config.ts). No backend.

CONTENT RULES
- Every word comes from src/content/portfolio.ts. Never write new claims, numbers, results, skills or experience. Where something is missing, render nothing or a clearly marked TODO in dev builds only.
- Downloadable files appear only when the file exists in public/files/.
- Text is real HTML text (selectable, searchable, readable by screen readers), never baked into images.

VISUAL DIRECTION
- Palette only: #F3E8DA #6B1F27 #3B2419 #0C0C00 #696A70 #6B4A32 #E8DDD2 #B08A4D #556149.
- Fonts: Pinyon Script (headings, sparingly), Cormorant Garamond (body), Special Elite (typed labels, tags), Hanken Grotesk (UI controls and small captions).
- Warm editorial stationery. Realistic packaging. Soft daylight from the top-left, the same for every object and shadow.
- Object positions come from src/content/layout.ts, first estimated from the reference images in docs/reference/ and then arranged by me in the /#edit layout editor. The reference images are AI-made: copy their arrangement, light and mood, never their distortions.
- Objects are photo cutouts from public/assets/objects/ placed on planes inside the 3D box at real-world scale, slightly rotated, overlapping like packed items. Never an even grid.

SCENE 1 — ARRIVAL
- Camera looks straight down (90 degrees) at a desk. A sealed kraft shipping box sits in the middle.
- On the box: a shipping label (To: Hiring Team · From: Khansa Farras Callista Armandsyah, Bekasi, Indonesia · Ref. no. from portfolio.ts · a barcode drawn in SVG), a HANDLE WITH CARE sticker, brown packing tape across the seam, and the line "A little package of possibilities. Click to unpack."
- Hover: box lifts a few millimetres, shadow softens. Cursor becomes a pointer.

SCENE 2 — UNPACKING
- Click: tape peels off along the seam, then the two long outer flaps open, then the two short inner flaps, each hinged at its edge with real rotation and shadows. About 2.2 seconds in total, spring easing, never linear.
- Then the camera moves down into the box until the box interior fills the screen, still looking straight down. Stay in the same scene; no page navigation.
- A Skip button is visible from the first frame and jumps straight to the open box.

SCENE 3 — INSIDE THE BOX
Objects: laptop, document folder, smartphone, business card, name tag on a lanyard, folded white shirt with a necktie, eyeglasses, earphones, pen, USB flash drive. Exactly these 10.
- Every object uses its image. Code only draws real text inside the areas measured in src/content/objects.ts (laptop screen, phone screen, back of the business card), the back of the name tag and the binder's pages. The name tag's photo and text stay exactly as they are in nametag.webp; never draw over them.
- Hover on an object that holds something: it lifts, its shadow grows and softens, and a small typed label (Special Elite) says what is inside, not what the object is: laptop "Projects", name tag "Work Experience", business card "About Me", phone "Organizational Experience", USB drive "Certificates", shirt and tie "Education", earphones "Music Player", folder "Portfolio 2027" (everything together). These are the hoverLabel values in src/content/objects.ts; the words live in inTheBox in src/content/portfolio.ts.
- Clickable, these eight (each with its own interaction):
  • Folder, "Portfolio 2027" → a 3D ring binder with every section, in this order: About Me, Work Experience, Projects, Education, Organizations, Committees & Events, Programs Outside University, Certifications, Download CV, Thank You (always last). Pages turn with a real bend; see prompts/05-portfolio-2027-binder.md.
  • Laptop, "Projects" → screen wakes, then the camera swings from the top-down view to sitting in front of the laptop. The screen shows a desktop with one folder per project in portfolio.ts. Each opens a case-study window: title, organisation, problem, what I built, tools, results (only figures already in portfolio.ts), visuals, links. A close button returns the camera to the top-down view.
  • Business card, "About Me" → flips: About Me, plus email, LinkedIn and "Save contact" (generates a .vcf).
  • Name tag, "Work Experience" → swings on its lanyard, then the badge flips over to Work Experience. Its front stays exactly as in nametag.webp.
  • Phone, "Organizational Experience" → lifts and lights up: Organizations, Committees & Events, Programs Outside University.
  • USB drive, "Certificates" → a small file explorer with the certifications from portfolio.ts; a certificate can be opened only when its file exists in public/files/.
  • Shirt and tie, "Education" → a garment label card slides out from under the collar.
  • Earphones, "Music Player" → a small music player. Only tracks I have the right to use, listed in src/content/music.ts. Nothing plays until the visitor presses play.
- Every section is built once in src/sections/ and shown both by its object and by Portfolio 2027.
- Contact details are always reachable from the bar's Contact button and the Thank You page.
- The glasses and the pen are packing details: no label, no lift, no pointer cursor, no keyboard focus, not clickable.

ALWAYS VISIBLE (HR shortcuts)
A slim bar with: Download CV, Contact, Back to box, Skip animation, Sound on/off, and "View as list" which opens a plain accessible page with all content in order (also the no-JavaScript and reduced-motion fallback).
A one-time hint after the box opens: "Almost everything in the box is clickable — try the folder or the laptop." Dismissible.

RESPONSIVE
- Desktop: full box with all objects, top-down.
- Tablet: same composition scaled; keep proportions.
- Phone (portrait): the box fills the width; tap targets at least 44 × 44 px; the laptop opens straight into its desktop as a full-screen view instead of the camera swing; a swipeable shelf of the eight clickable objects under the box, with the same labels, as a second way in.
- prefers-reduced-motion: no camera moves or flap animation; fades only.

PERFORMANCE AND QUALITY
- First load under 3 MB on the arrival scene; lazy-load the laptop and binder content.
- Device pixel ratio capped at 2 (1.5 on phones). 60 fps on a mid-range laptop.
- Lighthouse accessibility 95 or higher. Every clickable object is a real button with a label and keyboard focus (Tab moves between objects, Enter opens, Esc closes).
- Content stays in src/content/portfolio.ts; components never hard-code portfolio text.

WORK IN PHASES
Follow the phases in prompts/01–10. Finish and show me each phase before starting the next. After each phase run the build and tell me exactly what to check in the browser.
