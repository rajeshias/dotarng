import { getLateGameItems, getMidGameItems, getEarlyGameItems } from './dataLoader';

// Helper for shuffling
function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

// Generate early game items based on mid game build
export function generateEarlyGameBuild(midGameBuild, heroItems) {
  const earlyGameItems = getEarlyGameItems();
  const midGameItems = getMidGameItems();

  const selectedItems = [];
  const removedItems = []; 
  let totalCost = 0;

  const tryAddMidGameSubItems = () => {
    for (const midItem of midGameBuild) {
      if (selectedItems.length >= 6) break;

      const midGameItem = midGameItems.find(item => item.id === midItem.id);

      if (midGameItem && midGameItem.subItem) {
        const earlyGameItem = earlyGameItems.find(item => item.id === midGameItem.subItem);

        if (earlyGameItem) {
          const alreadyAdded = selectedItems.some(item => item.id === midGameItem.subItem);
          const wasRemoved = removedItems.includes(midGameItem.subItem);
          if (alreadyAdded || wasRemoved) continue;

          const newCost = totalCost + earlyGameItem.cost;

          if (newCost <= 600) {
            selectedItems.push({
              id: midGameItem.subItem,
              name: midGameItem.subItem.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
              cost: earlyGameItem.cost
            });
            totalCost = newCost;
          }
        }
      }
    }
  };

  tryAddMidGameSubItems();

  // 50-50 chance to remove boots-of-speed
  const bootsOfSpeedIndex = selectedItems.findIndex(item => item.id === 'boots-of-speed');
  if (bootsOfSpeedIndex !== -1 && Math.random() < 0.5) {
    const bootsOfSpeed = selectedItems[bootsOfSpeedIndex];
    selectedItems.splice(bootsOfSpeedIndex, 1);
    totalCost -= bootsOfSpeed.cost;
    removedItems.push('boots-of-speed');
    tryAddMidGameSubItems();
  }

  // Fill remaining slots
  if (selectedItems.length < 6) {
    const earlyGameItemIds = earlyGameItems.map(item => item.id);
    const selectedItemIds = selectedItems.map(item => item.id);

    const availableHeroEarlyGameItems = heroItems.filter(item =>
      earlyGameItemIds.includes(item.id) &&
      !selectedItemIds.includes(item.id)
    );

    const shuffled = shuffleArray([...availableHeroEarlyGameItems]);

    for (const item of shuffled) {
      if (selectedItems.length >= 6) break;

      const earlyGameItem = earlyGameItems.find(eg => eg.id === item.id);
      if (earlyGameItem) {
        const newCost = totalCost + earlyGameItem.cost;
        if (newCost <= 600) {
          selectedItems.push({ ...item, cost: earlyGameItem.cost });
          totalCost = newCost;
        }
      }
    }
  }

  // Iron branch filler
  const ironBranch = earlyGameItems.find(item => item.id === 'iron-branch');
  if (ironBranch) {
    while (selectedItems.length < 6 && totalCost + ironBranch.cost <= 600) {
      selectedItems.push({
        id: 'iron-branch',
        name: 'Iron Branch',
        cost: ironBranch.cost
      });
      totalCost += ironBranch.cost;
    }
  }

  return selectedItems;
}

export function generateMidGameBuild(lateGameBuild, heroItems) {
  const midGameItems = getMidGameItems();
  const lateGameItems = getLateGameItems();

  const selectedItems = [];
  const addedItemIds = new Set();

  // Helper to safely add item
  const addMidItem = (id, name, cost, originalItem = null) => {
    if (addedItemIds.has(id)) return;

    selectedItems.push({ 
        id, 
        name, 
        cost,
        ...(originalItem ? { ...originalItem } : {}) 
    });
    addedItemIds.add(id);
  };

  // Process each late game item
  lateGameBuild.forEach(lateItem => {
    // --- BOOTS LOGIC ---
    if (lateItem.isBoots) {
      if (lateItem.id === 'boots-of-travel' || lateItem.id === 'boots-of-travel-2') {
        // 50/50 Chance for Treads or Brown Boots
        if (Math.random() < 0.5) {
          addMidItem('power-treads', 'Power Treads', 1400);
        } else {
          addMidItem('boots-of-speed', 'Boots Of Speed', 500);
        }
      } else if (lateItem.id === 'guardian-greaves') {
        addMidItem('arcane-boots', 'Arcane Boots', 1400);
      } else if (lateItem.id === 'boots-of-bearing') {
        addMidItem('tranquil-boots', 'Tranquil Boots', 900);
      } else {
        addMidItem(lateItem.id, lateItem.name, lateItem.cost);
      }
    } 
    // --- SPECIFIC RADIANCE LOGIC ---
    // Force Radiance into midgame if present late game
    else if (lateItem.id === 'radiance') {
      addMidItem('radiance', 'Radiance', 4700); 
    }
    // --- STANDARD ITEM LOGIC ---
    else {
      const lateGameItem = lateGameItems.find(item => item.id === lateItem.id);
      
      // 1. Direct match (Item exists in both mid and late)
      const directMidMatch = midGameItems.find(m => m.id === lateItem.id);
      
      if (directMidMatch && !lateGameItem?.subItem) {
         addMidItem(lateItem.id, lateItem.name, directMidMatch.cost);
      }
      // 2. Sub-item match
      else if (lateGameItem && lateGameItem.subItem) {
        const midGameItem = midGameItems.find(item => item.id === lateGameItem.subItem);
        if (midGameItem) {
            addMidItem(
                lateGameItem.subItem,
                lateGameItem.subItem.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
                midGameItem.cost
            );
        }
      }
    }
  });

  // --- FILL REMAINING SLOTS WITH RANDOM QUANTITY LOGIC ---
  if (selectedItems.length < 6) {
    const currentCount = selectedItems.length;
    const remainingSlots = 6 - currentCount;

    // Roll a die: How many of the remaining slots should we fill?
    // e.g., if 3 slots left, Random(0 to 3).
    const slotsToFill = Math.floor(Math.random() * (remainingSlots + 1));
    const finalTargetCount = currentCount + slotsToFill;

    const midGameItemIds = midGameItems.map(item => item.id);
    const selectedItemIds = Array.from(addedItemIds);

    // Filter available hero items
    const availableHeroMidGameItems = heroItems.filter(item => {
      const midGameItem = midGameItems.find(mg => mg.id === item.id);
      return midGameItemIds.includes(item.id) &&
             !selectedItemIds.includes(item.id) &&
             (!midGameItem || midGameItem.isBoots !== true); 
    });

    const shuffled = shuffleArray([...availableHeroMidGameItems]);
    
    for (const item of shuffled) {
      // STOP if we reached our randomly decided target count
      if (selectedItems.length >= finalTargetCount) break;

      const midGameItem = midGameItems.find(mg => mg.id === item.id);
      if (!addedItemIds.has(item.id)) {
          addMidItem(item.id, item.name, midGameItem?.cost || 0, item);
      }
    }
  }

  const finalItems = selectedItems; // No slice needed because we controlled the loop limit

  // --- SORTING LOGIC ---
  
  // 1. Isolate Boots
  const boots = finalItems.filter(item => 
    ['boots-of-speed', 'power-treads', 'phase-boots', 'arcane-boots', 'tranquil-boots', 'guardian-greaves', 'boots-of-travel'].includes(item.id)
  );

  // 2. Isolate Radiance
  const radiance = finalItems.filter(item => item.id === 'radiance');

  // 3. Isolate everything else
  const others = finalItems.filter(item => 
    !boots.includes(item) && item.id !== 'radiance'
  );

  // 4. Sort 'others' by cost (Cheap -> Expensive)
  others.sort((a, b) => a.cost - b.cost);

  // 5. Combine: Boots -> Radiance -> Others
  return [...boots, ...radiance, ...others];
}

