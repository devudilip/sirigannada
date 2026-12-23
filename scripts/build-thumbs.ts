/**
 * Small shelf covers for the illustrated stories.
 *
 * A storyboard is one 1024x1536 sheet of six panels (300-500 KB, 6 MB once decoded) and a history
 * cover is up to 1920 px wide. Shelves show them at 80-340 px, which is far too heavy for a phone
 * with little memory. This writes `<name>-thumb.webp` beside each original: panel 1 of a
 * storyboard, or the whole cover at 480 px high. Output is git-ignored and rebuilt by `npm run data`.
 */
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { thumbUrl } from "../src/lib/thumbUrl";

const SIZE = 480;

function find(dir: string, name: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.split(/[\\/]/).at(-1) === name)
    .map((file) => join(dir, file));
}

const fresh = (source: string, out: string) => existsSync(out) && statSync(out).mtimeMs >= statSync(source).mtimeMs;

async function main() {
  const storyboards = find("public/stories", "storyboard.webp");
  const covers = find("public/history", "cover.webp");
  let written = 0;
  for (const source of [...storyboards, ...covers]) {
    const out = thumbUrl(source);
    if (fresh(source, out)) continue;
    let image = sharp(source);
    if (storyboards.includes(source)) {
      const { width } = await image.metadata();
      const panel = Math.floor(width / 2);
      image = image.extract({ left: 0, top: 0, width: panel, height: panel });
    }
    await image.resize({ height: SIZE, withoutEnlargement: true }).webp({ quality: 72 }).toFile(out);
    written++;
  }
  console.log(`✓ Shelf covers: ${storyboards.length} storyboards, ${covers.length} history covers (${written} written)`);
}

await main();
