import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const bundlePath = path.join(__dirname, 'server.bundle.mjs');
const tsEntryPath = path.join(__dirname, 'server.ts');

async function startEntry() {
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
