import { createContext, useContext, type ReactNode } from 'react';
import * as portfolio from '../content/portfolio';
import { cv } from '../lib/assets';
import { AboutLine, AboutText } from './AboutMe';
import { CertificationList, CertificationTotals, scans } from './Certifications';
import { Committee } from './Committees';
import { Studies } from './Education';
import { OrganizationHead, OrganizationPoints } from './Organizations';
import { Program } from './Programs';
import { ProjectHead, ProjectResult, ProjectStat, ProjectText, ProjectTools } from './Projects';
import { Job } from './WorkExperience';

// The binder pages point at portfolio.ts with paths like 'projects.0.tags'. This file looks them up:
// `read` gives the plain value, `piece` the same part of a section that the other objects show.

const { committees, education, organizations, profile, programs, projects, thankYou, work } = portfolio;

export function read(path = ''): unknown {
  return path.split('.').reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], portfolio);
}
export const readText = (path?: string) => { const value = read(path); return typeof value === 'string' ? value : ''; };

/** The list of sections on the inside of the cover; the binder fills it in. */
export const Contents = createContext<{ id: string; number: string; title: string }[]>([]);
export const GoTo = createContext<(section: string) => void>(() => {});

function ContentsList() {
  const list = useContext(Contents), go = useContext(GoTo);
  return (
    <ol>
      {list.map((chapter) => (
        <li key={chapter.id} className="border-b border-dashed border-brass">
          <button type="button" onClick={() => go(chapter.id)} className="flex min-h-13 w-full cursor-pointer items-baseline gap-5 pt-3 text-left hover:text-wine">
            <span className="font-typed text-base text-wine">{chapter.number}</span>
            <span className="text-2xl font-semibold">{chapter.title}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/** One part of a section, or undefined when there is nothing to show. */
export function piece(path = '', from?: number, to?: number): ReactNode {
  const [group, at, part, n] = path.split('.');
  const i = Number(at);
  if (path === 'contents') return <ContentsList />;
  if (path === 'profile.about') return <AboutText />;
  if (path === 'profile.interests') return profile.interests.length > 0 && <AboutLine />;
  if (path === 'certifications.totalCount') return <CertificationTotals />;
  if (path === 'certifications.items') return <CertificationList from={from} to={to} />;
  if (path === 'thankYou.closing') return <div className="text-center font-script text-4xl leading-snug text-wine">{thankYou.closing.map((line) => <p key={line}>{line}</p>)}</div>;
  if (group === 'work' && work[i]) return <Job job={work[i]} />;
  if (group === 'education' && education[i]) return <Studies item={education[i]} />;
  if (group === 'committees' && committees[i]) return <Committee item={committees[i]} />;
  if (group === 'programs' && programs[i]) return <Program item={programs[i]} />;
  if (group === 'organizations' && organizations[i]) return part === 'points' ? <OrganizationPoints item={organizations[i]} /> : <OrganizationHead item={organizations[i]} />;
  const project = group === 'projects' ? projects[i] : undefined;
  if (!project) return undefined;
  if (part === 'description') return <ProjectText project={project} />;
  if (part === 'tags') return <ProjectTools project={project} />;
  const result = project.results?.[Number(n)], stat = project.stats?.[Number(n)];
  if (part === 'results') return result && <ProjectResult group={result} />;
  if (part === 'stats') return stat && <dl><ProjectStat stat={stat} /></dl>;
  return <ProjectHead project={project} />;
}

/** A photo and its caption: 'work.0.photos.0', 'profile.photo', 'organizations.0.photos.1' or 'certificates.0'. */
export function picture(path = ''): { src: string; caption: string; href?: string } | undefined {
  const [group, at] = path.split('.');
  if (group === 'certificates') {
    const file = scans[Number(at)];
    return file && { src: file.path, caption: file.label, href: file.url };
  }
  const value = read(path);
  if (value && typeof value === 'object' && 'src' in value) return value as { src: string; caption: string };
  if (typeof value !== 'string') return undefined;
  return { src: value, caption: group === 'organizations' ? organizations[Number(at)].name : profile.fullName };
}

/** A link button: 'contact.email', 'contact.whatsapp', 'contact.linkedin', 'contact.github' or 'cv'. */
export function link(path = ''): { label: string; text: string; href: string; download?: boolean } | undefined {
  const { contact, labels, ui } = portfolio;
  if (path === 'cv') return cv && { label: ui.downloadCv, text: '', href: cv.url, download: true };
  if (path === 'contact.email') return { label: labels.email, text: contact.email, href: `mailto:${contact.email}` };
  if (path === 'contact.whatsapp') return { label: labels.whatsapp, text: contact.phoneDisplay, href: contact.whatsapp };
  if (path === 'contact.linkedin') return { label: labels.linkedin, text: contact.linkedinDisplay, href: contact.linkedin };
  if (path === 'contact.github') return { label: labels.github, text: contact.githubDisplay, href: contact.github };
}
