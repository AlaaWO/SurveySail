import React, { useState, useId, useRef } from 'react';
import { Question, QuestionType } from '../../types/survey';
import { validateQuestion } from '../../schemas/surveySchema';
import { HoldToDeleteButton } from '../animation-components/HoldToDeleteButton';
import { FileThumbnail } from '../FileThumbnail';
import { createFileAttachmentPreview } from '../../utils/filePreview';
import {
  CheckSquare,
  ListFilter,
  CircleDot,
  FileText,
  Paperclip,
  Plus,
  Trash2,
  Check,
  Edit2,
  AlertCircle,
  FileCheck,
  UploadCloud,
} from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  index: number;
  totalQuestions: number;
  canDelete?: boolean;
  onChange: (updated: Question) => void;
  onDelete: () => void;
  isInitialEdit?: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  totalQuestions,
  canDelete = true,
  onChange,
  onDelete,
  isInitialEdit = false,
}) => {
  const [isEditing, setIsEditing] = useState(isInitialEdit);
  const [localQuestion, setLocalQuestion] = useState<Question>(question);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const editButtonRef = useRef<HTMLButtonElement>(null);
  const promptInputRef = useRef<HTMLInputElement>(null);
  const localQuestionRef = useRef<Question>(localQuestion);
  localQuestionRef.current = localQuestion;

  // Unique accessible IDs for this card instance
  const uid = useId();
  const cardTitleId = `q-heading-${uid}`;
  const promptInputId = `q-prompt-${uid}`;
  const descInputId = `q-desc-${uid}`;
  const archetypeSelectId = `q-arch-${uid}`;
  const requiredCheckId = `q-req-${uid}`;
  const placeholderInputId = `q-placeholder-${uid}`;
  const validationErrorId = `q-errors-${uid}`;

  // Sync if external question prop changes
  React.useEffect(() => {
    setLocalQuestion(question);
  }, [question]);

  const typeConfig: Record<
    QuestionType,
    { label: string; icon: React.ComponentType<{ className?: string }>; description: string }
  > = {
    MC: {
      label: 'Multiple Choice (MC)',
      icon: CheckSquare,
      description: 'Multi-select options (2 to 5 options)',
    },
    DDL: {
      label: 'Dropdown List (DDL)',
      icon: ListFilter,
      description: 'Single selection from a collapsible select list',
    },
    RADIO: {
      label: 'Radio Buttons',
      icon: CircleDot,
      description: 'Single selection from explicit visible options (2 to 5 options)',
    },
    TEXT: {
      label: 'Free Text',
      icon: FileText,
      description: 'Single-line input or multi-line textarea for notes',
    },
    ATTACHMENT: {
      label: 'File Attachment',
      icon: Paperclip,
      description: 'File upload for images or documents (Max 5 MB)',
    },
  };

  const handleTypeChange = (newType: QuestionType) => {
    let updatedOptions = localQuestion.options;
    if (newType === 'MC' || newType === 'RADIO') {
      if (!updatedOptions || updatedOptions.length < 2) {
        updatedOptions = ['Option 1', 'Option 2'];
      } else if (updatedOptions.length > 5) {
        updatedOptions = updatedOptions.slice(0, 5);
      }
    } else if (newType === 'DDL') {
      if (!updatedOptions || updatedOptions.length < 2) {
        updatedOptions = ['Option 1', 'Option 2'];
      }
    }

    const updated: Question = {
      ...localQuestion,
      type: newType,
      options: updatedOptions,
      textSubtype: newType === 'TEXT' ? localQuestion.textSubtype || 'single' : undefined,
      maxFileSizeMb: newType === 'ATTACHMENT' ? 5 : undefined,
    };
    setLocalQuestion(updated);
  };

  const handleAddOption = () => {
    const current = localQuestion.options || [];
    const max = localQuestion.type === 'DDL' ? 10 : 5;
    if (current.length >= max) return;
    const updated = [...current, `Option ${current.length + 1}`];
    setLocalQuestion({ ...localQuestion, options: updated });
  };

  const handleRemoveOption = (optIndex: number) => {
    const current = localQuestion.options || [];
    if (current.length <= 2) return;
    const updated = current.filter((_, i) => i !== optIndex);
    setLocalQuestion({ ...localQuestion, options: updated });
  };

  const handleOptionChange = (optIndex: number, text: string) => {
    const current = [...(localQuestion.options || [])];
    current[optIndex] = text;
    setLocalQuestion({ ...localQuestion, options: current });
  };

  const handleApply = () => {
    const validation = validateQuestion(localQuestion);
    if (!validation.valid) {
      setValidationErrors(validation.errors);
      return;
    }
    setValidationErrors([]);
    onChange(localQuestion);
    setIsEditing(false);
    requestAnimationFrame(() => {
      editButtonRef.current?.focus();
    });
  };

  const handleCardFileUpload = async (file: File) => {
    const attached = await createFileAttachmentPreview(file);
    const updatedQuestion: Question = {
      ...localQuestionRef.current,
      attachedFile: attached,
    };
    setLocalQuestion(updatedQuestion);
    if (!isEditing) {
      onChange(updatedQuestion);
    }
  };

  const currentTypeInfo = typeConfig[localQuestion.type];
  const TypeIcon = currentTypeInfo.icon;

  return (
    <article aria-labelledby={cardTitleId} className="ss-qcard">
      {/* Top Bar of the Card */}
      <header className="ss-qcard-header">
        {/* Left: Counter ID */}
        <div className="ss-qcard-header-left">
          <span className="ss-qcard-index-badge" aria-hidden="true">
            #{index + 1}
          </span>
          <span id={cardTitleId} className="ss-qcard-counter">
            Question {index + 1} of {totalQuestions}
          </span>
        </div>

        {/* Right: Question Type Badge & Mode Toggle */}
        <div className="ss-qcard-header-right">
          <div
            className="ss-qcard-type-badge"
            aria-label={`Question format: ${currentTypeInfo.label}`}
          >
            <TypeIcon className="ss-icon-3-5 ss-icon-cerulean" aria-hidden="true" />
            <span>{currentTypeInfo.label}</span>
          </div>

          {localQuestion.required && (
            <span className="ss-qcard-required-badge" aria-label="Required question">
              Required
            </span>
          )}

          {!isEditing && (
            <button
              ref={editButtonRef}
              type="button"
              onClick={() => {
                setIsEditing(true);
                requestAnimationFrame(() => {
                  promptInputRef.current?.focus();
                });
              }}
              aria-label={`Edit question ${index + 1}: ${question.title || 'Untitled Question'}`}
              className="ss-qcard-edit-btn"
            >
              <Edit2 className="ss-icon-3 ss-icon-cerulean" aria-hidden="true" />
              <span>Edit</span>
            </button>
          )}
        </div>
      </header>

      {/* Validation Error Banner */}
      {validationErrors.length > 0 && isEditing && (
        <div
          id={validationErrorId}
          role="alert"
          aria-live="assertive"
          className="ss-alert-error ss-alert-error--compact"
        >
          <div className="ss-alert-error-header ss-alert-error-header--semibold">
            <AlertCircle className="ss-icon-4 ss-icon-crimson" aria-hidden="true" />
            <span>Please resolve the following before applying:</span>
          </div>
          <ul className="ss-alert-error-list ss-alert-error-list--indented">
            {validationErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Card Body: Edit Mode vs Applied Mode */}
      {isEditing ? (
        <div className="ss-qcard-edit-body">
          {/* Question Title & Prompt */}
          <div className="ss-qcard-field">
            <label htmlFor={promptInputId} className="ss-qcard-label">
              Question <span className="ss-required-star" aria-hidden="true">*</span>
              <span className="sr-only">(required)</span>
            </label>
            <input
              ref={promptInputRef}
              id={promptInputId}
              type="text"
              required
              aria-required="true"
              aria-invalid={validationErrors.length > 0 && !localQuestion.title.trim()}
              aria-describedby={validationErrors.length > 0 ? validationErrorId : undefined}
              value={localQuestion.title}
              onChange={(e) =>
                setLocalQuestion({ ...localQuestion, title: e.target.value })
              }
              placeholder="e.g., How would you rate the building insulation and HVAC efficiency?"
              className="ss-qcard-input-prompt"
            />
          </div>

          {/* Optional Subtitle / Helper Description */}
          <div className="ss-qcard-field">
            <label htmlFor={descInputId} className="ss-qcard-label ss-qcard-label--subtle">
              Add Instructions
            </label>
            <input
              id={descInputId}
              type="text"
              value={localQuestion.description || ''}
              onChange={(e) =>
                setLocalQuestion({ ...localQuestion, description: e.target.value })
              }
              placeholder="e.g., Refer to last month's temperature logs if unsure."
              className="ss-qcard-input-sm"
            />
          </div>

          {/* Question Archetype Selector & Required Checkbox */}
          <div className="ss-qcard-two-col">
            {/* Type selector */}
            <div className="ss-qcard-field">
              <label htmlFor={archetypeSelectId} className="ss-qcard-label">
                Question Type
              </label>
              <select
                id={archetypeSelectId}
                value={localQuestion.type}
                onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
                className="ss-qcard-select"
              >
                <option value="MC">1. Multiple Choice (Checkboxes, 2-5)</option>
                <option value="DDL">2. Dropdown List (Collapsible select)</option>
                <option value="RADIO">3. Radio Buttons (Visible single-select, 2-5)</option>
                <option value="TEXT">4. Free Text (Single or Multi-line)</option>
                <option value="ATTACHMENT">5. File Attachment (Max 5 MB)</option>
              </select>
            </div>

            {/* Required Checkbox (default: required) */}
            <div className="ss-qcard-checkbox-wrap">
              <label htmlFor={requiredCheckId} className="ss-qcard-checkbox-label">
                <input
                  id={requiredCheckId}
                  type="checkbox"
                  checked={localQuestion.required}
                  onChange={(e) =>
                    setLocalQuestion({ ...localQuestion, required: e.target.checked })
                  }
                  className="ss-checkbox-input"
                />
                <span>Mark question as required</span>
              </label>
            </div>
          </div>

          {/* Type-Specific Configurations */}
          {(localQuestion.type === 'MC' ||
            localQuestion.type === 'RADIO' ||
            localQuestion.type === 'DDL') && (
            <fieldset aria-labelledby={`opt-heading-${uid}`} className="ss-qcard-subpanel">
              <div className="ss-qcard-subpanel-head">
                <legend id={`opt-heading-${uid}`} className="ss-qcard-label">
                  Answer Choices (
                  {localQuestion.type === 'DDL' ? 'Min 2 choices' : 'Min 2, Max 5 choices'}
                  )
                </legend>
                <span
                  className="ss-qcard-options-count"
                  aria-label={`${localQuestion.options?.length || 0} of maximum ${localQuestion.type === 'DDL' ? 10 : 5} choices entered`}
                >
                  {localQuestion.options?.length || 0} /{' '}
                  {localQuestion.type === 'DDL' ? 10 : 5}
                </span>
              </div>

              <div className="ss-qcard-options-list" role="list" aria-label="Choice list">
                {localQuestion.options?.map((opt, optIdx) => (
                  <div key={optIdx} role="listitem" className="ss-qcard-option-row">
                    <span className="ss-qcard-option-num" aria-hidden="true">
                      {optIdx + 1}.
                    </span>
                    <input
                      type="text"
                      value={opt}
                      aria-label={`Choice ${optIdx + 1}`}
                      onChange={(e) => handleOptionChange(optIdx, e.target.value)}
                      placeholder={`Choice ${optIdx + 1}`}
                      className="ss-qcard-option-input"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(optIdx)}
                      disabled={(localQuestion.options?.length || 0) <= 2}
                      aria-label={`Remove Choice ${optIdx + 1}: ${opt}`}
                      aria-disabled={(localQuestion.options?.length || 0) <= 2}
                      className={`ss-qcard-option-remove ${
                        (localQuestion.options?.length || 0) <= 2
                          ? 'ss-qcard-option-remove--disabled'
                          : ''
                      }`}
                      title={
                        (localQuestion.options?.length || 0) <= 2
                          ? 'Minimum 2 options required'
                          : 'Remove option'
                      }
                    >
                      <Trash2 className="ss-icon-3-5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Option button */}
              {(localQuestion.options?.length || 0) <
                (localQuestion.type === 'DDL' ? 10 : 5) && (
                <button
                  type="button"
                  onClick={handleAddOption}
                  aria-label="Add new choice"
                  className="ss-qcard-add-choice-btn"
                >
                  <Plus className="ss-icon-3-5 ss-icon-cerulean" aria-hidden="true" />
                  <span>Add Choice</span>
                </button>
              )}
            </fieldset>
          )}

          {/* FREE TEXT Config */}
          {localQuestion.type === 'TEXT' && (
            <div className="ss-qcard-subpanel ss-qcard-subpanel--grid">
              <div className="ss-qcard-field">
                <span id={`mode-label-${uid}`} className="ss-qcard-label">
                  Input Display Mode
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby={`mode-label-${uid}`}
                  className="ss-qcard-mode-group"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={localQuestion.textSubtype === 'single'}
                    onClick={() =>
                      setLocalQuestion({ ...localQuestion, textSubtype: 'single' })
                    }
                    className={`ss-qcard-mode-btn ${
                      localQuestion.textSubtype === 'single'
                        ? 'ss-qcard-mode-btn--active'
                        : ''
                    }`}
                  >
                    Single-line Input
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={localQuestion.textSubtype === 'multiline'}
                    onClick={() =>
                      setLocalQuestion({ ...localQuestion, textSubtype: 'multiline' })
                    }
                    className={`ss-qcard-mode-btn ${
                      localQuestion.textSubtype === 'multiline'
                        ? 'ss-qcard-mode-btn--active'
                        : ''
                    }`}
                  >
                    Multi-line Textarea
                  </button>
                </div>
              </div>

              <div className="ss-qcard-field">
                <label htmlFor={placeholderInputId} className="ss-qcard-label">
                  Placeholder
                </label>
                <input
                  id={placeholderInputId}
                  type="text"
                  value={localQuestion.placeholder || ''}
                  onChange={(e) =>
                    setLocalQuestion({ ...localQuestion, placeholder: e.target.value })
                  }
                  placeholder="write an example for the user"
                  className="ss-qcard-input-placeholder"
                />
              </div>
            </div>
          )}

          {/* ATTACHMENT Config with File Attachment & Thumbnail Preview */}
          {localQuestion.type === 'ATTACHMENT' && (
            <div className="ss-qcard-subpanel ss-qcard-subpanel--spacious">
              <div className="ss-qcard-subpanel-head">
                <span className="ss-qcard-label">
                  File Attachment Validation Constraint
                </span>
                <span
                  className="ss-qcard-limit-pill"
                  aria-label="Maximum file size: 5 Megabytes"
                >
                  <FileCheck className="ss-icon-3 ss-icon-cerulean" aria-hidden="true" />
                  5 MB Maximum
                </span>
              </div>
              <p className="ss-qcard-helper-text">
                Supports the following formats (.png, .jpg, .jpeg, .pdf, .docx); the file should not exceed 5 megabytes!
              </p>

              {/* Thumbnail preview if file attached */}
              {localQuestion.attachedFile ? (
                <div className="ss-qcard-attach-block">
                  <span className="ss-qcard-attach-caption">
                    Attached File Thumbnail:
                  </span>
                  <FileThumbnail
                    file={localQuestion.attachedFile}
                    onRemove={() => setLocalQuestion({ ...localQuestion, attachedFile: undefined })}
                  />
                </div>
              ) : (
                <div className="ss-qcard-attach-block">
                  <label
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.currentTarget.querySelector<HTMLInputElement>('input[type="file"]')?.click();
                      }
                    }}
                    className="ss-qcard-dropzone"
                  >
                    <UploadCloud className="ss-qcard-dropzone-icon" aria-hidden="true" />
                    <span className="ss-qcard-dropzone-text">
                      Attach sample or specimen file (Max 5 MB)
                    </span>
                    <input
                      type="file"
                      aria-label="Upload specimen file (maximum 5 megabytes)"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleCardFileUpload(file);
                      }}
                    />
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Action Row: Delete on bottom left (if canDelete), Apply on bottom right */}
          <div className="ss-qcard-actions-bar">
            {canDelete ? (
              <HoldToDeleteButton onDelete={onDelete} label="Hold to delete" />
            ) : (
              <div />
            )}

            {/* Apply button */}
            <button
              type="button"
              onClick={handleApply}
              aria-label={`Apply changes to question ${index + 1}`}
              className="ss-qcard-apply-btn"
            >
              <Check className="ss-icon-3-5 ss-icon-powder" aria-hidden="true" />
              <span>Apply</span>
            </button>
          </div>
        </div>
      ) : (
        /* Applied / Collapsed Readout */
        <div className="ss-qcard-readout">
          <div>
            <h4 className="ss-qcard-readout-title">
              {question.title || 'Untitled Question'}
            </h4>
            {question.description && (
              <p className="ss-qcard-readout-desc">{question.description}</p>
            )}
          </div>

          {/* Type-specific preview */}
          {question.type === 'MC' && (
            <div
              className="ss-qcard-preview-list"
              role="group"
              aria-label={`Multiple choice options for question ${index + 1}`}
            >
              {question.options?.map((opt, i) => (
                <div key={i} className="ss-qcard-preview-option">
                  <div className="ss-qcard-preview-checkbox" aria-hidden="true" />
                  <span>{opt}</span>
                </div>
              ))}
            </div>
          )}

          {question.type === 'RADIO' && (
            <div
              className="ss-qcard-preview-list"
              role="group"
              aria-label={`Radio button options for question ${index + 1}`}
            >
              {question.options?.map((opt, i) => (
                <div key={i} className="ss-qcard-preview-option">
                  <div className="ss-qcard-preview-radio" aria-hidden="true" />
                  <span>{opt}</span>
                </div>
              ))}
            </div>
          )}

          {question.type === 'DDL' && (
            <div className="ss-qcard-preview-wrap">
              <div
                className="ss-qcard-preview-ddl"
                aria-label={`Dropdown list configured with ${question.options?.length || 0} options`}
              >
                <span>Select from {question.options?.length} configured choices...</span>
                <span className="ss-qcard-preview-caret" aria-hidden="true">▼</span>
              </div>
            </div>
          )}

          {question.type === 'TEXT' && (
            <div className="ss-qcard-preview-wrap">
              {question.textSubtype === 'multiline' ? (
                <div
                  className="ss-qcard-preview-text ss-qcard-preview-text--multiline"
                  aria-label="Multi-line textarea input preview"
                >
                  {question.placeholder || 'Respondent multi-line textarea...'}
                </div>
              ) : (
                <div
                  className="ss-qcard-preview-text"
                  aria-label="Single-line text input preview"
                >
                  {question.placeholder || 'Respondent single-line input field...'}
                </div>
              )}
            </div>
          )}

          {question.type === 'ATTACHMENT' && (
            <div className="ss-qcard-preview-attach-section">
              {question.attachedFile ? (
                <div>
                  <span className="ss-qcard-attach-caption">
                    Attached File Thumbnail:
                  </span>
                  <FileThumbnail
                    file={question.attachedFile}
                    onRemove={() => {
                      const updated = { ...question, attachedFile: undefined };
                      onChange(updated);
                    }}
                  />
                </div>
              ) : (
                <div className="ss-qcard-preview-attach-box">
                  <div className="ss-qcard-preview-attach-info">
                    <Paperclip className="ss-icon-4 ss-icon-cerulean" aria-hidden="true" />
                    <span>
                      File attachment upload (Images / Documents, Max {question.maxFileSizeMb || 5} MB)
                    </span>
                  </div>
                  <label
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.currentTarget.querySelector<HTMLInputElement>('input[type="file"]')?.click();
                      }
                    }}
                    className="ss-qcard-upload-btn"
                  >
                    <UploadCloud className="ss-icon-3-5 ss-icon-cerulean" aria-hidden="true" />
                    <span>Upload File</span>
                    <input
                      type="file"
                      aria-label="Upload specimen file"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleCardFileUpload(file);
                      }}
                    />
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Applied state footer: Hold-to-delete is accessible if canDelete is true */}
          {canDelete && (
            <div className="ss-qcard-readout-footer">
              <HoldToDeleteButton onDelete={onDelete} label="Hold to delete" />
            </div>
          )}
        </div>
      )}
    </article>
  );
};
