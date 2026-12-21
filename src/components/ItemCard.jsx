import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Tag } from 'lucide-react';
import {
  formatTimestamp,
  getResolutionLabel,
  isItemResolved,
} from '../utils/itemSorting';

function ItemCard({ item }) {
  const resolved = isItemResolved(item);
  const resolutionLabel = getResolutionLabel(item);
  const submittedLabel = formatTimestamp(item.createdAt, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article className={`item-card${resolved ? ' item-card-resolved' : ''}`}>
      {item.imageData && (
        <div className="item-card-image-wrap">
          <img
            src={item.imageData}
            alt={item.name}
            className="item-card-image"
            loading="lazy"
          />
        </div>
      )}

      <div className="item-card-header">
        <h3 className="item-card-title">{item.name}</h3>
        <div className="badge-group">
          <span className={`status-badge status-${item.status}`}>
            {item.status.toUpperCase()}
          </span>
          {resolutionLabel && (
            <span className="status-badge status-resolved">
              {resolutionLabel}
            </span>
          )}
        </div>
      </div>

      <p className="item-card-meta">
        <Tag size={14} aria-hidden="true" />
        <span>{item.category}</span>
      </p>

      <p className="item-card-description">{item.description}</p>

      <div className="item-card-details">
        <span>
          <MapPin size={14} aria-hidden="true" /> {item.location}
        </span>
        <span>
          <Calendar size={14} aria-hidden="true" /> {item.date}
        </span>
        {submittedLabel && (
          <span>
            <Clock size={14} aria-hidden="true" /> Reported {submittedLabel}
          </span>
        )}
      </div>

      <div className="item-card-actions">
        <Link to={`/items/${item.id}`} className="btn-link">
          View Details
        </Link>
      </div>
    </article>
  );
}

export default ItemCard;
