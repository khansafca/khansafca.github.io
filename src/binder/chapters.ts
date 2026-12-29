import { certifications, sections, thankYou, ui } from '../content/portfolio';
import { folderPages, type Page, type Section } from '../content/folder-pages';
import { cv } from '../lib/assets';

/** The sections of the binder in order, with the palette colour of their tab. */
const all: { id: Section; title: string; tab: string }[] = [
  { id: 'about', title: sections.about, tab: 'bg-wine text-kraft' },
  { id: 'work', title: sections.work, tab: 'bg-brass text-ink' },
  { id: 'projects', title: sections.projects, tab: 'bg-olive text-kraft' },
  { id: 'education', title: sections.education, tab: 'bg-walnut text-kraft' },
  { id: 'organizations', title: sections.organizations, tab: 'bg-linen text-cocoa' },
  { id: 'committees', title: sections.committees, tab: 'bg-wine text-kraft' },
  { id: 'programs', title: sections.programs, tab: 'bg-brass text-ink' },
  { id: 'certifications', title: certifications.heading, tab: 'bg-olive text-kraft' },
  // Joins as soon as the PDF is in public/files/ and marked available in files.ts.
  { id: 'cv', title: ui.downloadCv, tab: 'bg-walnut text-kraft' },
  { id: 'thanks', title: thankYou.heading, tab: 'bg-linen text-cocoa' },
];

export const chapters = all.filter((chapter) => chapter.id !== 'cv' || cv).map((chapter, i) => ({ ...chapter, number: String(i + 1).padStart(2, '0') }));
export type Chapter = (typeof chapters)[number];

const present = (page: Page) => (page.when === 'cv' ? !!cv : page.when === 'no cv' ? !cv : true);
export const pagesFor = (set: keyof typeof folderPages) => folderPages[set].filter(present);

/** Where every section starts: chapter → index of its first page. */
export const firstPages = (pages: Page[]) => chapters.map((chapter) => pages.findIndex((page) => page.section === chapter.id));
export const titleOf = (page?: Page) => (page?.section === 'contents' ? ui.contents : chapters.find((chapter) => chapter.id === page?.section)?.title ?? '');
