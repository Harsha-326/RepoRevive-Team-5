import { Search } from 'lucide-react';

function SearchBar({ value, onChange }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Wire search submission / filtering logic in BrowseItems
    console.log('TODO: Search submitted with query:', value);
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="search-input-wrapper">
        <Search size={16} />
        <input
          type="text"
          placeholder="Search items by name, description, or location..."
          value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
        />
      </div>
      <button type="submit" className="btn-secondary">
        Search
      </button>
    </form>
  );
}

export default SearchBar;
