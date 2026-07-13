'use client';

import { AnimatePresence } from 'motion/react';
import { useCookieConsent } from './hooks/use-cookie-consent';
import { CookieTriggerBtn } from './components/cookie-trigger-btn';
import { CookieBanner } from './components/cookie-banner';
import { CookieSettingsModal } from './components/cookie-settings-modal';

export function CookieConsent() {
  const {
    showBanner,
    showModal,
    setShowModal,
    hasConsent,
    preferences,
    setPreferences,
    analytics,
    setAnalytics,
    handleAcceptAll,
    handleDeclineAllOptional,
    handleSaveCustom,
    openSettingsModal,
  } = useCookieConsent();

  return (
    <>
      <AnimatePresence>
        {!hasConsent && !showBanner && !showModal && (
          <CookieTriggerBtn onClick={openSettingsModal} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBanner && (
          <CookieBanner
            onAcceptAll={handleAcceptAll}
            onCustomSettings={() => setShowModal(true)}
            onDeclineOptional={handleDeclineAllOptional}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && (
          <CookieSettingsModal
            onClose={() => setShowModal(false)}
            preferences={preferences}
            setPreferences={setPreferences}
            analytics={analytics}
            setAnalytics={setAnalytics}
            onSaveCustom={handleSaveCustom}
            onAcceptAll={handleAcceptAll}
          />
        )}
      </AnimatePresence>
    </>
  );
}
