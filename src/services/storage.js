import sampleItems from '../data/sampleItems.js';

/**
 * Shared LocalStorage key used across System 1 and System 2.
 * Do not introduce separate keys for individual pages.
 */
export const STORAGE_KEY = 'campus_lost_found_items';

/** Original report classifications (immutable after creation). */
export const ITEM_STATUSES = Object.freeze(['lost', 'found']);

/** Resolution lifecycle states (tracked separately from `status`). */
export const RESOLUTION_STATUSES = Object.freeze(['open', 'claimed', 'returned']);

const VALID_ITEM_STATUS_SET = new Set(ITEM_STATUSES);
const VALID_RESOLUTION_STATUS_SET = new Set(RESOLUTION_STATUSES);

/**
 * Check whether browser LocalStorage is accessible and writable.
 */
function getStorageInstance() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Detect QuotaExceededError across browsers.
 */
function isQuotaExceededError(error) {
  if (!error) return false;
  return (
    error.name === 'QuotaExceededError' ||
    error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    error.code === 22 ||
    error.code === 1014
  );
}

/**
 * Return a safe string fallback for optional text trimming.
 */
function trimString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Validate whether a stored record has the minimum required structure.
 */
function isValidStoredItem(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    !Array.isArray(item) &&
    typeof item.id === 'string' &&
    item.id.trim().length > 0 &&
    typeof item.name === 'string' &&
    item.name.trim().length > 0 &&
    VALID_ITEM_STATUS_SET.has(item.status)
  );
}

/**
 * Derive a deterministic ISO timestamp for seed records that only carry `date`.
 */
function deriveCreatedAt(item) {
  if (typeof item.createdAt === 'string' && item.createdAt.trim().length > 0) {
    return item.createdAt;
  }
  if (typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
    const parsed = new Date(`${item.date}T00:00:00.000Z`);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  return new Date().toISOString();
}

/**
 * Clone and normalize an item object without removing custom fields
 * that System 2 might attach later (e.g., `claimedBy`, `notes`).
 */
function normalizeItem(item) {
  const resolutionStatus = VALID_RESOLUTION_STATUS_SET.has(item.resolutionStatus)
    ? item.resolutionStatus
    : 'open';

  const normalized = {
    ...item,
    id: item.id.trim(),
    name: trimString(item.name),
    category: trimString(item.category),
    description: trimString(item.description),
    location: trimString(item.location),
    date: trimString(item.date),
    status: item.status,
    contact: trimString(item.contact),
    createdAt: deriveCreatedAt(item),
    resolutionStatus,
  };

  if (typeof item.imageData === 'string' && item.imageData.length > 0) {
    normalized.imageData = item.imageData;
  } else if ('imageData' in normalized && !normalized.imageData) {
    delete normalized.imageData;
  }

  return normalized;
}

/**
 * Return a fresh cloned and normalized copy of the initial sample dataset.
 */
function getNormalizedSampleItems() {
  return sampleItems.filter(isValidStoredItem).map((item) => normalizeItem({ ...item }));
}

/**
 * Build a normalized fingerprint to detect accidental duplicate submissions.
 */
function buildDuplicateSignature(item) {
  return [
    trimString(item.status).toLowerCase(),
    trimString(item.name).toLowerCase(),
    trimString(item.category).toLowerCase(),
    trimString(item.description).toLowerCase(),
    trimString(item.location).toLowerCase(),
    trimString(item.date).toLowerCase(),
    trimString(item.contact).toLowerCase(),
  ].join('|');
}

/**
 * Generate a unique, collision-resistant item ID.
 * Uses `crypto.randomUUID()` when available, with a timestamp + random fallback.
 */
export function generateItemId(existingItems = []) {
  const existingIds = new Set(
    Array.isArray(existingItems)
      ? existingItems.map((item) => item?.id).filter(Boolean)
      : []
  );

  const createCandidate = () => {
    const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
    if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
      return `item-${cryptoObj.randomUUID()}`;
    }
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).slice(2, 10);
    return `item-${timestamp}-${randomPart}`;
  };

  let candidate = createCandidate();
  let attempts = 0;
  while (existingIds.has(candidate) && attempts < 10) {
    candidate = `${createCandidate()}-${attempts}`;
    attempts += 1;
  }
  return candidate;
}

/**
 * Attempt to serialize and write an array of items to LocalStorage.
 */
