import sampleItems from '../data/sampleItems';

const STORAGE_KEY = 'campus_lost_found_items';

/**
 * Retrieve all lost and found items.
 * Currently returns static sample items so the starter app runs out of the box.
 */
export function getItems() {
  // TODO: Read items from localStorage using STORAGE_KEY.
  // TODO: If localStorage is empty, initialize it with sampleItems.
  // TODO: Wrap JSON.parse in a try/catch block to handle corrupted storage data.
  return sampleItems;
}

/**
 * Save a newly reported lost or found item.
 */
export function saveItem(itemData) {
  // TODO: Read existing items from localStorage (via getItems).
  // TODO: Generate a unique id (e.g., `item-${Date.now()}`) and merge with itemData.
  // TODO: Save the updated array back to localStorage with JSON.stringify.
  console.log('TODO: saveItem called with:', itemData, 'Key:', STORAGE_KEY);
  return null;
}

/**
 * Find a single item by its ID.
 */
export function getItemById(id) {
  // TODO: Update to read from localStorage-backed getItems() once persistence is implemented.
  const items = getItems();
  return items.find((item) => item.id === id) || null;
}

/**
 * Reset stored items back to the initial sample dataset.
 */
export function resetStorage() {
  // TODO: Implement reset logic for testing/demo purposes.
  console.log('TODO: resetStorage not implemented yet.');
}
