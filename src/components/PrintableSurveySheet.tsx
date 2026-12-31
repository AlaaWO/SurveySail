import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { SurveyConfiguration } from '../types/survey';
import { downloadUnansweredSurveyPdf } from '../utils/printSurveyPdf';
import { Printer, Download, X, Info } from 'lucide-react';

interface PrintableSurveyContentProps {
  survey: SurveyConfiguration;
}

export const PrintableSurveyContent: React.FC<PrintableSurveyContentProps> = ({
  survey,
}) => {
  return (
    <article className="ss-print-article">
      {/* Print Header */}
      <header className="ss-print-header">
        <div className="ss-print-header-meta">
          <span className="ss-print-brand">SurveySail</span>
          <span className="ss-print-count">
            {survey.questions.length}{' '}
            {survey.questions.length === 1 ? 'Question' : 'Questions'}
          </span>
        </div>

        <h1 className="ss-print-title">
          {survey.metadata.title || 'Untitled Survey'}
        </h1>

        {survey.metadata.description && (
          <p className="ss-print-desc">
            {survey.metadata.description}
          </p>
        )}

        {/* Respondent Name & Date write-in strip */}
        <div className="ss-print-writein-grid">
          <div className="ss-print-writein-field">
            <span className="ss-print-writein-label">Name:</span>
            <span className="ss-print-writein-line" />
          </div>
          <div className="ss-print-writein-field">
            <span className="ss-print-writein-label">Date:</span>
            <span className="ss-print-writein-line" />
          </div>
        </div>
      </header>

      {/* Unanswered Questions List */}
      <ol className="ss-print-qlist">
        {survey.questions.map((q, idx) => (
          <li key={q.id || idx} className="ss-print-qcard">
            <div className="ss-print-qhead">
              <h2 className="ss-print-qtitle">
                <span className="ss-print-qnum">{idx + 1}.</span>
                {q.title}
                {q.required && <span className="ss-print-qstar">*</span>}
              </h2>
              <span className="ss-print-qreq">
                {q.required ? 'Required' : 'Optional'}
              </span>
            </div>

            {q.description && (
              <p className="ss-print-qdesc">{q.description}</p>
            )}

            {/* Multiple Choice (Unchecked Boxes) */}
            {q.type === 'MC' && (
              <div className="ss-print-qbody">
                <p className="ss-print-instruction">
                  Check all that apply:
                </p>
                <div className="ss-print-options-col">
                  {q.options?.map((opt, i) => (
                    <div key={i} className="ss-print-option-row">
                      <span className="ss-print-checkbox-box" />
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Radio Buttons (Unselected Circles) */}
            {q.type === 'RADIO' && (
              <div className="ss-print-qbody">
                <p className="ss-print-instruction">
                  Select one option:
                </p>
                <div className="ss-print-options-col">
                  {q.options?.map((opt, i) => (
                    <div key={i} className="ss-print-option-row">
                      <span className="ss-print-radio-circle" />
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dropdown List (Printed as Select-One Circles) */}
            {q.type === 'DDL' && (
              <div className="ss-print-qbody">
                <p className="ss-print-instruction">
                  Circle or mark one choice:
                </p>
                <div className="ss-print-options-grid">
                  {q.options?.map((opt, i) => (
                    <div key={i} className="ss-print-option-row">
                      <span className="ss-print-radio-circle" />
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Free Text (Blank Ruled Writing Lines) */}
            {q.type === 'TEXT' && (
              <div className="ss-print-text-wrap">
                {q.textSubtype === 'multiline' ? (
                  <div className="ss-print-lines-multi">
                    <div className="ss-print-line-multi" />
                    <div className="ss-print-line-multi" />
                    <div className="ss-print-line-multi" />
                    <div className="ss-print-line-multi" />
                  </div>
                ) : (
                  <div className="ss-print-line-single-wrap">
                    <div className="ss-print-line-single" />
                  </div>
                )}
              </div>
            )}

            {/* File Attachment (Paper Attachment Checklist) */}
            {q.type === 'ATTACHMENT' && (
              <div className="ss-print-attach-box">
                <p className="ss-print-attach-title">
                  File Attachment (Max {q.maxFileSizeMb || 5} MB)
                </p>
                <div className="ss-print-attach-row">
                  <span className="ss-print-attach-check">
                    <span className="ss-print-attach-box-sm" />
                    Attached
                  </span>
                  <span className="ss-print-attach-check">
                    <span className="ss-print-attach-box-sm" />
                    Not Applicable
                  </span>
                  <span className="ss-print-attach-ref">
                    <span>Reference / File Name:</span>
                    <span className="ss-print-attach-line" />
                  </span>
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>

      {/* Print Footer */}
      <footer className="ss-print-footer">
        <span>* Indicates a required question</span>
        <span>© 2026 SurveySail Inc.</span>
      </footer>
    </article>
  );
};

interface PrintableSurveySheetProps {
  survey: SurveyConfiguration;
}

export const PrintableSurveySheet: React.FC<PrintableSurveySheetProps> = ({
  survey,
}) => {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="print-survey-sheet" aria-hidden="true">
      <PrintableSurveyContent survey={survey} />
    </div>,
    document.body
  );
};

interface PrintPreviewModalProps {
  survey: SurveyConfiguration;
  isOpen: boolean;
  onClose: () => void;
}

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  survey,
  isOpen,
  onClose,
}) => {
  const [printBlockedHint, setPrintBlockedHint] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setPrintBlockedHint(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleBrowserPrint = () => {
    let beforePrintFired = false;
    const onBeforePrint = () => {
      beforePrintFired = true;
      setPrintBlockedHint(false);
    };

    window.addEventListener('beforeprint', onBeforePrint, { once: true });
    try {
      window.print();
    } catch {
      // Blocked in sandboxed iframe
    }

    setTimeout(() => {
      window.removeEventListener('beforeprint', onBeforePrint);
      if (!beforePrintFired) {
        setPrintBlockedHint(true);
      }
    }, 350);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Print preview of unanswered survey"
      className="ss-print-modal"
      onClick={onClose}
    >
      {/* Top Toolbar */}
      <div
        className="ss-print-toolbar"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ss-print-toolbar-title">
          <Printer className="ss-icon-5 ss-icon-powder" aria-hidden="true" />
          <span className="ss-print-toolbar-label">
            Print Preview — Unanswered Survey
          </span>
        </div>

        <div className="ss-print-toolbar-actions">
          <button
            type="button"
            onClick={handleBrowserPrint}
            className="ss-print-btn-print"
          >
            <Printer className="ss-icon-4" aria-hidden="true" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={() => downloadUnansweredSurveyPdf(survey)}
            className="ss-print-btn-pdf"
          >
            <Download className="ss-icon-4" aria-hidden="true" />
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close print preview"
            className="ss-print-btn-close"
          >
            <X className="ss-icon-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Sandboxed iframe print fallback notice */}
      {printBlockedHint && (
        <div
          role="status"
          aria-live="polite"
          className="ss-print-blocked-banner"
          onClick={(e) => e.stopPropagation()}
        >
          <Info className="ss-icon-4 ss-icon-shrink ss-icon-crimson" aria-hidden="true" />
          <span>
            This preview window blocks direct browser printing — click{' '}
            <button
              type="button"
              onClick={() => downloadUnansweredSurveyPdf(survey)}
              className="ss-print-blocked-link"
            >
              Download PDF
            </button>{' '}
            to save and print your blank survey.
          </span>
        </div>
      )}

      {/* Paper Sheet Preview Container */}
      <div
        className="ss-print-preview-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ss-print-paper">
          <PrintableSurveyContent survey={survey} />
        </div>
      </div>
    </div>,
    document.body
  );
};
