import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { BRAND_PAGE_PATH, brandSvg } from '../app/lib/brand.mjs';

const require = createRequire(import.meta.url);
const sharp = require('sharp');
const svg = Buffer.from(brandSvg());
const destination = path => new URL('../' + path, import.meta.url);

async function png(path, size, source = svg) {
    const url = destination(path);
    await mkdir(new URL('.', url), { recursive: true });
    await sharp(source).resize(size, size).png().toFile(fileURLToPath(url));
}

await writeFile(destination('public/favicon.svg'), svg);
await Promise.all([
    ...[['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]
        .map(([name, size]) => png('public/icons/' + name, size)),
    // Full bleed background; the page glyph fits within the central 80% safe circle.
    png('public/icons/maskable-512.png', 512, Buffer.from(brandSvg({ tileRadius: 0 }))),
    png('desktop/assets/icon.png', 512),
    ...[['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]
        .flatMap(([density, size]) => ['ic_launcher', 'ic_launcher_round']
            .map(name => png(`android/app/src/main/res/mipmap-${density}/${name}.png`, size))),
]);

// Embed real 16px, 32px and 48px images for browsers selecting a favicon size.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(size => sharp(svg).resize(size, size).png().toBuffer()));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
for (const [index, size] of sizes.entries()) {
    const entry = 6 + index * 16;
    header[entry] = size;
    header[entry + 1] = size;
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(images[index].length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += images[index].length;
}
await writeFile(destination('app/favicon.ico'), Buffer.concat([header, ...images]));

// A 1.8x glyph centered in Android's 108dp viewport fits its 66dp safe circle.
const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
    <group android:translateX="10.8" android:translateY="10.8" android:scaleX="1.8" android:scaleY="1.8">
        <path android:pathData="${BRAND_PAGE_PATH}" android:fillColor="#ffffff" />
    </group>
</vector>
`;
await writeFile(destination('android/app/src/main/res/drawable/ic_launcher_foreground.xml'), adaptive);
console.log('Built FocusED web, desktop and Android marks from app/lib/brand.mjs.');
