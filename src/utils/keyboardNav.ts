import React from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled]):not([aria-disabled="true"])',
  'input:not([disabled]):not([type="hidden"]):not(.hidden)',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[role="tab"]:not([disabled])',
  '[tabindex]:not([tabindex="-1"]):not([disabled])',
].join(', ');

const TEXT_INPUT_TYPES = new Set([
  'text',
  'search',
  'url',
  'tel',
  'email',
  'password',
  'number',
]);

/**
 * Returns all visibly rendered, interactive focusable elements inside a container
 * in DOM order.
 */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
  );

  return candidates.filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') {
      return false;
    }
    if (el.closest('[aria-hidden="true"]') || el.closest('[inert]')) {
      return false;
    }
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
    return el.getClientRects().length > 0;
  });
}

/**
 * Shared arrow-key navigation handler for wizard steps and sections.
 * Moves focus forward on ArrowDown / ArrowRight and backward on ArrowUp / ArrowLeft,
 * while preserving native caret movement inside text inputs/textareas and native
 * option selection on <select> elements.
 */
export function handleContainerArrowKeyDown(
  e: React.KeyboardEvent<HTMLElement>,
  container: HTMLElement | null
): void {
  if (!container || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) {
    return;
  }

  const { key } = e;
  if (
    key !== 'ArrowDown' &&
    key !== 'ArrowUp' &&
    key !== 'ArrowRight' &&
    key !== 'ArrowLeft'
  ) {
    return;
  }

  const activeEl = document.activeElement as HTMLElement | null;
  if (!activeEl || !container.contains(activeEl)) {
    return;
  }

  // Respect multiline textarea caret navigation before leaving the textarea
  if (activeEl instanceof HTMLTextAreaElement) {
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      return;
    }
    const { selectionStart, selectionEnd, value } = activeEl;
    if (key === 'ArrowDown' && value.indexOf('\n', selectionEnd) !== -1) {
      return;
    }
    if (
      key === 'ArrowUp' &&
      value.lastIndexOf('\n', Math.max(0, selectionStart - 1)) !== -1
    ) {
      return;
    }
  }

  // Respect horizontal text cursor movement inside single-line text inputs
  if (
    activeEl instanceof HTMLInputElement &&
    TEXT_INPUT_TYPES.has(activeEl.type || 'text')
  ) {
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      return;
    }
  }

  // Let native <select> use ArrowUp / ArrowDown for choosing options;
  // use ArrowLeft / ArrowRight to move out of the select cleanly.
  if (activeEl instanceof HTMLSelectElement) {
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      return;
    }
  }

  const focusables = getFocusableElements(container);
  if (focusables.length === 0) {
    return;
  }

  const isForward = key === 'ArrowDown' || key === 'ArrowRight';

  // If the step container itself has focus (e.g., right after step transition),
  // enter the first or last interactive control.
  if (activeEl === container) {
    e.preventDefault();
    const target = isForward ? focusables[0] : focusables[focusables.length - 1];
    target.focus();
    target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }

  const currentIndex = focusables.indexOf(activeEl);
  if (currentIndex === -1) {
    return;
  }

  // Special ergonomic behavior for tablists:
  // ArrowDown from any tab enters the active tabpanel directly instead of hopping to sibling tabs.
  if (activeEl.getAttribute('role') === 'tab' && key === 'ArrowDown') {
    const tablist = activeEl.closest('[role="tablist"]');
    const firstAfterTablist = focusables.find(
      (el, idx) => idx > currentIndex && (!tablist || !tablist.contains(el))
    );
    if (firstAfterTablist) {
      e.preventDefault();
      firstAfterTablist.focus();
      firstAfterTablist.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    return;
  }

  const nextIndex = isForward ? currentIndex + 1 : currentIndex - 1;
  if (nextIndex < 0 || nextIndex >= focusables.length) {
    return;
  }

  e.preventDefault();
  const nextEl = focusables[nextIndex];
  nextEl.focus();
  nextEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
