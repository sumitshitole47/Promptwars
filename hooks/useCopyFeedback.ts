"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Return contract exposed by `useCopyFeedback`. */
export interface UseCopyFeedbackResult {
  copied: boolean;
  copy: (text: string) => Promise<void>;
  reset: () => void;
}

/**
 * Manages clipboard copy execution with a transient `copied` confirmation state
 * and automatic timeout cleanup on unmount.
 *
 * @param resetDelayMs - Duration in milliseconds before `copied` resets to `false` (defaults to `2000`).
 * @returns `{ copied, copy, reset }` controls for copy buttons.
 */
export function useCopyFeedback(resetDelayMs = 2000): UseCopyFeedbackResult {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const reset = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setCopied(false);
  }, []);

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setCopied(false);
          timerRef.current = null;
        }, resetDelayMs);
      } catch {
        setCopied(false);
      }
    },
    [resetDelayMs]
  );

  return { copied, copy, reset };
}
