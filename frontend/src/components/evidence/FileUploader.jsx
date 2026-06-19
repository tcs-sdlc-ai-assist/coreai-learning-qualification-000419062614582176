import { useState, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';

const DEFAULT_MAX_SIZE = 10 * 1024 * 1024; // 10 MB

const ACCEPTED_EXTENSIONS = {
  '.csv': 'text/csv',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.xls': 'application/vnd.ms-excel',
};

/**
 * Formats bytes into a human-readable string.
 * @param {number} bytes
 * @returns {string}
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/**
 * Validates a file against accepted extensions and max size.
 * @param {File} file
 * @param {string} accept
 * @param {number} maxSize
 * @returns {string|null} Error message or null if valid.
 */
function validateFile(file, accept, maxSize) {
  const extensions = accept.split(',').map((ext) => ext.trim().toLowerCase());
  const fileName = file.name.toLowerCase();
  const hasValidExt = extensions.some((ext) => fileName.endsWith(ext));
  if (!hasValidExt) {
    return `Invalid file type. Accepted formats: ${extensions.join(', ')}`;
  }
  if (file.size > maxSize) {
    return `File size (${formatFileSize(file.size)}) exceeds the maximum of ${formatFileSize(maxSize)}.`;
  }
  return null;
}

const UploadIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="w-10 h-10 text-neutral-400"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const FileIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="w-5 h-5 text-primary-500"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const RemoveIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="w-4 h-4"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export function FileUploader({
  onFileSelect,
  accept = '.csv,.xlsx,.xls',
  maxSize = DEFAULT_MAX_SIZE,
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const handleFile = useCallback(
    (file) => {
      setError(null);
      const validationError = validateFile(file, accept, maxSize);
      if (validationError) {
        setError(validationError);
        setSelectedFile(null);
        onFileSelect(null);
        return;
      }
      setSelectedFile(file);
      onFileSelect(file);
    },
    [accept, maxSize, onFileSelect]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      const file = e.dataTransfer?.files?.[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const handleInputChange = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const handleRemove = useCallback(() => {
    setSelectedFile(null);
    setError(null);
    onFileSelect(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }, [onFileSelect]);

  const handleZoneClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleZoneKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleZoneClick();
      }
    },
    [handleZoneClick]
  );

  const dropZoneClasses = `
    relative flex flex-col items-center justify-center gap-3 p-8
    border-2 border-dashed rounded-xl cursor-pointer
    transition-colors duration-200
    focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
    ${
      isDragOver
        ? 'border-primary-500 bg-primary-50'
        : 'border-neutral-300 bg-neutral-50 hover:border-primary-400 hover:bg-primary-50/50'
    }
  `;

  return (
    <div className="space-y-3">
      {!selectedFile && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload file by dragging and dropping or clicking"
          className={dropZoneClasses}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleZoneClick}
          onKeyDown={handleZoneKeyDown}
        >
          <UploadIcon />
          <div className="text-center">
            <p className="text-sm font-medium text-neutral-700">
              Drag &amp; drop or click to upload
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Accepted: CSV, XLSX, XLS (max {formatFileSize(maxSize)})
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleInputChange}
            className="sr-only"
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg bg-error/10 px-4 py-3 text-sm text-error"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="w-4 h-4 flex-shrink-0"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}

      {selectedFile && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-primary-200 bg-primary-50 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <FileIcon />
            <div className="min-w-0">
              <p className="text-sm font-medium text-neutral-800 truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs text-neutral-500">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            aria-label={`Remove file ${selectedFile.name}`}
            className="flex-shrink-0 rounded-full p-1 text-neutral-500 hover:text-error hover:bg-error/10 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-error focus:ring-offset-1"
          >
            <RemoveIcon />
          </button>
        </div>
      )}
    </div>
  );
}

FileUploader.propTypes = {
  onFileSelect: PropTypes.func.isRequired,
  accept: PropTypes.string,
  maxSize: PropTypes.number,
};