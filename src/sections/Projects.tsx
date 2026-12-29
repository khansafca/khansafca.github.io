import { labels, projects, sections, type Project } from '../content/portfolio';
import { assetUrl } from '../lib/assets';
import { paperLink, Photo, Script, Slip, Tag, Typed } from './parts';

type Group = NonNullable<Project['results']>[number];
type Stat = NonNullable<Project['stats']>[number];

export const ProjectHead = ({ project, turn = 0 }: { project: Project; turn?: number }) => (
  <>
    <Typed>({project.number}) {project.org}</Typed>
    <h3 className="mt-2 text-xl @xl:text-2xl"><Tag turn={turn}>{project.title}</Tag></h3>
  </>
);

export const ProjectTools = ({ project }: { project: Project }) => (
  <ul aria-label={labels.tools} className="flex flex-wrap gap-2">
    {project.tags.map((tag) => <li key={tag} className="border border-walnut/70 px-2.5 pt-1 pb-0.5 font-typed text-sm text-walnut">{tag}</li>)}
  </ul>
);

export const ProjectText = ({ project }: { project: Project }) => (
  <p lang={project.descriptionLang} className="max-w-prose text-xl leading-relaxed">{project.description}</p>
);

export const ProjectStat = ({ stat }: { stat: Stat }) => (
  <div className="flex flex-col-reverse">
    <dt className="text-lg">{stat.label}</dt>
    <dd className="font-typed text-4xl leading-none text-wine">{stat.value}</dd>
  </div>
);

export const ProjectResult = ({ group }: { group: Group }) => (
  <>
    <h4 className="text-lg leading-snug font-bold">{group.heading}</h4>
    {group.note && <Typed className="mt-1 text-sm">{group.note}</Typed>}
    <dl className="mt-3">
      {group.items.map((item) => (
        <div key={item.label} className="flex items-baseline justify-between gap-4 border-t border-dashed border-brass py-1.5">
          <dt className="text-lg">{item.label}</dt>
          <dd className="font-typed text-xl text-wine">{item.value}</dd>
        </div>
      ))}
    </dl>
  </>
);

/** One project from top to bottom: in the list of the binder's section and in a window on the laptop. */
export const ProjectCase = ({ project, i = 0 }: { project: Project; i?: number }) => (
  <>
    <ProjectHead project={project} turn={i % 2 ? 0.3 : -0.4} />
    <div className="mt-5"><ProjectTools project={project} /></div>
    <div className="mt-5"><ProjectText project={project} /></div>
    {project.stats && <dl className="mt-7 flex flex-wrap gap-x-12 gap-y-5">{project.stats.map((stat) => <ProjectStat key={stat.label} stat={stat} />)}</dl>}
    {project.results && (
      <div className="mt-8 grid gap-6 @2xl:grid-cols-2">
        {project.results.map((group, n) => <Slip key={group.heading} turn={n ? 0.8 : -0.9}><ProjectResult group={group} /></Slip>)}
      </div>
    )}
    {project.visuals?.some((visual) => assetUrl(visual.src)) && (
      <div className="mt-10 grid gap-10 @2xl:grid-cols-2">
        {project.visuals.map((visual, n) => assetUrl(visual.src) && (
          <div key={visual.src}>
            <Photo src={visual.src} caption={visual.caption} turn={n ? 1.2 : -1.4} ratio="auto" />
            <p className="mt-3 text-sm"><Tag>{visual.caption}</Tag></p>
          </div>
        ))}
      </div>
    )}
    {project.links?.map((item) => <p key={item.url} className="mt-4"><a href={item.url} className={`${paperLink} inline-flex min-h-11 items-center`}>{item.label}</a></p>)}
  </>
);

export function Projects() {
  return (
    <>
      <Script>{sections.projects}</Script>
      <div className="mt-12 space-y-16">
        {projects.map((project, i) => <article key={project.id} className={i ? 'border-t border-brass/70 pt-12' : ''}><ProjectCase project={project} i={i} /></article>)}
      </div>
    </>
  );
}
