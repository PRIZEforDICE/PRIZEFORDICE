import { execFileSync } from 'child_process';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const bundlePath = path.join(__dirname, 'server.bundle.mjs');
const tsEntryPath = path.join(__dirname, 'server.ts');

async function ensureProductionBuild() {
  const hasDist =
    existsSync(path.join(__dirname, 'dist', 'index.html')) ||
    existsSync(path.join(process.cwd(), 'dist', 'index.html'));

  if (!hasDist) {
    const viteCli = path.join(__dirname, 'node_modules', 'vite', 'bin', 'vite.js');
    if (existsSync(viteCli)) {
      console.log('[server.js] dist/index.html not found — building frontend with Vite...');
      execFileSync(process.execPath, [viteCli, 'build'], {
        cwd: __dirname,
        env: {
          ...process.env,
          RAYON_NUM_THREADS: process.env.RAYON_NUM_THREADS || '1',
          UV_THREADPOOL_SIZE: process.env.UV_THREADPOOL_SIZE || '1',
        },
        stdio: 'inherit',
      });
    }
  }

  if (!existsSync(bundlePath) && existsSync(tsEntryPath)) {
    try {
      const esbuild = await import('esbuild');
      console.log('[server.js] server.bundle.mjs not found — bundling server entry...');
      await esbuild.build({
        entryPoints: [tsEntryPath],
        bundle: true,
        platform: 'node',
        format: 'esm',
        packages: 'external',
        outfile: bundlePath,
      });
    } catch {
      // Fall back to direct TS / tsx execution below
    }
  }
}

async function startEntry() {
  await ensureProductionBuild();

  if (existsSync(bundlePath)) {
    await import(pathToFileURL(bundlePath).href);
    return;
  }

  try {
    await import(pathToFileURL(tsEntryPath).href);
  } catch {
    const { register } = await import('tsx/esm/api');
    register();
    await import(pathToFileURL(tsEntryPath).href);
  }
}

startEntry().catch((err) => {
  console.error('Failed to start server entry:', err);
  process.exit(1);
});
