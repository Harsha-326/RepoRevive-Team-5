import { useRef, useState } from 'react';
import { AlertCircle, ImagePlus, Info, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import {
  MAX_INPUT_IMAGE_BYTES,
  formatFileSize,
  processImageUpload,
} from '../utils/imageUpload';

function ItemImageUpload({
  idPrefix,
  imageData,
  imageMeta,
  onChange,
  disabled = false,
}) {
  const fileInputRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const inputId = `${idPrefix}-image`;
  const errorId = `${idPrefix}-image-error`;
  const noteId = `${idPrefix}-image-note`;

  const triggerFilePicker = () => {
    if (disabled || isProcessing) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    // Reset input value so re-selecting the same file still fires `onChange`.
    e.target.value = '';
    if (!file) return;

    setUploadError('');
    setIsProcessing(true);

    const result = await processImageUpload(file);
    setIsProcessing(false);

    if (!result.success) {
      setUploadError(result.error || 'Could not attach image.');
      return;
    }

    onChange(result.dataUrl, {
      fileName: result.fileName,
      originalSize: result.originalSize,
      compressedSize: result.compressedSize,
    });
  };

  const handleRemove = () => {
    setUploadError('');
    onChange('', null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="report-form-group">
      <label className="report-form-label" htmlFor={inputId}>
        Item Photo
        <span className="report-optional-tag">(Optional)</span>
      </label>

      <div className="report-upload-box">
        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="report-upload-input"
          onChange={handleFileChange}
          disabled={disabled || isProcessing}
          aria-describedby={uploadError ? `${noteId} ${errorId}` : noteId}
        />

        {!imageData ? (
          <div className="report-upload-empty">
            <button
              type="button"
              className="report-upload-btn"
              onClick={triggerFilePicker}
              disabled={disabled || isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 size={16} className="report-spin" aria-hidden="true" />
                  Processing image…
                </>
              ) : (
                <>
                  <ImagePlus size={16} aria-hidden="true" />
                  Choose Image
                </>
              )}
            </button>
            <p className="report-field-hint">
              JPEG, PNG, or WebP up to {formatFileSize(MAX_INPUT_IMAGE_BYTES)}. Automatically
              compressed for browser storage.
            </p>
          </div>
        ) : (
          <div className="report-upload-preview">
            <img
              src={imageData}
              alt="Selected item preview"
              className="report-upload-thumb"
            />
            <div className="report-upload-meta">
              <p className="report-upload-filename">
                {imageMeta?.fileName || 'Attached photo'}
              </p>
              {imageMeta && (
                <p className="report-upload-size">
                  Saved size: {formatFileSize(imageMeta.compressedSize)}
                  {imageMeta.originalSize > imageMeta.compressedSize
                    ? ` (compressed from ${formatFileSize(imageMeta.originalSize)})`
                    : ''}
                </p>
              )}
              <div className="report-upload-actions">
                <button
                  type="button"
                  className="report-btn report-btn-secondary report-btn-sm"
                  onClick={triggerFilePicker}
                  disabled={disabled || isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 size={14} className="report-spin" aria-hidden="true" />
                      Processing…
                    </>
                  ) : (
                    <>
                      <RefreshCw size={14} aria-hidden="true" />
                      Replace Image
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="report-btn report-btn-danger report-btn-sm"
                  onClick={handleRemove}
                  disabled={disabled || isProcessing}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        )}

        <p id={noteId} className="report-local-note">
          <Info size={14} aria-hidden="true" />
          <span>
            Stored locally in this browser only — no server upload is used, so photos are not
            synced across other devices.
          </span>
        </p>
      </div>

      {uploadError && (
        <p id={errorId} className="report-field-error" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{uploadError}</span>
        </p>
      )}
    </div>
  );
}

export default ItemImageUpload;

