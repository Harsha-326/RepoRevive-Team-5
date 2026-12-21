import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import sampleItems, { CATEGORIES } from '../src/data/sampleItems.js';
import {
  STORAGE_KEY,
  getItems,
  getItemById,
  saveItem,
  updateItem,
  deleteItem,
  resetStorage,
  readItemsState,
  generateItemId,
} from '../src/services/storage.js';
import {
  getLocalTodayISO,
  validateIncidentDate,
  validateContact,
  validateItemForm,
} from '../src/utils/itemValidation.js';
import {
  MAX_INPUT_IMAGE_BYTES,
  validateImageFile,
} from '../src/utils/imageUpload.js';

function createMemoryLocalStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
    _dump() {
      return Object.fromEntries(store.entries());
    },
  };
}

function getOffsetLocalDateISO(dayOffset) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  const y = String(d.getFullYear());
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function setGlobalStorage(mockStorage) {
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
}

describe('System 1 — Storage Service (src/services/storage.js)', () => {
  const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    'localStorage'
  );
  let mockStorage;

  beforeEach(() => {
    mockStorage = createMemoryLocalStorage();
    setGlobalStorage(mockStorage);
  });

  afterEach(() => {
    if (originalLocalStorageDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorageDescriptor);
    } else {
      delete globalThis.localStorage;
    }
  });

  it('initializes LocalStorage with normalized sample items on first launch', () => {
    assert.equal(mockStorage.getItem(STORAGE_KEY), null);
    const items = getItems();

    assert.equal(items.length, sampleItems.length);
    assert.ok(mockStorage.getItem(STORAGE_KEY) !== null);
    for (const item of items) {
      assert.equal(item.resolutionStatus, 'open');
      assert.ok(typeof item.createdAt === 'string' && item.createdAt.length > 0);
      assert.ok(item.status === 'lost' || item.status === 'found');
    }
  });

  it('preserves an intentionally empty stored array without re-seeding', () => {
    mockStorage.setItem(STORAGE_KEY, '[]');
    const items = getItems();
    assert.deepEqual(items, []);
    assert.equal(mockStorage.getItem(STORAGE_KEY), '[]');
  });

  it('handles corrupted JSON gracefully without crashing or overwriting raw value', () => {
    const rawCorrupted = '{not valid json!!!';
    mockStorage.setItem(STORAGE_KEY, rawCorrupted);

    const state = readItemsState();
    assert.equal(state.success, false);
    assert.equal(state.code, 'CORRUPTED_DATA');
    assert.equal(state.recovered, true);

    const items = getItems();
    assert.equal(items.length, sampleItems.length);
    assert.equal(mockStorage.getItem(STORAGE_KEY), rawCorrupted);
  });

  it('handles non-array JSON data gracefully without crashing', () => {
    mockStorage.setItem(STORAGE_KEY, JSON.stringify({ unexpected: true }));
    const state = readItemsState();
    assert.equal(state.success, false);
    assert.equal(state.code, 'INVALID_FORMAT');
    assert.equal(getItems().length, sampleItems.length);
  });

  it('preserves valid entries when array contains malformed items', () => {
    const validUserItem = {
      id: 'item-user-1',
      name: 'Green Umbrella',
      category: 'Other',
      description: 'Compact folding green umbrella left near auditorium.',
      location: 'Main Auditorium',
      date: getLocalTodayISO(),
      status: 'found',
      contact: 'helpdesk@campus.edu',
    };
    mockStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([validUserItem, null, { id: '', name: 'Bad' }, 'string-entry'])
    );

    const state = readItemsState();
    assert.equal(state.success, true);
    assert.equal(state.code, 'PARTIAL_RECOVERY');
    assert.equal(state.items.length, 1);
    assert.equal(state.items[0].id, 'item-user-1');
  });

  it('saves lost and found items with unique IDs, persists across reads, and prepends newest', () => {
    getItems(); // seed

    const lostResult = saveItem({
      name: 'Silver Wristwatch',
      category: 'Accessories',
      description: 'Analog silver watch with leather strap and cracked glass.',
      location: 'Chemistry Lab 2',
      date: getLocalTodayISO(),
      status: 'lost',
      contact: 'student@campus.edu',
    });

    assert.equal(lostResult.success, true);
    assert.equal(lostResult.item.status, 'lost');
    assert.equal(lostResult.item.resolutionStatus, 'open');
    assert.ok(lostResult.item.id.startsWith('item-'));

    const foundResult = saveItem({
      name: 'Black Power Bank',
      category: 'Electronics',
      description: '10000mAh black power bank with short USB-C cable attached.',
      location: 'Cafeteria Table 6',
      date: getLocalTodayISO(),
      status: 'found',
      contact: 'Main Library Help Desk',
    });

    assert.equal(foundResult.success, true);
    assert.equal(foundResult.item.status, 'found');
    assert.notEqual(foundResult.item.id, lostResult.item.id);

    const allItems = getItems();
    assert.equal(allItems.length, sampleItems.length + 2);
    assert.equal(allItems[0].id, foundResult.item.id);
    assert.equal(allItems[1].id, lostResult.item.id);
    assert.equal(getItemById(lostResult.item.id).name, 'Silver Wristwatch');
  });

  it('prevents accidental duplicate submissions', () => {
    const payload = {
      name: 'Blue Hoodie',
      category: 'Bags & Clothing',
      description: 'Plain blue cotton hoodie with faded front zipper.',
      location: 'Seminar Hall 1',
      date: getLocalTodayISO(),
      status: 'lost',
      contact: 'user@campus.edu',
    };

    const first = saveItem(payload);
    assert.equal(first.success, true);

    const second = saveItem({
      ...payload,
      name: '  blue hoodie  ',
      contact: 'USER@campus.edu',
    });
    assert.equal(second.success, false);
    assert.equal(second.code, 'DUPLICATE_ITEM');
    assert.equal(second.item.id, first.item.id);
  });

  it('handles invalid item IDs safely in getItemById, updateItem, and deleteItem', () => {
    for (const badId of [null, undefined, '', '   ', 42, 'non-existent-id']) {
      assert.equal(getItemById(badId), null);
    }

    assert.equal(updateItem('', { resolutionStatus: 'claimed' }).code, 'INVALID_ID');
    assert.equal(updateItem('missing-id', { resolutionStatus: 'claimed' }).code, 'NOT_FOUND');
    assert.equal(deleteItem('').code, 'INVALID_ID');
    assert.equal(deleteItem('missing-id').code, 'NOT_FOUND');
  });

  it('updates resolutionStatus without overwriting status or unedited/custom fields', () => {
    const created = saveItem({
      name: 'Scientific Calculator',
      category: 'Electronics',
      description: 'Black Casio calculator with small red sticker on back.',
      location: 'Room 302',
      date: getLocalTodayISO(),
      status: 'found',
      contact: 'desk@campus.edu',
    });
    assert.equal(created.success, true);

    // Attempting to overwrite original `status` with `'claimed'` must fail.
    const badStatusUpdate = updateItem(created.item.id, { status: 'claimed' });
    assert.equal(badStatusUpdate.success, false);
    assert.equal(badStatusUpdate.code, 'VALIDATION_ERROR');

    // Updating resolutionStatus and attaching a System 2 field works and preserves everything else.
    const updated = updateItem(created.item.id, {
      id: 'attempt-overwrite-id',
      createdAt: '1999-01-01T00:00:00.000Z',
      resolutionStatus: 'claimed',
      claimedBy: 'priya@campus.edu',
    });

    assert.equal(updated.success, true);
    assert.equal(updated.item.id, created.item.id);
    assert.equal(updated.item.createdAt, created.item.createdAt);
    assert.equal(updated.item.status, 'found');
    assert.equal(updated.item.resolutionStatus, 'claimed');
    assert.equal(updated.item.claimedBy, 'priya@campus.edu');
    assert.equal(updated.item.name, 'Scientific Calculator');
    assert.ok(typeof updated.item.updatedAt === 'string');
  });

  it('deletes a single item and preserves the rest', () => {
    const itemsBefore = getItems();
    const targetId = itemsBefore[0].id;
    const result = deleteItem(targetId);

    assert.equal(result.success, true);
    assert.equal(result.deletedItem.id, targetId);
    assert.equal(getItemById(targetId), null);
    assert.equal(getItems().length, itemsBefore.length - 1);
  });

  it('resets storage back to the sample dataset', () => {
    saveItem({
      name: 'Temp Item',
      category: 'Other',
      description: 'Temporary item created for reset test verification.',
      location: 'Main Gate',
      date: getLocalTodayISO(),
      status: 'lost',
      contact: 'temp@campus.edu',
    });
    assert.equal(getItems().length, sampleItems.length + 1);

    const resetResult = resetStorage();
    assert.equal(resetResult.success, true);
    assert.equal(getItems().length, sampleItems.length);
  });

  it('returns structured QUOTA_EXCEEDED error when LocalStorage is full', () => {
    const quotaStorage = createMemoryLocalStorage({
      [STORAGE_KEY]: JSON.stringify(sampleItems),
    });
    quotaStorage.setItem = () => {
      const err = new Error('Quota exceeded');
      err.name = 'QuotaExceededError';
      err.code = 22;
      throw err;
    };
    setGlobalStorage(quotaStorage);

    const result = saveItem({
      name: 'Photo Item',
      category: 'Other',
      description: 'Item submission with simulated LocalStorage quota error.',
      location: 'Block A',
      date: getLocalTodayISO(),
      status: 'lost',
      contact: 'student@campus.edu',
      imageData: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    });

    assert.equal(result.success, false);
    assert.equal(result.code, 'QUOTA_EXCEEDED');
    assert.equal(result.item, null);
  });

  it('returns STORAGE_UNAVAILABLE error when LocalStorage cannot be accessed', () => {
    setGlobalStorage(null);
    const result = saveItem({
      name: 'Offline Item',
      category: 'Other',
      description: 'Submission while LocalStorage is completely unavailable.',
      location: 'Library',
      date: getLocalTodayISO(),
      status: 'lost',
      contact: 'student@campus.edu',
    });

    assert.equal(result.success, false);
    assert.equal(result.code, 'STORAGE_UNAVAILABLE');
  });

  it('generates distinct IDs across rapid consecutive calls', () => {
    const ids = new Set();
    for (let i = 0; i < 50; i += 1) {
      ids.add(generateItemId());
    }
    assert.equal(ids.size, 50);
  });
});

