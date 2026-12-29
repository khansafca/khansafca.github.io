// Runs after the build: writes each page's text into its HTML so it works without JavaScript.
import { readFile, rm, writeFile } from 'node:fs/promises';
import { pages } from '../.ssr/prerender.js';

for (const [file, render] of Object.entries(pages)) {
  const path = new URL(`../dist/${file}`, import.meta.url);
  const html = await readFile(path, 'utf8');
  if (!html.includes('<!--app-->')) throw new Error(`${file}: placeholder <!--app--> not found`);
  await writeFile(path, html.replace('<!--app-->', () => render()));
  console.log(`prerendered ${file}`);
}
await rm(new URL('../.ssr', import.meta.url), { recursive: true, force: true });
