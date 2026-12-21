import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
  RotateCcw,
  Tag,
  Trash2,
} from 'lucide-react';
import { deleteItem, getItemById, setItemResolved } from '../services/storage';

function formatSubmittedAt(timestamp) {
  if (!timestamp) return null;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(() => getItemById(id));
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState('');

  if (!item) {
    return (
      <div className="page-container">
        <div className="empty-state not-found-box">
          <AlertTriangle size={36} aria-hidden="true" />
          <h1>Item Not Found</h1>
          <p>
            We couldn&apos;t find a report with ID <code>{id}</code>. It may
            have been removed or the link may be incorrect.
          </p>
          <div className="hero-actions">
            <Link to="/browse" className="btn-primary">
              Back to Browse Items
            </Link>
            <Link to="/" className="btn-secondary">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const submittedLabel = formatSubmittedAt(item.createdAt);
  const resolvedLabel = formatSubmittedAt(item.resolvedAt);

  const handleToggleResolved = () => {
    const nextResolved = !item.resolved;
    const updated = setItemResolved(item.id, nextResolved);
    if (updated) {
      setItem(updated);
      setFeedback(
        nextResolved
          ? 'Marked as claimed / returned. This status is saved in your browser.'
          : 'Item reopened and marked as active again.'
      );
    }
  };

  const handleCopyContact = async () => {
    try {
      await navigator.clipboard.writeText(item.contact);
      setCopied(true);
      setFeedback('Contact information copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFeedback(`Contact: ${item.contact}`);
    }
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      `Remove "${item.name}" permanently from this browser's list?`
    );
    if (!confirmed) return;
    deleteItem(item.id);
    navigate('/browse');
  };

  return (
    <div className="page-container">
      <Link to="/browse" className="back-link">
        <ArrowLeft size={16} /> Back to Browse Items
      </Link>

      {feedback && (
        <p className="notice-banner" role="status">
          {feedback}
        </p>
      )}

      <div className={`details-box${item.resolved ? ' details-resolved' : ''}`}>
        <div className="details-header">
          <h1>{item.name}</h1>
          <div className="badge-group">
            <span className={`status-badge status-${item.status}`}>
              {item.status === 'lost' ? 'LOST ITEM' : 'FOUND ITEM'}
            </span>
            {item.resolved && (
              <span className="status-badge status-resolved">
                CLAIMED / RETURNED
              </span>
            )}
          </div>
        </div>

        <p className="details-description">{item.description}</p>

        <div className="details-meta">
          <p>
            <Tag size={16} aria-hidden="true" /> <strong>Category:</strong>{' '}
            {item.category}
          </p>
          <p>
            <MapPin size={16} aria-hidden="true" />{' '}
            <strong>
              {item.status === 'lost' ? 'Last Seen Location:' : 'Found Location:'}
            </strong>{' '}
            {item.location}
          </p>
          <p>
            <Calendar size={16} aria-hidden="true" />{' '}
            <strong>{item.status === 'lost' ? 'Date Lost:' : 'Date Found:'}</strong>{' '}
            {item.date}
          </p>
          {submittedLabel && (
            <p>
              <Clock size={16} aria-hidden="true" />{' '}
              <strong>Submitted:</strong> {submittedLabel}
            </p>
          )}
          <p>
            <Mail size={16} aria-hidden="true" /> <strong>Contact:</strong>{' '}
            <span>{item.contact}</span>
          </p>
          {item.resolved && resolvedLabel && (
            <p>
              <BadgeCheck size={16} aria-hidden="true" />{' '}
              <strong>Resolved:</strong> {resolvedLabel}
            </p>
          )}
        </div>

        <div className="details-actions">
          <button
            type="button"
            className={item.resolved ? 'btn-secondary btn-icon' : 'btn-primary btn-icon'}
            onClick={handleToggleResolved}
          >
            {item.resolved ? (
              <>
                <RotateCcw size={15} aria-hidden="true" />
                <span>Reopen Report</span>
              </>
            ) : (
              <>
                <BadgeCheck size={15} aria-hidden="true" />
                <span>Mark as Claimed / Returned</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="btn-secondary btn-icon"
            onClick={handleCopyContact}
          >
            {copied ? (
              <>
                <Check size={15} aria-hidden="true" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy size={15} aria-hidden="true" />
                <span>Copy Contact</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="btn-danger btn-icon"
            onClick={handleDelete}
          >
            <Trash2 size={15} aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ItemDetails;