// Generate late game items (6 items, exactly one boot)
export function generateLateGameBuild(heroItems) {
  const lateGameItems = getLateGameItems();

  const allLateGameBoots = lateGameItems.filter(item => item.isBoots === true);
  const allLateGameNonBoots = lateGameItems.filter(item => item.isBoots !== true);

  const lateGameBootIds = allLateGameBoots.map(item => item.id);
  const nonBootIds = allLateGameNonBoots.map(item => item.id);

  const availableHeroBootItems = heroItems.filter(item => lateGameBootIds.includes(item.id));
  const availableHeroNonBootItems = heroItems.filter(item => nonBootIds.includes(item.id));

  // If no valid items found at all, return empty or null
  if (availableHeroNonBootItems.length === 0 && availableHeroBootItems.length === 0) {
     // Fallback to purely random if absolutely no hero items match? 
     // For now, let's assume we proceed.
  }

  const selectedItems = [];

  if (availableHeroBootItems.length > 1) {
    const randomBoot = availableHeroBootItems[Math.floor(Math.random() * availableHeroBootItems.length)];
    const lateGameBoot = allLateGameBoots.find(boot => boot.id === randomBoot.id);
    selectedItems.push({
      ...randomBoot,
      cost: lateGameBoot?.cost || 0,
      isBoots: true
    });
  } else if (availableHeroBootItems.length === 1) {
    const heroBoot = availableHeroBootItems[0];
    const lateGameBoot = allLateGameBoots.find(boot => boot.id === heroBoot.id);

    // Only suggest upgrades or the specific late game boot the hero wants
    const bootOptions = [
      { ...heroBoot, cost: lateGameBoot?.cost || 0 },
      { id: 'boots-of-travel', name: 'Boots Of Travel', cost: lateGameItems.find(i => i.id === 'boots-of-travel')?.cost || 2500 },
      { id: 'boots-of-travel-2', name: 'Boots Of Travel 2', cost: lateGameItems.find(i => i.id === 'boots-of-travel-2')?.cost || 4500 }
    ];

    const selectedBoot = bootOptions[Math.floor(Math.random() * bootOptions.length)];
    selectedItems.push({ ...selectedBoot, isBoots: true });
  } else {
    // Hero has no preferred LATE GAME boots
    selectedItems.push({
      id: 'boots-of-travel', 
      name: 'Boots Of Travel', 
      cost: 2500,
      isBoots: true
    });
  }

  const shuffledNonBoots = shuffleArray([...availableHeroNonBootItems]);
  let hasBlink = false;

  for (let i = 0; i < shuffledNonBoots.length && selectedItems.length < 6; i++) {
    const item = shuffledNonBoots[i];
    const lateGameItem = allLateGameNonBoots.find(lg => lg.id === item.id);

    // Skip if item not found in late game list (double check)
    if (!lateGameItem) continue;

    const isBlink = lateGameItem?.subItem === 'blink-dagger';
    if (isBlink && hasBlink) continue;

    selectedItems.push({
      ...item,
      cost: lateGameItem?.cost || 0,
      isBoots: false
    });

    if (isBlink) hasBlink = true;
  }

  // Sort
  const boots = selectedItems.filter(item => item.isBoots === true);
  const nonBoots = selectedItems.filter(item => item.isBoots !== true);
  nonBoots.sort((a, b) => a.cost - b.cost);

  return [...boots, ...nonBoots];
}
