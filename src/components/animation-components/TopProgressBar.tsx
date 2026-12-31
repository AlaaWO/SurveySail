import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Sparkles } from 'lucide-react';
import { WizardStep } from '../../types/survey';
import { BrandLogo } from './BrandLogo';
import { handleContainerArrowKeyDown } from '../../utils/keyboardNav';

interface TopProgressBarProps {
  currentStep: WizardStep;
  isComplete: boolean;
  onMakeNewSurvey: () => void;
  onStepClick?: (step: WizardStep) => void;
  canNavigateToStep?: (step: WizardStep) => boolean;
}

export const TopProgressBar: React.FC<TopProgressBarProps> = ({
  currentStep,
  isComplete,
  onStepClick,
  canNavigateToStep,
}) => {
  const stepperNavRef = useRef<HTMLElement>(null);

  const steps: { number: WizardStep; label: string; subtext: string }[] = [
    { number: 1, label: 'Metadata', subtext: 'Title & Settings' },
    { number: 2, label: 'Formulate', subtext: 'Questions' },
    { number: 3, label: 'Review', subtext: 'Verification' },
  ];

  // Percentage for progress track
  const progressPercent = isComplete ? 100 : currentStep === 1 ? 33 : currentStep === 2 ? 66 : 100;

  return (
    <header className="ss-topbar">
      <div className="ss-topbar-inner">
        {/* Brand Lockup */}
        <div className="ss-topbar-brand">
          <BrandLogo className="ss-brand-logo--header" aria-label="SurveySail home" />
        </div>

        {/* Center Zone: Progress Stepper OR "SURVEY CREATED" Bubble */}
        <div
          className={`ss-topbar-center ${
            isComplete ? 'ss-topbar-center--complete' : 'ss-topbar-center--stepper'
          }`}
        >
          <AnimatePresence mode="wait">
            {!isComplete ? (
              <motion.nav
                ref={stepperNavRef}
                onKeyDown={(e) => handleContainerArrowKeyDown(e, stepperNavRef.current)}
                key="wizard-stepper"
                aria-label="Survey creation progress"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.3 }}
                className="ss-stepper-nav"
              >
                {/* Stepper with Bubbles and Connecting Track */}
                <div className="ss-stepper-track-wrap">
                  {/* Background Track with progressbar semantics */}
                  <div
                    role="progressbar"
                    aria-valuenow={progressPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuetext={`Step ${currentStep} of 3: ${steps[currentStep - 1]?.label || ''}`}
                    className="ss-stepper-track"
                  >
                    <motion.div
                      className="ss-stepper-track-fill"
                      initial={{ width: '33%' }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.4, ease: 'easeOut' }}
                    />
                  </div>

                  <ol role="list" className="ss-stepper-list">
                    {steps.map((step) => {
                      const isPassed = step.number < currentStep;
                      const isActive = step.number === currentStep;
                      const isClickable = canNavigateToStep ? canNavigateToStep(step.number) : false;
                      const statusDescription = isPassed
                        ? 'completed'
                        : isActive
                        ? 'current step'
                        : 'upcoming step';

                      return (
                        <li key={step.number} className="ss-stepper-item">
                          <button
                            type="button"
                            onClick={() => isClickable && onStepClick?.(step.number)}
                            disabled={!isClickable}
                            aria-current={isActive ? 'step' : undefined}
                            aria-label={`Step ${step.number}: ${step.label} (${step.subtext}), ${statusDescription}`}
                            className={`ss-stepper-btn ${
                              isClickable ? 'ss-stepper-btn--clickable' : ''
                            }`}
                          >
                            <div
                              aria-hidden="true"
                              className={`ss-stepper-circle ${
                                isPassed
                                  ? 'ss-stepper-circle--passed'
                                  : isActive
                                  ? 'ss-stepper-circle--active'
                                  : 'ss-stepper-circle--upcoming'
                              }`}
                            >
                              {isPassed ? (
                                <Check className="ss-stepper-check-icon" />
                              ) : (
                                <span className="ss-stepper-num">{step.number}</span>
                              )}
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </motion.nav>
            ) : (
              /* SURVEY CREATED Text Bubble */
              <motion.div
                key="survey-created-container"
                role="status"
                aria-live="polite"
                aria-atomic="true"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                className="ss-created-wrap"
              >
                <motion.div
                  initial={{ scale: 0.85, y: -4 }}
                  animate={{ scale: 1, y: 0 }}
                  className="ss-created-badge"
                >
                  <Sparkles className="ss-created-icon" aria-hidden="true" />
                  <span>SURVEY CREATED</span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