function writeItemsToStorage(storage, items) {
  if (!storage) {
    return {
      success: false,
      error: 'Browser LocalStorage is unavailable or blocked in this environment.',
      code: 'STORAGE_UNAVAILABLE',
    };
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(items));
    return { success: true, error: null, code: null };
  } catch (error) {
    if (isQuotaExceededError(error)) {
      return {
        success: false,
        error:
          'LocalStorage quota exceeded. Please remove or use a smaller image, or clear old items before trying again.',
        code: 'QUOTA_EXCEEDED',
      };
    }

    return {
      success: false,
      error: 'Failed to save data to browser LocalStorage. Please check your browser storage settings.',
      code: 'WRITE_ERROR',
    };
  }
}

/**
 * Read raw storage state with detailed metadata for internal operations
 * and callers that want explicit error or recovery details.
 */
export function readItemsState() {
  const storage = getStorageInstance();
  if (!storage) {
    return {
      success: false,
      items: getNormalizedSampleItems(),
      error: 'Browser LocalStorage is unavailable.',
      code: 'STORAGE_UNAVAILABLE',
      recovered: true,
    };
  }

  let rawValue;
  try {
    rawValue = storage.getItem(STORAGE_KEY);
  } catch {
    return {
      success: false,
      items: getNormalizedSampleItems(),
      error: 'Unable to access browser LocalStorage.',
      code: 'STORAGE_UNAVAILABLE',
      recovered: true,
    };
  }

  // First launch (key does not exist yet): initialize with sample items.
  if (rawValue === null) {
    const initialItems = getNormalizedSampleItems();
    const writeResult = writeItemsToStorage(storage, initialItems);
    return {
      success: writeResult.success,
      items: initialItems,
      error: writeResult.error,
      code: writeResult.code,
      initialized: true,
      recovered: false,
    };
  }

  // Parse existing value safely.
  let parsed;
  try {
    parsed = JSON.parse(rawValue);
  } catch {
    console.warn(
      `[storage] Corrupted JSON detected under "${STORAGE_KEY}". Falling back to sample items without overwriting raw data.`
    );
    return {
      success: false,
      items: getNormalizedSampleItems(),
      error: 'Stored item data was corrupted and could not be parsed.',
      code: 'CORRUPTED_DATA',
      recovered: true,
    };
  }

  if (!Array.isArray(parsed)) {
    console.warn(
      `[storage] Invalid non-array data detected under "${STORAGE_KEY}". Falling back to sample items without overwriting raw data.`
    );
    return {
      success: false,
      items: getNormalizedSampleItems(),
      error: 'Stored item data had an unexpected format.',
      code: 'INVALID_FORMAT',
      recovered: true,
    };
  }

  // Preserve intentionally empty arrays (`[]`) without re-seeding sample data.
  if (parsed.length === 0) {
    return {
      success: true,
      items: [],
      error: null,
      code: null,
      recovered: false,
    };
  }

  // Preserve every valid item and skip malformed entries gracefully.
  const validItems = parsed.filter(isValidStoredItem).map(normalizeItem);
  const droppedCount = parsed.length - validItems.length;
  if (droppedCount > 0) {
    console.warn(
      `[storage] Skipped ${droppedCount} malformed item record(s) under "${STORAGE_KEY}".`
    );
  }

  return {
    success: true,
    items: validItems,
    error: null,
    code: droppedCount > 0 ? 'PARTIAL_RECOVERY' : null,
    recovered: droppedCount > 0,
  };
}

/**
 * Retrieve all lost and found items as an array.
 * Keeps full backward compatibility with System 2 consumers.
 */
export function getItems() {
  return readItemsState().items;
}

/**
 * Find a single item by its ID.
 * Returns the matching item object, or `null` if not found or invalid.
 */
export function getItemById(id) {
  if (typeof id !== 'string') {
    return null;
  }
  const normalizedId = id.trim();
  if (!normalizedId) {
    return null;
  }

  const items = getItems();
  return items.find((item) => item.id === normalizedId) || null;
}

/**
 * Validate core fields required when creating a new stored item record.
 */
