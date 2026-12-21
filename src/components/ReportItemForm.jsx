import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { CATEGORIES } from '../data/sampleItems';
import { saveItem } from '../services/storage';
import {
  FIELD_LIMITS,
  getLocalTodayISO,
  validateItemForm,
} from '../utils/itemValidation';
import ItemImageUpload from './ItemImageUpload';
import './ReportItemForm.css';

const FORM_COPY = {
  lost: {
    heading: 'Report a Lost Item',
    subtitle: 'Fill out the details below if you misplaced an item on campus.',
    idPrefix: 'lost',
    namePlaceholder: 'e.g., Black Dell Laptop Charger',
    descriptionPlaceholder: 'Color, brand, stickers, or identifying details...',
    locationLabel: 'Last Seen Location',
    locationPlaceholder: 'e.g., Central Library 2nd Floor',
    dateLabel: 'Date Lost',
    contactLabel: 'Contact Information',
    contactPlaceholder: 'e.g., name@campus.edu or +91 98765 43210',
    contactHint: 'Provide a valid email address or phone number (7–15 digits).',
    submitLabel: 'Submit Lost Report',
    submittingLabel: 'Saving Lost Report…',
    successTitle: 'Lost item report saved!',
  },
  found: {
    heading: 'Report a Found Item',
    subtitle: 'Help return a misplaced item by posting where you found it.',
    idPrefix: 'found',
    namePlaceholder: 'e.g., Blue Student ID Lanyard',
    descriptionPlaceholder: 'Describe visible characteristics of the item you found...',
    locationLabel: 'Found Location',
    locationPlaceholder: 'e.g., Engineering Block B Cafeteria',
    dateLabel: 'Date Found',
    contactLabel: 'Contact or Help Desk Information',
    contactPlaceholder: 'e.g., name@campus.edu, phone, or Main Library Help Desk',
    contactHint:
      'Email, phone number, or campus drop-off / help desk details are accepted.',
    submitLabel: 'Submit Found Report',
    submittingLabel: 'Saving Found Report…',
    successTitle: 'Found item report saved!',
  },
};

function createInitialFormState() {
  return {
    name: '',
    category: CATEGORIES[0],
    description: '',
    location: '',
    date: '',
    contact: '',
    imageData: '',
  };
}

