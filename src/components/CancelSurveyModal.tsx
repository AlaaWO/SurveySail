import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, X, BookmarkCheck, Trash2, ArrowLeft } from 'lucide-react';

interface CancelSurveyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveAsDraftAndCancel: () => void;
  onDoNotSaveAndCancel: () => void;
}

export const CancelSurveyModal: React.FC<CancelSurveyModalProps> = ({
  isOpen,
  onClose,
  onSaveAsDraftAndCancel,
  onDoNotSaveAndCancel,
}) => {
  const closeIconRef = useRef<HTMLButtonElement>(null);
  const noButtonRef = useRef<HTMLButtonElement>(null);
  const doNotSaveButtonRef = useRef<HTMLButtonElement>(null);
  const saveDraftButtonRef = useRef<HTMLButtonElement>(null);

  // Auto-focus default safe button on open & handle Escape
  useEffect(() => {
    if (!isOpen) return;

    // Small timeout ensures element is mounted in DOM before focusing
    const timer = setTimeout(() => {
      noButtonRef.current?.focus();
    }, 50);

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [isOpen, onClose]);

  // Navigate between the modal buttons using Arrow keys
  const handleModalKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const validKeys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
    if (!validKeys.includes(e.key)) return;

    // Ordered visually from left to right (desktop):
    // [0] "No, continue editing"
    // [1] "Do not save and cancel"
    // [2] "Save as draft and cancel"
    const actionButtons = [
      noButtonRef.current,
      doNotSaveButtonRef.current,
      saveDraftButtonRef.current,
    ].filter(Boolean) as HTMLButtonElement[];

    const activeEl = document.activeElement as HTMLButtonElement;
    const currentIndex = actionButtons.indexOf(activeEl);

    // If focus is currently on the top "X" close button
    if (activeEl === closeIconRef.current) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        noButtonRef.current?.focus();
      }
      return;
    }

    if (currentIndex === -1) return;

    e.preventDefault();

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      // Loop to next or wrap around to the first
      const nextIndex = (currentIndex + 1) % actionButtons.length;
      actionButtons[nextIndex]?.focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      // Loop to previous or wrap around to the last
      const prevIndex = (currentIndex - 1 + actionButtons.length) % actionButtons.length;
      actionButtons[prevIndex]?.focus();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="ss-modal-root"
        onKeyDown={handleModalKeyDown}
      >
        {/* Scrim backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          aria-hidden="true"
          className="ss-modal-scrim"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="ss-modal-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
        >
          {/* Header */}
          <div className="ss-modal-header">
            <div className="ss-modal-title-group">
              <div
                className="ss-modal-alert-icon"
                aria-hidden="true"
              >
                <AlertTriangle className="ss-icon-5" />
              </div>
              <div className="ss-modal-title-wrap">
                <h3 id="cancel-modal-title" className="ss-modal-title">
                  Are you sure you want to cancel the survey?
                </h3>
              </div>
            </div>
            <button
              ref={closeIconRef}
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="ss-modal-close-btn"
            >
              <X className="ss-icon-5" aria-hidden="true" />
            </button>
          </div>

          {/* Three Explicit Option Buttons */}
          <div
            className="ss-modal-actions"
            role="group"
            aria-label="Survey cancellation actions"
          >
            {/* Option 1: "no" */}
            <button
              ref={noButtonRef}
              type="button"
              onClick={onClose}
              aria-label="No, continue editing"
              className="ss-btn-secondary ss-modal-btn-continue"
            >
              <ArrowLeft className="ss-icon-modal-action ss-icon-cerulean" aria-hidden="true" />
              <span>No, continue editing</span>
            </button>

            {/* Option 2: "do not save and cancel" */}
            <button
              ref={doNotSaveButtonRef}
              type="button"
              onClick={onDoNotSaveAndCancel}
              aria-label="Do not save and cancel survey"
              className="ss-btn-danger-soft ss-modal-btn-discard"
            >
              <Trash2 className="ss-icon-modal-action" aria-hidden="true" />
              <span>Do not save and cancel</span>
            </button>

            {/* Option 3: "save as draft and cancel" */}
            <button
              ref={saveDraftButtonRef}
              type="button"
              onClick={onSaveAsDraftAndCancel}
              aria-label="Save as draft and cancel survey"
              className="ss-btn-primary ss-modal-btn-draft"
            >
              <BookmarkCheck className="ss-icon-modal-action ss-icon-powder" aria-hidden="true" />
              <span>Save as draft and cancel</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
