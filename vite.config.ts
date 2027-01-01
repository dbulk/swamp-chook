import { mkdirSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

const RUNS = new URL('./playtest/runs/', import.meta.url);
const LARGEST = 5_000_000; // bytes

/** Saves each run played with `npm start`, on this computer only */
const keepRuns: Plugin = {
  name: 'keep-runs',
  configureServer (server) {
    server.middlewares.use('/save-run', (request, response) => {
      const parts: Buffer[] = [];
      let size = 0;
      request.on('data', (part: Buffer) => {
        size += part.length;
        if (size < LARGEST) {
          parts.push(part);
        }
      });
      request.on('end', () => {
        try {
          const run = JSON.stringify(JSON.parse(Buffer.concat(parts).toString()));
          mkdirSync(RUNS, { recursive: true });
          writeFileSync(new URL(`${new Date().toISOString().replace(/[:.]/g, '-')}.json`, RUNS), run);
          response.statusCode = 204;
        } catch {
          response.statusCode = 400;
        }
        response.end();
      });
    });
  }
};

export default defineConfig({
  plugins: [keepRuns],
  root: './src',
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    modulePreload: false, // each level's files are fetched as they're needed
    rolldownOptions: {
      output: {
        entryFileNames: 'swamp-chook.js',
        chunkFileNames: 'levels/[name]-[hash].js'
      }
    }
  }
});
