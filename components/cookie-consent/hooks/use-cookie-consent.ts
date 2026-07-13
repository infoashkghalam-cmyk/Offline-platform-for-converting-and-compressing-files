import { useState, useEffect } from 'react';
import { getCookie, setCookie } from '../utils/cookie-utils';

export function useCookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [hasConsent, setHasConsent] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !!getCookie('cookie-consent-settings');
  });

  const [essential] = useState(true); // Locked true
  const [preferences, setPreferences] = useState(() => {
    if (typeof window === 'undefined') return true;
    const saved = getCookie('cookie-consent-settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.preferences ?? true;
      } catch {}
    }
    return true;
  });
  const [analytics, setAnalytics] = useState(() => {
    if (typeof window === 'undefined') return false;
    const saved = getCookie('cookie-consent-settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.analytics ?? false;
      } catch {}
    }
    return false;
  });

  // Initialize consent states from existing cookie
  useEffect(() => {
    const savedConsent = getCookie('cookie-consent-settings');
    if (!savedConsent) {
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const saveConsentSettings = (prefValues: { essential: boolean; preferences: boolean; analytics: boolean }) => {
    const consentObject = {
      essential: true,
      preferences: prefValues.preferences,
      analytics: prefValues.analytics,
      timestamp: Date.now(),
      version: 1,
    };
    setCookie('cookie-consent-settings', JSON.stringify(consentObject), 365);
    localStorage.setItem('cookie-consent-settings', JSON.stringify(consentObject));
    setHasConsent(true);
    setShowBanner(false);
    setShowModal(false);
  };

  const handleAcceptAll = () => {
    setPreferences(true);
    setAnalytics(true);
    saveConsentSettings({ essential: true, preferences: true, analytics: true });
  };

  const handleDeclineAllOptional = () => {
    setPreferences(false);
    setAnalytics(false);
    saveConsentSettings({ essential: true, preferences: false, analytics: false });
  };

  const handleSaveCustom = () => {
    saveConsentSettings({ essential: true, preferences, analytics });
  };

  const openSettingsModal = () => {
    const saved = getCookie('cookie-consent-settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPreferences(parsed.preferences ?? true);
        setAnalytics(parsed.analytics ?? false);
      } catch {}
    }
    setShowModal(true);
  };

  return {
    showBanner,
    setShowBanner,
    showModal,
    setShowModal,
    hasConsent,
    essential,
    preferences,
    setPreferences,
    analytics,
    setAnalytics,
    handleAcceptAll,
    handleDeclineAllOptional,
    handleSaveCustom,
    openSettingsModal,
  };
}
