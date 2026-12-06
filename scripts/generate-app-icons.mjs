/**
 * Generates Android mipmaps + iOS AppIcon from assets/brand/vibelo-logo.png
 * Run: node scripts/generate-app-icons.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const source = path.join(root, 'assets', 'brand', 'vibelo-logo.png');
const maroon = { r: 96, g: 0, b: 24, alpha: 1 };

const androidDensities = {
  mdpi: 48,
  hdpi: 72,
  xhdpi: 96,
  xxhdpi: 144,
  xxxhdpi: 192,
};

const iosIcons = [
  { name: 'Icon-20@2x.png', size: 40 },
  { name: 'Icon-20@3x.png', size: 60 },
  { name: 'Icon-29@2x.png', size: 58 },
  { name: 'Icon-29@3x.png', size: 87 },
  { name: 'Icon-40@2x.png', size: 80 },
  { name: 'Icon-40@3x.png', size: 120 },
  { name: 'Icon-60@2x.png', size: 120 },
  { name: 'Icon-60@3x.png', size: 180 },
  { name: 'Icon-1024.png', size: 1024 },
];

async function squareLogo(size, paddingRatio = 0.08) {
  const inner = Math.round(size * (1 - paddingRatio * 2));
  const resized = await sharp(source)
    .resize(inner, inner, { fit: 'contain', background: maroon })
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: maroon,
    },
  })
    .composite([{ input: resized, gravity: 'center' }])
    .png()
    .toBuffer();
}

async function main() {
  if (!fs.existsSync(source)) {
    throw new Error(`Missing logo at ${source}`);
  }

  for (const [density, px] of Object.entries(androidDensities)) {
    const dir = path.join(root, 'android', 'app', 'src', 'main', 'res', `mipmap-${density}`);
    const buf = await squareLogo(px);
    const foreground = await squareLogo(px, 0.14);
    for (const name of ['ic_launcher.png', 'ic_launcher_round.png']) {
      await sharp(buf).png().toFile(path.join(dir, name));
    }
    await sharp(foreground).png().toFile(path.join(dir, 'ic_launcher_foreground.png'));
  }

  const iosDir = path.join(
    root,
    'ios',
    'LinkUp',
    'Images.xcassets',
    'AppIcon.appiconset',
  );
  for (const icon of iosIcons) {
    const buf = await squareLogo(icon.size, icon.size >= 256 ? 0.06 : 0.08);
    await sharp(buf).png().toFile(path.join(iosDir, icon.name));
  }

  const contents = {
    images: [
      {
        size: '20x20',
        idiom: 'iphone',
        filename: 'Icon-20@2x.png',
        scale: '2x',
      },
      {
        size: '20x20',
        idiom: 'iphone',
        filename: 'Icon-20@3x.png',
        scale: '3x',
      },
      {
        size: '29x29',
        idiom: 'iphone',
        filename: 'Icon-29@2x.png',
        scale: '2x',
      },
      {
        size: '29x29',
        idiom: 'iphone',
        filename: 'Icon-29@3x.png',
        scale: '3x',
      },
      {
        size: '40x40',
        idiom: 'iphone',
        filename: 'Icon-40@2x.png',
        scale: '2x',
      },
      {
        size: '40x40',
        idiom: 'iphone',
        filename: 'Icon-40@3x.png',
        scale: '3x',
      },
      {
        size: '60x60',
        idiom: 'iphone',
        filename: 'Icon-60@2x.png',
        scale: '2x',
      },
      {
        size: '60x60',
        idiom: 'iphone',
        filename: 'Icon-60@3x.png',
        scale: '3x',
      },
      {
        size: '1024x1024',
        idiom: 'ios-marketing',
        filename: 'Icon-1024.png',
        scale: '1x',
      },
    ],
    info: { version: 1, author: 'xcode' },
  };
  fs.writeFileSync(
    path.join(iosDir, 'Contents.json'),
    `${JSON.stringify(contents, null, 2)}\n`,
  );

  console.log('App icons generated for Android and iOS.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});