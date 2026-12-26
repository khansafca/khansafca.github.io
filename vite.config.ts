import { existsSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { profile } from './src/content/portfolio.ts';
import { layoutSaver } from './src/editor/plugin.ts';

// This repo is khansafca.github.io, so the site is served from the root.
// If it ever moves to a repo called career-box, change this to '/career-box/'.
const base = '/';

const root = import.meta.dirname;
const publicDir = join(root, 'public');

/** Lists what is really in public/, so missing photos and files are never rendered. */
function publicFiles(): Plugin {
  const id = 'virtual:public-files';
  const resolved = '\0' + id;
  return {
    name: 'public-files',
    resolveId: (source) => (source === id ? resolved : undefined),
    load(source) {
      if (source !== resolved) return;
      const found = existsSync(publicDir)
        ? readdirSync(publicDir, { recursive: true, withFileTypes: true })
            .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
            .map((entry) => relative(publicDir, join(entry.parentPath, entry.name)).split(sep).join('/'))
        : [];
      return `export default ${JSON.stringify(found)}`;
    },
    configureServer(server) {
      const refresh = (path: string) => {
        if (!path.startsWith(publicDir)) return;
        for (const env of Object.values(server.environments)) {
          const mod = env.moduleGraph.getModuleById(resolved);
          if (mod) env.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refresh);
      server.watcher.on('unlink', refresh);
    },
  };
}

/** Fills the page titles and descriptions from portfolio.ts. */
function pageMeta(): Plugin {
  const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return {
    name: 'page-meta',
    transformIndexHtml: (html) =>
      html
        .replaceAll('{{name}}', escape(profile.fullName))
        .replaceAll('{{title}}', escape(profile.title))
        .replaceAll('{{about}}', escape(profile.about)),
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  base,
  plugins: [react(), tailwindcss(), publicFiles(), pageMeta(), layoutSaver(root)],
  build: {
    copyPublicDir: !isSsrBuild,
    rollupOptions: isSsrBuild
      ? {}
      : { input: { main: join(root, 'index.html'), list: join(root, 'list/index.html') } },
  },
}));
