import React, { useState, useId, useEffect } from 'react';
import { FileAttachmentPreview } from '../types/survey';
import {
  FileText,
  FileCheck2,
  AlertTriangle,
  X,
  Eye,
  Maximize2,
} from 'lucide-react';

interface FileThumbnailProps {
  file: FileAttachmentPreview;
  onRemove?: () => void;
  showRemove?: boolean;
  className?: string;
}

export const FileThumbnail: React.FC<FileThumbnailProps> = ({
  file,
  onRemove,
  showRemove = true,
  className = '',
}) => {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const uid = useId();
  const titleId = `file-title-${uid}`;
  const modalTitleId = `lightbox-title-${uid}`;

  // Keyboard accessibility: close lightbox on 'Escape'
  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen]);

  // Determine file kind
  const isPdf =
    file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  const isImage =
    !isPdf &&
    ((file.type && file.type.startsWith('image/')) ||
      /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(file.name) ||
      Boolean(file.dataUrl && file.dataUrl.startsWith('data:image/')));
  const hasVisualPreview = Boolean((isImage || isPdf) && file.dataUrl);

  const extension = file.name.split('.').pop()?.toUpperCase() || 'FILE';

  return (
    <>
      <figure
        aria-labelledby={titleId}
        className={`ss-file-thumb ${
          file.valid ? 'ss-file-thumb--valid' : 'ss-file-thumb--invalid'
        } ${className}`}
      >
        {/* Thumbnail Visual Container */}
        <div className="ss-file-thumb-media">
          {hasVisualPreview ? (
            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              aria-label={`View enlarged preview of ${file.name}`}
              className="ss-file-thumb-trigger"
            >
              <img
                src={file.dataUrl}
                alt=""
                aria-hidden="true"
                className={`ss-file-thumb-img ${isPdf ? 'ss-file-thumb-img--pdf' : ''}`}
              />
              {isPdf && (
                <span aria-hidden="true" className="ss-file-thumb-pdf-tag">
                  PDF
                </span>
              )}
              {/* Overlay with zoom hint */}
              <div aria-hidden="true" className="ss-file-thumb-zoom">
                <Maximize2 className="ss-icon-4 ss-icon-white" />
              </div>
            </button>
          ) : (
            /* Document Thumbnail Visual */
            <div aria-hidden="true" className="ss-file-thumb-doc">
              <span
                className={`ss-file-thumb-ext ${
                  extension === 'PDF'
                    ? 'ss-file-thumb-ext--pdf'
                    : extension === 'DOC' || extension === 'DOCX'
                    ? 'ss-file-thumb-ext--doc'
                    : 'ss-file-thumb-ext--other'
                }`}
              >
                {extension}
              </span>
              <FileText className="ss-file-thumb-doc-icon" />
            </div>
          )}
        </div>

        {/* File Metadata Details */}
        <div className="ss-file-thumb-meta">
          <div className="ss-file-thumb-name-row">
            <p id={titleId} className="ss-file-thumb-name" title={file.name}>
              {file.name}
            </p>
          </div>

          <p className="ss-file-thumb-size">
            {file.sizeMb} MB
            {isPdf && file.pageCount
              ? ` · ${file.pageCount} ${file.pageCount === 1 ? 'page' : 'pages'}`
              : ''}
          </p>

          <div className="ss-file-thumb-status-row">
            {file.valid ? (
              <span
                className="ss-file-status-valid"
                aria-label="Validation status: Validated, 5 megabytes or less"
              >
                <FileCheck2 className="ss-icon-3 ss-icon-cerulean" aria-hidden="true" />
                <span>Validated (≤ 5 MB)</span>
              </span>
            ) : (
              <span
                role="alert"
                aria-live="polite"
                className="ss-file-status-invalid"
              >
                <AlertTriangle className="ss-icon-3" aria-hidden="true" />
                <span>{file.error || 'Exceeds 5 MB maximum'}</span>
              </span>
            )}

            {hasVisualPreview && (
              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                aria-label={`Preview ${isPdf ? 'PDF' : 'image'} ${file.name}`}
                className="ss-file-preview-btn"
              >
                <Eye className="ss-icon-3" aria-hidden="true" />
                <span className="ss-file-preview-label">Preview</span>
              </button>
            )}
          </div>
        </div>

        {/* Remove / Detach Button */}
        {showRemove && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove attached file ${file.name}`}
            className="ss-file-remove-btn"
            title="Remove attached file"
          >
            <X className="ss-icon-4" aria-hidden="true" />
          </button>
        )}
      </figure>

      {/* Lightbox / Zoom Modal for Image & PDF Files */}
      {isLightboxOpen && file.dataUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={modalTitleId}
          className="ss-lightbox-backdrop"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="ss-lightbox-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ss-lightbox-header">
              <h3 id={modalTitleId} className="ss-lightbox-title">
                {file.name} ({file.sizeMb} MB
                {isPdf && file.pageCount ? ` · Page 1 of ${file.pageCount}` : ''})
              </h3>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                aria-label="Close enlarged preview"
                className="ss-lightbox-close"
              >
                <X className="ss-icon-5" aria-hidden="true" />
              </button>
            </div>
            <div className="ss-lightbox-stage">
              <img
                src={file.dataUrl}
                alt={`Enlarged ${isPdf ? 'first page preview' : 'view'} of ${file.name}`}
                className="ss-lightbox-img"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