describe('System 1 — Validation Helpers (src/utils/itemValidation.js)', () => {
  it('accepts a valid Lost item payload and trims whitespace', () => {
    const { isValid, errors, sanitized } = validateItemForm(
      {
        name: '  Silver Charger  ',
        category: CATEGORIES[0],
        description: '  White USB-C charger with blue sticker on plug.  ',
        location: '  Library 2nd Floor  ',
        date: getLocalTodayISO(),
        contact: '  arjun@campus.edu  ',
      },
      'lost'
    );

    assert.equal(isValid, true);
    assert.deepEqual(errors, {});
    assert.equal(sanitized.name, 'Silver Charger');
    assert.equal(sanitized.status, 'lost');
    assert.equal(sanitized.contact, 'arjun@campus.edu');
  });

  it('rejects empty and whitespace-only required fields', () => {
    const { isValid, errors } = validateItemForm(
      {
        name: '   ',
        category: '',
        description: '     ',
        location: '  ',
        date: '   ',
        contact: '   ',
      },
      'lost'
    );

    assert.equal(isValid, false);
    assert.ok(errors.name);
    assert.ok(errors.category);
    assert.ok(errors.description);
    assert.ok(errors.location);
    assert.ok(errors.date);
    assert.ok(errors.contact);
  });

  it('validates email addresses strictly on both Lost and Found forms', () => {
    for (const badEmail of ['john@', 'john@campus', 'bad email@campus.edu', '@campus.edu']) {
      assert.ok(validateContact(badEmail, 'lost'), `Expected lost error for "${badEmail}"`);
      assert.ok(validateContact(badEmail, 'found'), `Expected found error for "${badEmail}"`);
    }
    assert.equal(validateContact('student.name@campus.edu', 'lost'), null);
    assert.equal(validateContact('desk@campus.edu', 'found'), null);
  });

  it('validates phone numbers appropriately on both forms', () => {
    assert.equal(validateContact('+91 98765 43210', 'lost'), null);
    assert.equal(validateContact('(555) 123-4567', 'found'), null);
    for (const badPhone of ['12345', '0000000000', '999999999999999999', '12-34']) {
      assert.ok(validateContact(badPhone, 'lost'), `Expected lost error for "${badPhone}"`);
      assert.ok(validateContact(badPhone, 'found'), `Expected found error for "${badPhone}"`);
    }
  });

  it('allows campus help desk info on Found form but not arbitrary text on Lost form', () => {
    assert.equal(validateContact('Main Library Help Desk - Ground Floor', 'found'), null);
    assert.equal(validateContact('Security Gate 2', 'found'), null);
    assert.ok(validateContact('Main Library Help Desk', 'lost'));
  });

  it('rejects future dates and invalid calendar dates while accepting today', () => {
    assert.equal(validateIncidentDate(getLocalTodayISO(), 'Date lost'), null);
    assert.ok(validateIncidentDate(getOffsetLocalDateISO(1), 'Date lost'));
    assert.ok(validateIncidentDate('2026-02-31', 'Date lost'));
    assert.ok(validateIncidentDate('2026-13-01', 'Date lost'));
    assert.ok(validateIncidentDate('1995-05-10', 'Date lost'));
    assert.ok(validateIncidentDate('not-a-date', 'Date lost'));
  });
});

describe('System 1 — Image Validation (src/utils/imageUpload.js)', () => {
  it('accepts supported image types within size limit and rejects invalid ones', () => {
    assert.equal(
      validateImageFile({ type: 'image/jpeg', size: 200 * 1024 }),
      null
    );
    assert.equal(
      validateImageFile({ type: 'image/png', size: 500 * 1024 }),
      null
    );
    assert.equal(
      validateImageFile({ type: 'image/webp', size: 1024 * 1024 }),
      null
    );
    assert.ok(validateImageFile({ type: 'application/pdf', size: 100 * 1024 }));
    assert.ok(validateImageFile({ type: 'image/gif', size: 100 * 1024 }));
    assert.ok(
      validateImageFile({ type: 'image/jpeg', size: MAX_INPUT_IMAGE_BYTES + 1 })
    );
  });
});

