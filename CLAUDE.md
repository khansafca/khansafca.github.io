# The Career Delivery Box

Khansa Farras Callista Armandsyah's portfolio. The visitor is the hiring team unpacking a new colleague's moving-in box.
Read docs/brief.md for the full idea and prompts/00-master-prompt.md for the spec.

## Rules
- All portfolio text lives in src/content/portfolio.ts. Never invent claims, numbers, results, skills, dates or links. Missing content: render nothing (TODO allowed only in dev).
- Downloads come from src/content/files.ts and appear only when the file exists in public/files/.
- Palette only: #F3E8DA #6B1F27 #3B2419 #0C0C00 #696A70 #6B4A32 #E8DDD2 #B08A4D #556149.
- Fonts: Pinyon Script, Cormorant Garamond, Special Elite, Hanken Grotesk.
- Layout: object positions live in src/content/layout.ts (desktop, tablet, phone). The first values were estimated from the reference images in docs/reference/; after that, Khansa arranges objects with the /#edit layout editor and layout.ts is the source of truth.
- docs/reference/*.png are AI-generated mood and composition references. Use them for arrangement, lighting and colour only. Never ship them as assets and never copy their distortions (warped phone, garbled keyboard).
- Exactly 10 objects: laptop, folder, phone, business card, name tag, shirt and tie, glasses, earphones, pen, USB drive. Listed once in src/content/objects.ts (id, label, size, image file, clickable, text area).
- Every object uses its image from public/assets/objects/. Code only draws real text inside the image's measured `area` in objects.ts: laptop screen, phone screen, back of the business card, and the folder's papers. The name tag's photo and text stay exactly as they are in nametag.webp; never draw over them.
- The empty-box photos and the position of the box floor in them are in src/content/scene.ts.
- No Figma and no Higgsfield in this project.
- One light direction: soft daylight from the top-left, for every object, shadow and texture.
- No generated text in images. No emoji. Lucide icons only in on-screen controls.
- Check docs/not-ai-checklist.md before calling a visual phase done.
- Work one phase at a time (prompts/01–10). After each phase: run `npm run build`, list what to check in the browser, wait for approval.

## Stack
Vite + React + TypeScript, Tailwind, React Three Fiber + drei, Framer Motion, Lucide React.
GitHub Pages via .github/workflows/deploy.yml. `base` in vite.config.ts is '/' because the repo is khansafca.github.io. Work on the `career-box` branch; pushing to `main` replaces the live site.

## Commands
- `npm run dev` — local site
- `npm run dev -- --host` — open on a phone on the same Wi-Fi
- `npm run build` — production build into dist/

## Assets
- public/assets/objects/ — top-down object cutouts, one WebP per object (transparent, ≤ 400 KB each)
- public/assets/scene/ — the empty open box, desktop and portrait (full-size originals are in originals/, ignored by Git)
- public/assets/photos/ — Khansa's real photos
- public/assets/legacy/ — everything from the previous site (portrait, stickers, locket, certificates, project images)
- docs/moodboard/ — references (see docs/brief.md for what each one is for)

## Don't
- Don't commit .env files or anything with keys.
