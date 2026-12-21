# System 1 — Storage & Reporting Integration Guide

This guide documents the **System 1** data management layer and item schema so **System 2** (`Dashboard`, `BrowseItems`, `ItemDetails`, search/filtering, and claim/return flows) can integrate without conflicts.

---

## 1. LocalStorage Key

All pages MUST share the single storage key exported by `src/services/storage.js`:

```js
import { STORAGE_KEY } from '../services/storage';
// 'campus_lost_found_items'
```

Do not create separate LocalStorage keys for individual pages.

---

## 2. Standard Item Data Structure

Every item stored under `campus_lost_found_items` follows this shape:

```json
{
  "id": "item-550e8400-e29b-41d4-a716-446655440000",
  "name": "Silver MacBook Air Charger (67W)",
  "category": "Electronics",
  "description": "White USB-C charging brick with braided cable and blue sticker.",
  "location": "Main Library - 2nd Floor Study Tables",
  "date": "2026-12-18",
  "status": "lost",
  "contact": "arjun.mehta@campus.edu",
  "createdAt": "2026-12-18T10:30:00.000Z",
  "resolutionStatus": "open",
  "updatedAt": "2026-12-19T08:15:00.000Z",
  "imageData": "data:image/jpeg;base64,..."
}
```

### Field Reference

| Field | Type | Mutability | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Immutable | Unique, collision-resistant (`crypto.randomUUID()` with fallback). |
| `name` | `string` | Editable | Trimmed item title (2–100 chars). |
| `category` | `string` | Editable | One of `CATEGORIES` from `src/data/sampleItems.js`. |
| `description` | `string` | Editable | Trimmed identifying details (10–1000 chars). |
| `location` | `string` | Editable | Last seen (`lost`) or found (`found`) location (3–150 chars). |
| `date` | `string` | Editable | Local ISO date (`YYYY-MM-DD`), never in the future. |
| `status` | `'lost' \| 'found'` | **Immutable** | Original report classification. Never overwrite when marking claimed/returned. |
| `contact` | `string` | Editable | Email or phone (`lost`), or email/phone/campus help desk info (`found`). |
| `createdAt` | `string` | Immutable | ISO 8601 timestamp when the record was created. |
| `updatedAt` | `string` | Auto-managed | ISO 8601 timestamp set automatically by `updateItem()`. |
| `resolutionStatus` | `'open' \| 'claimed' \| 'returned'` | Editable | Lifecycle resolution state. Defaults to `'open'`. |
| `imageData` | `string` (optional) | Editable | Present only when a photo is attached. Compressed JPEG data URL stored **locally in this browser only**. |

> **Important status distinction:** Always keep `status` as `'lost'` or `'found'`, and record claim/return changes inside `resolutionStatus` (`'open'`, `'claimed'`, `'returned'`).

---

## 3. Storage Service API (`src/services/storage.js`)

### `getItems()`
- **Returns:** `Item[]` (always returns an array; backward compatible with existing System 2 pages).
- Initializes LocalStorage with cloned/normalized `sampleItems` on first launch (`rawValue === null`).
- Preserves intentionally empty arrays (`[]`) without re-seeding.
- Safely handles corrupted JSON or non-array values without crashing or destroying raw data.
- Newly saved items are prepended so recent items appear first.

### `getItemById(id)`
- **Returns:** `Item | null`.
- Safely handles `null`, `undefined`, non-string, empty, or unknown IDs.

### `saveItem(itemData)`
- **Returns:** `{ success: boolean, item: Item | null, error: string | null, code: string | null }`.
- Possible `code` values on failure: `'VALIDATION_ERROR'`, `'DUPLICATE_ITEM'`, `'QUOTA_EXCEEDED'`, `'STORAGE_UNAVAILABLE'`, `'WRITE_ERROR'`.
- Automatically generates `id`, sets `createdAt`, defaults `resolutionStatus` to `'open'`, and rejects accidental duplicate reports.

### `updateItem(id, updates)`
- **Returns:** `{ success: boolean, item: Item | null, error: string | null, code: string | null }`.
- Preserves all unedited fields and any custom fields System 2 adds (e.g., `claimedBy`, `resolutionNotes`).
- Protects `id`, `createdAt`, and original `status` from accidental overwrite.
- Automatically updates `updatedAt`.

### `deleteItem(id)`
- **Returns:** `{ success: boolean, deletedItem: Item | null, error: string | null, code: string | null }`.

### `resetStorage()`
- **Returns:** `{ success: boolean, items: Item[], error: string | null, code: string | null }`.
- Reseeds `sampleItems` (cloned and normalized).

### `readItemsState()` *(optional helper)*
- **Returns:** `{ success, items, error, code, recovered, initialized? }`.
- Useful if a System 2 page wants to display a warning banner when LocalStorage data was recovered or unavailable.

### Exported Constants
- `STORAGE_KEY` (`'campus_lost_found_items'`)
- `ITEM_STATUSES` (`['lost', 'found']`)
- `RESOLUTION_STATUSES` (`['open', 'claimed', 'returned']`)
- `generateItemId(existingItems)`

---

## 4. Integration Examples for System 2

### Marking an item as claimed or returned (`ItemDetails.jsx`)
```js
import { updateItem } from '../services/storage';

const result = updateItem(item.id, {
  resolutionStatus: 'claimed', // or 'returned' / 'open'
});

if (!result.success) {
  setError(result.error);
  return;
}
setItem(result.item); // preserves status ('lost' | 'found') and all other fields
```

### Displaying optional attached photos (`ItemCard.jsx` / `ItemDetails.jsx`)
```jsx
{item.imageData && (
  <img src={item.imageData} alt={item.name} />
)}
```

### Dynamic Dashboard counts (`Dashboard.jsx`)
```js
const items = getItems();
const stats = {
  total: items.length,
  lost: items.filter((item) => item.status === 'lost').length,
  found: items.filter((item) => item.status === 'found').length,
  resolved: items.filter((item) => item.resolutionStatus !== 'open').length,
};
```

---

## 5. Known Limitations

- **Client-side only:** Because there is no backend, all reports and optional compressed photos are stored in the current browser's `localStorage` and are not shared across devices or browsers.
- **Storage quota:** Browser `localStorage` is typically ~5 MB per origin. Images are resized and compressed (JPEG, ≤800 px max dimension, ≤~260 KB binary ceiling), and quota errors are handled gracefully without losing form values.

