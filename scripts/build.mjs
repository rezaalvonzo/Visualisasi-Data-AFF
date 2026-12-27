import { mkdir, copyFile, cp } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
await mkdir(resolve(root, 'public'), { recursive: true });
for (const file of ['index.html', 'styles.css', 'app.js', 'data.js', 'favicon.svg']) await copyFile(resolve(root, file), resolve(root, 'public', file));
for (const dir of ['data', 'vendor']) await cp(resolve(root, dir), resolve(root, 'public', dir), { recursive: true });
console.log('File statis siap di public/');
