# Not-AI checklist

Claude Code: check the site against every rule below in phase 9. Khansa: check it yourself before launch.

## Assets
- Real photos of Khansa's own items wherever possible (name tag, glasses, business card). Generated images only for what she does not own.
- Every object photographed or generated from straight above, soft daylight from the top-left, same white balance. One light direction for the whole scene.
- No generated text anywhere. Labels, stamps, barcodes and screen text are typed with real fonts in code.
- Inspect every generated image at 100 %: warped logos, melted keys on the laptop, extra earphone tips, wrong number of shirt buttons, nonsense letters. Regenerate or retouch.
- Real logos only from official files (UNJ, Bank Mandiri), used small and only where they belong (the Education paper, the name tag).

## Composition
- No even grid. Objects overlap, sit at slightly different angles (1° to 7°), and fill the box like real packing, heavy items at the bottom.
- Real-world scale between objects. A business card is about 29 % of a laptop's width.
- Small imperfections: a tape edge lifted, a crease on the shipping label, a scuffed box corner.

## Style
- Only the nine palette colours. No purple-blue gradients, no glassmorphism (one exception, chosen by Khansa: the on-screen controls in src/controls/ are glass; papers, cards and objects never are), no neon glows, no drop shadows that ignore the light direction.
- Fonts: Pinyon Script, Cormorant Garamond, Special Elite, Hanken Grotesk. No Inter/Poppins defaults.
- No emoji. Lucide icons only in on-screen controls, never on objects.
- Rounded corners only where the real object is rounded (the glass controls are).

## Motion
- Springs with weight: paper light and quick, laptop heavy and slow, flaps with a slight overshoot. No linear easing, no fade-up-on-scroll.
- Motion has a cause: things move because they were clicked, not to decorate.
- Quiet, real sounds (cardboard, tape, paper), off by default on phones, toggle always visible.

## Words
- Only Khansa's own words from portfolio.ts. No "passionate", "leveraging", "cutting-edge", "unlock", "seamless", "journey", "elevate".
- UI microcopy is short and plain: "Download CV", "Back to box", "View as list".
- Handwritten touches use a scan of Khansa's real handwriting (a signature on the thank-you paper), not a handwriting font.

## Personal details that only she would include
- Bekasi on the sender line, an Indonesian postmark style stamp, the Mandiri lanyard, UNJ on the Education paper.
- One small, true personal object (a keepsake from the old site, e.g. the locket with her photo) tucked in a corner.
