import { GOOGLE_PROFILE } from './google-reviews.mjs';

// Published snapshots, checked 28 November 2026. These are not a live API feed.
// Google score: the company's own quote page; current Google count unverified.
// Keep the platform totals separate from the individual review cards below.
export const REVIEW_RATINGS = Object.freeze({
  trustpilot: Object.freeze({
    score: 4.6,
    count: 548,
    checkedAt: '2026-11-28',
    source: 'https://www.trustpilot.com/review/usedengines.us',
    profile: 'https://www.trustpilot.com/review/usedengines.us'
  }),
  google: Object.freeze({
    score: 4.5,
    count: null,
    checkedAt: '2026-11-28',
    source: 'https://www.usedengines-transmissions.com/get-a-quote',
    profile: GOOGLE_PROFILE
  })
});

export function renderReviewRatings() {
  const { trustpilot, google } = REVIEW_RATINGS;
  return `<div class="ue-platform-ratings" role="group" aria-label="Customer ratings on Trustpilot and Google">
    <div class="ue-platform-rating ue-platform-rating--trustpilot" role="img" aria-label="Trustpilot: ${trustpilot.score} out of 5." title="Trustpilot rating snapshot checked November 28, 2026">
      <img class="ue-platform-logo ue-platform-logo--trustpilot" src="/assets/trustpilot-logo.svg" alt="Trustpilot" width="140" height="34" decoding="async">
      <span class="ue-platform-rating-score">${trustpilot.score.toFixed(1)}<span>/5</span></span>
    </div>
    <div class="ue-platform-rating ue-platform-rating--google" role="img" aria-label="Google: ${google.score} out of 5, as published on our company quote page." title="Google rating published on our company quote page; checked November 28, 2026">
      <img class="ue-platform-logo ue-platform-logo--google" src="/assets/google-logo.png" alt="Google" width="272" height="92" decoding="async">
      <span class="ue-platform-rating-score">${google.score.toFixed(1)}<span>/5</span></span>
    </div>
  </div>`;
}

export function renderReviewCaption() {
  return '<div class="ue-mini-caption ue-review-footer"><span>Selected Trustpilot review summaries &middot; Nov 25, 2026</span></div>';
}
