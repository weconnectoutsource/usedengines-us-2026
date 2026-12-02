// Selected summaries from the Google-labelled customer feedback published at
// https://usedengines.us/ (checked 27 November 2026). These are not a live feed.
// Individual scores are preserved; no aggregate Google score is claimed.
export const GOOGLE_PROFILE = 'https://maps.google.com/?cid=4357456999953920026';
export const GOOGLE_REVIEWS = [
  { name: 'Blake Bordelon', rating: 5, summary: 'Reported that his engine arrived in good condition.' },
  { name: 'Brandon Anguilu', rating: 5, summary: 'Appreciated regular updates from the customer service team and an on-time engine delivery.' },
  { name: 'Don Jean', rating: 4, summary: 'Said Sarah explained the transmission purchase process clearly and provided helpful assistance.' },
  { name: 'Chris Q', rating: 5, summary: 'Praised Erica’s patience and detailed guidance while choosing an engine for his vehicle.' },
  { name: 'Brian Brookes', rating: 5, summary: 'Described Erica’s service as professional and helpful at each step.' },
  { name: 'Shelton Simmons', rating: 5, summary: 'Appreciated Elena’s follow-up throughout his order and the delivery company’s professionalism.' }
];
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const googleMark = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.8 3-4.3 3-7.4z"/><path fill="#34A853" d="M12 22c2.7 0 5-1 6.6-2.4l-3.2-2.5a6.2 6.2 0 0 1-9.2-3.2H2.9v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.2 13.9a6 6 0 0 1 0-3.8V7.5H2.9a10 10 0 0 0 0 9l3.3-2.6z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A9.7 9.7 0 0 0 12 2a10 10 0 0 0-9.1 5.5l3.3 2.6A6 6 0 0 1 12 6z"/></svg>';
const card = review => `<article class="google-review-card">
  <div class="review-card-top"><span class="review-avatar" aria-hidden="true">${escape(review.name.split(' ').map(w => w[0]).slice(0,2).join(''))}</span><div class="review-person"><strong>${escape(review.name)}</strong><small>Google review</small></div><span class="review-google-badge">${googleMark}</span></div>
  <div class="review-stars" role="img" aria-label="${review.rating} out of 5 stars"><span aria-hidden="true">${'★'.repeat(review.rating)}<span class="empty-stars">${'☆'.repeat(5-review.rating)}</span></span><span aria-hidden="true" class="review-rating-number">${review.rating}/5</span></div>
  <p class="review-excerpt">${escape(review.summary)}</p>
  <a class="review-original" href="${GOOGLE_PROFILE}" target="_blank" rel="noopener noreferrer">View Google profile</a>
</article>`;
export function renderGoogleReviews() {
  const cards = GOOGLE_REVIEWS.map(card).join('');
  return `<section class="google-reviews-section" aria-labelledby="google-reviews-title">
  <div class="wrap google-reviews-heading"><div><div class="google-brand">${googleMark}<span>GOOGLE CUSTOMER REVIEWS</span></div><h2 id="google-reviews-title">Real stories. More confidence.</h2><p>Customer experiences with our parts and our people.</p></div><div class="review-controls"><a href="${GOOGLE_PROFILE}" target="_blank" rel="noopener noreferrer">Read reviews on Google</a><button type="button" data-reviews-toggle aria-pressed="false" aria-controls="google-review-carousel">Pause reviews</button></div></div>
  <div class="reviews-marquee" id="google-review-carousel" data-review-carousel tabindex="0" aria-label="Selected Google review summaries. Pause to read, or scroll through the cards."><div class="reviews-track"><div class="reviews-group">${cards}</div><div class="reviews-group" aria-hidden="true" inert>${cards}</div></div></div>
  <div class="wrap"><p class="review-source-note">Selected Google review summaries from our published customer feedback. Read the full reviews on Google.</p></div>
  </section>`;
}
