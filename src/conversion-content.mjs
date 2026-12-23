import { SITE } from './data.mjs';
import { GOOGLE_PROFILE } from './google-reviews.mjs';
import { trustpilotWidget, dmcaBadge, authorizeSeal } from './site-tags.mjs';

const escape = (value = '') => String(value).replace(/[&<>"']/g, character => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[character]));
const paths = {
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19 19 0 0 1-8.3-3 19 19 0 0 1-6-6 19 19 0 0 1-3-8.3A2 2 0 0 1 4.5 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 2l-1.3 1.3a15 15 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2-.6l3 .5a2 2 0 0 1 1.6 2.3z"/>',
  truck: '<path d="M3 5h12v12H3zM15 9h4l3 4v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="19" cy="18" r="2"/>',
  shield: '<path d="M12 22s8-4 8-12V5l-8-3-8 3v5c0 8 8 12 8 12zM8 12l3 3 5-6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  price: '<path d="M20 12 12 20 3 11V3h8z"/><circle cx="7.5" cy="7.5" r="1"/>',
  details: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.check}</svg>`;
const call = (label = `Call ${SITE.phone}`, className = 'btn primary') => `<a class="${className}" href="tel:${escape(SITE.tel)}" data-phone>${icon('phone')}<span>${escape(label)}</span></a>`;
const googleLogo = '<img class="ue-brand-logo ue-brand-logo--google" src="/assets/google-logo.png" alt="Google" width="272" height="92" loading="lazy" decoding="async">';
const trustpilotLogo = '<img class="ue-brand-logo ue-brand-logo--trustpilot" src="/assets/trustpilot-logo.svg" alt="Trustpilot" width="140" height="34" loading="lazy" decoding="async">';

export function renderBenefitTicker() {
  const benefits = [
    ['shield', 'Up to 3 years warranty', 'Eligible parts · Terms apply'],
    ['truck', 'FREE commercial shipping', 'Eligible lower-48 shop addresses'],
    ['price', 'Competitive pricing', 'Request your vehicle-specific quote'],
    ['phone', 'Excellent customer support', 'Speak with a parts specialist'],
    ['truck', 'Nationwide freight', 'Across the contiguous USA'],
    ['search', 'Expert vehicle matching', 'VIN and original part verification'],
    ['check', 'Quality inspection', 'Condition checks for eligible parts']
  ];
  const items = benefits.map(([symbol, title, detail]) => `<li>${icon(symbol)}<span><strong>${escape(title)}</strong><span class="ue-ticker-detail">${escape(detail)}</span></span></li>`).join('');
  return `<div class="topline ue-usp-ticker" data-benefit-ticker aria-label="Used Engines Inc. benefits">
    <div class="ue-ticker-viewport" tabindex="0" aria-label="Benefits banner. Focus here to pause movement."><div class="ue-ticker-track">
      <ul class="ue-ticker-group">${items}</ul><ul class="ue-ticker-group ue-ticker-copy" aria-hidden="true">${items}</ul>
    </div></div>
    <button class="ue-ticker-toggle" type="button" data-ticker-toggle aria-pressed="false" aria-label="Pause the benefits banner" hidden>
      <svg class="ue-ticker-pause" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v10M11 3v10" fill="none" stroke="currentColor" stroke-width="2"/></svg>
      <svg class="ue-ticker-play" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m5 3 8 5-8 5z" fill="currentColor"/></svg>
    </button>
  </div>`;
}

export function renderClosingCopy() {
  return `<div class="ue-closing-copy">
    <div><p class="eyebrow light">LET'S GET YOU MOVING</p><h2>Your vehicle deserves the right replacement part.</h2></div>
    <p class="ue-closing-intro">Tell us what you drive and what needs replacing. We’ll help you review the details that matter before you order.</p>
    <ul class="ue-closing-benefits">
      <li><span class="ue-closing-icon">${icon('search')}</span><div><h3>Start with the right fit</h3><p>Share your year, make and model. Your VIN or original part code can help our team narrow down the options.</p></div></li>
      <li><span class="ue-closing-icon">${icon('details')}</span><div><h3>Know what to expect</h3><p>Discuss availability, pricing, part details and eligible warranty options with a specialist.</p></div></li>
      <li><span class="ue-closing-icon">${icon('truck')}</span><div><h3>Plan delivery with your shop</h3><p>We’ll help confirm freight arrangements and whether your business or mechanic shop qualifies for free shipping.</p></div></li>
    </ul>
    <div class="ue-closing-call"><span>Prefer to talk it through?</span>${call()}</div>
  </div>`;
}

export function renderCallRibbon({ title = 'Need help finding your engine or transmission?', copy = 'Speak with a parts specialist about fitment, availability and your quote.', compact = false } = {}) {
  return `<aside class="ue-call-ribbon${compact ? ' ue-call-ribbon--compact' : ''}" aria-label="Speak with a parts specialist"><div><p class="ue-call-ribbon-title">${escape(title)}</p><p>${escape(copy)}</p></div>${call()}</aside>`;
}

export function renderFloatingCall() {
  return `<a class="ue-floating-call" href="tel:${escape(SITE.tel)}" data-phone aria-label="Call Used Engines Inc. at ${escape(SITE.phone)}">${icon('phone')}<span><small>Talk to a parts specialist</small><strong>${escape(SITE.phone)}</strong></span></a>`;
}

export function renderReviewCards() {
  return `<div class="review-grid ue-branded-reviews">
    <a class="review-card" href="${escape(GOOGLE_PROFILE)}" target="_blank" rel="noopener noreferrer"><div class="ue-review-logo">${googleLogo}</div><h3>Google customer reviews</h3><p>Read customer experiences with our parts and our people on Google.</p><span class="text-link">Read Google reviews</span></a>
    <a class="review-card" href="${escape(SITE.trustpilot)}" target="_blank" rel="noopener noreferrer"><div class="ue-review-logo">${trustpilotLogo}</div><h3>Trustpilot customer reviews</h3><p>Explore independent feedback from customers on Trustpilot.</p><span class="text-link">Read Trustpilot reviews</span></a>
  </div><div class="ue-reviews-actions"><a href="#quote" class="btn primary" data-quote>Get a personalized quote</a>${call('Speak with a specialist', 'btn secondary')}</div>`;
}

export function renderFooterTrust() {
  const payments = [['visa', 'Visa'], ['mastercard', 'Mastercard'], ['discover', 'Discover'], ['amex', 'American Express'], ['paypal', 'PayPal'], ['paytomorrow', 'PayTomorrow']];
  return `<div class="wrap ue-footer-trust">
    <div class="ue-footer-col ue-footer-review-group"><h3>Customer feedback</h3><div class="ue-footer-review-logos"><a href="${escape(GOOGLE_PROFILE)}" target="_blank" rel="noopener noreferrer" aria-label="Read Used Engines Inc. reviews on Google">${googleLogo}</a><a href="${escape(SITE.trustpilot)}" target="_blank" rel="noopener noreferrer" aria-label="Read Used Engines Inc. reviews on Trustpilot">${trustpilotLogo}</a></div><div class="ue-footer-sub">${trustpilotWidget}</div></div>
    <div class="ue-footer-col ue-footer-payments"><h3>Payment options</h3><ul aria-label="Payment brands">${payments.map(([file, name]) => `<li${file === 'paytomorrow' ? ' class="is-wide"' : ''}><img src="/assets/brand/${file}.svg" alt="${name}" width="${file === 'paytomorrow' ? 132 : 72}" height="46" loading="lazy" decoding="async"></li>`).join('')}</ul><div class="ue-footer-sub ue-footer-secure"><span>Secure &amp; verified</span>${authorizeSeal}${dmcaBadge}</div></div>
    <div class="ue-footer-col ue-footer-call"><h3>Need a hand with your order?</h3>${call(SITE.phone, 'btn primary')}<p class="ue-footer-hours">${escape(SITE.hours).replace('; ', '<br>')}</p></div>
  </div>`;
}
