import sampleItems from '../data/sampleItems';

const STORAGE_KEY = 'campus_lost_found_items';

function getItemTimestamp(item) {
  if (item?.createdAt) {
    const parsed = Date.parse(item.createdAt);
    if (!Number.isNaN(parsed)) return parsed;
  }

  if (item?.date) {
    const parsed = Date.parse(item.date);
    if (!Number.isNaN(parsed)) return parsed;
  }

  if (typeof item?.id === 'string' && item.id.startsWith('item-')) {
    const numericPart = Number(item.id.slice(5));
    if (Number.isFinite(numericPart) && numericPart > 1000000000000) {
      return numericPart;
    }
  }

  return 0;
}

export function sortItemsNewestFirst(items) {
  return [...items].sort((a, b) => getItemTimestamp(b) - getItemTimestamp(a));
}

function writeItems(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('Failed to write items to localStorage:', error);
  }
}

/**
 * Retrieve all lost and found items, ordered newest first by submission date and time.
 */
export function getItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      writeItems(sampleItems);
      return sortItemsNewestFirst(sampleItems);
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      writeItems(sampleItems);
      return sortItemsNewestFirst(sampleItems);
    }

    return sortItemsNewestFirst(parsed);
  } catch (error) {
    console.error('Failed to read items from localStorage, falling back to sample data:', error);
    return sortItemsNewestFirst(sampleItems);
  }
}

/**
 * Save a newly reported lost or found item.
 */
export function saveItem(itemData) {
  const existing = getItems();
  const newItem = {
    ...itemData,
    id: itemData.id || `item-${Date.now()}`,
    createdAt: itemData.createdAt || new Date().toISOString(),
    resolved: Boolean(itemData.resolved),
  };
  const updated = sortItemsNewestFirst([newItem, ...existing]);
  writeItems(updated);
  return newItem;
}

/**
 * Find a single item by its ID.
 */
export function getItemById(id) {
  const items = getItems();
  return items.find((item) => item.id === id) || null;
}

/**
 * Mark an item as claimed/returned (or reopen it).
 */
export function setItemResolved(id, resolved = true) {
  const items = getItems();
  let updatedItem = null;

  const updatedItems = items.map((item) => {
    if (item.id !== id) return item;
    updatedItem = {
      ...item,
      resolved: Boolean(resolved),
      resolvedAt: resolved ? new Date().toISOString() : null,
    };
    return updatedItem;
  });

  if (updatedItem) {
    writeItems(updatedItems);
  }

  return updatedItem;
}

/**
 * Remove an item by ID from storage.
 */
export function deleteItem(id) {
  const items = getItems();
  const updatedItems = items.filter((item) => item.id !== id);
  writeItems(updatedItems);
  return updatedItems.length !== items.length;
}

/**
 * Reset stored items back to the initial sample dataset.
 */
export function resetStorage() {
  writeItems(sampleItems);
  return sortItemsNewestFirst(sampleItems);
}
