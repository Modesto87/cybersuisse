window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
// Default to denied until consent is recorded.
gtag('consent', 'default', {
  'analytics_storage': 'denied',
  'ad_storage': 'denied',
  'functionality_storage': 'denied',
  'personalization_storage': 'denied'
});

var __gaLoaded = false;
function loadGA() {
  if (__gaLoaded) return;
  __gaLoaded = true;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=G-360CNR4PS7';
  document.head.appendChild(s);
  gtag('config', 'G-360CNR4PS7', { anonymize_ip: true, cookie_flags: 'secure;samesite=strict' });
}

var __metricoolLoaded = false;
function loadMetricoolPixel() {
  if (__metricoolLoaded) return;
  __metricoolLoaded = true;
  var img = document.createElement('img');
  img.src = 'https://tracker.metricool.com/c3po.jpg?hash=e5f5f1a9f0148722cc5f81be7118a8e2';
  img.style.display = 'none';
  img.alt = '';
  img.setAttribute('aria-hidden', 'true');
  document.body && document.body.appendChild(img);
}

// Matomo : loader idempotent gated sur consentement (analytics).
// Le script matomo.js et la file _paq ne sont initialisés qu'au moment
// de l'appel à loadMatomo(), jamais au page-load.
var __matomoLoaded = false;
function loadMatomo() {
  if (__matomoLoaded) return;
  __matomoLoaded = true;
  var _paq = window._paq = window._paq || [];
  _paq.push(['requireCookieConsent']);
  _paq.push(['trackPageView']);
  _paq.push(['enableLinkTracking']);
  _paq.push(['setTrackerUrl', 'https://analytics.cybersuisse.ch/matomo.php']);
  _paq.push(['setSiteId', '1']);
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://analytics.cybersuisse.ch/matomo.js';
  document.head.appendChild(s);
}

function readConsent() {
  try {
    var prefs = JSON.parse(localStorage.getItem('cookie-preferences') || 'null');
    return prefs && typeof prefs === 'object' ? prefs : null;
  } catch (e) { return null; }
}

function applyConsent(prefs) {
  if (!prefs) return;
  if (prefs.analytics) { loadGA(); loadMatomo(); }
  if (prefs.marketing) loadMetricoolPixel();
}

// On load, honour any previously-stored consent.
document.addEventListener('DOMContentLoaded', function () {
  applyConsent(readConsent());
});

// React to consent decisions taken after page load.
window.addEventListener('cookieConsent:granted', function (e) {
  var detail = (e && e.detail) || readConsent();
  applyConsent(detail);
});

// Cross-tab sync.
window.addEventListener('storage', function (e) {
  if (e.key === 'cookie-preferences') applyConsent(readConsent());
});
