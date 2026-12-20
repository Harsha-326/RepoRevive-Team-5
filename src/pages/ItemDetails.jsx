import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Mail, MapPin, Tag } from 'lucide-react';
import { getItemById } from '../services/storage';

function ItemDetails() {
  const { id } = useParams();
  const item = getItemById(id);

  // TODO: Replace basic fallback with a proper error / item-not-found UI
  if (!item) {
    return (
      <div className="page-container">
        <h1>Item Not Found</h1>
        <p>Could not find an item with ID: {id}</p>
        <Link to="/browse" className="btn-link">
          Back to Browse
        </Link>
      </div>
    );
  }

  const handleMarkResolved = () => {
    // TODO: Allow updating or removing resolved items in localStorage
    console.log('TODO: Mark item as claimed/returned:', item.id);
  };

  return (
    <div className="page-container">
      <Link to="/browse" className="back-link">
        <ArrowLeft size={16} /> Back to Browse Items
      </Link>

      <div className="details-box">
        <div className="details-header">
          <h1>{item.name}</h1>
          <span className={`status-badge status-${item.status}`}>
            {item.status === 'lost' ? 'LOST ITEM' : 'FOUND ITEM'}
          </span>
        </div>

        <p className="details-description">{item.description}</p>

        <div className="details-meta">
          <p>
            <Tag size={16} /> <strong>Category:</strong> {item.category}
          </p>
          <p>
            <MapPin size={16} />{' '}
            <strong>
              {item.status === 'lost' ? 'Last Seen Location:' : 'Found Location:'}
            </strong>{' '}
            {item.location}
          </p>
          <p>
            <Calendar size={16} />{' '}
            <strong>{item.status === 'lost' ? 'Date Lost:' : 'Date Found:'}</strong>{' '}
            {item.date}
          </p>
          <p>
            <Mail size={16} /> <strong>Contact:</strong> {item.contact}
          </p>
        </div>

        {/* TODO: Complete item details actions (e.g., copy contact info, status update) */}
        <div className="details-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleMarkResolved}
          >
            Mark as Claimed / Returned
          </button>
        </div>
      </div>
    </div>
  );
}

export default ItemDetails;
