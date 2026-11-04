import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as brand from '../app/lib/brand.mjs';

const require = createRequire(import.meta.url);
const sharp = require('sharp');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const swc = require('next/dist/build/swc');
const svg = Buffer.from(brand.brandSvg());

assert.equal(readFileSync('public/favicon.svg', 'utf8'), svg.toString(), 'public vector matches the shared mark');
const raw = input => sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (const size of [16, 28, 32, 48, 192, 512]) {
    const { data } = await raw(await sharp(svg).resize(size, size).png().toBuffer());
    let difference = 0;
    let leftWhite = 0, rightWhite = 0;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const pixel = (y * size + x) * 4;
        const mirror = (y * size + size - x - 1) * 4;
        // Compare premultiplied color so arbitrary RGB values in transparent corners do not count.
        for (let channel = 0; channel < 3; channel++) difference += Math.abs(data[pixel + channel] * data[pixel + 3] / 255 - data[mirror + channel] * data[mirror + 3] / 255);
        difference += Math.abs(data[pixel + 3] - data[mirror + 3]);
        if (data[pixel] > 240 && data[pixel + 1] > 240 && data[pixel + 2] > 240) {
            if (x < size / 2) leftWhite++; else rightWhite++;
        }
    }
    assert.ok(difference / data.length < .25, `${size}px mark is mirrored within raster edge antialiasing tolerance`);
    assert.ok(leftWhite >= 12 && rightWhite >= 12, `both solid pages survive at ${size}px`);
    const center = (Math.floor(size / 2) * size + Math.floor(size / 2)) * 4;
    assert.ok(data[center] < 160 && data[center + 2] > data[center] + 70, `the blue open spine remains visible at ${size}px`);
}

const outputs = [
    ['public/icons/icon-192.png', 192], ['public/icons/icon-512.png', 512],
    ['public/icons/apple-touch-icon.png', 180], ['desktop/assets/icon.png', 512],
    ...[['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]
        .flatMap(([density, size]) => ['ic_launcher', 'ic_launcher_round'].map(name => [`android/app/src/main/res/mipmap-${density}/${name}.png`, size])),
];
for (const [path, size] of outputs) {
    const actual = await raw(readFileSync(path));
    const expected = await raw(await sharp(svg).resize(size, size).png().toBuffer());
    assert.equal(actual.info.width, size, path);
    assert.equal(actual.info.height, size, path);
    assert.ok(actual.data.equals(expected.data), `${path} matches the shared mark`);
}
const maskable = await raw(readFileSync('public/icons/maskable-512.png'));
assert.equal(maskable.info.width, 512);
assert.ok(maskable.data.every((value, index) => index % 4 !== 3 || value === 255), 'maskable background is full bleed');
for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const pixel = (y * 512 + x) * 4;
    if (maskable.data[pixel] > 200) assert.ok(Math.hypot(x + .5 - 256, y + .5 - 256) <= 204.8, 'maskable pages fit the safe circle');
}

const ico = readFileSync('app/favicon.ico');
assert.equal(ico.readUInt16LE(2), 1);
assert.equal(ico.readUInt16LE(4), 3);
for (const [index, size] of [16, 32, 48].entries()) {
    const entry = 6 + index * 16;
    assert.equal(ico[entry], size);
    assert.equal(ico[entry + 1], size);
    const length = ico.readUInt32LE(entry + 8), offset = ico.readUInt32LE(entry + 12);
    const frame = await raw(ico.subarray(offset, offset + length));
    const expected = await raw(await sharp(svg).resize(size, size).png().toBuffer());
    assert.ok(frame.data.equals(expected.data), `ICO ${size}px frame matches the shared mark`);
}

const foreground = readFileSync('android/app/src/main/res/drawable/ic_launcher_foreground.xml', 'utf8');
assert.ok(foreground.includes(`android:pathData="${brand.BRAND_PAGE_PATH}"`));
const scale = Number(foreground.match(/android:scaleX="([\d.]+)"/)[1]);
const translation = Number(foreground.match(/android:translateX="([\d.]+)"/)[1]);
assert.equal(scale * 24 + translation, 54, 'adaptive mark is centered');
assert.ok(Math.hypot(14, 11) * scale < 33, 'adaptive page bounds fit the 66dp safe circle');

const channels = brand.BRAND_COLOR.slice(1).match(/../g).map(hex => parseInt(hex, 16) / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
const contrast = 1.05 / (channels.reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0) + .05);
assert.ok(contrast >= 4.5, 'white glyph has clear contrast');

await swc.loadBindings();
async function loadComponent(path, imports = {}) {
    const { code } = await swc.transform(readFileSync(path, 'utf8'), {
        filename: path,
        jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } },
        module: { type: 'commonjs' },
    });
    const module = { exports: {} };
    vm.runInNewContext(code, { module, exports: module.exports, require: name => imports[name] || require(name) });
    return module.exports;
}
const mark = await loadComponent('app/components/BrandMark.js', { '../lib/brand.mjs': brand });
const logo = await loadComponent('app/components/Logo.js', { './BrandMark': mark });
const manifest = (await loadComponent('app/manifest.js', { './lib/brand.mjs': brand })).default();
assert.equal(manifest.id, '/');
assert.equal(manifest.name, 'FocusED');
for (const icon of [...manifest.icons, ...manifest.shortcuts.flatMap(shortcut => shortcut.icons)]) {
    assert.equal(new URL(icon.src, 'https://focused-edu.vercel.app').searchParams.get('v'), brand.BRAND_REVISION, 'installed icons have the shared cache revision');
}
for (const props of [{ size: 32 }, { size: 28, collapsed: true }, { size: 16, showText: false }]) {
    const html = renderToStaticMarkup(React.createElement(logo.default, props));
    assert.equal(html.replace(/<[^>]*>/g, ''), 'FocusED', 'brand name is available in every state');
    assert.match(html, /aria-hidden="true"/);
    assert.match(html, /focusable="false"/);
    assert.match(html, new RegExp(`width="${props.size}" height="${props.size}"`));
}
for (const path of ['app/updates/opengraph-image.js', 'app/resources/opengraph-image.js']) {
    const route = await loadComponent(path, { '../components/BrandMark': mark });
    const response = route.default();
    const metadata = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
    assert.equal(metadata.width, 1200, path);
    assert.equal(metadata.height, 630, path);
}
console.log(`Brand checks passed: mirrored 16–512px, synchronized native/web assets, ICO frames, safe circles, ${contrast.toFixed(2)}:1 contrast, accessible names and both 1200×630 share images.`);
