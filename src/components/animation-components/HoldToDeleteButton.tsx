import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Trash2 } from 'lucide-react';

interface HoldToDeleteButtonProps {
  onDelete: () => void;
  holdDurationMs?: number;
  label?: string;
  disabled?: boolean;
}

export const HoldToDeleteButton: React.FC<HoldToDeleteButtonProps> = ({
  onDelete,
  holdDurationMs = 1200,
  label = 'Hold to delete',
  disabled = false,
}) => {
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const startTimeRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const cancelHold = useCallback(() => {
    setIsHolding(false);
    startTimeRef.current = null;
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setProgress(0);
  }, []);

  const handleStep = useCallback((now: number) => {
    if (!startTimeRef.current) {
      startTimeRef.current = now;
    }

    const elapsed = now - startTimeRef.current;
    const currentProgress = Math.min(100, (elapsed / holdDurationMs) * 100);
    setProgress(currentProgress);

    if (elapsed >= holdDurationMs) {
      // Completed hold duration! Trigger delete
      cancelHold();
      onDelete();
    } else {
      animationFrameRef.current = requestAnimationFrame(handleStep);
    }
  }, [holdDurationMs, cancelHold, onDelete]);

  const startHold = useCallback((e: React.MouseEvent | React.TouchEvent | React.KeyboardEvent) => {
    if (disabled) return;
    if ('button' in e && e.button !== 0) return; // only left click

    setIsHolding(true);
    startTimeRef.current = null;
    animationFrameRef.current = requestAnimationFrame(handleStep);
  }, [disabled, handleStep]);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="ss-hold-delete-wrap">
      <button
        type="button"
        onMouseDown={startHold}
        onMouseUp={cancelHold}
        onMouseLeave={cancelHold}
        onTouchStart={startHold}
        onTouchEnd={cancelHold}
        onTouchCancel={cancelHold}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            if (!isHolding) startHold(e);
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            cancelHold();
          }
        }}
        disabled={disabled}
        aria-label={`${label} (press and hold to delete)`}
        className={`hold-delete-btn ${disabled ? 'hold-delete-btn--disabled' : ''}`}
      >
        {isHolding && (
          <span
            aria-hidden="true"
            className="ss-hold-delete-progress"
            style={{ '--ss-hold-progress': `${progress}%` } as React.CSSProperties}
          />
        )}
        <div className="ss-hold-delete-label">
          <Trash2 className="ss-icon-3-5" aria-hidden="true" />
          <span>{label}</span>
        </div>
      </button>

      {/* Helpful hint for user understanding */}
      {isHolding && (
        <span className="ss-hold-delete-hint">
          Release to cancel
        </span>
      )}
    </div>
  );
};
