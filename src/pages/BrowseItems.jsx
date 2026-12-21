import { useMemo, useState } from 'react';
import { MapPin, PackageSearch, X } from 'lucide-react';
import ItemCard from '../components/ItemCard';
import SearchBar from '../components/SearchBar';
import { CATEGORIES } from '../data/sampleItems';
import { getItems } from '../services/storage';
import {
  getResolutionStatus,
  isItemResolved,
  sortItemsNewestFirst,
} from '../utils/itemSorting';
import {
  CAMPUS_LOCATIONS,
  matchesCampusLocation,
} from '../utils/locationFilter';

function BrowseItems() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  const items = useMemo(() => sortItemsNewestFirst(getItems()), []);

  const displayedItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      const matchesLocation = matchesCampusLocation(
        item.location,
        selectedLocation
      );

      const resolutionStatus = getResolutionStatus(item);
      const matchesStatus =
        selectedStatus === 'All' ||
        (selectedStatus === 'resolved'
          ? isItemResolved(item)
          : resolutionStatus === 'open' && item.status === selectedStatus);

      const matchesQuery =
        !query ||
        item.name?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query) ||
        item.location?.toLowerCase().includes(query) ||
        item.category?.toLowerCase().includes(query);

      return matchesCategory && matchesLocation && matchesStatus && matchesQuery;
    });
  }, [items, searchQuery, selectedCategory, selectedLocation, selectedStatus]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedLocation !== 'All' ||
    selectedStatus !== 'All';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLocation('All');
    setSelectedStatus('All');
  };

  return (
    <div className="page-container">
      <h1>Browse Lost &amp; Found Items</h1>
      <p className="page-subtitle">
        Search through reported belongings across campus, ordered newest first.
      </p>

      <div className="filters-bar">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        <div className="filter-controls-group">
          <div className="filter-control">
            <label htmlFor="category-select">Category:</label>
            <select
              id="category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-control">
            <label htmlFor="location-select">
              <MapPin size={14} aria-hidden="true" /> Location:
            </label>
            <select
              id="location-select"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
            >
              <option value="All">All Locations</option>
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc.label} value={loc.label}>
                  {loc.label}
                </option>
              ))}
              <option value="Other Locations">Other Locations</option>
            </select>
            {selectedLocation !== 'All' && (
              <button
                type="button"
                className="filter-clear-chip"
                onClick={() => setSelectedLocation('All')}
                aria-label="Clear location filter"
                title="Clear location filter"
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="filter-control">
            <label htmlFor="status-select">Status:</label>
            <select
              id="status-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="lost">Lost</option>
              <option value="found">Found</option>
              <option value="resolved">Claimed / Returned</option>
            </select>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={handleClearFilters}
            disabled={!hasActiveFilters}
          >
            Reset
          </button>
        </div>
      </div>

      <p className="results-count" aria-live="polite">
        Showing <strong>{displayedItems.length}</strong> of{' '}
        <strong>{items.length}</strong>{' '}
        {items.length === 1 ? 'report' : 'reports'}
        {selectedLocation !== 'All' && (
          <>
            {' '}
            in <strong>{selectedLocation}</strong>
          </>
        )}
      </p>

      {displayedItems.length === 0 ? (
        <div className="empty-state">
          <PackageSearch size={32} aria-hidden="true" />
          <h2>No matching items found</h2>
          <p>
            Try adjusting your search keywords, category, location, or status
            filter to see more reports.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn-primary"
              onClick={handleClearFilters}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="items-grid">
          {displayedItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default BrowseItems;
