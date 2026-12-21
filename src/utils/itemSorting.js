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

export function getResolutionStatus(item) {
  if (
    item?.resolutionStatus === 'claimed' ||
    item?.resolutionStatus === 'returned'
  ) {
    return item.resolutionStatus;
  }
  return 'open';
}

export function isItemResolved(item) {
  return getResolutionStatus(item) !== 'open';
}

export function getResolutionLabel(item) {
  const status = getResolutionStatus(item);
  if (status === 'claimed') return 'CLAIMED';
  if (status === 'returned') return 'RETURNED';
  return null;
}

export function formatTimestamp(timestamp, options) {
  if (!timestamp) return null;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(
    undefined,
    options || {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }
  );
}
