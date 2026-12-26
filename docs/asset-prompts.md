# Asset prompts

All 10 object images are done. Keep these prompts for replacing one later (ChatGPT or your own photo).
Shoot real objects yourself where you can; generate only the rest.

## Shared ending — add to every object prompt
> photographed from directly above, 90-degree top-down flat lay, centred, the whole object in frame with margin, on a plain seamless off-white paper background (#F3E8DA), soft natural daylight from the upper left, gentle soft shadow falling to the lower right, true-to-life colours, realistic material texture, high detail, product photography, no text, no letters, no logos, no hands, no props

After generating: remove the background, check at 100 % for errors (melted keys, extra parts, fake letters), export WebP with a transparent background, trimmed, longest side ≤ 1300 px, ≤ 400 KB. If the new image has another shape, update imagePx and area in src/content/objects.ts.

## Objects
| File name | Prompt start |
|---|---|
| laptop.webp | a slim silver 14-inch laptop, lid open flat at 180 degrees, dark screen, plain keyboard |
| folder.webp | a closed kraft-brown document folder with a short tab, slightly worn edges, a few paper sheets peeking out |
| phone.webp | a modern black smartphone lying face up, screen off, thin bezels |
| business-card.webp | a single blank cream business card, thick cotton paper, crisp edges (text added later in code) |
| nametag.webp | a clear plastic ID badge holder with a blank white insert, attached to a dark navy fabric lanyard curling loosely (logo added later) |
| shirt-tie.webp | a neatly folded crisp white dress shirt with a dark olive-and-cream striped necktie laid over the collar |
| pen.webp | a slim black and brass fountain pen, cap on |
| glasses.webp | thin round tortoiseshell eyeglasses, arms folded |
| earphones.webp | white wired earphones, cable loosely coiled |
| usb.webp | a small brushed-metal USB flash drive on a short leather loop |

## Box and surfaces (generate as seamless textures, top-down, same light)
| File name | Prompt |
|---|---|
| kraft-top.jpg | close-up texture of brown corrugated kraft cardboard surface, top-down, evenly lit, subtle fibres and small scuffs, seamless |
| kraft-inside.jpg | inside wall of a brown cardboard box, slightly lighter kraft, faint corrugation lines, top-down, seamless |
| tape.png | a strip of translucent brown packing tape, straight, slightly wrinkled, isolated on transparent background |
| desk.jpg | warm light oak desk surface texture, top-down, soft daylight from upper left, seamless |

## Optional video (ambient only)
> top-down static shot of a light oak desk, soft daylight from the upper left, a slow gentle shadow of leaves moving across the desk, 6-second seamless loop, no objects

Do not generate the box opening as video. The 3D scene animates it live.
