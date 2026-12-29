// The pages of the binder "Portfolio 2027". The /#edit editor ("Binder pages") rewrites this file on Save.
// Every page is a sheet of paper with items placed on it; items later in a list lie on top.
// x, y = the item's middle, w, h = its size, all as part of the page (0 = left/top edge, 1 = right/bottom edge)
// rot  = rotation in degrees (positive = clockwise)
// of   = where the words or the photo come from: a path in portfolio.ts, e.g. 'projects.0.description'.
//        Never write portfolio text here. An item whose content is missing is simply not drawn.
// hold = 'tape' or 'clip'; paper = the slip a card is written on ('plain' = straight on the page)
// focus = which part of a photo stays in view; from, to = only some lines of a list
// when = a page that is only there with ('cv') or without ('no cv') the CV PDF in public/files/
// spread = computers and tablets (pages of 640 × 800), phone = phones (pages of 390 × 640)

export type Section = 'contents' | 'about' | 'work' | 'projects' | 'education' | 'organizations' | 'committees' | 'programs' | 'certifications' | 'cv' | 'thanks';
export type Tone = 'cream' | 'linen' | 'kraft' | 'sage' | 'wine';
export type Item = {
  id: string; type: 'polaroid' | 'card' | 'heading' | 'label' | 'badge' | 'tape' | 'stamp' | 'logo' | 'link'; of?: string;
  from?: number; to?: number; paper?: 'plain' | 'cream' | 'linen'; hold?: 'tape' | 'clip'; focus?: string;
  x: number; y: number; w: number; h: number; rot: number;
};
export type Page = { id: string; section: Section; tone: Tone; lines?: 'grid' | 'ruled'; when?: 'cv' | 'no cv'; items: Item[] };

