import publicFiles from 'virtual:public-files';
import { files, type PortfolioFile } from '../content/files';

const present = new Set(publicFiles);

/** URL of something in public/, or undefined when the file is not there yet. */
export const assetUrl = (path: string) => (present.has(path) ? import.meta.env.BASE_URL + path : undefined);

/** Downloads: only files marked available that really exist in public/files/. */
export const downloads = files.flatMap((file: PortfolioFile) => {
  const url = file.available && file.path.startsWith('files/') ? assetUrl(file.path) : undefined;
  return url ? [{ ...file, url }] : [];
});

export const cv = downloads.find((file) => file.kind === 'cv');

export const homeUrl = import.meta.env.BASE_URL;
export const listUrl = import.meta.env.BASE_URL + 'list/';
