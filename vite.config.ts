import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/** After the build, list every file in dist/ inside sw.js so the whole game works offline. */
const offlinePrecache = () => ({
  name: 'offline-precache',
  apply: 'build' as const,
  closeBundle() {
    const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
    const files = walk('dist').map((f) => path.relative('dist', f).split(path.sep).join('/')).filter((f) => f !== 'sw.js');
    const sw = fs.readFileSync('dist/sw.js', 'utf8')
      .replace('/*__PRECACHE__*/', JSON.stringify(['./', ...files]).slice(1, -1))
      .replace('__VERSION__', Date.now().toString(36));
    fs.writeFileSync('dist/sw.js', sw);
  },
});

export default defineConfig({
  plugins: [react(), offlinePrecache()],
  base: './',
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
