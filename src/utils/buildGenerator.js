import { getLateGameItems, getMidGameItems, getEarlyGameItems } from './dataLoader';

// Generate early game items based on mid game build
export function generateEarlyGameBuild(midGameBuild, heroItems) {
  const earlyGameItems = getEarlyGameItems();
  const midGameItems = getMidGameItems();

  const selectedItems = [];
  const removedItems = [];  // Track items we've intentionally removed
  let totalCost = 0;

  // Helper function to try adding mid game subItems
  const tryAddMidGameSubItems = () => {
    for (const midItem of midGameBuild) {
      if (selectedItems.length >= 6) break;

      const midGameItem = midGameItems.find(item => item.id === midItem.id);

      if (midGameItem && midGameItem.subItem) {
        const earlyGameItem = earlyGameItems.find(item => item.id === midGameItem.subItem);

        if (earlyGameItem) {
          // Check if already added or removed
          const alreadyAdded = selectedItems.some(item => item.id === midGameItem.subItem);
          const wasRemoved = removedItems.includes(midGameItem.subItem);
          if (alreadyAdded || wasRemoved) continue;

          const newCost = totalCost + earlyGameItem.cost;

          // Only add if within 600 gold budget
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

  // First pass: Process each mid game item to get its early game precursor
  tryAddMidGameSubItems();

  // 50-50 chance to remove boots-of-speed if present (to allow more items)
  const bootsOfSpeedIndex = selectedItems.findIndex(item => item.id === 'boots-of-speed');
  if (bootsOfSpeedIndex !== -1 && Math.random() < 0.5) {
    const bootsOfSpeed = selectedItems[bootsOfSpeedIndex];
    selectedItems.splice(bootsOfSpeedIndex, 1);
    totalCost -= bootsOfSpeed.cost;
    removedItems.push('boots-of-speed');  // Track that we removed it

    // Retry adding mid game subItems after freeing up budget
    tryAddMidGameSubItems();
  }

  // Fill remaining slots with hero's early game items first
  if (selectedItems.length < 6) {
    const earlyGameItemIds = earlyGameItems.map(item => item.id);
    const selectedItemIds = selectedItems.map(item => item.id);

    const availableHeroEarlyGameItems = heroItems.filter(item =>
      earlyGameItemIds.includes(item.id) &&
      !selectedItemIds.includes(item.id) // Don't duplicate
    );

    const shuffled = shuffleArray([...availableHeroEarlyGameItems]);

    // Try to add early game items, skip those we can't afford
    for (const item of shuffled) {
      if (selectedItems.length >= 6) break;

      const earlyGameItem = earlyGameItems.find(eg => eg.id === item.id);
      if (earlyGameItem) {
        const newCost = totalCost + earlyGameItem.cost;

        if (newCost <= 600) {
          selectedItems.push({
            ...item,
            cost: earlyGameItem.cost
          });
          totalCost = newCost;
        }
        // If can't afford, skip and try next item (don't break!)
      }
    }
  }

  // Fill remaining slots with iron-branch if we can afford it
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

// Generate mid game items based on late game build
export function generateMidGameBuild(lateGameBuild, heroItems) {
  const midGameItems = getMidGameItems();
  const lateGameItems = getLateGameItems();

  const selectedItems = [];

  // Process each late game item to get its mid game precursor
  lateGameBuild.forEach(lateItem => {
    if (lateItem.isBoots) {
      // Special case for boots
      // If late game boot is power-treads, keep it as power-treads in mid game
      if (lateItem.id === 'power-treads') {
        selectedItems.push({
          id: 'power-treads',
          name: 'Power Treads',
          cost: 1400
        });
      } else {
        const lateGameBoot = lateGameItems.find(item => item.id === lateItem.id);

        if (lateGameBoot && lateGameBoot.subItem) {
          // Boot is from lateGame array, use its subItem directly
          const midGameBoot = midGameItems.find(item => item.id === lateGameBoot.subItem);
          selectedItems.push({
            id: lateGameBoot.subItem,
            name: lateGameBoot.subItem.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
            cost: midGameBoot?.cost || 0
          });
        } else {
          // Boot is boots-of-travel or phase-boots (not in lateGame or no subItem)
          // Find it in midGame array and use its subItem
          const midGameBoot = midGameItems.find(item => item.id === lateItem.id);
          if (midGameBoot && midGameBoot.subItem) {
            const subItem = midGameItems.find(item => item.id === midGameBoot.subItem);
            selectedItems.push({
              id: midGameBoot.subItem,
              name: midGameBoot.subItem.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
              cost: subItem?.cost || 0
            });
          }
        }
      }
    } else {
      // Non-boot items
      const lateGameItem = lateGameItems.find(item => item.id === lateItem.id);
      if (lateGameItem && lateGameItem.subItem) {
        const midGameItem = midGameItems.find(item => item.id === lateGameItem.subItem);
        selectedItems.push({
          id: lateGameItem.subItem,
          name: lateGameItem.subItem.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
          cost: midGameItem?.cost || 0
        });
      }
      // If no subItem, skip
    }
  });

  // Fill remaining slots if less than 6
  if (selectedItems.length < 6) {
    const midGameItemIds = midGameItems.map(item => item.id);
    const selectedItemIds = selectedItems.map(item => item.id);

    // Filter out boots when filling remaining slots
    const availableHeroMidGameItems = heroItems.filter(item => {
      const midGameItem = midGameItems.find(mg => mg.id === item.id);
      return midGameItemIds.includes(item.id) &&
             !selectedItemIds.includes(item.id) && // Don't duplicate
             (!midGameItem || midGameItem.isBoots !== true); // Exclude boots
    });

    const shuffled = shuffleArray([...availableHeroMidGameItems]);
    const needed = 6 - selectedItems.length;

    for (let i = 0; i < needed && i < shuffled.length; i++) {
      const midGameItem = midGameItems.find(mg => mg.id === shuffled[i].id);
      selectedItems.push({
        ...shuffled[i],
        cost: midGameItem?.cost || 0
      });
    }
  }

  // Take only first 6 items
  const finalItems = selectedItems.slice(0, 6);

  // Sort: boots first, then non-boots by ascending cost
  const boots = finalItems.filter(item => item.id.includes('boots') || item.id.includes('greaves'));
  const nonBoots = finalItems.filter(item => !item.id.includes('boots') && !item.id.includes('greaves'));

  // Sort non-boots by cost (ascending)
  nonBoots.sort((a, b) => a.cost - b.cost);

  return [...boots, ...nonBoots];
}

// Generate late game items (6 items, exactly one boot)
export function generateLateGameBuild(heroItems) {
  const lateGameItems = getLateGameItems();

  // Get all late game boots and non-boots
  const allLateGameBoots = lateGameItems.filter(item => item.isBoots === true);
  const allLateGameNonBoots = lateGameItems.filter(item => item.isBoots !== true);

  const lateGameBootIds = allLateGameBoots.map(item => item.id);
  const nonBootIds = allLateGameNonBoots.map(item => item.id);

  // Filter hero items that are late game boots
  const availableHeroBootItems = heroItems.filter(item =>
    lateGameBootIds.includes(item.id)
  );

  // Filter hero items that are non-boot late game items
  const availableHeroNonBootItems = heroItems.filter(item =>
    nonBootIds.includes(item.id)
  );

  if (availableHeroNonBootItems.length === 0) {
    return null; // No valid non-boot items for this hero
  }

  const selectedItems = [];

  // Add exactly one boot
  if (availableHeroBootItems.length > 1) {
    // Hero has multiple late game boots - pick one randomly
    const randomBoot = availableHeroBootItems[Math.floor(Math.random() * availableHeroBootItems.length)];
    const lateGameBoot = allLateGameBoots.find(boot => boot.id === randomBoot.id);
    selectedItems.push({
      ...randomBoot,
      cost: lateGameBoot?.cost || 0,
      isBoots: true
    });
  } else if (availableHeroBootItems.length === 1) {
    // Hero has exactly one late game boot - shuffle between it, boots-of-travel, and phase-boots
    const heroBoot = availableHeroBootItems[0];
    const lateGameBoot = allLateGameBoots.find(boot => boot.id === heroBoot.id);

    const bootOptions = [
      { ...heroBoot, cost: lateGameBoot?.cost || 0 },
      { id: 'boots-of-travel', name: 'Boots Of Travel', cost: 2500 },
      { id: 'phase-boots', name: 'Phase Boots', cost: 1500 },
      { id: 'power-treads', name: 'Power Treads', cost: 1400 }
    ];

    const selectedBoot = bootOptions[Math.floor(Math.random() * bootOptions.length)];
    selectedItems.push({
      ...selectedBoot,
      isBoots: true
    });
  } else {
    // Hero doesn't have late game boots - randomly choose from fallback boots
    const fallbackBootOptions = [
      { id: 'boots-of-travel', name: 'Boots Of Travel', cost: 2500 },
      { id: 'phase-boots', name: 'Phase Boots', cost: 1500 },
      { id: 'power-treads', name: 'Power Treads', cost: 1400 }
    ];
    const fallbackBoots = fallbackBootOptions[Math.floor(Math.random() * fallbackBootOptions.length)];

    selectedItems.push({
      ...fallbackBoots,
      isBoots: true
    });
  }

  // Fill remaining 5 slots with non-boot items from hero's items
  const shuffledNonBoots = shuffleArray([...availableHeroNonBootItems]);

  let hasBlink = false;

  for (let i = 0; i < shuffledNonBoots.length && selectedItems.length < 6; i++) {
    const item = shuffledNonBoots[i];
    const lateGameItem = allLateGameNonBoots.find(lg => lg.id === item.id);

    // Check if this is a blink item (subItem is blink-dagger)
    const isBlink = lateGameItem?.subItem === 'blink-dagger';

    // Skip if we already have a blink item
    if (isBlink && hasBlink) {
      continue;
    }

    selectedItems.push({
      ...item,
      cost: lateGameItem?.cost || 0,
      isBoots: false
    });

    if (isBlink) {
      hasBlink = true;
    }
  }

  // Sort: boots first, then non-boots by ascending cost
  const boots = selectedItems.filter(item => item.isBoots === true);
  const nonBoots = selectedItems.filter(item => item.isBoots !== true);

  // Sort non-boots by cost (ascending)
  nonBoots.sort((a, b) => a.cost - b.cost);

  return [...boots, ...nonBoots];
}

// Shuffle array helper
function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}
