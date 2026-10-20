import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const sharp = require('sharp');
const svg = await readFile(new URL('../public/favicon.svg', import.meta.url));
for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
    await sharp(svg).resize(size, size).png().toFile(fileURLToPath(new URL('../public/icons/' + name, import.meta.url)));
}
// Keep every mark inside the maskable icon's central 80% safe area.
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#385bcb' } })
    .composite([{ input: await sharp(svg).resize(384, 384).png().toBuffer(), gravity: 'centre' }]).png()
    .toFile(fileURLToPath(new URL('../public/icons/maskable-512.png', import.meta.url)));
const png = await sharp(svg).resize(32, 32).png().toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
header[6] = 32; header[7] = 32; header.writeUInt16LE(1, 10); header.writeUInt16LE(32, 12);
header.writeUInt32LE(png.length, 14); header.writeUInt32LE(22, 18);
await writeFile(new URL('../app/favicon.ico', import.meta.url), Buffer.concat([header, png]));
console.log('Built symmetric FocusED favicon and four PWA icon sizes from public/favicon.svg.');
