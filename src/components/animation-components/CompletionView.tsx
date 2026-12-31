import React, { useState, useId, useRef, useEffect } from 'react';
import { SurveyConfiguration } from '../../types/survey';
import { CheckCircle2, Copy, Check, PlusCircle, LayoutList, Home, Code, Printer } from 'lucide-react';
import { handleContainerArrowKeyDown } from '../../utils/keyboardNav';
import { PrintableSurveySheet, PrintPreviewModal } from '../PrintableSurveySheet';

interface CompletionViewProps {
  survey: SurveyConfiguration;
  onMakeNewSurvey: () => void;
}

export const CompletionView: React.FC<CompletionViewProps> = ({
  survey,
  onMakeNewSurvey,
}) => {
  const [copiedJson, setCopiedJson] = useState(false);
  const [showRawJson, setShowRawJson] = useState(false);
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (sectionRef.current && !sectionRef.current.contains(document.activeElement)) {
        sectionRef.current.focus({ preventScroll: true });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, []);

  const headingId = useId();
  const jsonPanelId = useId();
  const copyStatusId = useId();

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(survey, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handlePrintSurvey = () => {
    setIsPrintPreviewOpen(true);
  };

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      onKeyDown={(e) => handleContainerArrowKeyDown(e, sectionRef.current)}
      aria-labelledby={headingId}
      className="ss-completion"
    >
      {/* Animated Check & Header */}
      <div aria-hidden="true" className="ss-completion-badge">
        <CheckCircle2 className="ss-completion-check" />
      </div>

      <div>
        <h2 id={headingId} className="ss-completion-heading">
          Congrats! you can view all your surveys in the survey tap
        </h2>
      </div>

      {/* Action Buttons: Split structure */}
      <nav aria-label="Survey completion actions" className="ss-completion-nav">
        {/* Button 1: Print unanswered survey (active) */}
        <button
          type="button"
          onClick={handlePrintSurvey}
          aria-label="Print the unanswered survey"
          className="ss-btn-cerulean"
        >
          <Printer className="ss-icon-4 ss-icon-honeydew" aria-hidden="true" />
          <span>Print</span>
        </button>

        {/* Button 2: Make new survey (active) */}
        <button
          type="button"
          onClick={onMakeNewSurvey}
          aria-label="Create another new survey"
          className="ss-btn-primary"
        >
          <PlusCircle className="ss-icon-4 ss-icon-powder" aria-hidden="true" />
          <span>Make new survey</span>
        </button>

        {/* Button 3: See all surveys (disabled / coming soon) */}
        <button
          type="button"
          disabled
          aria-disabled="true"
          aria-label="See all surveys (Available in next release)"
          title="See all surveys will be available in the next release"
          className="ss-btn-disabled-soon"
        >
          <LayoutList className="ss-icon-4" aria-hidden="true" />
          <span>See all surveys</span>
        </button>

        {/* Button 4: Go to Home Page (disabled / coming soon) */}
        <button
          type="button"
          disabled
          aria-disabled="true"
          aria-label="Go to Home Page (Available in next release)"
          title="Home Page navigation will be available in the next release"
          className="ss-btn-disabled-soon"
        >
          <Home className="ss-icon-4" aria-hidden="true" />
          <span>Go to Home Page</span>
        </button>
      </nav>

      {/* JSON Payload Inspector */}
      <div className="ss-json-section">
        <div className="ss-json-bar">
          <button
            type="button"
            onClick={() => setShowRawJson(!showRawJson)}
            aria-expanded={showRawJson}
            aria-controls={jsonPanelId}
            aria-label={`${showRawJson ? 'Hide' : 'Inspect'} formatted JSON Payload`}
            className="ss-json-toggle"
          >
            <Code className="ss-icon-3-5 ss-icon-crimson" aria-hidden="true" />
            <span>{showRawJson ? 'Hide' : 'Inspect'} formatted JSON Payload "this is for me"</span>
          </button>

          {showRawJson && (
            <button
              type="button"
              onClick={handleCopyJson}
              aria-label="Copy survey configuration JSON to clipboard"
              aria-describedby={copyStatusId}
              className="ss-json-copy-btn"
            >
              {copiedJson ? (
                <>
                  <Check className="ss-icon-3 ss-icon-cerulean" aria-hidden="true" />
                  <span className="ss-json-copied-label">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="ss-icon-3" aria-hidden="true" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Live region announcing clipboard status */}
        <span
          id={copyStatusId}
          role="status"
          aria-live="polite"
          className="sr-only"
        >
          {copiedJson ? 'Survey JSON copied to clipboard' : ''}
        </span>

        {showRawJson && (
          <pre
            id={jsonPanelId}
            tabIndex={0}
            role="region"
            aria-label="Formatted survey JSON configuration"
            className="ss-json-pre"
          >
            <code>{JSON.stringify(survey, null, 2)}</code>
          </pre>
        )}
      </div>

      {/* Print-only clean blank survey sheet */}
      <PrintableSurveySheet survey={survey} />

      {/* Interactive Print Preview & PDF Download Modal */}
      <PrintPreviewModal
        survey={survey}
        isOpen={isPrintPreviewOpen}
        onClose={() => setIsPrintPreviewOpen(false)}
      />
    </section>
  );
};
