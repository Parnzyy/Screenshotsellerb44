import { useState, useEffect } from 'react';

// Simple encryption for local storage (not production-grade, but adds obfuscation)
const encrypt = (text) => {
  if (!text) return '';
  return btoa(encodeURIComponent(text).split('').reverse().join(''));
};

const decrypt = (text) => {
  if (!text) return '';
  try {
    return decodeURIComponent(atob(text).split('').reverse().join(''));
  } catch {
    return '';
  }
};

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.log(error);
    }
  };

  return [storedValue, setValue];
}

export function useEncryptedStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        return decrypt(item);
      }
      return initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      setStoredValue(value);
      window.localStorage.setItem(key, encrypt(value));
    } catch (error) {
      console.log(error);
    }
  };

  return [storedValue, setValue];
}

export function useSettings() {
  const [settings, setSettings] = useLocalStorage('screenshotseller_settings', {
    exchange: 'binance',
    sellPercentage: 50,
    liveMode: false,
    connected: false,
    // Stop-loss
    stopLossEnabled: false,
    stopLossPct: 10,
    // Take-profit
    takeProfitEnabled: false,
    takeProfitPct: 20,
  });

  const [apiKey, setApiKey] = useEncryptedStorage('screenshotseller_apikey', '');
  const [apiSecret, setApiSecret] = useEncryptedStorage('screenshotseller_apisecret', '');

  const updateSettings = (newSettings) => {
    setSettings({ ...settings, ...newSettings });
  };

  return {
    settings,
    updateSettings,
    apiKey,
    setApiKey,
    apiSecret,
    setApiSecret
  };
}

const PRO_THRESHOLD = 5;

export function useReferral() {
  const [referralData, setReferralData] = useLocalStorage('screenshotseller_referral', {
    referralCode: '',
    referralCount: 0,
    isPro: false,
    referrals: [], // [{ username, date, status }]
    proGrantedAt: null,
  });

  useEffect(() => {
    if (!referralData.referralCode) {
      const code = 'SS' + Math.random().toString(36).substring(2, 8).toUpperCase();
      setReferralData({ ...referralData, referralCode: code });
    }
  }, []);

  const addReferral = (username = 'Anonymous') => {
    const newReferral = {
      username,
      date: new Date().toISOString(),
      status: 'confirmed',
    };
    const newReferrals = [...(referralData.referrals || []), newReferral];
    const newCount = newReferrals.length;
    const justHitPro = newCount >= PRO_THRESHOLD && !referralData.isPro;

    const updated = {
      ...referralData,
      referrals: newReferrals,
      referralCount: newCount,
      isPro: newCount >= PRO_THRESHOLD,
      proGrantedAt: justHitPro ? new Date().toISOString() : referralData.proGrantedAt,
    };
    setReferralData(updated);

    // Telegram notification via WebApp
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.HapticFeedback?.notificationOccurred('success');
      if (justHitPro) {
        tg.showPopup?.({
          title: '🎉 PRO UNLOCKED!',
          message: "You've reached 5 referrals! Lifetime Pro is yours.",
          buttons: [{ type: 'ok' }],
        });
      }
    }

    return { justHitPro };
  };

  const remainingForPro = Math.max(0, PRO_THRESHOLD - referralData.referralCount);

  return {
    ...referralData,
    referrals: referralData.referrals || [],
    addReferral,
    remainingForPro,
    PRO_THRESHOLD,
  };
}

export default useLocalStorage;