import { useEffect, useCallback, useRef } from 'react';
import useTelegram from './TelegramProvider';

export function useScreenshotDetector(onScreenshot, enabled = true) {
  const { hapticFeedback } = useTelegram();
  const lastTrigger = useRef(0);
  const wasHidden = useRef(false);

  const handleScreenshot = useCallback(() => {
    const now = Date.now();
    // Debounce - don't trigger more than once per 2 seconds
    if (now - lastTrigger.current < 2000) return;
    lastTrigger.current = now;
    
    hapticFeedback('notification');
    onScreenshot?.();
  }, [onScreenshot, hapticFeedback]);

  useEffect(() => {
    if (!enabled) return;

    // Method 1: Clipboard API (works on some devices)
    const handleCopy = (e) => {
      // Some devices fire copy event on screenshot
      if (e.clipboardData?.types?.includes('image/png')) {
        handleScreenshot();
      }
    };

    // Method 2: Visibility change hack
    // When user takes screenshot, app often briefly loses focus
    const handleVisibilityChange = () => {
      if (document.hidden) {
        wasHidden.current = true;
      } else if (wasHidden.current) {
        wasHidden.current = false;
        // Small delay to check if it was just a quick visibility change (screenshot)
        const checkTime = Date.now();
        setTimeout(() => {
          // If we're visible and it was a very brief hidden state (< 500ms)
          if (!document.hidden && Date.now() - checkTime < 600) {
            handleScreenshot();
          }
        }, 100);
      }
    };

    // Method 3: Keyboard shortcut detection (desktop)
    const handleKeyDown = (e) => {
      // Print Screen key
      if (e.key === 'PrintScreen') {
        handleScreenshot();
      }
      // Cmd+Shift+3 or Cmd+Shift+4 (Mac)
      if (e.metaKey && e.shiftKey && (e.key === '3' || e.key === '4')) {
        handleScreenshot();
      }
    };

    // Method 4: Window blur/focus rapid succession
    let blurTime = 0;
    const handleBlur = () => {
      blurTime = Date.now();
    };
    
    const handleFocus = () => {
      // If blur-focus cycle was very quick (< 300ms), likely a screenshot
      if (blurTime && Date.now() - blurTime < 300) {
        handleScreenshot();
      }
      blurTime = 0;
    };

    document.addEventListener('copy', handleCopy);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [enabled, handleScreenshot]);
}

export default useScreenshotDetector;