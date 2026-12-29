import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  certifications, committees, contact, education, labels, organizations, profile, programs, projects, sections, thankYou, ui, work,
} from '../content/portfolio';
import { Glass, GlassLink } from '../controls/Glass';
import { assetUrl, cv, downloads, homeUrl } from '../lib/assets';

const link = 'text-wine underline underline-offset-4 hover:text-cocoa';
const barItem = 'px-4 max-sm:px-3';
const small = 'font-typed text-base text-walnut';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-14 border-t border-brass py-10">
      <h2 id={`${id}-title`} className="mb-6 font-script text-5xl text-wine">{title}</h2>
      <div className="space-y-8">{children}</div>
    </section>
  );
}

function Entry({ title, meta, children }: { title: string; meta?: (string | undefined)[]; children?: ReactNode }) {
  const shown = meta?.filter(Boolean);
  return (
    <article className="space-y-2">
      <h3 className="text-2xl font-bold leading-snug">{title}</h3>
      {shown?.length ? <p className={small}>{shown.join(' · ')}</p> : null}
      {children}
    </article>
  );
}

/** Shows only the pictures that exist in public/. */
function Photos({ items }: { items: { src: string; caption: string }[] }) {
  const found = items.flatMap((item) => {
    const url = assetUrl(item.src);
    return url ? [{ ...item, url }] : [];
  });
  if (!found.length) return null;
  return (
    <div className="flex flex-wrap gap-6 pt-2">
      {found.map((item) => (
        <figure key={item.src} className="w-56">
          <img src={item.url} alt={item.caption} loading="lazy" className="w-full" />
          <figcaption className="pt-1 font-ui text-sm text-walnut">{item.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export function ListView() {
  const portrait = assetUrl(profile.photo);
  return (
    <main className="mx-auto max-w-3xl px-5 py-10 leading-relaxed">
      <nav className="sticky top-2 z-10 mb-10 flex text-base max-sm:text-sm">
        <Glass light>
          <GlassLink className={barItem} href={homeUrl}><ArrowLeft size={18} aria-hidden />{ui.backToBox}</GlassLink>
          <GlassLink className={barItem} href="#contact">{ui.contact}</GlassLink>
          {cv && <GlassLink className={barItem} href={cv.url} download>{ui.downloadCv}</GlassLink>}
        </Glass>
      </nav>

      <header className="mb-10">
        <h1 className="font-script text-5xl leading-tight text-wine sm:text-6xl">{profile.fullName}</h1>
        <p className="pt-3 font-typed">{profile.interests.join(' · ')}</p>
        <p className={small}>{profile.location}</p>
      </header>

      <Section id="contact" title={sections.contact}>
        <dl className="grid gap-x-6 sm:grid-cols-[8rem_1fr]">
          {[
            { label: labels.email, text: contact.email, href: `mailto:${contact.email}` },
            { label: labels.whatsapp, text: contact.phoneDisplay, href: contact.whatsapp },
            { label: labels.linkedin, text: contact.linkedinDisplay, href: contact.linkedin },
            { label: labels.github, text: contact.githubDisplay, href: contact.github },
          ].map((row) => (
            <div key={row.label} className="contents">
              <dt className={`${small} sm:py-2`}>{row.label}</dt>
              <dd className="py-2"><a href={row.href} className={link}>{row.text}</a></dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="about" title={sections.about}>
        <div className="flex flex-col gap-6 sm:flex-row">
          {portrait && <img src={portrait} alt={profile.fullName} width={534} height={800} className="h-auto w-40 self-start" />}
          <p>{profile.about}</p>
        </div>
      </Section>

      <Section id="work" title={sections.work}>
        {work.map((job) => (
          <Entry key={job.role} title={job.role} meta={[job.company, job.period]}>
            <Photos items={job.photos} />
          </Entry>
        ))}
      </Section>

      <Section id="projects" title={sections.projects}>
        {projects.map((project) => (
          <Entry key={project.id} title={project.title} meta={[project.org]}>
            <p lang={project.descriptionLang}>{project.description}</p>
            {project.stats && (
              <ul className="list-disc pl-6">
                {project.stats.map((stat) => <li key={stat.label}>{stat.label}: <strong>{stat.value}</strong></li>)}
              </ul>
            )}
            {project.results?.map((group) => (
              <div key={group.heading}>
                <h4 className="font-bold">{group.heading}{group.note && ` (${group.note})`}</h4>
                <ul className="list-disc pl-6">
                  {group.items.map((item) => <li key={item.label}>{item.label}: <strong>{item.value}</strong></li>)}
                </ul>
              </div>
            ))}
            <p className={small}>{labels.tools}: {project.tags.join(', ')}</p>
            {project.visuals && <Photos items={project.visuals} />}
            {project.links?.map((item) => <p key={item.url}><a href={item.url} className={link}>{item.label}</a></p>)}
            {import.meta.env.DEV && project.todo?.map((note) => (
              <p key={note} className="bg-brass px-2 font-ui text-sm text-ink">TODO: {note}</p>
            ))}
          </Entry>
        ))}
      </Section>

      <Section id="education" title={sections.education}>
        {education.map((item) => (
          <Entry key={item.school} title={item.school} meta={[item.program, item.period, `${labels.gpa} ${item.gpa}`]} />
        ))}
      </Section>

      <Section id="organizations" title={sections.organizations}>
        {organizations.map((item) => (
          <Entry key={item.name} title={item.name} meta={[item.role, item.period]}>
            <ul className="list-disc pl-6">{item.points.map((point) => <li key={point}>{point}</li>)}</ul>
            <Photos items={item.photos.map((src) => ({ src, caption: item.name }))} />
          </Entry>
        ))}
      </Section>

      <Section id="committees" title={sections.committees}>
        {committees.map((item) => <Entry key={item.name} title={item.name} meta={[item.role, item.period]} />)}
      </Section>

      <Section id="programs" title={sections.programs}>
        {programs.map((item) => (
          <Entry key={item.name} title={item.name} meta={[item.role]}><p>{item.description}</p></Entry>
        ))}
      </Section>

      <Section id="certifications" title={certifications.heading}>
        <p className={small}>{certifications.kicker} · {certifications.totalCount} · {certifications.totalHours}</p>
        {certifications.items.map((item) => (
          <Entry key={item.name} title={item.name} meta={[item.detail, item.issuer, item.hours]} />
        ))}
      </Section>

      {downloads.length > 0 && (
        <Section id="files" title={sections.files}>
          <ul className="list-disc pl-6">
            {downloads.map((file) => <li key={file.id}><a href={file.url} download className={link}>{file.label}</a></li>)}
          </ul>
        </Section>
      )}

      <Section id="thanks" title={thankYou.heading}>
        <p className="font-typed">{thankYou.closing.join(' · ')}</p>
      </Section>
    </main>
  );
}
