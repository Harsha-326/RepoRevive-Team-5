import { useState } from 'react';
import ItemCard from '../components/ItemCard';
import SearchBar from '../components/SearchBar';
import { CATEGORIES } from '../data/sampleItems';
import { getItems } from '../services/storage';

function BrowseItems() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const items = getItems();

  // TODO: Filter `items` using `searchQuery` (name, description, location)
  // TODO: Filter `items` using `selectedCategory`
  // TODO: Add a status filter (All / Lost / Found)
  const displayedItems = items;

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  return (
    <div className="page-container">
      <h1>Browse Lost &amp; Found Items</h1>
      <p className="page-subtitle">
        Search through reported belongings across campus.
      </p>

      <div className="filters-bar">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />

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

        <button
          type="button"
          className="btn-secondary"
          onClick={handleClearFilters}
        >
          Reset
        </button>
      </div>

      {/* TODO: Display an empty state message when displayedItems.length === 0 */}
      <div className="items-grid">
        {displayedItems.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}

export default BrowseItems;
