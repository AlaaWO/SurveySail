import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WizardStep, SurveyMetadata, Question, SurveyConfiguration } from './types/survey';
import { apiService } from './services/api';
import { TopProgressBar } from './components/animation-components/TopProgressBar';
import { MouseFollowCard } from './components/animation-components/MouseFollowCard';
import { Step1Metadata } from './components/tab-components/Step1Metadata';
import { Step2Questions } from './components/tab-components/Step2Questions';
import { Step3Review } from './components/tab-components/Step3Review';
import { CompletionView } from './components/animation-components/CompletionView';
import { CancelSurveyModal } from './components/CancelSurveyModal';
import { SiteFooter } from './components/SiteFooter';
import { Bookmark } from 'lucide-react';

const INITIAL_METADATA: SurveyMetadata = {
  title: '',
  description: '',
  confirmationMessage: 'Thank you! Your survey response has been recorded.',
};

// Animation variants for the card transitions
const cardVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 120 : -120,
    opacity: 0,
    scale: 0.98,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -120 : 120,
    opacity: 0,
    scale: 0.98,
  }),
};

export default function App() {
  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [direction, setDirection] = useState<number>(1);
  const [metadata, setMetadata] = useState<SurveyMetadata>(INITIAL_METADATA);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isEditingFromReview, setIsEditingFromReview] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [submittedSurvey, setSubmittedSurvey] = useState<SurveyConfiguration | null>(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [draftBannerVisible, setDraftBannerVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const pendingDraftRef = useRef<Partial<SurveyConfiguration> | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Check for saved draft on initial boot
  useEffect(() => {
    const draft = apiService.getDraft();
    if (
      draft &&
      (draft.metadata?.title ||
        draft.metadata?.description ||
        (draft.questions && draft.questions.length > 0))
    ) {
      pendingDraftRef.current = draft;
      setDraftBannerVisible(true);
    }
  }, []);

  const handleRestoreDraft = () => {
    const draft = pendingDraftRef.current || apiService.getDraft();
    if (draft) {
      if (draft.metadata) {
        setMetadata({
          title: draft.metadata.title || '',
          description: draft.metadata.description || '',
          confirmationMessage:
            draft.metadata.confirmationMessage ||
            'Thank you! Your survey response has been recorded.',
        });
      }
      setQuestions(draft.questions && draft.questions.length > 0 ? draft.questions : []);
      pendingDraftRef.current = null;
      setDraftBannerVisible(false);
      showToast('Draft restored successfully.');
    }
  };

  const handleDismissDraft = () => {
    pendingDraftRef.current = null;
    apiService.clearDraft();
    setDraftBannerVisible(false);
  };

  // Auto-save draft intermittently when user makes changes
  useEffect(() => {
    if (!isComplete && (metadata.title || metadata.description || questions.length > 0)) {
      apiService.saveDraft({ metadata, questions });
    }
  }, [metadata, questions, isComplete]);

  // Step 1 navigation handlers
  const handleMetadataChange = useCallback((updated: SurveyMetadata) => {
    setMetadata((prev) => {
      if (
        prev.title === updated.title &&
        prev.description === updated.description &&
        prev.confirmationMessage === updated.confirmationMessage
      ) {
        return prev;
      }
      return { ...prev, ...updated };
    });
  }, []);

  const handleQuestionsChange = useCallback((updated: Question[]) => {
    setQuestions(updated);
  }, []);

  const handleStep1Next = (updatedMetadata: SurveyMetadata) => {
    setDirection(1);
    setMetadata(updatedMetadata);
    setCurrentStep(2);
  };

  const handleStep1SaveAndReview = (updatedMetadata: SurveyMetadata) => {
    setDirection(1);
    setMetadata(updatedMetadata);
    setIsEditingFromReview(false);
    setCurrentStep(3);
  };

  // Step 2 navigation handlers
  const handleStep2Next = () => {
    setDirection(1);
    setCurrentStep(3);
  };

  const handleStep2Back = () => {
    setDirection(-1);
    setCurrentStep(1);
  };

  const handleStep2SaveAndReview = () => {
    setDirection(1);
    setIsEditingFromReview(false);
    setCurrentStep(3);
  };

  // Step 3 navigation handlers
  const handleEditFromReview = (targetStep: 1 | 2) => {
    setDirection(-1);
    setIsEditingFromReview(true);
    setCurrentStep(targetStep);
  };

  const handleStep3Back = () => {
    setDirection(-1);
    setCurrentStep(2);
  };

  const handleSubmitSuccess = (createdSurvey: SurveyConfiguration) => {
    setDirection(1);
    setSubmittedSurvey(createdSurvey);
    setIsComplete(true);
    apiService.clearDraft();
    showToast('Survey published successfully!');
  };

  // Make new survey
  const handleMakeNewSurvey = () => {
    setDirection(-1);
    setIsComplete(false);
    setSubmittedSurvey(null);
    setMetadata(INITIAL_METADATA);
    setQuestions([]);
    setIsEditingFromReview(false);
    setCurrentStep(1);
    apiService.clearDraft();
  };

  // Cancel Survey actions
  const handleCancelClick = () => {
    setIsCancelModalOpen(true);
  };

  const handleCancelModalClose = () => {
    setIsCancelModalOpen(false);
  };

  const handleSaveAsDraftAndCancel = () => {
    const snapshot: Partial<SurveyConfiguration> = {
      metadata: { ...metadata },
      questions: [...questions],
    };
    apiService.saveDraft(snapshot);
    pendingDraftRef.current = snapshot;
    setIsCancelModalOpen(false);
    showToast('Survey successfully preserved as a draft.');
    setMetadata(INITIAL_METADATA);
    setQuestions([]);
    setIsEditingFromReview(false);
    setCurrentStep(1);
    setDraftBannerVisible(true);
  };

  const handleDoNotSaveAndCancel = () => {
    pendingDraftRef.current = null;
    apiService.clearDraft();
    setIsCancelModalOpen(false);
    setMetadata(INITIAL_METADATA);
    setQuestions([]);
    setIsEditingFromReview(false);
    setCurrentStep(1);
    setDraftBannerVisible(false);
    showToast('Survey configuration discarded.');
  };

  // Stepper navigation rules (validating required input)
  const canNavigateToStep = (targetStep: WizardStep): boolean => {
    if (isComplete) return false;
    if (targetStep === 1) return true;
    if (targetStep === 2) {
      return Boolean(metadata.title && metadata.title.trim().length >= 3);
    }
    if (targetStep === 3) {
      return Boolean(
        metadata.title &&
          metadata.title.trim().length >= 3 &&
          questions.length >= 5
      );
    }
    return false;
  };

  return (
    <div className="ss-app">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="ss-toast">
          {toastMessage}
        </div>
      )}

      {/* Sticky Progress Bar */}
      <TopProgressBar
        currentStep={currentStep}
        isComplete={isComplete}
        onMakeNewSurvey={handleMakeNewSurvey}
        onStepClick={(step) => {
          setDirection(step > currentStep ? 1 : -1);
          setCurrentStep(step);
        }}
        canNavigateToStep={canNavigateToStep}
      />

      {/* Main Content Viewport */}
      <main className="ss-main">
        <div className="ss-main-container">
          {/* Draft recovery banner */}
          {draftBannerVisible && !isComplete && (
            <div className="ss-draft-banner">
              <div className="ss-draft-banner-info">
                <div className="ss-draft-banner-icon-wrap">
                  <Bookmark className="ss-draft-banner-icon" />
                </div>
                <div>
                  <p className="ss-draft-banner-text">
                    You have an unfinished survey. Would you like to resume?
                  </p>
                </div>
              </div>

              <div className="ss-draft-banner-actions">
                <button
                  type="button"
                  onClick={handleRestoreDraft}
                  className="ss-btn-cerulean-sm"
                >
                  Resume Draft
                </button>
                <button
                  type="button"
                  onClick={handleDismissDraft}
                  className="ss-btn-discard"
                >
                  Discard
                </button>
              </div>
            </div>
          )}

          {/* Card with dynamic mouse-following shadow and directional slide transitions */}
          <div className="ss-wizard-stage">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={isComplete && submittedSurvey ? 'complete' : `step-${currentStep}`}
                custom={direction}
                variants={cardVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: 'spring', stiffness: 320, damping: 32 },
                  opacity: { duration: 0.22 },
                  scale: { duration: 0.22 },
                }}
              >
                <MouseFollowCard className="ss-wizard-card">
                  {isComplete && submittedSurvey ? (
                    <CompletionView
                      survey={submittedSurvey}
                      onMakeNewSurvey={handleMakeNewSurvey}
                    />
                  ) : currentStep === 1 ? (
                    <Step1Metadata
                      initialData={metadata}
                      onNext={handleStep1Next}
                      onCancel={handleCancelClick}
                      isEditingFromReview={isEditingFromReview}
                      onSaveAndReview={handleStep1SaveAndReview}
                      onDataChange={handleMetadataChange}
                    />
                  ) : currentStep === 2 ? (
                    <Step2Questions
                      questions={questions}
                      onChangeQuestions={handleQuestionsChange}
                      onNext={handleStep2Next}
                      onBack={handleStep2Back}
                      onCancel={handleCancelClick}
                      isEditingFromReview={isEditingFromReview}
                      onSaveAndReview={handleStep2SaveAndReview}
                    />
                  ) : (
                    <Step3Review
                      metadata={metadata}
                      questions={questions}
                      onEditStep={handleEditFromReview}
                      onBack={handleStep3Back}
                      onCancel={handleCancelClick}
                      onSubmitSuccess={handleSubmitSuccess}
                    />
                  )}
                </MouseFollowCard>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <SiteFooter />

      {/* Cancel Survey Confirmation Modal */}
      <CancelSurveyModal
        isOpen={isCancelModalOpen}
        onClose={handleCancelModalClose}
        onSaveAsDraftAndCancel={handleSaveAsDraftAndCancel}
        onDoNotSaveAndCancel={handleDoNotSaveAndCancel}
      />
    </div>
  );
}
