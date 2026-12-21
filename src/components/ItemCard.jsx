import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Tag } from 'lucide-react';

function formatSubmittedTime(timestamp) {
  if (!timestamp) return null;
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function ItemCard({ item }) {
  const submittedLabel = formatSubmittedTime(item.createdAt);

  return (
    <article className={`item-card${item.resolved ? ' item-card-resolved' : ''}`}>
      <div className="item-card-header">
        <h3 className="item-card-title">{item.name}</h3>
        <div className="badge-group">
          <span className={`status-badge status-${item.status}`}>
            {item.status.toUpperCase()}
          </span>
          {item.resolved && (
            <span className="status-badge status-resolved">
              CLAIMED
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
