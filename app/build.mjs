// Bundles the embedded app into app/dist. Guides come from ../src/data, shared with the website.
import {build} from 'esbuild';
import {cp, mkdir, rm, writeFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';

const root = new URL('.', import.meta.url).pathname;
const clientId = /^client_id\s*=\s*"([^"]+)"/m.exec(readFileSync(`${root}shopify.app.toml`, 'utf8'))?.[1];
if (!clientId) throw new Error('client_id is missing in app/shopify.app.toml');
await rm(`${root}dist`, {recursive: true, force: true});
await mkdir(`${root}dist`, {recursive: true});
await build({entryPoints: [`${root}src/app.ts`], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: `${root}dist/app.js`});
await writeFile(`${root}dist/index.html`, readFileSync(`${root}src/index.html`, 'utf8').replace('%CLIENT_ID%', clientId));
await cp(`${root}icon-1200.png`, `${root}dist/icon.png`).catch(() => {});
