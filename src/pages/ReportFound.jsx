import { useState } from 'react';
import { CATEGORIES } from '../data/sampleItems';

function ReportFound() {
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
    // TODO: Validate form inputs and show field-level error messages
    // TODO: Persist the found item via saveItem({ ...formData, status: 'found' })
    // TODO: Redirect to /browse or /items/:id after saving
    console.log('Placeholder Found Item submission:', formData);
    setStatusMessage(
      'Placeholder submit triggered. Saving to LocalStorage is not implemented yet.'
    );
  };

  return (
    <div className="page-container">
      <h1>Report a Found Item</h1>
      <p className="page-subtitle">
        Help return a misplaced item by posting where you found it.
      </p>

      {statusMessage && <p className="notice-banner">{statusMessage}</p>}

      <form className="basic-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="found-name">Item Name</label>
          <input
            id="found-name"
            name="name"
            type="text"
            placeholder="e.g., Blue Student ID Lanyard"
            value={formData.name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="found-category">Category</label>
          <select
            id="found-category"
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
          <label htmlFor="found-description">Description</label>
          <textarea
            id="found-description"
            name="description"
            rows="4"
            placeholder="Describe the item you found..."
            value={formData.description}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="found-location">Found Location</label>
          <input
            id="found-location"
            name="location"
            type="text"
            placeholder="e.g., Engineering Block B Cafeteria"
            value={formData.location}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="found-date">Date Found</label>
          <input
            id="found-date"
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="found-contact">Contact Information</label>
          <input
            id="found-contact"
            name="contact"
            type="text"
            placeholder="Email, phone, or campus desk location"
            value={formData.contact}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="btn-primary">
          Submit Found Report
        </button>
      </form>
    </div>
  );
}

export default ReportFound;
