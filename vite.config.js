import { readFileSync, existsSync } from 'node:fs';
import { defineConfig } from 'vite';
import { viewerReleasePlugin } from './scripts/viewer-release-plugin.mjs';
const version = readFileSync(new URL('./VERSION', import.meta.url), 'utf8').trim();
const base = '/Stand-der-Technik-Viewer/';
// One source of truth: the recovery shell is generated from the same authored HTML.
const shellHtml = readFileSync(new URL('./index.html', import.meta.url), 'utf8')
  .match(/<body[^>]*>([\s\S]*?)<\/body>/i)[1]
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replaceAll('%VIEWER_VERSION%', version);
const shellIds = [...shellHtml.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
if (new Set(shellIds).size !== shellIds.length) throw new Error('Duplicate IDs in Viewer shell');
export default defineConfig(({ mode }) => ({
  base,
  define: {
    'import.meta.env.VIEWER_SHELL_HTML': JSON.stringify(shellHtml),
    'import.meta.env.VIEWER_SHELL_IDS': JSON.stringify(shellIds),
    'import.meta.env.VIEWER_COMPARISON': mode !== 'release',
    'import.meta.env.VIEWER_BUNDESSANS': existsSync('public/assets/bundessans/manifest.json')
      ? readFileSync('public/assets/bundessans/manifest.json', 'utf8')
      : 'null',
  },
  plugins: [
    {
      name: 'viewer-version',
      transformIndexHtml: (html) => html.replaceAll('%VIEWER_VERSION%', version),
    },
    viewerReleasePlugin(base, version),
  ],
  build: {
    target: ['chrome111', 'edge111', 'firefox114', 'safari16.4'],
    rolldownOptions: {
      output: { codeSplitting: { groups: [{ name: 'd3', test: /node_modules/ }] } },
    },
  },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
}));
