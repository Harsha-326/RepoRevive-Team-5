/**
 * Optional client-side image validation & compression helper for System 1 forms.
 * Note: Because Campus Lost & Found uses browser LocalStorage with no backend,
 * compressed images are stored locally on the user's current browser only.
 */

export const ALLOWED_IMAGE_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const MAX_INPUT_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB raw upload limit
export const MAX_STORED_DATA_URL_LENGTH = 350 * 1024; // ~260 KB binary ceiling inside LocalStorage

const COMPRESSION_PASSES = [
  { maxDimension: 800, quality: 0.72 },
  { maxDimension: 600, quality: 0.55 },
];

/**
 * Format bytes as a compact human-readable string.
 */
export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

/**
 * Estimate decoded byte size from a base64 data URL.
 */
export function estimateDataUrlBytes(dataUrl) {
  if (typeof dataUrl !== 'string') return 0;
  const commaIndex = dataUrl.indexOf(',');
  const base64Length = commaIndex >= 0 ? dataUrl.length - commaIndex - 1 : dataUrl.length;
  return Math.max(0, Math.floor((base64Length * 3) / 4));
}

/**
 * Validate selected image file metadata before decoding.
 */
export function validateImageFile(file) {
  if (!file) {
    return 'No image file was selected.';
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Unsupported image format. Please choose a JPEG, PNG, or WebP image.';
  }

  if (file.size > MAX_INPUT_IMAGE_BYTES) {
    return `Image is too large (${formatFileSize(file.size)}). Maximum allowed size is ${formatFileSize(
      MAX_INPUT_IMAGE_BYTES
    )}.`;
  }

  return null;
}

/**
 * Read a File as a Data URL.
 */
function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Load a data URL into an HTMLImageElement.
 */
function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('Selected file could not be decoded as a valid image.'));
    img.src = src;
  });
}

/**
 * Compress an image element to fit inside `maxDimension` using canvas.
 */
function renderCompressedDataUrl(img, maxDimension, quality) {
  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas image compression is unavailable in this browser.');
  }

  // Paint a white background so transparent PNGs compress cleanly to JPEG.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Validate and compress an uploaded image file for optional LocalStorage persistence.
 *
 * Returns:
 *   `{ success: boolean, dataUrl: string | null, fileName: string, originalSize: number, compressedSize: number, error: string | null }`
 */
export async function processImageUpload(file) {
  const validationError = validateImageFile(file);
  if (validationError) {
    return {
      success: false,
      dataUrl: null,
      fileName: file?.name || '',
      originalSize: file?.size || 0,
      compressedSize: 0,
      error: validationError,
    };
  }

  try {
    const originalDataUrl = await readFileAsDataURL(file);
    const img = await loadImageElement(originalDataUrl);

    let bestDataUrl = originalDataUrl;
    for (const pass of COMPRESSION_PASSES) {
      const compressed = renderCompressedDataUrl(img, pass.maxDimension, pass.quality);
      bestDataUrl = compressed;
      if (compressed.length <= MAX_STORED_DATA_URL_LENGTH) {
        break;
      }
    }

    if (bestDataUrl.length > MAX_STORED_DATA_URL_LENGTH) {
      return {
        success: false,
        dataUrl: null,
        fileName: file.name,
        originalSize: file.size,
        compressedSize: estimateDataUrlBytes(bestDataUrl),
        error:
          'This image is still too large for LocalStorage after compression. Please pick a simpler or smaller photo.',
      };
    }

    return {
      success: true,
      dataUrl: bestDataUrl,
      fileName: file.name,
      originalSize: file.size,
      compressedSize: estimateDataUrlBytes(bestDataUrl),
      error: null,
    };
  } catch (error) {
    return {
      success: false,
      dataUrl: null,
      fileName: file.name,
      originalSize: file.size,
      compressedSize: 0,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to process the selected image. Please try a different file.',
    };
  }
}

