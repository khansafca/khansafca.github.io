import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { checkLayout, formatLayout } from './formatLayout.ts';

/** Dev server only: lets the /#edit editor save src/content/layout.ts. */
export function layoutSaver(root: string): Plugin {
  const file = join(root, 'src/content/layout.ts');
  let savedByEditor = 0;
  return {
    name: 'layout-saver',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__save-layout', async (req, res) => {
        const reply = (status: number, text: string) => { res.statusCode = status; res.end(text); };
        // Only this page may save: a JSON body from another site is blocked by the browser.
        if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return reply(405, 'POST JSON only');
        if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return reply(403, 'Wrong origin');
        try {
          let body = '';
          for await (const chunk of req) if ((body += chunk).length > 100_000) return reply(413, 'Too large');
          const text = formatLayout(checkLayout(JSON.parse(body)));
          savedByEditor = Date.now();
          await writeFile(file, text);
          reply(200, 'saved');
        } catch (error) {
          reply(400, error instanceof Error ? error.message : 'Could not save');
        }
      });
    },
    // The editor already shows what it saved, so don't reload the page under it.
    hotUpdate: { order: 'pre', handler: ({ file: changed }) => (changed === file && Date.now() - savedByEditor < 1500 ? [] : undefined) },
  };
}
