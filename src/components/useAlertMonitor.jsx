import { useEffect, useRef, useCallback } from 'react';
import { checkAlertConditions } from './ExchangeAPI';

const POLL_INTERVAL_MS = 15000; // check every 15 seconds

/**
 * Polls portfolio holdings against SL/TP conditions.
 * Calls onAlert({ type, pnlPct }) when a condition is triggered.
 * Automatically stops after triggering to avoid repeat fires.
 */
export function useAlertMonitor({ holdings, settings, onAlert, enabled }) {
  const firedRef = useRef(false);
  const timerRef = useRef(null);

  const check = useCallback(() => {
    if (firedRef.current || !holdings.length) return;
    const result = checkAlertConditions(holdings, settings);
    if (result.triggered) {
      firedRef.current = true;
      onAlert(result);
    }
  }, [holdings, settings, onAlert]);

  useEffect(() => {
    // Reset fired flag when user changes holdings or settings
    firedRef.current = false;
  }, [
    settings.stopLossEnabled,
    settings.stopLossPct,
    settings.takeProfitEnabled,
    settings.takeProfitPct,
  ]);

  useEffect(() => {
    if (!enabled || !settings.connected) {
      clearInterval(timerRef.current);
      return;
    }

    // Run once immediately then poll
    check();
    timerRef.current = setInterval(check, POLL_INTERVAL_MS);

    return () => clearInterval(timerRef.current);
  }, [enabled, settings.connected, check]);

  // Allow manual reset (e.g. after sell completes)
  const resetFired = () => {
    firedRef.current = false;
  };

  return { resetFired };
}

export default useAlertMonitor;