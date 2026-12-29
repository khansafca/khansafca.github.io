import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { checkLayout, formatLayout } from './formatLayout.ts';
import { checkPages, formatPages } from './formatPages.ts';

/** Dev server only: lets the /#edit editor save src/content/layout.ts and src/content/folder-pages.ts. */
export function layoutSaver(root: string): Plugin {
  const targets = {
    '/__save-layout': { file: join(root, 'src/content/layout.ts'), text: (data: unknown) => formatLayout(checkLayout(data)) },
    '/__save-pages': { file: join(root, 'src/content/folder-pages.ts'), text: (data: unknown) => formatPages(checkPages(data)) },
  };
  const savedByEditor = new Map<string, number>();
  return {
    name: 'layout-saver',
    apply: 'serve',
    configureServer(server) {
      for (const [path, { file, text }] of Object.entries(targets)) server.middlewares.use(path, async (req, res) => {
        const reply = (status: number, message: string) => { res.statusCode = status; res.end(message); };
        // Only this page may save: a JSON body from another site is blocked by the browser.
        if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return reply(405, 'POST JSON only');
        if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return reply(403, 'Wrong origin');
        try {
          let body = '';
          for await (const chunk of req) if ((body += chunk).length > 200_000) return reply(413, 'Too large');
          const content = text(JSON.parse(body));
          savedByEditor.set(file, Date.now());
          await writeFile(file, content);
          reply(200, 'saved');
        } catch (error) {
          reply(400, error instanceof Error ? error.message : 'Could not save');
        }
      });
    },
    // The editor already shows what it saved, so don't reload the page under it.
    hotUpdate: { order: 'pre', handler: ({ file: changed }) => (Date.now() - (savedByEditor.get(changed) ?? 0) < 1500 ? [] : undefined) },
  };
}