function validateNewItemData(itemData) {
  if (!itemData || typeof itemData !== 'object' || Array.isArray(itemData)) {
    return 'Invalid item data provided.';
  }

  const requiredTextFields = [
    ['name', 'Item name'],
    ['category', 'Category'],
    ['description', 'Description'],
    ['location', 'Location'],
    ['date', 'Date'],
    ['contact', 'Contact information'],
  ];

  for (const [key, label] of requiredTextFields) {
    if (!trimString(itemData[key])) {
      return `${label} is required.`;
    }
  }

  if (!VALID_ITEM_STATUS_SET.has(itemData.status)) {
    return 'Item status must be either "lost" or "found".';
  }

  if (
    itemData.resolutionStatus !== undefined &&
    !VALID_RESOLUTION_STATUS_SET.has(itemData.resolutionStatus)
  ) {
    return 'Resolution status must be "open", "claimed", or "returned".';
  }

  if (itemData.imageData !== undefined && itemData.imageData !== null) {
    if (typeof itemData.imageData !== 'string' || !itemData.imageData.startsWith('data:image/')) {
      return 'Attached image data is invalid.';
    }
  }

  return null;
}

/**
 * Save a newly reported lost or found item to LocalStorage.
 *
 * Returns:
 *   `{ success: boolean, item: object | null, error: string | null, code: string | null }`
 */
export function saveItem(itemData) {
  const validationError = validateNewItemData(itemData);
  if (validationError) {
    return {
      success: false,
      item: null,
      error: validationError,
      code: 'VALIDATION_ERROR',
    };
  }

  const storage = getStorageInstance();
  if (!storage) {
    return {
      success: false,
      item: null,
      error: 'Browser LocalStorage is unavailable or blocked. Unable to save your report.',
      code: 'STORAGE_UNAVAILABLE',
    };
  }

  const state = readItemsState();
  // Do not silently destroy unknown corrupted payloads if read failed with storage error.
  if (!state.success && state.code === 'STORAGE_UNAVAILABLE') {
    return {
      success: false,
      item: null,
      error: state.error,
      code: state.code,
    };
  }

  const existingItems = state.items;

  // Prevent accidental duplicate entries.
  const incomingSignature = buildDuplicateSignature(itemData);
  const existingDuplicate = existingItems.find(
    (item) => buildDuplicateSignature(item) === incomingSignature
  );
  if (existingDuplicate) {
    return {
      success: false,
      item: existingDuplicate,
      error: 'An identical report has already been submitted. Duplicate entry prevented.',
      code: 'DUPLICATE_ITEM',
    };
  }

  const now = new Date().toISOString();
  const newItem = {
    id: generateItemId(existingItems),
    name: trimString(itemData.name),
    category: trimString(itemData.category),
    description: trimString(itemData.description),
    location: trimString(itemData.location),
    date: trimString(itemData.date),
    status: itemData.status,
    contact: trimString(itemData.contact),
    createdAt: now,
    resolutionStatus: VALID_RESOLUTION_STATUS_SET.has(itemData.resolutionStatus)
      ? itemData.resolutionStatus
      : 'open',
  };

  if (typeof itemData.imageData === 'string' && itemData.imageData.length > 0) {
    newItem.imageData = itemData.imageData;
  }

  // Prepend so newest reports appear first (e.g., on Dashboard recent items).
  const updatedItems = [newItem, ...existingItems];
  const writeResult = writeItemsToStorage(storage, updatedItems);

  if (!writeResult.success) {
    return {
      success: false,
      item: null,
      error: writeResult.error,
      code: writeResult.code,
    };
  }

  return {
    success: true,
    item: newItem,
    error: null,
    code: null,
  };
}

/**
 * Update an existing item while preserving all unedited fields.
 * Protects `id`, `createdAt`, and the original lost/found `status` from accidental overwrite.
 *
 * Returns:
 *   `{ success: boolean, item: object | null, error: string | null, code: string | null }`
 */
