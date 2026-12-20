import { Link } from 'react-router-dom';
import { MapPin, Calendar, Tag } from 'lucide-react';

function ItemCard({ item }) {
  // TODO: Truncate overly long descriptions and improve card visual hierarchy
  return (
    <div className="item-card">
      <div className="item-card-header">
        <h3 className="item-card-title">{item.name}</h3>
        <span className={`status-badge status-${item.status}`}>
          {item.status.toUpperCase()}
        </span>
      </div>

      <p className="item-card-meta">
        <Tag size={14} />
        <span>{item.category}</span>
      </p>

      <p className="item-card-description">{item.description}</p>

      <div className="item-card-details">
        <span>
          <MapPin size={14} /> {item.location}
        </span>
        <span>
          <Calendar size={14} /> {item.date}
        </span>
      </div>

      <div className="item-card-actions">
        <Link to={`/items/${item.id}`} className="btn-link">
          View Details
        </Link>
      </div>
    </div>
  );
}

export default ItemCard;
