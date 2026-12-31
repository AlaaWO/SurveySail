import React from 'react';

interface CancelButtonProps {
  onClick: () => void;
  ariaLabel?: string;
}

export const CancelButton = React.forwardRef<HTMLButtonElement, CancelButtonProps>(
  ({ onClick, ariaLabel = 'Cancel survey' }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className="ss-btn-secondary"
      >
        Cancel
      </button>
    );
  }
);

CancelButton.displayName = 'CancelButton';
