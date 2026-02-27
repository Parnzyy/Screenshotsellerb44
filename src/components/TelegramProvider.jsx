import { useEffect } from 'react';

// Telegram WebApp SDK integration
export function useTelegram() {
  const tg = window.Telegram?.WebApp;
  
  useEffect(() => {
    if (tg) {
      tg.ready();
      tg.expand();
      tg.setHeaderColor('#0a0a0a');
      tg.setBackgroundColor('#0a0a0a');
    }
  }, [tg]);

  const hapticFeedback = (type = 'impact') => {
    if (tg?.HapticFeedback) {
      if (type === 'impact') {
        tg.HapticFeedback.impactOccurred('medium');
      } else if (type === 'notification') {
        tg.HapticFeedback.notificationOccurred('success');
      } else if (type === 'selection') {
        tg.HapticFeedback.selectionChanged();
      }
    }
  };

  const showPopup = (title, message, buttons) => {
    if (tg?.showPopup) {
      return tg.showPopup({ title, message, buttons });
    }
    return null;
  };

  const showAlert = (message) => {
    if (tg?.showAlert) {
      tg.showAlert(message);
    } else {
      alert(message);
    }
  };

  const showConfirm = (message, callback) => {
    if (tg?.showConfirm) {
      tg.showConfirm(message, callback);
    } else {
      callback(confirm(message));
    }
  };

  const getUserId = () => {
    return tg?.initDataUnsafe?.user?.id || `local_${Date.now()}`;
  };

  const getUsername = () => {
    return tg?.initDataUnsafe?.user?.username || 'Anonymous';
  };

  return {
    tg,
    hapticFeedback,
    showPopup,
    showAlert,
    showConfirm,
    getUserId,
    getUsername,
    isInTelegram: !!tg
  };
}

export default useTelegram;