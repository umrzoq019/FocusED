const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const root = path.resolve(__dirname, '../..');
const svg = fs.readFileSync(path.join(root, 'public/favicon.svg'), 'utf8');
const maskable = svg.replace('<rect width="40" height="40" rx="11" fill="#385bcb"/>', '<rect width="40" height="40" fill="#385bcb"/>');

async function image(source, size, destination) {
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    await sharp(Buffer.from(source)).resize(size, size).png().toFile(destination);
}

(async () => {
    for (const size of [192, 512]) await image(svg, size, path.join(root, `public/icons/icon-${size}.png`));
    await image(svg, 180, path.join(root, 'public/icons/apple-touch-icon.png'));
    await image(maskable, 512, path.join(root, 'public/icons/maskable-512.png'));
    for (const [density, size] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
        for (const name of ['ic_launcher', 'ic_launcher_round']) await image(svg, size, path.join(root, `android/app/src/main/res/mipmap-${density}/${name}.png`));
    }
    console.log('Generated 14 platform icons from the existing FocusED vector mark.');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
