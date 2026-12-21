export const CAMPUS_LOCATIONS = [
  { label: 'Library', keywords: ['library'] },
  {
    label: 'Canteen / Cafeteria',
    keywords: ['canteen', 'cafeteria', 'coffee', 'mess', 'food court'],
  },
  { label: 'Labs', keywords: ['lab', 'laboratory'] },
  { label: 'Auditorium', keywords: ['auditorium'] },
  {
    label: 'Classrooms & Halls',
    keywords: [
      'classroom',
      'lecture hall',
      'seminar hall',
      'examination hall',
      'room ',
      'block ',
    ],
  },
  {
    label: 'Sports Complex',
    keywords: ['sports', 'court', 'gym', 'ground', 'field'],
  },
  {
    label: 'Hostel & Gates',
    keywords: ['hostel', 'gate', 'bus stop', 'parking'],
  },
];

export function matchesCampusLocation(itemLocation, selectedLocation) {
  if (!selectedLocation || selectedLocation === 'All') {
    return true;
  }

  const normalized = (itemLocation || '').toLowerCase();

  if (selectedLocation === 'Other Locations') {
    return !CAMPUS_LOCATIONS.some((preset) =>
      preset.keywords.some((keyword) => normalized.includes(keyword))
    );
  }

  const preset = CAMPUS_LOCATIONS.find(
    (entry) => entry.label === selectedLocation
  );
  if (!preset) {
    return normalized.includes(selectedLocation.toLowerCase());
  }

  return preset.keywords.some((keyword) => normalized.includes(keyword));
}
