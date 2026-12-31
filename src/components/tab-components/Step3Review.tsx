import React, { useState, useId, useRef, useEffect } from 'react';
import { SurveyMetadata, Question, SurveyConfiguration, FileAttachmentPreview } from '../../types/survey';
import { apiService } from '../../services/api';
import { FileThumbnail } from '../FileThumbnail';
import { handleContainerArrowKeyDown } from '../../utils/keyboardNav';
import { createFileAttachmentPreview } from '../../utils/filePreview';
import { CancelButton } from '../CancelButton';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Edit2,
  Send,
  Loader2,
  AlertCircle,
  FileText,
  Layers,
  Paperclip,
  UploadCloud,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';

interface Step3ReviewProps {
  metadata: SurveyMetadata;
  questions: Question[];
  onEditStep: (step: 1 | 2) => void;
  onBack: () => void;
  onCancel: () => void;
  onSubmitSuccess: (createdSurvey: SurveyConfiguration) => void;
}

export const Step3Review: React.FC<Step3ReviewProps> = ({
  metadata,
  questions,
  onEditStep,
  onBack,
  onCancel,
  onSubmitSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Interactive Live Respondent Preview state
  const [simulatorMode, setSimulatorMode] = useState(false);
  const [simulatorAnswers, setSimulatorAnswers] = useState<Record<string, any>>({});
  const [simulatedFiles, setSimulatedFiles] = useState<Record<string, FileAttachmentPreview>>({});

  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (sectionRef.current && !sectionRef.current.contains(document.activeElement)) {
        sectionRef.current.focus({ preventScroll: true });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, []);

  const componentId = useId();
  const summaryTabId = `tab-summary-${componentId}`;
  const simulatorTabId = `tab-simulator-${componentId}`;
  const summaryPanelId = `panel-summary-${componentId}`;
  const simulatorPanelId = `panel-simulator-${componentId}`;

  const handleFileUpload = async (questionId: string, file: File) => {
    const attached = await createFileAttachmentPreview(file);
    setSimulatedFiles((prev) => ({
      ...prev,
      [questionId]: attached,
    }));
  };

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    const payload: SurveyConfiguration = {
      metadata,
      questions,
    };

    try {
      const response = await apiService.createSurvey(payload);
      if (response && response.success) {
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#E63946', '#F1FAEE', '#A8DADC', '#457B9D', '#1D3557'],
          });
        } catch (e) {
          // ignore if canvas-confetti fails
        }
        onSubmitSuccess(response.survey);
      } else {
        throw new Error('Unexpected submission response.');
      }
    } catch (err: any) {
      setSubmitError(err?.message || 'Failed to submit survey to server. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const typeLabelMap: Record<string, string> = {
    MC: 'Multiple Choice (Checkboxes)',
    DDL: 'Dropdown List (Single Select)',
    RADIO: 'Radio Buttons (Single Select)',
    TEXT: 'Free Text',
    ATTACHMENT: 'File Attachment (Max 5 MB)',
  };

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      onKeyDown={(e) => handleContainerArrowKeyDown(e, sectionRef.current)}
      aria-labelledby="step3-heading"
      className="ss-step-container"
    >
      {/* Header */}
      <header className="ss-step-header">
        <div className="ss-step-header-row">
          <div>
            <div className="ss-step-title-group">
              <h2 id="step3-heading" className="ss-step-title">
                Review & Submit
              </h2>
            </div>
          </div>

          {/* Interactive Mode Tabs */}
          <div role="tablist" aria-label="Survey Review Views" className="ss-tablist">
            <button
              id={summaryTabId}
              type="button"
              role="tab"
              aria-selected={!simulatorMode}
              aria-controls={summaryPanelId}
              tabIndex={!simulatorMode ? 0 : -1}
              onClick={() => setSimulatorMode(false)}
              className={`ss-tab ${!simulatorMode ? 'ss-tab--active' : ''}`}
            >
              <span className="ss-tab-content">
                <SlidersHorizontal className="ss-icon-3-5" aria-hidden="true" />
                <span>Configuration Summary</span>
              </span>
            </button>
            <button
              id={simulatorTabId}
              type="button"
              role="tab"
              aria-selected={simulatorMode}
              aria-controls={simulatorPanelId}
              tabIndex={simulatorMode ? 0 : -1}
              onClick={() => setSimulatorMode(true)}
              className={`ss-tab ${simulatorMode ? 'ss-tab--active' : ''}`}
            >
              <span className="ss-tab-content">
                <Eye className="ss-icon-3-5 ss-icon-crimson" aria-hidden="true" />
                <span>Respondent Simulator</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Submission Error Banner */}
      {submitError && (
        <div role="alert" aria-live="assertive" className="ss-alert-error">
          <div className="ss-alert-error-row">
            <AlertCircle className="ss-alert-error-icon" aria-hidden="true" />
            <div className="ss-alert-error-body">
              <h4 className="ss-alert-error-title">Survey Submission Error</h4>
              <p className="ss-alert-error-desc">{submitError}</p>
              <button
                type="button"
                onClick={handleFinalSubmit}
                aria-label="Retry final survey submission"
                className="ss-retry-link"
              >
                Click here to retry submission
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 1: Read-Only Grouped Summary */}
      {!simulatorMode ? (
        <div
          id={summaryPanelId}
          role="tabpanel"
          aria-labelledby={summaryTabId}
          className="ss-review-stack"
        >
          {/* Group 1 Card: Survey Title & Metadata */}
          <article aria-labelledby="meta-summary-title" className="ss-review-card">
            <div className="ss-review-card-header">
              <div className="ss-review-card-title-row">
                <div className="ss-review-card-icon" aria-hidden="true">
                  <FileText className="ss-icon-4 ss-icon-cerulean" />
                </div>
                <div>
                  <h3 id="meta-summary-title" className="ss-review-card-heading">
                    Title & Description
                  </h3>
                </div>
              </div>

              {/* Edit button for step 1 */}
              <button
                type="button"
                onClick={() => onEditStep(1)}
                aria-label="Edit Step 1 metadata: Survey title, description, and confirmation message"
                className="ss-review-edit-btn"
                title="Edit Step 1 metadata"
              >
                <Edit2 className="ss-icon-3 ss-icon-cerulean" aria-hidden="true" />
                <span>Edit</span>
              </button>
            </div>

            <dl className="ss-review-dl">
              <div className="ss-review-dl-full">
                <dt className="ss-review-dt">Title</dt>
                <dd className="ss-review-dd-title">
                  {metadata.title || 'Untitled Survey'}
                </dd>
              </div>

              <div className="ss-review-dl-full">
                <dt className="ss-review-dt">Description & Context</dt>
                <dd className="ss-review-dd-desc">
                  {metadata.description || 'No description provided.'}
                </dd>
              </div>

              <div className="ss-review-confirm-box">
                <dt className="ss-review-dt">Post-Submission Confirmation Message</dt>
                <dd className="ss-review-dd-confirm">
                  "{metadata.confirmationMessage}"
                </dd>
              </div>
            </dl>
          </article>

          {/* Group 2 Card: Formulated Questions */}
          <article aria-labelledby="questions-summary-title" className="ss-review-card">
            <div className="ss-review-card-header">
              <div className="ss-review-card-title-row">
                <div className="ss-review-card-icon" aria-hidden="true">
                  <Layers className="ss-icon-4 ss-icon-cerulean" />
                </div>
                <div>
                  <h3 id="questions-summary-title" className="ss-review-card-heading">
                    Your Questions ({questions.length} Items)
                  </h3>
                </div>
              </div>

              {/* Edit button for step 2 */}
              <button
                type="button"
                onClick={() => onEditStep(2)}
                aria-label="Edit Step 2 questions and formats"
                className="ss-review-edit-btn"
                title="Edit Step 2 questions"
              >
                <Edit2 className="ss-icon-3 ss-icon-cerulean" aria-hidden="true" />
                <span>Edit</span>
              </button>
            </div>

            <div className="ss-review-qlist" role="list" aria-label="Review questions list">
              {questions.map((q, idx) => (
                <div key={q.id || idx} role="listitem" className="ss-review-qitem">
                  <div className="ss-review-qitem-head">
                    <div className="ss-review-qitem-left">
                      <span className="ss-review-qindex" aria-hidden="true">
                        #{idx + 1}
                      </span>
                      <h4 className="ss-review-qtitle">{q.title}</h4>
                    </div>

                    <div className="ss-review-qitem-right">
                      {q.required ? (
                        <span className="ss-badge-required">Required</span>
                      ) : (
                        <span className="ss-badge-optional">Optional</span>
                      )}
                    </div>
                  </div>

                  {q.description && (
                    <p className="ss-review-qdesc">{q.description}</p>
                  )}

                  {/* Configured choices or constraints */}
                  {q.options && q.options.length > 0 && (
                    <div
                      className="ss-review-chips"
                      role="list"
                      aria-label={`Choices for question ${idx + 1}`}
                    >
                      {q.options.map((opt, i) => (
                        <span key={i} role="listitem" className="ss-review-chip">
                          {opt}
                        </span>
                      ))}
                    </div>
                  )}

                  {q.type === 'TEXT' && (
                    <div className="ss-review-text-meta">
                      Type: {q.textSubtype === 'multiline' ? 'Multi-line textarea' : 'Single-line input'}
                      {q.placeholder ? ` · Placeholder: "${q.placeholder}"` : ''}
                    </div>
                  )}

                  {q.type === 'ATTACHMENT' && (
                    <div className="ss-review-attach-meta">
                      <div className="ss-review-attach-line">
                        <Paperclip className="ss-icon-3" aria-hidden="true" />
                        <span>Upload constraint: 5 Megabytes Maximum (Image or Document)</span>
                      </div>
                      {(simulatedFiles[q.id] || q.attachedFile) && (
                        <div className="ss-qcard-attach-block">
                          <span className="ss-review-attach-caption">
                            Attached File Thumbnail:
                          </span>
                          <FileThumbnail
                            file={simulatedFiles[q.id] || q.attachedFile!}
                            showRemove={false}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </article>
        </div>
      ) : (
        /* VIEW 2: Interactive Live Respondent Simulator */
        <div
          id={simulatorPanelId}
          role="tabpanel"
          aria-labelledby={simulatorTabId}
          className="ss-sim-panel"
        >
          <div className="ss-sim-header">
            <span className="ss-sim-eyebrow">Interactive Test Preview</span>
            <h3 className="ss-sim-title">{metadata.title}</h3>
            {metadata.description && (
              <p className="ss-sim-desc">{metadata.description}</p>
            )}
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
            aria-label="Respondent Simulator Form"
            className="ss-sim-form"
          >
            {questions.map((q, idx) => {
              const qFieldId = `sim_field_${q.id || idx}_${componentId}`;
              const qTitleId = `sim_title_${q.id || idx}_${componentId}`;
              const qDescId = `sim_desc_${q.id || idx}_${componentId}`;

              return (
                <div key={q.id || idx} className="ss-sim-question">
                  <div className="ss-sim-qhead">
                    <span id={qTitleId} className="ss-sim-qtitle">
                      <span className="ss-sim-qnum">#{idx + 1}.</span>
                      {q.title}
                      {q.required && (
                        <>
                          <span className="ss-sim-req-star" aria-hidden="true">*</span>
                          <span className="sr-only"> (required)</span>
                        </>
                      )}
                    </span>
                    <span
                      className="ss-sim-qtype"
                      aria-label={`Type: ${typeLabelMap[q.type] || q.type}`}
                    >
                      {q.type}
                    </span>
                  </div>

                  {q.description && (
                    <p id={qDescId} className="ss-sim-qdesc">
                      {q.description}
                    </p>
                  )}

                  {/* Multiple Choice (MC / Checkboxes) */}
                  {q.type === 'MC' && (
                    <div
                      role="group"
                      aria-labelledby={qTitleId}
                      aria-describedby={q.description ? qDescId : undefined}
                      className="ss-sim-choice-list"
                    >
                      {q.options?.map((opt, i) => {
                        const optInputId = `sim_opt_${q.id || idx}_${i}_${componentId}`;
                        const selected = (simulatorAnswers[q.id] || []).includes(opt);
                        return (
                          <label key={i} htmlFor={optInputId} className="ss-sim-choice-row">
                            <input
                              id={optInputId}
                              type="checkbox"
                              checked={selected}
                              onChange={(e) => {
                                const curr = simulatorAnswers[q.id] || [];
                                const next = e.target.checked
                                  ? [...curr, opt]
                                  : curr.filter((x: string) => x !== opt);
                                setSimulatorAnswers({ ...simulatorAnswers, [q.id]: next });
                              }}
                              className="ss-checkbox-input"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {/* Radio Buttons */}
                  {q.type === 'RADIO' && (
                    <div
                      role="radiogroup"
                      aria-labelledby={qTitleId}
                      aria-describedby={q.description ? qDescId : undefined}
                      aria-required={q.required}
                      className="ss-sim-choice-list"
                    >
                      {q.options?.map((opt, i) => {
                        const radioInputId = `sim_radio_${q.id || idx}_${i}_${componentId}`;
                        return (
                          <label key={i} htmlFor={radioInputId} className="ss-sim-choice-row">
                            <input
                              id={radioInputId}
                              type="radio"
                              name={`sim_${q.id}`}
                              value={opt}
                              checked={simulatorAnswers[q.id] === opt}
                              onChange={(e) =>
                                setSimulatorAnswers({
                                  ...simulatorAnswers,
                                  [q.id]: e.target.value,
                                })
                              }
                              className="ss-radio-input"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {/* Dropdown List (DDL) */}
                  {q.type === 'DDL' && (
                    <div>
                      <select
                        id={qFieldId}
                        aria-labelledby={qTitleId}
                        aria-describedby={q.description ? qDescId : undefined}
                        aria-required={q.required}
                        value={simulatorAnswers[q.id] || ''}
                        onChange={(e) =>
                          setSimulatorAnswers({
                            ...simulatorAnswers,
                            [q.id]: e.target.value,
                          })
                        }
                        className="ss-sim-select"
                      >
                        <option value="">-- Choose an option --</option>
                        {q.options?.map((opt, i) => (
                          <option key={i} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Free Text */}
                  {q.type === 'TEXT' && (
                    <div>
                      {q.textSubtype === 'multiline' ? (
                        <textarea
                          id={qFieldId}
                          rows={3}
                          aria-labelledby={qTitleId}
                          aria-describedby={q.description ? qDescId : undefined}
                          aria-required={q.required}
                          value={simulatorAnswers[q.id] || ''}
                          onChange={(e) =>
                            setSimulatorAnswers({
                              ...simulatorAnswers,
                              [q.id]: e.target.value,
                            })
                          }
                          placeholder={q.placeholder || 'Type your detailed answer...'}
                          className="ss-sim-textarea"
                        />
                      ) : (
                        <input
                          id={qFieldId}
                          type="text"
                          aria-labelledby={qTitleId}
                          aria-describedby={q.description ? qDescId : undefined}
                          aria-required={q.required}
                          value={simulatorAnswers[q.id] || ''}
                          onChange={(e) =>
                            setSimulatorAnswers({
                              ...simulatorAnswers,
                              [q.id]: e.target.value,
                            })
                          }
                          placeholder={q.placeholder || 'Type single line response...'}
                          className="ss-sim-input"
                        />
                      )}
                    </div>
                  )}

                  {/* File Attachment with 5MB validation and automatic thumbnail display */}
                  {q.type === 'ATTACHMENT' && (
                    <div className="ss-sim-attach-wrap">
                      {simulatedFiles[q.id] ? (
                        <div className="ss-sim-attached-block">
                          <div className="ss-sim-attached-head">
                            <span className="ss-sim-attached-label">Attached File:</span>
                            <label
                              tabIndex={0}
                              role="button"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  e.currentTarget.querySelector<HTMLInputElement>('input[type="file"]')?.click();
                                }
                              }}
                              className="ss-sim-replace-btn"
                            >
                              <span>Replace file</span>
                              <input
                                type="file"
                                aria-label={`Replace attached file for question ${idx + 1}`}
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleFileUpload(q.id, file);
                                }}
                              />
                            </label>
                          </div>
                          <FileThumbnail
                            file={simulatedFiles[q.id]}
                            onRemove={() => {
                              setSimulatedFiles((prev) => {
                                const next = { ...prev };
                                delete next[q.id];
                                return next;
                              });
                            }}
                          />
                        </div>
                      ) : (
                        <label
                          tabIndex={0}
                          role="button"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.currentTarget.querySelector<HTMLInputElement>('input[type="file"]')?.click();
                            }
                          }}
                          className="ss-sim-dropzone"
                        >
                          <UploadCloud className="ss-sim-dropzone-icon" aria-hidden="true" />
                          <span className="ss-sim-dropzone-title">
                            Choose file to attach
                          </span>
                          <span className="ss-sim-dropzone-sub">
                            Image or document (Validated for 5 MB maximum) · Thumbnail displayed on attach
                          </span>
                          <input
                            type="file"
                            aria-labelledby={qTitleId}
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleFileUpload(q.id, file);
                            }}
                          />
                        </label>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </form>
        </div>
      )}

      {/* Action Footer Bar */}
      <footer aria-label="Submission actions" className="ss-step-footer">
        {/* Left: Cancel button */}
        <CancelButton onClick={onCancel} />

        {/* Right buttons: Back to Step 2 + Submit Survey button */}
        <div className="ss-step-footer-actions">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Step 2: Formulate Questions"
            className="ss-btn-secondary"
          >
            <ArrowLeft className="ss-icon-4 ss-icon-cerulean" aria-hidden="true" />
            <span>Back to Step 2</span>
          </button>

          <button
            type="button"
            onClick={handleFinalSubmit}
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            aria-label={isSubmitting ? 'Submitting survey, please wait...' : 'Submit Survey'}
            className="ss-btn-submit"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="ss-icon-4 ss-icon-spin ss-icon-powder" aria-hidden="true" />
                <span>Submitting</span>
              </>
            ) : (
              <>
                <Send className="ss-icon-4 ss-icon-powder" aria-hidden="true" />
                <span>Submit</span>
              </>
            )}
          </button>
        </div>
      </footer>
    </section>
  );
};
