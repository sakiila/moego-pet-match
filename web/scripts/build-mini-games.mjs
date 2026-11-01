import { build } from 'esbuild';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const input = new URL('../mini-games/pet-rescue/', import.meta.url);
const output = new URL('../public/mini-games/pet-rescue/', import.meta.url);
const { outputFiles } = await build({ absWorkingDir: root, entryPoints: ['mini-games/pet-rescue/app.js'], bundle: true, format: 'esm', target: 'es2022', minify: true, write: false, legalComments: 'inline' });
const assets = {};
for (const name of ['pet-calm', 'pet-scared', 'pet-happy', 'pet-stung', 'bee', 'hive', 'garden-overlay']) assets[`assets/${name}.webp`] = `data:image/webp;base64,${(await readFile(new URL(`assets/${name}.webp`, input))).toString('base64')}`;
const css = await readFile(new URL('styles.css', input), 'utf8');
const vendor = await readFile(new URL('../node_modules/matter-js/build/matter.min.js', import.meta.url), 'utf8');
const safe = text => text.replace(/<\/script/gi, '<\\/script');
let html = await readFile(new URL('index.html', input), 'utf8');
html = html.replace('<link rel="stylesheet" href="styles.css">', () => `<style>${css}</style>`)
  .replace('<script src="node_modules/matter-js/build/matter.min.js" defer></script>', () => `<script>${safe(vendor)}</script>`)
  .replace('<script src="app.js" type="module"></script>', () => `<script type="module">${safe(outputFiles[0].text)}</script>`)
  .replace(/<img src="assets\/([^".]+)\.png"/g, '<img data-asset="assets/$1.webp"')
  .replace('</body>', () => `<script>globalThis.__PET_RESCUE_ASSETS=${JSON.stringify(assets)};for(const img of document.querySelectorAll('img[data-asset]'))img.src=globalThis.__PET_RESCUE_ASSETS[img.dataset.asset];</script></body>`);
const license = `${await readFile(new URL('LICENSE.upstream', input), 'utf8')}\n${await readFile(new URL('../node_modules/matter-js/LICENSE', import.meta.url), 'utf8')}`;
html += `\n<!--\n${license}\nPet illustrations are separate approved assets, not relicensed by the code license.\n-->`;
await mkdir(output, { recursive: true });
await writeFile(new URL('index.html', output), html);
console.log(`Pet Rescue runtime: ${Math.round(Buffer.byteLength(html) / 1024)} KiB (loaded only on game entry)`);
