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
import { deleteItem, getItemById, updateItem } from '../services/storage';
import {
  formatTimestamp,
  getResolutionLabel,
  isItemResolved,
} from '../utils/itemSorting';

function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(() => getItemById(id));
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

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

  const resolved = isItemResolved(item);
  const resolutionLabel = getResolutionLabel(item);
  const submittedLabel = formatTimestamp(item.createdAt);
  const updatedLabel = formatTimestamp(item.updatedAt);

  const handleSetResolution = (nextResolution) => {
    setErrorMessage('');
    const result = updateItem(item.id, { resolutionStatus: nextResolution });

    if (!result.success) {
      setErrorMessage(result.error || 'Could not update item status.');
      return;
    }

    setItem(result.item);
    if (nextResolution === 'open') {
      setFeedback('Item reopened and marked as active again.');
    } else if (nextResolution === 'claimed') {
      setFeedback('Marked as claimed. This status is saved in your browser.');
    } else {
      setFeedback('Marked as returned. This status is saved in your browser.');
    }
  };

  const handleCopyContact = async () => {
    setErrorMessage('');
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

    setErrorMessage('');
    const result = deleteItem(item.id);
    if (!result.success) {
      setErrorMessage(result.error || 'Could not remove this item.');
      return;
    }

    navigate('/browse');
  };

  const targetResolution = item.status === 'lost' ? 'returned' : 'claimed';

  return (
    <div className="page-container">
      <Link to="/browse" className="back-link">
        <ArrowLeft size={16} /> Back to Browse Items
      </Link>

      {errorMessage && (
        <p className="notice-banner notice-error" role="alert">
          {errorMessage}
        </p>
      )}

      {feedback && (
        <p className="notice-banner" role="status">
          {feedback}
        </p>
      )}

      <div className={`details-box${resolved ? ' details-resolved' : ''}`}>
        <div className="details-header">
          <h1>{item.name}</h1>
          <div className="badge-group">
            <span className={`status-badge status-${item.status}`}>
              {item.status === 'lost' ? 'LOST ITEM' : 'FOUND ITEM'}
            </span>
            {resolutionLabel && (
              <span className="status-badge status-resolved">
                {resolutionLabel}
              </span>
            )}
          </div>
        </div>

        {item.imageData && (
          <div className="details-image-wrap">
            <img
              src={item.imageData}
              alt={item.name}
              className="details-image"
            />
          </div>
        )}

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
          {resolved && updatedLabel && (
            <p>
              <BadgeCheck size={16} aria-hidden="true" />{' '}
              <strong>Updated:</strong> {updatedLabel}
            </p>
          )}
        </div>

        <div className="details-actions">
          {resolved ? (
            <button
              type="button"
              className="btn-secondary btn-icon"
              onClick={() => handleSetResolution('open')}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Reopen Report</span>
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary btn-icon"
              onClick={() => handleSetResolution(targetResolution)}
            >
              <BadgeCheck size={15} aria-hidden="true" />
              <span>
                {item.status === 'lost'
                  ? 'Mark as Returned'
                  : 'Mark as Claimed'}
              </span>
            </button>
          )}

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