export function updateItem(id, updates) {
  if (typeof id !== 'string' || !id.trim()) {
    return {
      success: false,
      item: null,
      error: 'A valid item ID is required to update an item.',
      code: 'INVALID_ID',
    };
  }

  if (!updates || typeof updates !== 'object' || Array.isArray(updates)) {
    return {
      success: false,
      item: null,
      error: 'Update payload must be a valid object.',
      code: 'INVALID_UPDATES',
    };
  }

  const storage = getStorageInstance();
  if (!storage) {
    return {
      success: false,
      item: null,
      error: 'Browser LocalStorage is unavailable or blocked.',
      code: 'STORAGE_UNAVAILABLE',
    };
  }

  const state = readItemsState();
  if (!state.success && state.code !== 'PARTIAL_RECOVERY') {
    return {
      success: false,
      item: null,
      error: state.error || 'Unable to load existing items.',
      code: state.code || 'READ_ERROR',
    };
  }

  const targetId = id.trim();
  const index = state.items.findIndex((item) => item.id === targetId);
  if (index === -1) {
    return {
      success: false,
      item: null,
      error: `No item found with ID "${targetId}".`,
      code: 'NOT_FOUND',
    };
  }

  const existing = state.items[index];

  // Never allow resolution updates (claimed/returned) to overwrite original lost/found status.
  if (
    updates.status !== undefined &&
    updates.status !== existing.status
  ) {
    return {
      success: false,
      item: null,
      error:
        'Cannot overwrite original lost/found status. Use "resolutionStatus" ("open", "claimed", "returned") instead.',
      code: 'VALIDATION_ERROR',
    };
  }

  if (
    updates.resolutionStatus !== undefined &&
    !VALID_RESOLUTION_STATUS_SET.has(updates.resolutionStatus)
  ) {
    return {
      success: false,
      item: null,
      error: 'Resolution status must be "open", "claimed", or "returned".',
      code: 'VALIDATION_ERROR',
    };
  }

  if (updates.imageData !== undefined && updates.imageData !== null) {
    if (typeof updates.imageData !== 'string' || !updates.imageData.startsWith('data:image/')) {
      return {
        success: false,
        item: null,
        error: 'Updated image data is invalid.',
        code: 'VALIDATION_ERROR',
      };
    }
  }

  const merged = {
    ...existing,
    ...updates,
    // Protect immutable core fields.
    id: existing.id,
    status: existing.status,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  if (updates.imageData === null) {
    delete merged.imageData;
  }

  const normalizedMerged = normalizeItem(merged);
  const textFieldsToCheck = [
    ['name', 'Item name'],
    ['category', 'Category'],
    ['description', 'Description'],
    ['location', 'Location'],
    ['date', 'Date'],
    ['contact', 'Contact information'],
  ];
  for (const [key, label] of textFieldsToCheck) {
    if (!normalizedMerged[key]) {
      return {
        success: false,
        item: null,
        error: `${label} cannot be empty.`,
        code: 'VALIDATION_ERROR',
      };
    }
  }

  const nextItems = [...state.items];
  nextItems[index] = normalizedMerged;

  const writeResult = writeItemsToStorage(storage, nextItems);
  if (!writeResult.success) {
    return {
      success: false,
      item: null,
      error: writeResult.error,
      code: writeResult.code,
    };
  }

  return {
    success: true,
    item: normalizedMerged,
    error: null,
    code: null,
  };
}

/**
 * Delete a single item by its ID.
 *
 * Returns:
 *   `{ success: boolean, deletedItem: object | null, error: string | null, code: string | null }`
 */
export function deleteItem(id) {
  if (typeof id !== 'string' || !id.trim()) {
    return {
      success: false,
      deletedItem: null,
      error: 'A valid item ID is required to delete an item.',
      code: 'INVALID_ID',
    };
  }

  const storage = getStorageInstance();
  if (!storage) {
    return {
      success: false,
      deletedItem: null,
      error: 'Browser LocalStorage is unavailable or blocked.',
      code: 'STORAGE_UNAVAILABLE',
    };
  }

  const state = readItemsState();
  if (!state.success && state.code !== 'PARTIAL_RECOVERY') {
    return {
      success: false,
      deletedItem: null,
      error: state.error || 'Unable to load existing items.',
      code: state.code || 'READ_ERROR',
    };
  }

  const targetId = id.trim();
  const targetItem = state.items.find((item) => item.id === targetId);
  if (!targetItem) {
    return {
      success: false,
      deletedItem: null,
      error: `No item found with ID "${targetId}".`,
      code: 'NOT_FOUND',
    };
  }

  const nextItems = state.items.filter((item) => item.id !== targetId);
  const writeResult = writeItemsToStorage(storage, nextItems);
  if (!writeResult.success) {
    return {
      success: false,
      deletedItem: null,
      error: writeResult.error,
      code: writeResult.code,
    };
  }

  return {
    success: true,
    deletedItem: targetItem,
    error: null,
    code: null,
  };
}

/**
 * Reset stored items back to the initial sample dataset.
 *
 * Returns:
 *   `{ success: boolean, items: object[], error: string | null, code: string | null }`
 */
export function resetStorage() {
  const storage = getStorageInstance();
  const initialItems = getNormalizedSampleItems();
  const writeResult = writeItemsToStorage(storage, initialItems);

  if (!writeResult.success) {
    return {
      success: false,
      items: [],
      error: writeResult.error,
      code: writeResult.code,
    };
  }

  return {
    success: true,
    items: initialItems,
    error: null,
    code: null,
  };
}