function ReportItemForm({ reportType = 'lost' }) {
  const mode = reportType === 'found' ? 'found' : 'lost';
  const copy = FORM_COPY[mode];
  const navigate = useNavigate();

  const [formData, setFormData] = useState(createInitialFormState);
  const [imageMeta, setImageMeta] = useState(null);
  const [errors, setErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Synchronous lock to prevent rapid double-click duplicate submissions.
  const submitLockRef = useRef(false);
  const redirectTimerRef = useRef(null);
  const formRef = useRef(null);

  const todayISO = getLocalTodayISO();

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const focusFirstError = (validationErrors) => {
    const fieldOrder = ['name', 'category', 'location', 'date', 'description', 'contact'];
    const firstKey = fieldOrder.find((key) => validationErrors[key]);
    if (!firstKey || !formRef.current) return;
    const element = formRef.current.querySelector(`[name="${firstKey}"]`);
    element?.focus();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextData = { ...formData, [name]: value };
    setFormData(nextData);

    // Clear top-level error banner once the user starts adjusting input.
    if (feedback?.type === 'error') {
      setFeedback(null);
    }

    // Re-validate touched fields live so errors clear as soon as input becomes valid.
    if (touchedFields[name] || errors[name]) {
      const { errors: nextValidationErrors } = validateItemForm(nextData, mode);
      setErrors((prev) => {
        const updated = { ...prev };
        if (nextValidationErrors[name]) {
          updated[name] = nextValidationErrors[name];
        } else {
          delete updated[name];
        }
        return updated;
      });
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouchedFields((prev) => ({ ...prev, [name]: true }));
    const { errors: nextValidationErrors } = validateItemForm(formData, mode);
    setErrors((prev) => {
      const updated = { ...prev };
      if (nextValidationErrors[name]) {
        updated[name] = nextValidationErrors[name];
      } else {
        delete updated[name];
      }
      return updated;
    });
  };

  const handleImageChange = (dataUrl, meta) => {
    setFormData((prev) => ({ ...prev, imageData: dataUrl }));
    setImageMeta(meta);
    if (feedback?.type === 'error') {
      setFeedback(null);
    }
  };

  const handleClearForm = () => {
    if (isSubmitting) return;
    setFormData(createInitialFormState());
    setImageMeta(null);
    setErrors({});
    setTouchedFields({});
    setFeedback(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Prevent accidental multiple submissions while processing or already redirected.
    if (submitLockRef.current || isSubmitting) {
      return;
    }

    const { isValid, errors: validationErrors, sanitized } = validateItemForm(
      formData,
      mode
    );

    if (!isValid) {
      setErrors(validationErrors);
      setTouchedFields({
        name: true,
        category: true,
        description: true,
        location: true,
        date: true,
        contact: true,
      });
      setFeedback({
        type: 'error',
        title: 'Please fix the highlighted fields.',
        message: 'Your entered values have been preserved so you can correct them and resubmit.',
      });
      focusFirstError(validationErrors);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setErrors({});
    setFeedback(null);

    const result = saveItem({
      ...sanitized,
      status: mode,
    });

    if (!result.success || !result.item) {
      submitLockRef.current = false;
      setIsSubmitting(false);

      let errorMessage =
        result.error || 'Could not save your report. Please try again.';
      if (result.code === 'QUOTA_EXCEEDED' && formData.imageData) {
        errorMessage =
          'Storage quota exceeded because of the attached photo. Remove or choose a smaller image and submit again — your form details are still preserved.';
      }

      setFeedback({
        type: 'error',
        title:
          result.code === 'DUPLICATE_ITEM'
            ? 'Duplicate report prevented.'
            : 'Failed to save report.',
        message: errorMessage,
        itemId: result.code === 'DUPLICATE_ITEM' ? result.item?.id : null,
      });
      return;
    }

    // Confirm persistence succeeded before showing success feedback and redirecting.
    const savedId = result.item.id;
    setFeedback({
      type: 'success',
      title: copy.successTitle,
      message: `Report ID: ${savedId}. Redirecting to the item details page…`,
      itemId: savedId,
    });

    setFormData(createInitialFormState());
    setImageMeta(null);
    setTouchedFields({});

    redirectTimerRef.current = window.setTimeout(() => {
      navigate(`/items/${savedId}`, {
        state: { justCreated: true, reportType: mode },
      });
    }, 1200);
  };

  const getFieldId = (field) => `${copy.idPrefix}-${field}`;
  const getErrorId = (field) => `${copy.idPrefix}-${field}-error`;
  const getHintId = (field) => `${copy.idPrefix}-${field}-hint`;

  return (
    <div className="page-container report-page">
      <h1>{copy.heading}</h1>
      <p className="page-subtitle">{copy.subtitle}</p>

      {feedback && (
        <div
          className={`report-banner ${
            feedback.type === 'success'
              ? 'report-banner-success'
              : 'report-banner-error'
          }`}
          role={feedback.type === 'success' ? 'status' : 'alert'}
          aria-live={feedback.type === 'success' ? 'polite' : 'assertive'}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 size={18} aria-hidden="true" />
          ) : (
            <AlertCircle size={18} aria-hidden="true" />
          )}
          <div className="report-banner-body">
            <p className="report-banner-title">{feedback.title}</p>
            <p className="report-banner-text">
              {feedback.message}{' '}
              {feedback.itemId && (
                <Link to={`/items/${feedback.itemId}`} className="report-banner-link">
                  View item details
                </Link>
              )}
            </p>
          </div>
        </div>
      )}

      <form
        ref={formRef}
        className="report-form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isSubmitting}
      >
        <div className="report-form-group">
          <label className="report-form-label" htmlFor={getFieldId('name')}>
            Item Name
            <span className="report-required-mark" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id={getFieldId('name')}
            name="name"
            type="text"
            placeholder={copy.namePlaceholder}
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            maxLength={FIELD_LIMITS.NAME_MAX}
            required
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? getErrorId('name') : undefined}
          />
          {errors.name && (
            <p id={getErrorId('name')} className="report-field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        <div className="report-form-row">
          <div className="report-form-group">
            <label className="report-form-label" htmlFor={getFieldId('category')}>
              Category
              <span className="report-required-mark" aria-hidden="true">
                *
              </span>
            </label>
            <select
              id={getFieldId('category')}
              name="category"
              value={formData.category}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? getErrorId('category') : undefined}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && (
              <p id={getErrorId('category')} className="report-field-error" role="alert">
                <AlertCircle size={14} aria-hidden="true" />
                <span>{errors.category}</span>
              </p>
            )}
          </div>

          <div className="report-form-group">
            <label className="report-form-label" htmlFor={getFieldId('date')}>
              {copy.dateLabel}
              <span className="report-required-mark" aria-hidden="true">
                *
              </span>
            </label>
            <input
              id={getFieldId('date')}
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              onBlur={handleBlur}
              max={todayISO}
              min={`${FIELD_LIMITS.MIN_YEAR}-01-01`}
              required
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? getErrorId('date') : getHintId('date')}
            />
            {errors.date ? (
              <p id={getErrorId('date')} className="report-field-error" role="alert">
                <AlertCircle size={14} aria-hidden="true" />
                <span>{errors.date}</span>
              </p>
            ) : (
              <p id={getHintId('date')} className="report-field-hint">
                Must be today ({todayISO}) or earlier.
              </p>
            )}
          </div>
        </div>

        <div className="report-form-group">
          <label className="report-form-label" htmlFor={getFieldId('description')}>
            Description
            <span className="report-required-mark" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id={getFieldId('description')}
            name="description"
            rows="4"
            placeholder={copy.descriptionPlaceholder}
            value={formData.description}
            onChange={handleChange}
            onBlur={handleBlur}
            maxLength={FIELD_LIMITS.DESCRIPTION_MAX}
            required
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description
                ? `${getHintId('description')} ${getErrorId('description')}`
                : getHintId('description')
            }
          />
          <div className="report-field-footer">
            <p id={getHintId('description')} className="report-field-hint">
              Include color, brand, markings, or other identifying details.
            </p>
            <p className="report-char-count">
              {formData.description.trim().length}/{FIELD_LIMITS.DESCRIPTION_MAX}
            </p>
          </div>
          {errors.description && (
            <p
              id={getErrorId('description')}
              className="report-field-error"
              role="alert"
            >
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.description}</span>
            </p>
          )}
        </div>

        <div className="report-form-group">
          <label className="report-form-label" htmlFor={getFieldId('location')}>
            {copy.locationLabel}
            <span className="report-required-mark" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id={getFieldId('location')}
            name="location"
            type="text"
            placeholder={copy.locationPlaceholder}
            value={formData.location}
            onChange={handleChange}
            onBlur={handleBlur}
            maxLength={FIELD_LIMITS.LOCATION_MAX}
            required
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.location)}
            aria-describedby={errors.location ? getErrorId('location') : undefined}
          />
          {errors.location && (
            <p id={getErrorId('location')} className="report-field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.location}</span>
            </p>
          )}
        </div>

        <div className="report-form-group">
          <label className="report-form-label" htmlFor={getFieldId('contact')}>
            {copy.contactLabel}
            <span className="report-required-mark" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id={getFieldId('contact')}
            name="contact"
            type="text"
            placeholder={copy.contactPlaceholder}
            value={formData.contact}
            onChange={handleChange}
            onBlur={handleBlur}
            maxLength={FIELD_LIMITS.CONTACT_MAX}
            required
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.contact)}
            aria-describedby={
              errors.contact
                ? `${getHintId('contact')} ${getErrorId('contact')}`
                : getHintId('contact')
            }
          />
          <p id={getHintId('contact')} className="report-field-hint">
            {copy.contactHint}
          </p>
          {errors.contact && (
            <p id={getErrorId('contact')} className="report-field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.contact}</span>
            </p>
          )}
        </div>

        <ItemImageUpload
          idPrefix={copy.idPrefix}
          imageData={formData.imageData}
          imageMeta={imageMeta}
          onChange={handleImageChange}
          disabled={isSubmitting}
        />

        <div className="report-form-actions">
          <button
            type="submit"
            className="report-btn report-btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="report-spin" aria-hidden="true" />
                {copy.submittingLabel}
              </>
            ) : (
              copy.submitLabel
            )}
          </button>

          <button
            type="button"
            className="report-btn report-btn-secondary"
            onClick={handleClearForm}
            disabled={isSubmitting}
          >
            Clear Form
          </button>

          <Link to="/browse" className="report-btn report-btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default ReportItemForm;

