Change request — hover labels and what each object opens. Do this before Phase 5.

1. The hover label names the content inside, not the object. Add `hoverLabel` to every entry in src/content/objects.ts:
   laptop "Projects" · folder "Portfolio 2027" · business-card "About Me" · nametag "Work Experience" · phone "Organizational Experience" · usb "Certificates" · shirt-tie "Education" · earphones "Music Player".
   Keep the hover lift, the softer bigger shadow and the Special Elite label as they are; only the words change.
2. Only those 8 objects are clickable. Pen and glasses: clickable false — no pointer cursor, no keyboard focus, no label, no hover lift. They stay in the box as decoration.
3. What each object opens. Build every section once in src/sections/ (AboutMe, WorkExperience, Projects, Education, Organizations, Committees, Programs, Certifications, ThankYou, Contact) and reuse it in both the object and the Portfolio 2027 folder:
   - business card → flips: About Me, plus email, LinkedIn and Save contact (.vcf)
   - name tag → swings on the lanyard, the badge flips over to Work Experience
   - laptop → Projects (Phase 6)
   - phone → Organizational Experience: Organizations, Committees & Events, Programs Outside University
   - USB drive → Certificates, in a small file explorer
   - shirt and tie → Education: a garment label card slides out from under the collar
   - earphones → Music Player (Phase 7)
   - folder → Portfolio 2027, the binder with every section (Phase 5)
   Contact details stay reachable from the HR bar's Contact button and the Thank You page.
4. Update CLAUDE.md, docs/brief.md, prompts/00-master-prompt.md and prompts/05–10 to this mapping, and remove any leftover mention of diploma, envelope, notebook or sticky notes. Then give me a short summary of what changed.
