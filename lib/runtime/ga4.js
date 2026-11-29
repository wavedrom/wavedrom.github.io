'use strict';

// Shared opt-in GA4 loader and consent banner wiring for wavedrom.com pages.

const GA4_ID = 'G-B0R4QEGJSR';
const CONSENT_KEY = 'wavedrom-ga-consent';

const getChoice = () => {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
};

const setChoice = val => {
  try {
    localStorage.setItem(CONSENT_KEY, val);
  } catch {
    // storage disabled
  }
};

let loaded = false;

const loadGA4 = () => {
  if (!GA4_ID || loaded) {
    return;
  }
  loaded = true;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_ID);
  document.head.append(s);
  window.dataLayer = window.dataLayer || [];
  function gtag () {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA4_ID);
};

const initConsent = () => {
  const choice = getChoice();
  if (choice === 'accepted') {
    loadGA4();
    return;
  }
  if (choice === 'declined') {
    return;
  }
  const banner = document.getElementById('wd-consent');
  if (!banner) {
    return;
  }
  banner.hidden = false;
  banner.querySelectorAll('[data-consent]').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.consent === 'accept' ? 'accepted' : 'declined';
      setChoice(val);
      banner.hidden = true;
      if (val === 'accepted') {
        loadGA4();
      }
    });
  });
};

module.exports = {GA4_ID, CONSENT_KEY, loadGA4, initConsent};
