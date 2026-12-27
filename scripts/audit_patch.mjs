import fs from "fs";
import path from "path";

const itemsList = JSON.parse(fs.readFileSync("items/itemsList.json", "utf8"));
const heroFiles = fs
  .readdirSync("hero_items_json")
  .filter((f) => f.endsWith("_items.json"));

const heroIdsFromFiles = new Set(
  heroFiles.map((f) => f.replace("_items.json", ""))
);

const heroItemIds = new Set();
for (const f of heroFiles) {
  const arr = JSON.parse(fs.readFileSync(path.join("hero_items_json", f), "utf8"));
  for (const it of arr) heroItemIds.add(it.id);
}

const [odItemsRes, odHeroesRes] = await Promise.all([
  fetch("https://api.opendota.com/api/constants/items"),
  fetch("https://api.opendota.com/api/constants/heroes"),
]);

const odItems = await odItemsRes.json();
const odHeroes = await odHeroesRes.json();

const odItemSlugs = new Map();
for (const [key, val] of Object.entries(odItems)) {
  const slug = key.replace(/^recipe_/, "").replace(/_/g, "-");
  if (!key.startsWith("recipe_") && val?.cost) {
    odItemSlugs.set(slug, { key, cost: val.cost });
  }
}

const odHeroSlugs = new Set(
  Object.values(odHeroes).map((h) =>
    h.localized_name
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  )
);

console.log("Archivos en hero_items_json:", heroFiles.length);
console.log("Héroes en OpenDota:", odHeroSlugs.size);
console.log(
  "Héroes en OpenDota que NO están en hero_items_json:",
  [...odHeroSlugs].filter((s) => !heroIdsFromFiles.has(s))
);

// Verificar subItem contra early + mid + late
const allKnownIds = new Set([
  ...(itemsList.earlyGame || []).map((x) => x.id),
  ...(itemsList.midGame || []).map((x) => x.id),
  ...(itemsList.lateGame || []).map((x) => x.id),
]);

for (const bucket of ["earlyGame", "midGame", "lateGame"]) {
  const list = itemsList[bucket] || [];
  const missingSub = list
    .filter((x) => x.subItem && !allKnownIds.has(x.subItem))
    .map((x) => `${x.id} -> ${x.subItem}`);
  const notInHeroes = list
    .filter((x) => !heroItemIds.has(x.id))
    .map((x) => x.id);
  const priceDiffs = list
    .filter((x) => odItemSlugs.has(x.id) && odItemSlugs.get(x.id).cost !== x.cost)
    .map((x) => `${x.id}: repo=${x.cost} vs od=${odItemSlugs.get(x.id).cost}`);

  console.log(`\n[${bucket}]`);
  console.log("  missingSub:", missingSub);
  console.log("  notInHeroes:", notInHeroes);
  console.log("  priceDiffs (primeros 15):", priceDiffs.slice(0, 15));
}
