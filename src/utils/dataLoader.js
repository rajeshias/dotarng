// Import all hero items JSON files
const heroModules = import.meta.glob('/hero_items_json/*.json');

// Import items list
import itemsList from '/items/itemsList.json';

// Get all available heroes
export async function getAllHeroes() {
  const heroes = [];

  for (const path in heroModules) {
    const fileName = path.split('/').pop().replace('_items.json', '');
    const heroName = fileName
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    heroes.push({
      id: fileName,
      name: heroName,
      path: path
    });
  }

  return heroes;
}

// Load a specific hero's items
export async function loadHeroItems(heroPath) {
  const module = await heroModules[heroPath]();
  return module.default;
}

// Get late game items list
export function getLateGameItems() {
  return itemsList.lateGame;
}

// Get mid game items list
export function getMidGameItems() {
  return itemsList.midGame;
}

// Get early game items list
export function getEarlyGameItems() {
  return itemsList.earlyGame;
}
