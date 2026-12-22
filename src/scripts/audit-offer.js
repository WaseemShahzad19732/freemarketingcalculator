import { cleanEmail, cleanWebsite, buildAuditRequest } from './audit-request.js';

const TIMEOUT_MS = 15000;

const offer = document.querySelector('[data-audit-offer]');
const resultPanel = document.querySelector('#calculator .result-panel');
if (offer && resultPanel) setup(offer, resultPanel);

function setup(offer, resultPanel) {
  const form = offer.querySelector('form');
  const button = form.querySelector('button[type="submit"]');
  const error = offer.querySelector('[data-audit-error]');
  const fallback = offer.querySelector('[data-audit-fallback]');
  const done = offer.querySelector('[data-audit-done]');
  const { email, website, botcheck } = form.elements;
  const buttonText = button.textContent;
  let sending = false;

  // Offer the audit only once there is a result, then leave it in place:
  // hiding it again on every input change would make the page jump.
  function reveal() {
    if (!offer.hidden || !resultPanel.classList.contains('visible')) return;
    offer.hidden = false;
    observer.disconnect();
    document.dispatchEvent(new Event('audit-offer-view'));
  }
  const observer = new MutationObserver(reveal);
  observer.observe(resultPanel, { attributes: true, attributeFilter: ['class'] });
  reveal();

  function clearErrors() {
    error.textContent = '';
    fallback.hidden = true;
    [email, website].forEach((field) => field.removeAttribute('aria-invalid'));
  }
  function reject(field, message) {
    error.textContent = message;
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }
  form.addEventListener('input', clearErrors);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    clearErrors();
    const emailValue = cleanEmail(email.value);
    const websiteValue = cleanWebsite(website.value);
    if (!websiteValue) return reject(website, 'Enter your website address, for example example.com.');
    if (!emailValue) return reject(email, 'Enter a valid email address so we can send your audit.');
    if (botcheck.checked) return; // Hidden field: only bots tick it.

    sending = true;
    button.disabled = true;
    button.textContent = 'Sending…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(buildAuditRequest({
          accessKey: form.dataset.key,
          email: emailValue,
          website: websiteValue,
          calculator: form.dataset.calculator,
        })),
        signal: controller.signal,
      });
      const body = await response.json();
      if (!response.ok || body.success !== true) throw new Error('Request not accepted');
      form.hidden = true;
      done.hidden = false;
      done.focus();
      document.dispatchEvent(new Event('audit-request-sent'));
    } catch {
      error.textContent = 'Your request was not sent. Please try again.';
      fallback.hidden = false;
    } finally {
      clearTimeout(timer);
      sending = false;
      button.disabled = false;
      button.textContent = buttonText;
    }
  });
}
