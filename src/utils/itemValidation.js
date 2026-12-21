import { CATEGORIES } from '../data/sampleItems.js';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_CHARS_REGEX = /^\+?[\d\s().-]+$/;
export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const FIELD_LIMITS = Object.freeze({
  NAME_MIN: 2,
  NAME_MAX: 100,
  DESCRIPTION_MIN: 10,
  DESCRIPTION_MAX: 1000,
  LOCATION_MIN: 3,
  LOCATION_MAX: 150,
  CONTACT_MAX: 150,
  DESK_INFO_MIN: 5,
  MIN_YEAR: 2000,
});

/**
 * Return today's local date formatted as YYYY-MM-DD (avoids UTC timezone drift).
 */
export function getLocalTodayISO() {
  const now = new Date();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validate a strict YYYY-MM-DD calendar date string and ensure it is not in the future.
 */
export function validateIncidentDate(rawValue, label = 'Date') {
  const value = typeof rawValue === 'string' ? rawValue.trim() : '';
  if (!value) {
    return `${label} is required.`;
  }

  if (!ISO_DATE_REGEX.test(value)) {
    return `Enter a valid ${label.toLowerCase()} in YYYY-MM-DD format.`;
  }

  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (year < FIELD_LIMITS.MIN_YEAR) {
    return `${label} must be in the year ${FIELD_LIMITS.MIN_YEAR} or later.`;
  }

  // Confirm calendar date exists (e.g., rejects 2026-02-31 or 2026-13-01).
  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return `Enter a valid calendar date for ${label.toLowerCase()}.`;
  }

  const todayISO = getLocalTodayISO();
  if (value > todayISO) {
    return `${label} cannot be in the future.`;
  }

  return null;
}

/**
 * Validate email address format.
 */
export function isValidEmail(value) {
  if (typeof value !== 'string') return false;
  return EMAIL_REGEX.test(value.trim());
}

/**
 * Validate phone number format (7 to 15 digits, allowing +, spaces, hyphens, parentheses, dots).
 */
export function isValidPhone(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!PHONE_CHARS_REGEX.test(trimmed)) {
    return false;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return false;
  }
  // Reject obviously repeated single-digit placeholders such as "0000000" or "9999999999".
  if (/^(\d)\1+$/.test(digits)) {
    return false;
  }
  return true;
}

/**
 * Validate contact details.
 * - `reportType === 'lost'`: requires a valid email address OR a valid phone number.
 * - `reportType === 'found'`: accepts a valid email, a valid phone number, OR
 *   valid campus help desk / drop-off details (e.g., "Main Library Help Desk").
 */
export function validateContact(rawValue, reportType = 'lost') {
  const value = typeof rawValue === 'string' ? rawValue.trim() : '';
  if (!value) {
    return reportType === 'found'
      ? 'Contact or campus help desk information is required.'
      : 'Contact information is required.';
  }

  if (value.length > FIELD_LIMITS.CONTACT_MAX) {
    return `Contact information must be ${FIELD_LIMITS.CONTACT_MAX} characters or fewer.`;
  }

  // If the value contains "@", treat it as an email and validate strictly.
  if (value.includes('@')) {
    if (!isValidEmail(value)) {
      return 'Enter a valid email address (e.g., name@campus.edu).';
    }
    return null;
  }

  // If the value looks numeric / phone-like (no letters), validate as a phone number.
  const hasLetters = /[a-zA-Z]/.test(value);
  if (!hasLetters) {
    if (!isValidPhone(value)) {
      return 'Enter a valid phone number (7–15 digits) or email address.';
    }
    return null;
  }

  // On Lost reports, require an email or phone number (do not allow arbitrary text).
  if (reportType !== 'found') {
    return 'Enter a valid email address (e.g., name@campus.edu) or phone number (7–15 digits).';
  }

  // On Found reports, allow descriptive campus help desk / drop-off information.
  const letterCount = (value.match(/[a-zA-Z]/g) || []).length;
  if (value.length < FIELD_LIMITS.DESK_INFO_MIN || letterCount < 3) {
    return 'Enter a valid email, phone number, or campus help desk details (e.g., "Main Library Help Desk").';
  }

  return null;
}

/**
 * Validate the full Lost or Found item form payload.
 * Returns `{ isValid: boolean, errors: Record<string, string>, sanitized: object }`.
 */
export function validateItemForm(formData, reportType = 'lost') {
  const safeData = formData && typeof formData === 'object' ? formData : {};
  const errors = {};

  const name = typeof safeData.name === 'string' ? safeData.name.trim() : '';
  const category = typeof safeData.category === 'string' ? safeData.category.trim() : '';
  const description =
    typeof safeData.description === 'string' ? safeData.description.trim() : '';
  const location = typeof safeData.location === 'string' ? safeData.location.trim() : '';
  const date = typeof safeData.date === 'string' ? safeData.date.trim() : '';
  const contact = typeof safeData.contact === 'string' ? safeData.contact.trim() : '';

  // Item Name
  if (!name) {
    errors.name = 'Item name is required.';
  } else if (name.length < FIELD_LIMITS.NAME_MIN) {
    errors.name = `Item name must be at least ${FIELD_LIMITS.NAME_MIN} characters.`;
  } else if (name.length > FIELD_LIMITS.NAME_MAX) {
    errors.name = `Item name must be ${FIELD_LIMITS.NAME_MAX} characters or fewer.`;
  }

  // Category
  if (!category || !CATEGORIES.includes(category)) {
    errors.category = 'Please select a valid category.';
  }

  // Description
  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length < FIELD_LIMITS.DESCRIPTION_MIN) {
    errors.description = `Please provide at least ${FIELD_LIMITS.DESCRIPTION_MIN} characters describing the item.`;
  } else if (description.length > FIELD_LIMITS.DESCRIPTION_MAX) {
    errors.description = `Description must be ${FIELD_LIMITS.DESCRIPTION_MAX} characters or fewer.`;
  }

  // Location
  const locationLabel =
    reportType === 'found' ? 'Found location' : 'Last seen location';
  if (!location) {
    errors.location = `${locationLabel} is required.`;
  } else if (location.length < FIELD_LIMITS.LOCATION_MIN) {
    errors.location = `${locationLabel} must be at least ${FIELD_LIMITS.LOCATION_MIN} characters.`;
  } else if (location.length > FIELD_LIMITS.LOCATION_MAX) {
    errors.location = `${locationLabel} must be ${FIELD_LIMITS.LOCATION_MAX} characters or fewer.`;
  }

  // Date
  const dateLabel = reportType === 'found' ? 'Date found' : 'Date lost';
  const dateError = validateIncidentDate(date, dateLabel);
  if (dateError) {
    errors.date = dateError;
  }

  // Contact
  const contactError = validateContact(contact, reportType);
  if (contactError) {
    errors.contact = contactError;
  }

  const sanitized = {
    name,
    category,
    description,
    location,
    date,
    contact,
    status: reportType === 'found' ? 'found' : 'lost',
  };

  if (typeof safeData.imageData === 'string' && safeData.imageData.length > 0) {
    sanitized.imageData = safeData.imageData;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}
