# The Career Delivery Box

Khansa's portfolio. `npm install` once, then `npm run dev` to see it locally and `npm run build` to build it.
Work happens on the `career-box` branch; pushing to `main` publishes the site.

- `CLAUDE.md` — rules Claude Code reads at the start of every session
- `prompts/00-master-prompt.md` — paste first, in plan mode
- `prompts/01` … `10` — paste one phase at a time
- `src/content/portfolio.ts` — every word on the site (fix the TODOs)
- `src/content/files.ts` — what the USB drive and Download CV show
- `docs/brief.md` — the idea, objects, moodboard notes, photos still needed
- `docs/reference/` — layout reference images made in ChatGPT (desktop, tablet, phone)
- `src/content/objects.ts` — the 10 objects: name, size, image file, clickable or not, where text goes
- `src/content/layout.ts` — where each object sits; edit by dragging at `/#edit` while `npm run dev` runs
- `docs/asset-prompts.md` — image prompts for objects and textures
- `docs/not-ai-checklist.md` — the polish checklist
- `docs/moodboard/` — your references
- `public/assets/legacy/` — all images from the current site
- `.github/workflows/deploy.yml` — publishes to GitHub Pages on every push to main
