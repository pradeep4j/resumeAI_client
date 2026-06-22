// GA4-via-GTM analytics. Everything is gated on VITE_GTM_ID — with it unset, every export is a no-op
// (no script injected, no dataLayer touched). Consent Mode v2 defaults to denied (cookieless/modeled,
// GDPR-safe); the GA4 tag itself lives in the GTM web UI, not in code.
const GTM_ID = import.meta.env.VITE_GTM_ID;
const CONSENT_KEY = 'analytics-consent'; // 'granted' | 'denied'

const GRANTED = {
  analytics_storage: 'granted',
  ad_storage: 'granted',
  ad_user_data: 'granted',
  ad_personalization: 'granted',
};

function dl() {
  window.dataLayer = window.dataLayer || [];
  return window.dataLayer;
}

// GTM/GA read consent via the raw arguments object on the dataLayer (the gtag pattern).
function gtag() {
  dl().push(arguments);
}

let initialized = false;

export function initAnalytics() {
  if (initialized || !GTM_ID || typeof window === 'undefined') return;
  initialized = true;

  // 1) Consent Mode v2 defaults — MUST run before GTM loads.
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });

  // 2) Honor a previously stored "granted" choice.
  try {
    if (localStorage.getItem(CONSENT_KEY) === 'granted') gtag('consent', 'update', GRANTED);
  } catch { /* ignore */ }

  // 3) GTM bootstrap (standard snippet, env-gated).
  dl().push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
  document.head.appendChild(s);
}

// Push a product event to the dataLayer. No-op when analytics is disabled.
export function track(event, params = {}) {
  if (!GTM_ID || typeof window === 'undefined') return;
  dl().push({ event, ...params });
}

export function analyticsEnabled() {
  return !!GTM_ID;
}

export function consentChoice() {
  try { return localStorage.getItem(CONSENT_KEY); } catch { return null; }
}

export function grantConsent() {
  try { localStorage.setItem(CONSENT_KEY, 'granted'); } catch { /* ignore */ }
  if (GTM_ID) gtag('consent', 'update', GRANTED);
}

export function denyConsent() {
  try { localStorage.setItem(CONSENT_KEY, 'denied'); } catch { /* ignore */ }
  if (GTM_ID) gtag('consent', 'update', { analytics_storage: 'denied' });
}
