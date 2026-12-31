import React, { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { metadataSchema, MetadataFormValues } from '../../schemas/surveySchema';
import { SurveyMetadata } from '../../types/survey';
import { ArrowRight, RotateCcw, BookmarkCheck } from 'lucide-react';
import { CancelButton } from '../CancelButton';

interface Step1MetadataProps {
  initialData: SurveyMetadata;
  onNext: (data: SurveyMetadata) => void;
  onCancel: () => void;
  isEditingFromReview?: boolean;
  onSaveAndReview?: (data: SurveyMetadata) => void;
  onDataChange?: (data: SurveyMetadata) => void;
}

const FIELD_ORDER: (keyof MetadataFormValues)[] = [
  'title',
  'description',
  'confirmationMessage',
];

export const Step1Metadata: React.FC<Step1MetadataProps> = ({
  initialData,
  onNext,
  onCancel,
  isEditingFromReview = false,
  onSaveAndReview,
  onDataChange,
}) => {
  const formRef = useRef<HTMLFormElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const saveReviewButtonRef = useRef<HTMLButtonElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (formRef.current && !formRef.current.contains(document.activeElement)) {
        formRef.current.focus({ preventScroll: true });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    setFocus,
    reset,
    trigger,
    formState: { errors, touchedFields, isValid },
    setValue,
  } = useForm<MetadataFormValues>({
    resolver: zodResolver(metadataSchema),
    mode: 'onTouched',
    defaultValues: {
      title: initialData.title || '',
      description: initialData.description || '',
      confirmationMessage:
        initialData.confirmationMessage ||
        'Thank you! Your survey response has been recorded.',
    },
  });

  // Sync external metadata updates (e.g. Resume Draft or Cancel/Reset) into RHF
  useEffect(() => {
    const current = getValues();
    const nextTitle = initialData.title || '';
    const nextDescription = initialData.description || '';
    const nextConfirmation =
      initialData.confirmationMessage ||
      'Thank you! Your survey response has been recorded.';

    if (
      current.title !== nextTitle ||
      current.description !== nextDescription ||
      current.confirmationMessage !== nextConfirmation
    ) {
      reset(
        {
          title: nextTitle,
          description: nextDescription,
          confirmationMessage: nextConfirmation,
        },
        { keepErrors: false, keepDirty: false, keepTouched: false }
      );
      if (nextTitle || nextDescription) {
        void trigger();
      }
    }
  }, [
    initialData.title,
    initialData.description,
    initialData.confirmationMessage,
    getValues,
    reset,
    trigger,
  ]);

  const onDataChangeRef = useRef(onDataChange);
  useEffect(() => {
    onDataChangeRef.current = onDataChange;
  });

  useEffect(() => {
    const subscription = watch((values) => {
      onDataChangeRef.current?.(values as SurveyMetadata);
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  const onSubmit = (data: MetadataFormValues) => {
    onNext(data);
  };

  const handleSaveAndReviewClick = () => {
    if (isValid && onSaveAndReview) {
      onSaveAndReview(getValues() as SurveyMetadata);
    }
  };

  const resetDefaultConfirmation = () => {
    setValue('confirmationMessage', 'Thank you! Your survey response has been recorded.', {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    const validKeys = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'];
    if (!validKeys.includes(e.key)) return;

    const activeEl = document.activeElement as HTMLElement | null;
    if (activeEl === formRef.current) {
      e.preventDefault();
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        setFocus('title');
      } else {
        if (nextButtonRef.current && !nextButtonRef.current.disabled) {
          nextButtonRef.current.focus();
        } else {
          cancelButtonRef.current?.focus();
        }
      }
      return;
    }

    const currentFieldName = activeEl?.getAttribute('name') as keyof MetadataFormValues | undefined;

    // Handle multiline textarea caret navigation before overriding
    if (activeEl instanceof HTMLTextAreaElement) {
      const { selectionStart, selectionEnd, value } = activeEl;
      if (e.key === 'ArrowDown') {
        const hasTextBelow = value.indexOf('\n', selectionEnd) !== -1;
        if (hasTextBelow) return;
      } else if (e.key === 'ArrowUp') {
        const hasTextAbove = value.lastIndexOf('\n', Math.max(0, selectionStart - 1)) !== -1;
        if (hasTextAbove) return;
      }
    }

    // 1. Navigation when focused inside registered RHF inputs
    if (currentFieldName && FIELD_ORDER.includes(currentFieldName)) {
      const currentIndex = FIELD_ORDER.indexOf(currentFieldName);

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextField = FIELD_ORDER[currentIndex + 1];
        if (nextField) {
          setFocus(nextField);
        } else {
          // Exiting the last field targets the Cancel button on the left
          cancelButtonRef.current?.focus();
        }
      } else if (e.key === 'ArrowUp') {
        const prevField = FIELD_ORDER[currentIndex - 1];
        if (prevField) {
          e.preventDefault();
          setFocus(prevField);
        }
      }
      return;
    }

    // 2. Navigation across bottom action buttons
    const isCancelFocused = activeEl === cancelButtonRef.current;
    const isSaveReviewFocused = activeEl === saveReviewButtonRef.current;
    const isNextFocused = activeEl === nextButtonRef.current;

    if (isCancelFocused || isSaveReviewFocused || isNextFocused) {
      // ArrowUp returns back into the last form field
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocus(FIELD_ORDER[FIELD_ORDER.length - 1]);
        return;
      }

      // Horizontal navigation between bottom buttons
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (isCancelFocused) {
          if (isEditingFromReview && saveReviewButtonRef.current) {
            saveReviewButtonRef.current.focus();
          } else {
            nextButtonRef.current?.focus();
          }
        } else if (isSaveReviewFocused) {
          nextButtonRef.current?.focus();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (isNextFocused) {
          if (isEditingFromReview && saveReviewButtonRef.current) {
            saveReviewButtonRef.current.focus();
          } else {
            cancelButtonRef.current?.focus();
          }
        } else if (isSaveReviewFocused) {
          cancelButtonRef.current?.focus();
        }
      }
    }
  };

  return (
    <form
      ref={formRef}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onSubmit={handleSubmit(onSubmit)}
      className="ss-step-container"
      noValidate
    >
      {/* Header Info */}
      <div className="ss-step-header">
        <div className="ss-step-header-row">
          <h2 className="ss-step-title">
            Enter the Survey Title & Description
          </h2>
        </div>
      </div>

      {/* Field 1: Survey Title */}
      <div className="ss-meta-field">
        <label htmlFor="survey-title" className="ss-meta-label">
          Title <span className="ss-required-star" aria-hidden="true">*</span>
        </label>
        <input
          id="survey-title"
          type="text"
          placeholder="e.g., Annual Facility Condition & Safety Assessment 2026"
          aria-required="true"
          aria-invalid={!!(touchedFields.title && errors.title)}
          aria-describedby={touchedFields.title && errors.title ? 'survey-title-error' : undefined}
          {...register('title')}
          className={`ss-input-lg ${
            touchedFields.title && errors.title ? 'ss-input-lg--error' : ''
          }`}
        />
        {touchedFields.title && errors.title && (
          <p
            id="survey-title-error"
            role="alert"
            aria-live="polite"
            className="ss-field-error"
          >
            {errors.title.message}
          </p>
        )}
      </div>

      {/* Field 2: Survey Description */}
      <div className="ss-meta-field">
        <label htmlFor="survey-description" className="ss-meta-label">
          Description & Instructions <span className="ss-required-star" aria-hidden="true">*</span>
        </label>
        <textarea
          id="survey-description"
          rows={4}
          placeholder="Describe the context of this survey, who should participate, and instructions for filling out required sections..."
          aria-required="true"
          aria-invalid={!!(touchedFields.description && errors.description)}
          aria-describedby={
            touchedFields.description && errors.description ? 'survey-description-error' : undefined
          }
          {...register('description')}
          className={`ss-input-lg ${
            touchedFields.description && errors.description ? 'ss-input-lg--error' : ''
          }`}
        />
        {touchedFields.description && errors.description && (
          <p
            id="survey-description-error"
            role="alert"
            aria-live="polite"
            className="ss-field-error"
          >
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Field 3: Confirmation Message */}
      <div className="ss-meta-field">
        <div className="ss-meta-label-row">
          <label htmlFor="confirmation-message" className="ss-meta-label-inline">
            <span>
              Confirmation Message <span className="ss-required-star" aria-hidden="true">*</span>
            </span>
          </label>
          <button
            type="button"
            onClick={resetDefaultConfirmation}
            aria-label="Reset confirmation message to default value"
            className="ss-reset-link"
          >
            <RotateCcw className="ss-icon-3" aria-hidden="true" />
            <span>Reset to default</span>
          </button>
        </div>
        <input
          id="confirmation-message"
          type="text"
          placeholder="This message is displayed immediately to respondents once their submission is acknowledged."
          aria-required="true"
          aria-invalid={!!(touchedFields.confirmationMessage && errors.confirmationMessage)}
          aria-describedby={
            touchedFields.confirmationMessage && errors.confirmationMessage
              ? 'confirmation-message-error'
              : undefined
          }
          {...register('confirmationMessage')}
          className={`ss-input-lg ${
            touchedFields.confirmationMessage && errors.confirmationMessage
              ? 'ss-input-lg--error'
              : ''
          }`}
        />
        {touchedFields.confirmationMessage && errors.confirmationMessage && (
          <p
            id="confirmation-message-error"
            role="alert"
            aria-live="polite"
            className="ss-field-error"
          >
            {errors.confirmationMessage.message}
          </p>
        )}
      </div>

      {/* Action Footer Bar */}
      <div
        className="ss-step-footer"
        role="toolbar"
        aria-label="Survey wizard controls"
      >
        {/* Left: Cancel button with Ref */}
        <CancelButton ref={cancelButtonRef} onClick={onCancel} />

        {/* Right buttons: Save & Review + Next */}
        <div className="ss-step-footer-actions">
          {isEditingFromReview && (
            <button
              ref={saveReviewButtonRef}
              type="button"
              onClick={handleSaveAndReviewClick}
              disabled={!isValid}
              aria-label="Save changes and review survey"
              aria-disabled={!isValid}
              className={`ss-btn-save-review ${!isValid ? 'ss-btn-save-review--disabled' : ''}`}
            >
              <BookmarkCheck className="ss-icon-4 ss-icon-cerulean" aria-hidden="true" />
              <span>Save and review</span>
            </button>
          )}

          <button
            ref={nextButtonRef}
            type="submit"
            disabled={!isValid}
            aria-label="Next: Formulate Questions"
            aria-disabled={!isValid}
            className={`ss-btn-primary ${!isValid ? 'ss-btn-primary--disabled' : ''}`}
          >
            <span>Next: Formulate Questions</span>
            <ArrowRight className="ss-icon-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </form>
  );
};