export const folderPages: { spread: Page[]; phone: Page[] } = {
  spread: [
    { id: 'contents', section: 'contents', tone: 'cream', items: [
      { id: 'contents-1', type: 'heading', of: 'ui.contents', x: 0.5, y: 0.1, w: 0.7, h: 0.13, rot: 0 },
      { id: 'contents-2', type: 'card', of: 'contents', paper: 'plain', x: 0.5, y: 0.54, w: 0.76, h: 0.7, rot: 0 },
      { id: 'contents-3', type: 'stamp', of: 'shipping.reference', x: 0.74, y: 0.935, w: 0.32, h: 0.06, rot: -5 },
    ] },
    { id: 'about', section: 'about', tone: 'linen', items: [
      { id: 'about-1', type: 'heading', of: 'sections.about', x: 0.33, y: 0.095, w: 0.46, h: 0.13, rot: 0 },
      { id: 'about-2', type: 'polaroid', of: 'profile.photo', hold: 'clip', focus: '50% 88%', x: 0.69, y: 0.365, w: 0.42, h: 0.42, rot: 2.5 },
      { id: 'about-3', type: 'label', of: 'profile.nameLines.0', x: 0.26, y: 0.23, w: 0.34, h: 0.05, rot: -1.2 },
      { id: 'about-4', type: 'label', of: 'profile.nameLines.1', x: 0.29, y: 0.295, w: 0.4, h: 0.05, rot: 0.8 },
      { id: 'about-5', type: 'card', of: 'profile.interests', paper: 'plain', x: 0.255, y: 0.42, w: 0.33, h: 0.14, rot: 0 },
      { id: 'about-6', type: 'card', of: 'profile.about', hold: 'tape', x: 0.5, y: 0.75, w: 0.8, h: 0.3, rot: -0.7 },
    ] },
    { id: 'work', section: 'work', tone: 'kraft', items: [
      { id: 'work-1', type: 'heading', of: 'sections.work', x: 0.5, y: 0.1, w: 0.76, h: 0.13, rot: 0 },
      { id: 'work-2', type: 'card', of: 'work.0', hold: 'tape', x: 0.49, y: 0.34, w: 0.76, h: 0.26, rot: -1.1 },
      { id: 'work-3', type: 'card', of: 'work.1', paper: 'linen', hold: 'tape', x: 0.52, y: 0.71, w: 0.76, h: 0.26, rot: 0.8 },
    ] },
    { id: 'work-photos', section: 'work', tone: 'cream', lines: 'grid', items: [
      { id: 'work-photos-1', type: 'polaroid', of: 'work.0.photos.0', hold: 'tape', x: 0.5, y: 0.43, w: 0.62, h: 0.73, rot: -1.8 },
      { id: 'work-photos-2', type: 'logo', of: 'work.0.logo', x: 0.68, y: 0.87, w: 0.4, h: 0.12, rot: -4 },
      { id: 'work-photos-3', type: 'polaroid', of: 'work.0.photos.1', hold: 'tape', x: 0.71, y: 0.8, w: 0.46, h: 0.32, rot: 2.6 },
      { id: 'work-photos-4', type: 'polaroid', of: 'work.1.photos.0', hold: 'tape', x: 0.29, y: 0.84, w: 0.42, h: 0.28, rot: -3 },
    ] },
    { id: 'lld', section: 'projects', tone: 'sage', items: [
      { id: 'lld-1', type: 'heading', of: 'sections.projects', x: 0.34, y: 0.1, w: 0.48, h: 0.13, rot: 0 },
      { id: 'lld-2', type: 'card', of: 'projects.0', paper: 'plain', x: 0.5, y: 0.25, w: 0.8, h: 0.13, rot: 0 },
      { id: 'lld-3', type: 'card', of: 'projects.0.tags', paper: 'plain', x: 0.5, y: 0.37, w: 0.8, h: 0.1, rot: 0 },
      { id: 'lld-4', type: 'card', of: 'projects.0.description', hold: 'tape', x: 0.5, y: 0.61, w: 0.8, h: 0.34, rot: -0.6 },
      { id: 'lld-5', type: 'polaroid', of: 'projects.0.visuals.0', hold: 'tape', x: 0.3, y: 0.88, w: 0.38, h: 0.2, rot: -2 },
      { id: 'lld-6', type: 'polaroid', of: 'projects.0.visuals.1', hold: 'tape', x: 0.71, y: 0.88, w: 0.38, h: 0.2, rot: 1.6 },
    ] },
    { id: 'chatbot', section: 'projects', tone: 'cream', lines: 'ruled', items: [
      { id: 'chatbot-1', type: 'card', of: 'projects.1', paper: 'plain', x: 0.5, y: 0.12, w: 0.8, h: 0.15, rot: 0 },
      { id: 'chatbot-2', type: 'card', of: 'projects.1.tags', paper: 'plain', x: 0.5, y: 0.24, w: 0.8, h: 0.09, rot: 0 },
      { id: 'chatbot-3', type: 'card', of: 'projects.1.description', paper: 'linen', hold: 'tape', x: 0.5, y: 0.44, w: 0.84, h: 0.29, rot: 0.6 },
      { id: 'chatbot-4', type: 'card', of: 'projects.1.results.0', x: 0.29, y: 0.77, w: 0.44, h: 0.33, rot: -1.6 },
      { id: 'chatbot-5', type: 'card', of: 'projects.1.results.1', x: 0.73, y: 0.8, w: 0.44, h: 0.33, rot: 1.3 },
    ] },
    { id: 'simodis', section: 'projects', tone: 'linen', items: [
      { id: 'simodis-1', type: 'card', of: 'projects.2', paper: 'plain', x: 0.5, y: 0.13, w: 0.8, h: 0.13, rot: 0 },
      { id: 'simodis-2', type: 'card', of: 'projects.2.tags', paper: 'plain', x: 0.5, y: 0.25, w: 0.8, h: 0.09, rot: 0 },
      { id: 'simodis-3', type: 'card', of: 'projects.2.description', hold: 'clip', x: 0.5, y: 0.56, w: 0.82, h: 0.48, rot: -0.6 },
      { id: 'simodis-4', type: 'logo', of: 'work.0.logo', x: 0.75, y: 0.86, w: 0.32, h: 0.1, rot: -4 },
    ] },
    { id: 'ssd', section: 'projects', tone: 'wine', items: [
      { id: 'ssd-1', type: 'card', of: 'projects.3', paper: 'plain', x: 0.5, y: 0.17, w: 0.82, h: 0.22, rot: 0 },
      { id: 'ssd-2', type: 'card', of: 'projects.3.tags', paper: 'plain', x: 0.5, y: 0.345, w: 0.8, h: 0.1, rot: 0 },
      { id: 'ssd-3', type: 'card', of: 'projects.3.description', hold: 'tape', x: 0.5, y: 0.53, w: 0.8, h: 0.2, rot: 0.6 },
      { id: 'ssd-4', type: 'badge', of: 'projects.3.stats.0', x: 0.23, y: 0.77, w: 0.27, h: 0.14, rot: -3 },
      { id: 'ssd-5', type: 'badge', of: 'projects.3.stats.1', x: 0.5, y: 0.81, w: 0.27, h: 0.14, rot: 2 },
      { id: 'ssd-6', type: 'badge', of: 'projects.3.stats.2', x: 0.77, y: 0.77, w: 0.27, h: 0.14, rot: -1.5 },
    ] },
    { id: 'education', section: 'education', tone: 'sage', items: [
      { id: 'education-1', type: 'heading', of: 'sections.education', x: 0.38, y: 0.11, w: 0.56, h: 0.14, rot: 0 },
      { id: 'education-2', type: 'card', of: 'education.0', paper: 'linen', hold: 'tape', x: 0.5, y: 0.44, w: 0.8, h: 0.34, rot: -0.8 },
      { id: 'education-3', type: 'logo', of: 'education.0.logo', x: 0.76, y: 0.67, w: 0.25, h: 0.2, rot: 6 },
      { id: 'education-4', type: 'stamp', of: 'education.0.stamp', x: 0.35, y: 0.8, w: 0.48, h: 0.085, rot: -7 },
    ] },
    { id: 'organizations', section: 'organizations', tone: 'kraft', items: [
      { id: 'organizations-1', type: 'heading', of: 'sections.organizations', x: 0.45, y: 0.1, w: 0.7, h: 0.13, rot: 0 },
      { id: 'organizations-2', type: 'card', of: 'organizations.0', hold: 'tape', x: 0.5, y: 0.28, w: 0.8, h: 0.2, rot: -0.7 },
      { id: 'organizations-3', type: 'card', of: 'organizations.0.points', paper: 'linen', x: 0.5, y: 0.65, w: 0.8, h: 0.44, rot: 0.5 },
      { id: 'organizations-4', type: 'polaroid', of: 'organizations.0.photos.0', hold: 'tape', x: 0.28, y: 0.89, w: 0.34, h: 0.2, rot: -3 },
      { id: 'organizations-5', type: 'polaroid', of: 'organizations.0.photos.1', hold: 'tape', x: 0.73, y: 0.89, w: 0.34, h: 0.2, rot: 2.4 },
    ] },
    { id: 'committees', section: 'committees', tone: 'linen', lines: 'grid', items: [
      { id: 'committees-1', type: 'heading', of: 'sections.committees', x: 0.5, y: 0.11, w: 0.8, h: 0.14, rot: 0 },
      { id: 'committees-2', type: 'card', of: 'committees.0', hold: 'tape', x: 0.36, y: 0.3, w: 0.54, h: 0.17, rot: -1.2 },
      { id: 'committees-3', type: 'card', of: 'committees.1', x: 0.63, y: 0.49, w: 0.52, h: 0.17, rot: 1 },
      { id: 'committees-4', type: 'card', of: 'committees.2', hold: 'tape', x: 0.37, y: 0.67, w: 0.54, h: 0.13, rot: 0.8 },
      { id: 'committees-5', type: 'card', of: 'committees.3', x: 0.61, y: 0.84, w: 0.56, h: 0.13, rot: -1 },
    ] },
    { id: 'programs', section: 'programs', tone: 'cream', items: [
      { id: 'programs-1', type: 'heading', of: 'sections.programs', x: 0.5, y: 0.14, w: 0.76, h: 0.2, rot: 0 },
      { id: 'programs-2', type: 'card', of: 'programs.0', paper: 'linen', hold: 'tape', x: 0.5, y: 0.59, w: 0.8, h: 0.58, rot: 0.6 },
    ] },
    { id: 'certificates', section: 'certifications', tone: 'cream', lines: 'ruled', items: [
      { id: 'certificates-1', type: 'heading', of: 'certifications.heading', x: 0.4, y: 0.1, w: 0.58, h: 0.13, rot: 0 },
      { id: 'certificates-2', type: 'card', of: 'certifications.totalCount', paper: 'plain', x: 0.5, y: 0.2, w: 0.8, h: 0.06, rot: 0 },
      { id: 'certificates-3', type: 'card', of: 'certifications.items', from: 0, to: 4, paper: 'plain', x: 0.5, y: 0.6, w: 0.8, h: 0.7, rot: 0 },
    ] },
    { id: 'certificates-more', section: 'certifications', tone: 'sage', items: [
      { id: 'certificates-more-1', type: 'card', of: 'certifications.items', from: 4, to: 8, hold: 'clip', x: 0.5, y: 0.36, w: 0.84, h: 0.62, rot: -0.5 },
      { id: 'certificates-more-2', type: 'polaroid', of: 'certificates.0', hold: 'tape', x: 0.54, y: 0.83, w: 0.44, h: 0.29, rot: -2 },
    ] },
    { id: 'cv', section: 'cv', tone: 'kraft', when: 'cv', items: [
      { id: 'cv-1', type: 'heading', of: 'ui.downloadCv', x: 0.5, y: 0.24, w: 0.76, h: 0.18, rot: 0 },
      { id: 'cv-2', type: 'label', of: 'profile.fullName', x: 0.5, y: 0.4, w: 0.8, h: 0.05, rot: -1 },
      { id: 'cv-3', type: 'link', of: 'cv', x: 0.5, y: 0.53, w: 0.5, h: 0.09, rot: 0 },
      { id: 'cv-4', type: 'link', of: 'contact.linkedin', x: 0.5, y: 0.72, w: 0.62, h: 0.09, rot: -0.8 },
      { id: 'cv-5', type: 'link', of: 'contact.github', x: 0.5, y: 0.84, w: 0.62, h: 0.09, rot: 0.8 },
    ] },
    { id: 'contact', section: 'thanks', tone: 'kraft', when: 'no cv', items: [
      { id: 'contact-1', type: 'heading', of: 'sections.contact', x: 0.36, y: 0.14, w: 0.5, h: 0.15, rot: 0 },
      { id: 'contact-2', type: 'polaroid', of: 'work.0.photos.0', hold: 'clip', focus: '50% 100%', x: 0.63, y: 0.44, w: 0.5, h: 0.5, rot: 2.4 },
      { id: 'contact-3', type: 'link', of: 'contact.linkedin', x: 0.42, y: 0.76, w: 0.6, h: 0.09, rot: -1.2 },
      { id: 'contact-4', type: 'link', of: 'contact.github', x: 0.56, y: 0.88, w: 0.6, h: 0.09, rot: 0.8 },
    ] },
    { id: 'thanks', section: 'thanks', tone: 'wine', items: [
      { id: 'thanks-1', type: 'heading', of: 'thankYou.heading', x: 0.5, y: 0.2, w: 0.8, h: 0.22, rot: 0 },
      { id: 'thanks-2', type: 'label', of: 'thankYou.kicker', x: 0.5, y: 0.36, w: 0.4, h: 0.05, rot: -1 },
      { id: 'thanks-3', type: 'link', of: 'contact.email', x: 0.5, y: 0.5, w: 0.7, h: 0.095, rot: -0.8 },
      { id: 'thanks-4', type: 'link', of: 'contact.whatsapp', x: 0.5, y: 0.62, w: 0.56, h: 0.095, rot: 0.7 },
      { id: 'thanks-5', type: 'card', of: 'thankYou.closing', paper: 'plain', x: 0.5, y: 0.79, w: 0.6, h: 0.15, rot: 0 },
      { id: 'thanks-6', type: 'label', of: 'profile.fullName', x: 0.5, y: 0.92, w: 0.76, h: 0.05, rot: 0.6 },
    ] },
  ],
  phone: [
    { id: 'about', section: 'about', tone: 'linen', items: [
      { id: 'about-1', type: 'heading', of: 'sections.about', x: 0.52, y: 0.1, w: 0.7, h: 0.13, rot: 0 },
      { id: 'about-2', type: 'polaroid', of: 'profile.photo', hold: 'clip', focus: '50% 88%', x: 0.53, y: 0.45, w: 0.72, h: 0.52, rot: 2 },
      { id: 'about-3', type: 'label', of: 'profile.nameLines.0', x: 0.4, y: 0.8, w: 0.62, h: 0.055, rot: -1.2 },
      { id: 'about-4', type: 'label', of: 'profile.nameLines.1', x: 0.58, y: 0.875, w: 0.72, h: 0.055, rot: 0.8 },
    ] },
    { id: 'about-more', section: 'about', tone: 'cream', lines: 'ruled', items: [
      { id: 'about-more-1', type: 'card', of: 'profile.interests', paper: 'plain', x: 0.54, y: 0.14, w: 0.8, h: 0.15, rot: 0 },
      { id: 'about-more-2', type: 'card', of: 'profile.about', paper: 'linen', hold: 'tape', x: 0.54, y: 0.55, w: 0.82, h: 0.58, rot: -0.6 },
    ] },
    { id: 'work', section: 'work', tone: 'kraft', items: [
      { id: 'work-1', type: 'heading', of: 'sections.work', x: 0.53, y: 0.1, w: 0.82, h: 0.13, rot: 0 },
      { id: 'work-2', type: 'card', of: 'work.0', hold: 'tape', x: 0.53, y: 0.36, w: 0.84, h: 0.29, rot: -0.9 },
      { id: 'work-3', type: 'card', of: 'work.1', paper: 'linen', hold: 'tape', x: 0.54, y: 0.73, w: 0.84, h: 0.29, rot: 0.8 },
    ] },
    { id: 'work-photos', section: 'work', tone: 'cream', lines: 'grid', items: [
      { id: 'work-photos-1', type: 'polaroid', of: 'work.0.photos.0', hold: 'tape', x: 0.54, y: 0.4, w: 0.8, h: 0.64, rot: -1.6 },
      { id: 'work-photos-2', type: 'logo', of: 'work.0.logo', x: 0.68, y: 0.84, w: 0.5, h: 0.12, rot: -4 },
      { id: 'work-photos-3', type: 'polaroid', of: 'work.0.photos.1', hold: 'tape', x: 0.7, y: 0.8, w: 0.5, h: 0.32, rot: 2.6 },
      { id: 'work-photos-4', type: 'polaroid', of: 'work.1.photos.0', hold: 'tape', x: 0.32, y: 0.84, w: 0.46, h: 0.28, rot: -3 },
    ] },
    { id: 'lld', section: 'projects', tone: 'sage', items: [
      { id: 'lld-1', type: 'heading', of: 'sections.projects', x: 0.42, y: 0.08, w: 0.56, h: 0.11, rot: 0 },
      { id: 'lld-2', type: 'card', of: 'projects.0', paper: 'plain', x: 0.54, y: 0.215, w: 0.82, h: 0.13, rot: 0 },
      { id: 'lld-3', type: 'card', of: 'projects.0.tags', paper: 'plain', x: 0.54, y: 0.355, w: 0.82, h: 0.13, rot: 0 },
      { id: 'lld-4', type: 'card', of: 'projects.0.description', hold: 'tape', x: 0.54, y: 0.69, w: 0.84, h: 0.48, rot: -0.6 },
    ] },
    { id: 'chatbot', section: 'projects', tone: 'cream', lines: 'ruled', items: [
      { id: 'chatbot-1', type: 'card', of: 'projects.1', paper: 'plain', x: 0.54, y: 0.13, w: 0.82, h: 0.18, rot: 0 },
      { id: 'chatbot-2', type: 'card', of: 'projects.1.tags', paper: 'plain', x: 0.54, y: 0.3, w: 0.82, h: 0.13, rot: 0 },
      { id: 'chatbot-3', type: 'card', of: 'projects.1.description', paper: 'linen', hold: 'tape', x: 0.54, y: 0.66, w: 0.84, h: 0.5, rot: 0.6 },
    ] },
    { id: 'chatbot-results', section: 'projects', tone: 'linen', items: [
      { id: 'chatbot-results-1', type: 'card', of: 'projects.1.results.0', hold: 'tape', x: 0.53, y: 0.27, w: 0.8, h: 0.42, rot: -1.2 },
      { id: 'chatbot-results-2', type: 'card', of: 'projects.1.results.1', hold: 'tape', x: 0.55, y: 0.74, w: 0.8, h: 0.42, rot: 1 },
    ] },
    { id: 'simodis', section: 'projects', tone: 'kraft', items: [
      { id: 'simodis-1', type: 'card', of: 'projects.2', paper: 'plain', x: 0.54, y: 0.1, w: 0.82, h: 0.13, rot: 0 },
      { id: 'simodis-2', type: 'card', of: 'projects.2.tags', paper: 'plain', x: 0.54, y: 0.235, w: 0.82, h: 0.13, rot: 0 },
      { id: 'simodis-3', type: 'card', of: 'projects.2.description', x: 0.54, y: 0.65, w: 0.86, h: 0.64, rot: -0.4 },
    ] },
    { id: 'ssd', section: 'projects', tone: 'wine', items: [
      { id: 'ssd-1', type: 'card', of: 'projects.3', paper: 'plain', x: 0.54, y: 0.19, w: 0.84, h: 0.3, rot: 0 },
      { id: 'ssd-2', type: 'card', of: 'projects.3.tags', paper: 'plain', x: 0.54, y: 0.43, w: 0.82, h: 0.14, rot: 0 },
      { id: 'ssd-3', type: 'card', of: 'projects.3.description', hold: 'tape', x: 0.54, y: 0.73, w: 0.84, h: 0.36, rot: 0.6 },
    ] },
    { id: 'ssd-results', section: 'projects', tone: 'cream', lines: 'grid', items: [
      { id: 'ssd-results-1', type: 'badge', of: 'projects.3.stats.0', x: 0.4, y: 0.22, w: 0.52, h: 0.2, rot: -3 },
      { id: 'ssd-results-2', type: 'badge', of: 'projects.3.stats.1', x: 0.64, y: 0.5, w: 0.52, h: 0.2, rot: 2 },
      { id: 'ssd-results-3', type: 'badge', of: 'projects.3.stats.2', x: 0.42, y: 0.78, w: 0.52, h: 0.2, rot: -1.5 },
    ] },
    { id: 'education', section: 'education', tone: 'sage', items: [
      { id: 'education-1', type: 'heading', of: 'sections.education', x: 0.52, y: 0.1, w: 0.7, h: 0.13, rot: 0 },
      { id: 'education-2', type: 'card', of: 'education.0', paper: 'linen', hold: 'tape', x: 0.54, y: 0.42, w: 0.84, h: 0.44, rot: -0.8 },
      { id: 'education-3', type: 'logo', of: 'education.0.logo', x: 0.76, y: 0.72, w: 0.32, h: 0.2, rot: 6 },
      { id: 'education-4', type: 'stamp', of: 'education.0.stamp', x: 0.46, y: 0.88, w: 0.66, h: 0.085, rot: -6 },
    ] },
    { id: 'organizations', section: 'organizations', tone: 'kraft', items: [
      { id: 'organizations-1', type: 'heading', of: 'sections.organizations', x: 0.53, y: 0.09, w: 0.8, h: 0.12, rot: 0 },
      { id: 'organizations-2', type: 'card', of: 'organizations.0', hold: 'tape', x: 0.54, y: 0.275, w: 0.84, h: 0.21, rot: -0.7 },
      { id: 'organizations-3', type: 'card', of: 'organizations.0.points', paper: 'linen', x: 0.54, y: 0.69, w: 0.86, h: 0.56, rot: 0.4 },
    ] },
    { id: 'committees', section: 'committees', tone: 'linen', lines: 'grid', items: [
      { id: 'committees-1', type: 'heading', of: 'sections.committees', x: 0.54, y: 0.1, w: 0.82, h: 0.15, rot: 0 },
      { id: 'committees-2', type: 'card', of: 'committees.0', hold: 'tape', x: 0.5, y: 0.29, w: 0.76, h: 0.18, rot: -1.2 },
      { id: 'committees-3', type: 'card', of: 'committees.1', x: 0.58, y: 0.5, w: 0.74, h: 0.18, rot: 1 },
      { id: 'committees-4', type: 'card', of: 'committees.2', hold: 'tape', x: 0.5, y: 0.69, w: 0.76, h: 0.14, rot: 0.8 },
      { id: 'committees-5', type: 'card', of: 'committees.3', x: 0.56, y: 0.86, w: 0.76, h: 0.14, rot: -1 },
    ] },
    { id: 'programs', section: 'programs', tone: 'cream', items: [
      { id: 'programs-1', type: 'heading', of: 'sections.programs', x: 0.54, y: 0.13, w: 0.8, h: 0.2, rot: 0 },
      { id: 'programs-2', type: 'card', of: 'programs.0', paper: 'linen', hold: 'tape', x: 0.54, y: 0.62, w: 0.86, h: 0.7, rot: 0.4 },
    ] },
    { id: 'certificates', section: 'certifications', tone: 'cream', lines: 'ruled', items: [
      { id: 'certificates-1', type: 'heading', of: 'certifications.heading', x: 0.53, y: 0.09, w: 0.74, h: 0.12, rot: 0 },
      { id: 'certificates-2', type: 'card', of: 'certifications.totalCount', paper: 'plain', x: 0.54, y: 0.2, w: 0.82, h: 0.08, rot: 0 },
      { id: 'certificates-3', type: 'card', of: 'certifications.items', from: 0, to: 3, paper: 'plain', x: 0.54, y: 0.61, w: 0.84, h: 0.7, rot: 0 },
    ] },
    { id: 'certificates-more', section: 'certifications', tone: 'sage', items: [
      { id: 'certificates-more-1', type: 'card', of: 'certifications.items', from: 3, to: 6, hold: 'clip', x: 0.54, y: 0.5, w: 0.86, h: 0.86, rot: -0.4 },
    ] },
    { id: 'certificates-last', section: 'certifications', tone: 'linen', items: [
      { id: 'certificates-last-1', type: 'card', of: 'certifications.items', from: 6, to: 8, paper: 'plain', x: 0.54, y: 0.27, w: 0.84, h: 0.44, rot: 0 },
      { id: 'certificates-last-2', type: 'polaroid', of: 'certificates.0', hold: 'tape', x: 0.54, y: 0.74, w: 0.78, h: 0.38, rot: -2 },
    ] },
    { id: 'cv', section: 'cv', tone: 'kraft', when: 'cv', items: [
      { id: 'cv-1', type: 'heading', of: 'ui.downloadCv', x: 0.54, y: 0.3, w: 0.8, h: 0.18, rot: 0 },
      { id: 'cv-2', type: 'label', of: 'profile.fullName', x: 0.54, y: 0.46, w: 0.84, h: 0.05, rot: -1 },
      { id: 'cv-3', type: 'link', of: 'cv', x: 0.54, y: 0.6, w: 0.64, h: 0.1, rot: 0 },
    ] },
    { id: 'thanks', section: 'thanks', tone: 'wine', items: [
      { id: 'thanks-1', type: 'heading', of: 'thankYou.heading', x: 0.54, y: 0.13, w: 0.82, h: 0.18, rot: 0 },
      { id: 'thanks-2', type: 'label', of: 'thankYou.kicker', x: 0.54, y: 0.255, w: 0.5, h: 0.05, rot: -1 },
      { id: 'thanks-3', type: 'link', of: 'contact.email', x: 0.54, y: 0.37, w: 0.84, h: 0.1, rot: -0.8 },
      { id: 'thanks-4', type: 'link', of: 'contact.whatsapp', x: 0.54, y: 0.485, w: 0.7, h: 0.1, rot: 0.7 },
      { id: 'thanks-5', type: 'link', of: 'contact.linkedin', x: 0.54, y: 0.6, w: 0.76, h: 0.1, rot: -0.5 },
      { id: 'thanks-6', type: 'link', of: 'contact.github', x: 0.54, y: 0.715, w: 0.76, h: 0.1, rot: 0.6 },
      { id: 'thanks-7', type: 'card', of: 'thankYou.closing', paper: 'plain', x: 0.54, y: 0.88, w: 0.7, h: 0.17, rot: 0 },
    ] },
  ],
};
