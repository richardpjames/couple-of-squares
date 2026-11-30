const MEASUREMENT_ID = 'G-R1TFN37KEJ';
const CONSENT_KEY = 'acs-analytics-consent';

function loadAnalytics() {
  if (document.querySelector(`script[data-google-analytics="${MEASUREMENT_ID}"]`)) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID, { anonymize_ip: true });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  script.dataset.googleAnalytics = MEASUREMENT_ID;
  document.head.append(script);
}

function saveChoice(value) {
  localStorage.setItem(CONSENT_KEY, value);
  document.querySelector('.cookie-notice')?.remove();
  if (value === 'accepted') loadAnalytics();
}

function showConsentNotice() {
  const notice = document.createElement('aside');
  notice.className = 'cookie-notice';
  notice.setAttribute('aria-label', 'Analytics cookies');
  notice.innerHTML = `
    <div>
      <strong>A small note about analytics</strong>
      <p>I’d like to use Google Analytics to understand which parts of the chocolate shelf people find useful. It will only load if you accept.</p>
    </div>
    <div class="cookie-actions">
      <button class="quiet-button" type="button" data-consent="declined">No thanks</button>
      <button class="button" type="button" data-consent="accepted">Accept analytics</button>
    </div>`;
  notice.addEventListener('click', event => {
    const choice = event.target.closest('[data-consent]')?.dataset.consent;
    if (choice) saveChoice(choice);
  });
  document.body.append(notice);
}

const consent = localStorage.getItem(CONSENT_KEY);
if (consent === 'accepted') loadAnalytics();
else if (!consent) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showConsentNotice, { once: true });
  else showConsentNotice();
}
