#!/usr/bin/env node
/**
 * Builds the web images for the Book Club Extravaganza page from the source photos
 * listed in scripts/event-photos.json.
 *
 * Usage:   npm run images:event -- <folder with the source photos> [--out <folder>]
 * Needs:   sharp, installed temporarily so package.json and the lockfile stay untouched:
 *            npm install --no-save sharp
 * Sources: JPG, PNG or WebP files named like the manifest entries. sharp cannot read HEIC,
 *          so convert those first (Windows: Photos app or the HEIF extension, macOS: Preview or sips).
 * Output:  WebP at the listed widths plus the 1200x630 social image. sharp drops EXIF and GPS data
 *          by default, and this script does not turn metadata back on.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

let sharp;
try {
  sharp = require('sharp');
} catch {
  fail('sharp is not installed. Run "npm install --no-save sharp" and try again.');
}

const args = process.argv.slice(2);
const outFlag = args.indexOf('--out');
const outOverride = outFlag !== -1 ? args.splice(outFlag, 2)[1] : null;
const sourceDir = args[0];
if (!sourceDir) fail('Pass the folder with the source photos: npm run images:event -- <folder>');
if (!fs.existsSync(sourceDir)) fail(`Source folder not found: ${sourceDir}`);

const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'event-photos.json'), 'utf8'));
const outDir = path.resolve(ROOT, outOverride || manifest.outDir);
fs.mkdirSync(outDir, { recursive: true });

function findSource(name) {
  for (const ext of EXTENSIONS) {
    const file = path.join(sourceDir, name + ext);
    if (fs.existsSync(file)) return file;
  }
  const heic = ['.heic', '.heif'].map((ext) => path.join(sourceDir, name + ext)).find((file) => fs.existsSync(file));
  if (heic) fail(`${path.basename(heic)} is HEIC, which sharp cannot read. Convert it to JPG first.`);
  return fail(`No source photo named "${name}" with a ${EXTENSIONS.join(', ')} extension in ${sourceDir}`);
}

async function main() {
  const report = [];
  for (const [name, entry] of Object.entries(manifest.photos)) {
    const source = findSource(entry.source);
    for (const width of entry.widths || manifest.defaultWidths) {
      let image = sharp(source);
      image = entry.rotate ? image.rotate(entry.rotate) : image.rotate();
      const info = await image
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: manifest.quality })
        .toFile(path.join(outDir, `${name}-${width}.webp`));
      report.push(`${name}-${width}.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
    }
  }

  const social = manifest.social;
  if (social) {
    const source = findSource(manifest.photos[social.from].source);
    const info = await sharp(source)
      .rotate()
      .resize({ width: social.width })
      .extract({ left: 0, top: social.top, width: social.width, height: social.height })
      .jpeg({ quality: social.quality, mozjpeg: true })
      .toFile(path.join(outDir, social.name));
    report.push(`${social.name}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
  }

  console.log(report.join('\n'));
  console.log(`Wrote ${report.length} files to ${path.relative(ROOT, outDir) || '.'}`);
}

main().catch((error) => fail(error.message));
