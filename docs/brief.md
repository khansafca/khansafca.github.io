# Brief

## The story
A hiring team receives a parcel: the moving-in box of a new colleague, Khansa. It sits on their desk, sealed, labelled "To: Hiring Team". They open it and find what she packed for her first day. Every useful object tells them something about her.

The words, palette and fonts are the same as her current site (khansafca.github.io). What changes is the point of view (HR receiving a new hire), the objects (day-one work items instead of keepsakes) and depth (a real 3D camera that moves into the box).

## Who it is for
Recruiters and hiring managers in banking, data and ML roles. They are busy. They must find the CV, email and one project result within 10 seconds, even if they never click the box. That is why the HR shortcut bar and the "View as list" page exist.

## Objects and what they hold
| Object | Hover label | Interaction | Sections (src/sections/) |
|---|---|---|---|
| Folder | Portfolio 2027 | 3D ring binder with turning pages | all of them, plus Download CV; Thank You is always last |
| Laptop | Projects | wakes, camera swings to the front, desktop | Projects |
| Business card | About Me | flips | AboutMe, Contact (email, LinkedIn, Save contact .vcf) |
| Name tag on lanyard | Work Experience | swings, the badge flips over | WorkExperience |
| Phone | Organizational Experience | lifts, lights up | Organizations, Committees, Programs |
| Shirt and tie | Education | a garment label card slides out from under the collar | Education |
| USB drive | Certificates | small file explorer | Certifications, files.ts |
| Earphones | Music Player | small music player | music.ts, tracks still needed |
| Glasses, pen | none | none, decoration | none |

Contact details stay reachable from the bar's Contact button and the Thank You page.

## Moodboard (docs/moodboard)
| File | What to take from it |
|---|---|
| 01 | Desk scene from above: an open book with personal objects around it; the warm wood and real shadows |
| 02 | Collage CV: torn paper, tags, washi tape, screenshots pinned on paper |
| 03 | Red case-file binder with a typed label (case no., status, access level): use for the shipping label and folder cover typography |
| 04 | Exam desk from above: laptop, stacked papers, pens. Shows how dense and natural a real top-down desk is |
| 05 | Folded white shirt with a striped tie: the shirt-and-tie object, photographed straight down on a plain ground |
| 06 | Kraft folder with clipped calendar, polaroids and notes: the folder's inside |
| 07 | Kraft folder with a blue document and an ID card on a lanyard: documents and the name tag |
| 08 | Game-style dossier screen: an object opened beside its text, with clear Back/Next controls |
| 09 | Yearbook spread on a desk with lanyard, phone and camera |
| 10 | Laptop straight from above: the laptop object |
| 11 | Clear zip bag of small items with a label: a way to group the small objects (USB, earphones, business card) |
| 12 | Empty manila folder: folder base shape |
| 13 | Layered folder with papers and clips, minimal dark surround |
| 14 | Green folder collage with stamps and postcards |

## Layout reference (docs/reference)
Three images made in ChatGPT show how the open box should look on each screen: desktop.png (1440×900), tablet.png (834×1194) and phone.png (390×844). They guide arrangement, light and mood only. The real positions live in src/content/layout.ts and are adjusted in the /#edit editor.

## Fonts (same as the current site)
- Pinyon Script: big section titles ("About Me", "Work Experience", "Projects")
- Cormorant Garamond: body text
- Special Elite: typed labels, tags, company names in black bars
- Hanken Grotesk: on-screen controls, captions

## Photos still needed from Khansa
Originals of: the chatbot project presentation, the Konekthing final presentation, two Science Club group photos, four committee photos. They currently exist only inside the folder page images (public/assets/legacy/pages/).
