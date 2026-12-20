import { useState } from 'react';
import { CATEGORIES } from '../data/sampleItems';

function ReportLost() {
  const [formData, setFormData] = useState({
    name: '',
    category: CATEGORIES[0],
    description: '',
    location: '',
    date: '',
    contact: '',
  });
  const [statusMessage, setStatusMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Validate all required form fields and display inline validation errors
    // TODO: Call saveItem({ ...formData, status: 'lost' }) from services/storage.js
    // TODO: Reset form or navigate to /browse after successful submission
    console.log('Placeholder Lost Item submission:', formData);
    setStatusMessage(
      'Placeholder submit triggered. Saving to LocalStorage is not implemented yet.'
    );
  };

  return (
    <div className="page-container">
      <h1>Report a Lost Item</h1>
      <p className="page-subtitle">
        Fill out the details below if you misplaced an item on campus.
      </p>

      {statusMessage && <p className="notice-banner">{statusMessage}</p>}

      <form className="basic-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="lost-name">Item Name</label>
          <input
            id="lost-name"
            name="name"
            type="text"
            placeholder="e.g., Black Dell Laptop Charger"
            value={formData.name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="lost-category">Category</label>
          <select
            id="lost-category"
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="lost-description">Description</label>
          <textarea
            id="lost-description"
            name="description"
            rows="4"
            placeholder="Color, brand, stickers, or identifying details..."
            value={formData.description}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="lost-location">Last Seen Location</label>
          <input
            id="lost-location"
            name="location"
            type="text"
            placeholder="e.g., Central Library 2nd Floor"
            value={formData.location}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="lost-date">Date Lost</label>
          <input
            id="lost-date"
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="lost-contact">Contact Information</label>
          <input
            id="lost-contact"
            name="contact"
            type="text"
            placeholder="Campus email or phone number"
            value={formData.contact}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="btn-primary">
          Submit Lost Report
        </button>
      </form>
    </div>
  );
}

export default ReportLost;
