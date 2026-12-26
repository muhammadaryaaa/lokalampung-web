import fs from "fs";
import path from "path";

const root = process.cwd();
const culturesSrc = fs.readFileSync(path.join(root, "src/data/cultures.ts"), "utf-8");
const sejarahSrc = fs.readFileSync(path.join(root, "src/data/sejarah.ts"), "utf-8");
const gamesSrc = fs.readFileSync(path.join(root, "src/data/games.ts"), "utf-8");
const regionsSrc = fs.readFileSync(path.join(root, "src/data/regions.ts"), "utf-8");
const sourcesSrc = fs.readFileSync(path.join(root, "src/data/sources.ts"), "utf-8");
const typesSrc = fs.readFileSync(path.join(root, "src/data/types.ts"), "utf-8");

const slugs = [...culturesSrc.matchAll(/^\s*slug:\s*"([^"]+)"/gm)].map((m) => m[1]);
const images = [
  ...culturesSrc.matchAll(/image:\s*"([^"]+)"/g),
  ...sejarahSrc.matchAll(/image:\s*"([^"]+)"/g),
  ...gamesSrc.matchAll(/image:\s*"([^"]+)"/g),
].map((m) => m[1]);
const regionIds = [...regionsSrc.matchAll(/^\s*id:\s*"([^"]+)"/gm)].map((m) => m[1]);
const categories = [...typesSrc.matchAll(/^\s*"([^"]+)",/gm)].map((m) => m[1]);
const sourceKeys = [...sourcesSrc.matchAll(/^\s*([a-z0-9_]+):\s*\{/gm)].map((m) => m[1]);
const usedSourceArrays = [...culturesSrc.matchAll(/sourceIds:\s*\[([^\]]+)\]/g)];

console.log(`Total culture entries: ${slugs.length} (unique: ${new Set(slugs).size})`);
console.log(`Total regions: ${regionIds.length}`);

let errors = 0;

if (slugs.length < 45 || new Set(slugs).size !== slugs.length) {
  console.error("ERROR: Culture entry count < 45 or duplicate slugs exist.");
  errors++;
}

for (const img of new Set(images)) {
  const full = path.join(root, "public", img.replace(/^\//, ""));
  if (!fs.existsSync(full)) {
    console.error(`MISSING IMAGE: ${img}`);
    errors++;
  }
}

for (const rid of regionIds) {
  if (!culturesSrc.includes(`"${rid}"`)) {
    console.error(`UNCOVERED REGION: ${rid}`);
    errors++;
  }
}

for (const cat of categories) {
  if (!culturesSrc.includes(`category: "${cat}"`)) {
    console.error(`UNCOVERED CATEGORY: ${cat}`);
    errors++;
  }
}

for (const match of usedSourceArrays) {
  const ids = [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  for (const sid of ids) {
    if (!sourceKeys.includes(sid)) {
      console.error(`MISSING SOURCE KEY: ${sid}`);
      errors++;
    }
  }
}

console.log(`Unique image assets verified: ${new Set(images).size}`);
console.log(`Categories verified: ${categories.length}`);
console.log(`Errors found: ${errors}`);

if (errors > 0) process.exit(1);
console.log("DATA VERIFICATION PASSED.");
