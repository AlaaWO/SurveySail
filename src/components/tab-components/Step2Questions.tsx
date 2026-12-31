import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Question, QuestionType, SurveyTemplate } from '../../types/survey';
import { apiService } from '../../services/api';
import { validateSurveyQuestions } from '../../schemas/surveySchema';
import { QuestionCard } from './QuestionCard';
import { handleContainerArrowKeyDown } from '../../utils/keyboardNav';
import { CancelButton } from '../CancelButton';
import {
  ArrowRight,
  ArrowLeft,
  Plus,
  RefreshCw,
  AlertCircle,
  Sparkles,
  Layers,
  CheckSquare,
  ListFilter,
  CircleDot,
  FileText,
  Paperclip,
  BookmarkCheck,
  Bug,
} from 'lucide-react';

interface Step2QuestionsProps {
  questions: Question[];
  onChangeQuestions: (questions: Question[]) => void;
  onNext: () => void;
  onBack: () => void;
  onCancel: () => void;
  isEditingFromReview?: boolean;
  onSaveAndReview?: () => void;
}

export const Step2Questions: React.FC<Step2QuestionsProps> = ({
  questions,
  onChangeQuestions,
  onNext,
  onBack,
  onCancel,
  isEditingFromReview = false,
  onSaveAndReview,
}) => {
  // Network loading states
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [templatesError, setTemplatesError] = useState<string | null>(null);
  const [templates, setTemplates] = useState<SurveyTemplate[]>([]);
  const [simulateError, setSimulateError] = useState(false);

  // Template picking vs Scratch formats view
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [scratchViewActive, setScratchViewActive] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const templateSectionRef = useRef<HTMLElement>(null);
  const questionItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const pendingScrollQuestionIdRef = useRef<string | null>(null);

  const focusSectionContainer = useCallback(() => {
    requestAnimationFrame(() => {
      sectionRef.current?.focus({ preventScroll: true });
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (sectionRef.current && !sectionRef.current.contains(document.activeElement)) {
        sectionRef.current.focus({ preventScroll: true });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, []);

  // Scroll smoothly to newly added question(s) once rendered and layout settles
  useEffect(() => {
    const targetId = pendingScrollQuestionIdRef.current;
    if (!targetId || showTemplateModal) return;

    const targetEl = questionItemRefs.current[targetId];
    if (!targetEl) return;

    pendingScrollQuestionIdRef.current = null;
    const timer = setTimeout(() => {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetEl.focus({ preventScroll: true });
    }, 100);

    return () => clearTimeout(timer);
  }, [questions, showTemplateModal]);

  // Validation state
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Fetch templates from API
  const fetchTemplates = useCallback(async (withError = false) => {
    setLoadingTemplates(true);
    setTemplatesError(null);
    try {
      const data = await apiService.getSurveyTemplates({
        simulateError: withError,
        delayMs: 800,
      });
      setTemplates(data);
    } catch (err: any) {
      setTemplatesError(err?.message || 'Network failure: Unable to fetch survey templates.');
    } finally {
      setLoadingTemplates(false);
    }
  }, []);

  // On initial mount, if no questions are present, fetch templates and display template picker
  useEffect(() => {
    fetchTemplates(simulateError);
    if (questions.length === 0) {
      setShowTemplateModal(true);
    }
  }, [fetchTemplates]);

  // Question format options for "Start from scratch"
  const questionArchetypes: {
    type: QuestionType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    description: string;
    samplePrompt: string;
  }[] = [
    {
      type: 'MC',
      label: '1. Multiple Choice (MC / Checkboxes)',
      icon: CheckSquare,
      description: 'Multi-select options (minimum 2, maximum 5 choices). Allows respondents to select several applicable items.',
      samplePrompt: 'Which building amenities or security features do you utilize?',
    },
    {
      type: 'DDL',
      label: '2. Dropdown List (DDL)',
      icon: ListFilter,
      description: 'Single selection from a collapsible select list. Ideal for departments, locations, or building wings.',
      samplePrompt: 'Select your assigned building zone or floor level:',
    },
    {
      type: 'RADIO',
      label: '3. Radio Buttons',
      icon: CircleDot,
      description: 'Single selection from explicit visible options (minimum 2, maximum 5 choices). High visibility decision point.',
      samplePrompt: 'Overall condition rating of electrical and plumbing fixtures:',
    },
    {
      type: 'TEXT',
      label: '4. Free Text',
      icon: FileText,
      description: 'Single-line inputs or multi-line textareas (e.g., notes, descriptions, inspector logs).',
      samplePrompt: 'Describe any observable water leaks, cracks, or HVAC anomalies:',
    },
    {
      type: 'ATTACHMENT',
      label: '5. File Attachment',
      icon: Paperclip,
      description: 'File upload supporting image or document (validated for 5 megabytes maximum).',
      samplePrompt: 'Attach photos of structural concern or inspection sign-off sheet (Max 5 MB):',
    },
  ];

  // Apply a pre-configured template
  const handleSelectTemplate = (template: SurveyTemplate) => {
    const loadedQuestions = [...template.previewQuestions];
    if (loadedQuestions.length > 0) {
      pendingScrollQuestionIdRef.current = loadedQuestions[0].id;
    }
    onChangeQuestions(loadedQuestions);
    setShowTemplateModal(false);
    setScratchViewActive(false);
    setValidationErrors([]);
  };

  // Add question from archetype
  const handleAddQuestionFromArchetype = (archetype: typeof questionArchetypes[0]) => {
    if (questions.length >= 10) return;

    const newQuestion: Question = {
      id: `q_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: archetype.type,
      title: archetype.samplePrompt,
      description: '',
      required: true,
      options:
        archetype.type === 'MC' || archetype.type === 'RADIO'
          ? ['Choice A', 'Choice B', 'Choice C']
          : archetype.type === 'DDL'
          ? ['Department Alpha', 'Department Beta', 'Department Gamma']
          : undefined,
      textSubtype: archetype.type === 'TEXT' ? 'multiline' : undefined,
      placeholder: archetype.type === 'TEXT' ? 'Enter detailed observations...' : undefined,
      maxFileSizeMb: archetype.type === 'ATTACHMENT' ? 5 : undefined,
      allowedFileTypes:
        archetype.type === 'ATTACHMENT'
          ? ['.jpg', '.jpeg', '.png', '.pdf']
          : undefined,
    };

    const updated = [...questions, newQuestion];
    pendingScrollQuestionIdRef.current = newQuestion.id;
    onChangeQuestions(updated);
    setShowTemplateModal(false);
    setScratchViewActive(false);
  };

  // Edit individual question
  const handleUpdateQuestion = (index: number, updated: Question) => {
    const nextList = [...questions];
    nextList[index] = updated;
    onChangeQuestions(nextList);
  };

  // Delete question
  const handleDeleteQuestion = (index: number) => {
    const nextList = questions.filter((_, i) => i !== index);
    onChangeQuestions(nextList);
    focusSectionContainer();
  };

  // Validation before proceeding
  const handleProceedNext = () => {
    const validation = validateSurveyQuestions(questions);
    if (!validation.valid) {
      setValidationErrors(validation.errors);
      return;
    }
    setValidationErrors([]);
    onNext();
  };

  const handleSaveAndReviewClick = () => {
    const validation = validateSurveyQuestions(questions);
    if (!validation.valid) {
      setValidationErrors(validation.errors);
      return;
    }
    setValidationErrors([]);
    onSaveAndReview?.();
  };

  const isMinMet = questions.length >= 5;
  const isMaxReached = questions.length >= 10;

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      onKeyDown={(e) => handleContainerArrowKeyDown(e, sectionRef.current)}
      aria-labelledby="step2-heading"
      className="ss-step-container"
    >
      {/* Header bar */}
      <header className="ss-step-header">
        <div className="ss-step-header-row">
          <div>
            <div className="ss-step-title-group">
              <h2 id="step2-heading" className="ss-step-title">
                Formulate Questions
              </h2>
            </div>
          </div>

          {/* Action controls: Reopen templates + Simulate Network Error Toggle */}
          <div className="ss-step2-toolbar" role="toolbar" aria-label="Template and testing options">
            <button
              type="button"
              onClick={() => {
                setShowTemplateModal(true);
                setScratchViewActive(false);
                focusSectionContainer();
              }}
              aria-label="Browse and choose from survey templates"
              aria-haspopup="dialog"
              aria-expanded={showTemplateModal}
              className="ss-toolbar-btn"
            >
              <Layers className="ss-icon-3-5 ss-icon-cerulean" aria-hidden="true" />
              <span>Browse Templates</span>
            </button>

            {/* Network state tester button */}
            <button
              type="button"
              role="switch"
              aria-checked={simulateError}
              aria-label="Simulate network API error"
              onClick={() => {
                const nextVal = !simulateError;
                setSimulateError(nextVal);
                fetchTemplates(nextVal);
              }}
              className={`ss-error-toggle-btn ${
                simulateError ? 'ss-error-toggle-btn--active' : ''
              }`}
              title="Test network error handling & retry mechanism as required"
            >
              <Bug className="ss-icon-3-5" aria-hidden="true" />
              <span>{simulateError ? 'Network Error (Active)' : 'Simulate API Error'}</span>
            </button>
          </div>
        </div>

        {/* Question Counter status badge */}
        <div className="ss-counter-bar" aria-live="polite" aria-atomic="true">
          <div className="ss-counter-group">
            <span
              className={`ss-counter-pill ${
                isMinMet && !isMaxReached
                  ? 'ss-counter-pill--valid'
                  : questions.length < 5
                  ? 'ss-counter-pill--low'
                  : 'ss-counter-pill--max'
              }`}
              aria-label={`Question count: ${questions.length} of 10 maximum`}
            >
              {questions.length} / 10 Questions
            </span>
            <span className="ss-counter-hint">
              {questions.length < 5
                ? `Add ${5 - questions.length} more to meet the minimum of 5`
                : isMaxReached
                ? 'Maximum 10 questions reached'
                : 'Requirement satisfied: 5 to 10 questions allowed'}
            </span>
          </div>
        </div>
      </header>

      {/* Template Selection Modal / Screen (or Start from Scratch) */}
      {showTemplateModal && (
        <section
          ref={templateSectionRef}
          role="region"
          aria-labelledby={scratchViewActive ? 'scratch-heading' : 'templates-heading'}
          className="ss-template-panel"
        >
          {/* Scratch View vs Template Picker */}
          {scratchViewActive ? (
            /* Start from Scratch View: Options for question formats & descriptions */
            <div className="ss-template-section-body">
              <div className="ss-template-header">
                <button
                  type="button"
                  onClick={() => {
                    setScratchViewActive(false);
                    focusSectionContainer();
                  }}
                  aria-label="Return to template picker"
                  className="ss-scratch-back-btn"
                >
                  <ArrowLeft className="ss-icon-4" aria-hidden="true" />
                  <span>Back to templates</span>
                </button>
                <span id="scratch-heading" className="ss-scratch-label">
                  Select Question Format Archetype
                </span>
              </div>

              <div
                className="ss-archetype-grid"
                role="list"
                aria-label="Question format archetypes"
              >
                {questionArchetypes.map((arch) => {
                  const Icon = arch.icon;
                  return (
                    <button
                      key={arch.type}
                      type="button"
                      role="listitem"
                      aria-label={`Add question archetype: ${arch.label}. ${arch.description}`}
                      onClick={() => handleAddQuestionFromArchetype(arch)}
                      className="ss-archetype-card"
                    >
                      <div className="ss-archetype-head">
                        <div className="ss-archetype-icon" aria-hidden="true">
                          <Icon className="ss-icon-4" />
                        </div>
                        <h4 className="ss-archetype-title">{arch.label}</h4>
                      </div>
                      <p className="ss-archetype-desc">{arch.description}</p>
                      <div className="ss-archetype-cta">
                        <span>Select this format</span>
                        <Plus className="ss-archetype-cta-icon" aria-hidden="true" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Pre-configured Templates View */
            <div className="ss-template-section-body">
              <div className="ss-template-header">
                <div>
                  <h3 id="templates-heading" className="ss-template-heading">
                    Choose a Template or Start from Scratch
                  </h3>
                </div>
                {questions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowTemplateModal(false);
                      focusSectionContainer();
                    }}
                    aria-label={`Keep current ${questions.length} questions and close template selector`}
                    className="ss-keep-questions-btn"
                  >
                    Keep current questions ({questions.length})
                  </button>
                )}
              </div>

              {/* State 1: Skeleton Loading Screen */}
              {loadingTemplates && (
                <div
                  className="ss-template-grid"
                  role="status"
                  aria-live="polite"
                  aria-label="Loading templates"
                >
                  <span className="sr-only">Loading survey templates, please wait...</span>
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} aria-hidden="true" className="ss-skeleton-card">
                      <div className="ss-skeleton-bar-lg" />
                      <div className="ss-skeleton-bar-sm" />
                      <div className="ss-skeleton-box" />
                      <div className="ss-skeleton-btn" />
                    </div>
                  ))}
                </div>
              )}

              {/* State 2: Error Notification with Retry Button */}
              {templatesError && !loadingTemplates && (
                <div className="ss-alert-error" role="alert" aria-live="assertive">
                  <div className="ss-alert-error-row">
                    <AlertCircle className="ss-alert-error-icon" aria-hidden="true" />
                    <div className="ss-alert-error-body">
                      <h4 className="ss-alert-error-title">
                        Template Service Network Failure
                      </h4>
                      <p className="ss-alert-error-desc">{templatesError}</p>
                      <div className="ss-alert-error-actions">
                        <button
                          type="button"
                          onClick={() => {
                            setSimulateError(false);
                            fetchTemplates(false);
                          }}
                          aria-label="Retry loading survey templates"
                          className="ss-btn-danger-solid"
                        >
                          <RefreshCw className="ss-icon-3" aria-hidden="true" />
                          <span>Retry Fetch</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setScratchViewActive(true);
                            focusSectionContainer();
                          }}
                          aria-label="Skip templates and design survey from scratch"
                          className="ss-template-scratch-alt-btn"
                        >
                          <span>Proceed from scratch instead</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* State 3: Success Template Cards & "Start from Scratch" card */}
              {!loadingTemplates && !templatesError && (
                <div
                  className="ss-template-grid"
                  role="list"
                  aria-label="Survey templates and options"
                >
                  {/* Option: Start from scratch */}
                  <div
                    role="listitem"
                    tabIndex={0}
                    aria-label="Start from scratch: Design custom questions one by one across all 5 archetypes"
                    onClick={() => {
                      setScratchViewActive(true);
                      focusSectionContainer();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setScratchViewActive(true);
                        focusSectionContainer();
                      }
                    }}
                    className="ss-scratch-option-card"
                  >
                    <div>
                      <div className="ss-scratch-option-icon" aria-hidden="true">
                        <Sparkles className="ss-icon-5 ss-icon-crimson" />
                      </div>
                      <h4 className="ss-scratch-option-title">Start from Scratch</h4>
                      <p className="ss-scratch-option-desc">
                        Design custom questions one by one across all 5 archetypes.
                      </p>
                    </div>
                    <div className="ss-scratch-option-footer">
                      <span>Choose formats</span>
                      <ArrowRight className="ss-scratch-option-arrow" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Pre-configured Templates from API */}
                  {templates.map((tpl) => (
                    <article
                      key={tpl.id}
                      role="listitem"
                      aria-labelledby={`tpl-title-${tpl.id}`}
                      className="ss-template-card"
                    >
                      <div>
                        <span className="ss-template-category">{tpl.category}</span>
                        <h4 id={`tpl-title-${tpl.id}`} className="ss-template-title">
                          {tpl.title}
                        </h4>
                        <p className="ss-template-desc">{tpl.description}</p>
                      </div>

                      <div className="ss-template-footer">
                        <span
                          className="ss-template-count"
                          aria-label={`${tpl.questionsCount} questions in this template`}
                        >
                          {tpl.questionsCount} Questions
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSelectTemplate(tpl)}
                          aria-label={`Load template: ${tpl.title}`}
                          className="ss-btn-cerulean-sm"
                        >
                          <span>Load Template</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Validation Errors Alert Banner */}
      {validationErrors.length > 0 && (
        <div
          className="ss-alert-error"
          role="alert"
          aria-live="assertive"
          aria-labelledby="validation-error-title"
        >
          <div className="ss-alert-error-header">
            <AlertCircle className="ss-icon-4 ss-icon-crimson" aria-hidden="true" />
            <span id="validation-error-title">
              Please complete all required question specifications:
            </span>
          </div>
          <ul className="ss-alert-error-list">
            {validationErrors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Formulated Questions Card Stack */}
      <section aria-label="Survey questions list" className="ss-questions-stack">
        {questions.length === 0 && !showTemplateModal && (
          <button
            type="button"
            onClick={() => {
              setShowTemplateModal(true);
              setScratchViewActive(true);
              focusSectionContainer();
            }}
            aria-label="Add your first question. Currently 0 out of 10 configured."
            className="ss-add-question-btn ss-add-question-btn--empty"
          >
            <Plus className="ss-icon-4" aria-hidden="true" />
            <span>Add Question (0/10 configured)</span>
          </button>
        )}

        <AnimatePresence>
          {questions.map((q, idx) => (
            <motion.div
              key={q.id}
              ref={(el) => {
                questionItemRefs.current[q.id] = el;
              }}
              tabIndex={-1}
              layout
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40, transition: { duration: 0.25, ease: 'easeIn' } }}
              transition={{
                duration: 0.35,
                delay: Math.min(idx * 0.05, 0.25),
                ease: [0.16, 1, 0.3, 1],
                layout: { duration: 0.25 },
              }}
              className="ss-question-motion-wrap"
            >
              <QuestionCard
                question={q}
                index={idx}
                totalQuestions={questions.length}
                canDelete={true}
                onChange={(updated) => handleUpdateQuestion(idx, updated)}
                onDelete={() => handleDeleteQuestion(idx)}
              />
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Add Question Button underneath question stack until 10 questions */}
        {questions.length > 0 && questions.length < 10 && (
          <motion.div layout className="ss-add-question-wrap">
            <button
              type="button"
              onClick={() => {
                setShowTemplateModal(true);
                setScratchViewActive(true);
                requestAnimationFrame(() => {
                  templateSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
                focusSectionContainer();
              }}
              aria-label={`Add another question. Currently ${questions.length} of 10 configured.`}
              className="ss-add-question-btn"
            >
              <Plus className="ss-icon-4" aria-hidden="true" />
              <span>Add Question ({questions.length}/10 configured)</span>
            </button>
          </motion.div>
        )}

        {/* Informational message when max 10 questions reached */}
        {questions.length >= 10 && (
          <div role="status" aria-live="polite" className="ss-max-questions-notice">
            Maximum of 10 questions reached. You have fulfilled the maximum survey capacity.
          </div>
        )}
      </section>

      {/* Action Footer Bar */}
      <footer aria-label="Form navigation actions" className="ss-step-footer">
        {/* Left: Cancel button */}
        <CancelButton onClick={onCancel} />

        {/* Right buttons: Back, Save & Review (if editing from step 3), Next button */}
        <div className="ss-step-footer-actions">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back to Step 1: Survey Details"
            className="ss-btn-secondary"
          >
            <ArrowLeft className="ss-icon-4 ss-icon-cerulean" aria-hidden="true" />
            <span>Back to Step 1</span>
          </button>

          {isEditingFromReview && (
            <button
              type="button"
              onClick={handleSaveAndReviewClick}
              disabled={!isMinMet}
              aria-label="Save questions and return directly to Review"
              aria-disabled={!isMinMet}
              className={`ss-btn-save-review ${!isMinMet ? 'ss-btn-save-review--disabled' : ''}`}
            >
              <BookmarkCheck className="ss-icon-4 ss-icon-cerulean" aria-hidden="true" />
              <span>Save and review</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleProceedNext}
            disabled={!isMinMet}
            aria-label="Proceed to Step 3: Review and final submission"
            aria-disabled={!isMinMet}
            className={`ss-btn-primary ${!isMinMet ? 'ss-btn-primary--disabled' : ''}`}
          >
            <span>Next: Review & Final Submission</span>
            <ArrowRight className="ss-icon-4" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </section>
  );
};
