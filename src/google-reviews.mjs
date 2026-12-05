import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// Same public feed used by /var/www/html/usedengines-us/google-review.php.
// The GET returns the stored Google reviews (newest first). No bearer token is required.
export const GOOGLE_PROFILE = 'https://maps.google.com/?cid=4357456999953920026';
export const GOOGLE_REVIEWS_URL = process.env.GOOGLE_REVIEWS_URL || 'https://clientapi.usedengines-transmissions.com/api/google-review';
const TTL = 6 * 60 * 60 * 1000;
const cacheFile = path.join(path.dirname(fileURLToPath(import.meta.url)), '../private-data/google-reviews.json');
const fallback = [
  {author:'Blake Bordelon', rating:5, date:'', text:'Reported that his engine arrived in good condition.'},
  {author:'Brandon Anguilu', rating:5, date:'', text:'Appreciated regular updates from the customer service team and an on-time engine delivery.'},
  {author:'Don Jean', rating:4, date:'', text:'Said Sarah explained the transmission purchase process clearly and provided helpful assistance.'},
  {author:'Chris Q', rating:5, date:'', text:'Praised Erica’s patience and detailed guidance while choosing an engine for his vehicle.'},
  {author:'Brian Brookes', rating:5, date:'', text:'Described Erica’s service as professional and helpful at each step.'},
  {author:'Shelton Simmons', rating:5, date:'', text:'Appreciated Elena’s follow-up throughout his order and the delivery company’s professionalism.'}
];
let cache = {reviews:null, fetchedAt:0, live:false};
let inflight = null;

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const googleMark = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.8 3-4.3 3-7.4z"/><path fill="#34A853" d="M12 22c2.7 0 5-1 6.6-2.4l-3.2-2.5a6.2 6.2 0 0 1-9.2-3.2H2.9v2.6A10 10 0 0 0 12 22z"/><path fill="#FBBC05" d="M6.2 13.9a6 6 0 0 1 0-3.8V7.5H2.9a10 10 0 0 0 0 9l3.3-2.6z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A9.7 9.7 0 0 0 12 2a10 10 0 0 0-9.1 5.5l3.3 2.6A6 6 0 0 1 12 6z"/></svg>';

function normalize(list){
  if(!Array.isArray(list)) return [];
  return list.flatMap(review => {
    const author = String(review?.author || '').trim().slice(0, 120);
    const text = String(review?.text || '').trim().slice(0, 4000);
    if(!author && !text) return [];
    const rating = Math.max(0, Math.min(5, Math.round(Number(review?.rating) || 0)));
    return [{author: author || 'Google reviewer', date: String(review?.date || '').trim().slice(0, 80), rating, text}];
  });
}
function initials(name){
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'G';
}
export function currentGoogleReviews(){
  return cache.reviews?.length ? cache.reviews : fallback;
}
async function readDisk(){
  try{
    const saved = JSON.parse(await fs.readFile(cacheFile, 'utf8'));
    const reviews = normalize(saved.reviews);
    if(reviews.length) cache = {reviews, fetchedAt: Number(saved.fetchedAt) || 0, live: true};
  }catch{}
}
export async function loadGoogleReviews({force = false} = {}){
  if(!force && cache.live && cache.reviews?.length && Date.now() - cache.fetchedAt < TTL) return cache.reviews;
  if(inflight) return inflight;
  inflight = (async () => {
    try{
      const res = await fetch(GOOGLE_REVIEWS_URL, {headers:{accept:'application/json'}, signal:AbortSignal.timeout(8000)});
      if(!res.ok) throw Error('Google reviews returned ' + res.status);
      const body = await res.json();
      const reviews = normalize(body?.data);
      if(!reviews.length) throw Error('Google reviews response was empty');
      cache = {reviews, fetchedAt: Date.now(), live: true};
      try{
        await fs.mkdir(path.dirname(cacheFile), {recursive: true});
        await fs.writeFile(cacheFile, JSON.stringify({reviews, fetchedAt: cache.fetchedAt}), {mode: 0o600});
      }catch(err){console.error('Google review cache was not saved', err.message)}
      return reviews;
    }catch(err){
      if(!cache.reviews) await readDisk();
      console.error('Google reviews unavailable', err.message);
      return currentGoogleReviews();
    }finally{
      inflight = null;
    }
  })();
  return inflight;
}

function stars(rating){
  const score = Math.max(0, Math.min(5, rating));
  return `<span class="review-stars" role="img" aria-label="${score} out of 5 stars"><span aria-hidden="true">${'★'.repeat(score)}<span class="empty-stars">${'☆'.repeat(5 - score)}</span></span><span aria-hidden="true" class="review-rating-number">${score}/5</span></span>`;
}
const card = review => `<article class="google-review-card">
  <div class="review-card-top"><span class="review-avatar" aria-hidden="true">${escape(initials(review.author))}</span><div class="review-person"><strong>${escape(review.author)}</strong><small>${escape(review.date || 'Google review')}</small></div><span class="review-google-badge">${googleMark}</span></div>
  ${stars(review.rating)}
  <p class="review-excerpt">${escape(review.text)}</p>
  <a class="review-original" href="${GOOGLE_PROFILE}" target="_blank" rel="noopener noreferrer">View on Google</a>
</article>`;

export function renderGoogleReviews({allHref = '/reviews'} = {}){
  const reviews = currentGoogleReviews().slice(0, 12);
  const cards = reviews.map(card).join('');
  const seconds = Math.max(70, reviews.length * 8);
  return `<section class="google-reviews-section" aria-labelledby="google-reviews-title">
  <div class="wrap google-reviews-heading"><div><div class="google-brand">${googleMark}<span>GOOGLE CUSTOMER REVIEWS</span></div><h2 id="google-reviews-title">Real stories. More confidence.</h2><p>Latest reviews from our Google review feed.</p></div><div class="review-controls"><a href="${allHref}">Read all Google reviews</a><button type="button" data-reviews-toggle aria-pressed="false" aria-controls="google-review-carousel">Pause reviews</button></div></div>
  <div class="reviews-marquee" id="google-review-carousel" data-review-carousel tabindex="0" style="--reviews-duration:${seconds}s" aria-label="Latest Google reviews. Pause to read, or scroll through the cards."><div class="reviews-track"><div class="reviews-group">${cards}</div><div class="reviews-group" aria-hidden="true" inert>${cards}</div></div></div>
  <div class="wrap"><p class="review-source-note">Showing the latest reviews from the Used Engines Google review feed. <a href="${allHref}">Read every review</a>.</p></div>
  </section>`;
}

export function renderAllGoogleReviews(){
  const reviews = currentGoogleReviews();
  const tiles = reviews.map(review => {
    const score = Math.max(0, Math.min(5, review.rating));
    const marks = Array.from({length: 5}, (_, index) => `<i aria-hidden="true"${index < score ? '' : ' class="is-empty"'}>&#9733;</i>`).join('');
    return `<article class="ue-review-tile"><div class="ue-review-tile-top"><span class="ue-review-stars" role="img" aria-label="${score} out of 5 stars">${marks}</span><span class="ue-review-topic">Google</span></div><p>${escape(review.text)}</p><div class="ue-review-person"><span class="ue-review-avatar" aria-hidden="true">${escape(initials(review.author))}</span><div><strong>${escape(review.author)}</strong><small>${escape([review.date, 'Google'].filter(Boolean).join(' · '))}</small></div></div></article>`;
  }).join('');
  return `<section class="section" id="all-google-reviews"><div class="wrap"><div class="section-head"><div><p class="eyebrow">GOOGLE REVIEWS</p><h2>What customers are saying.</h2></div><p>${reviews.length} Google reviews loaded from our review feed, newest first.</p></div><div class="ue-review-tiles">${tiles}</div><div class="ue-review-disclosure"><a class="text-link" href="${GOOGLE_PROFILE}" target="_blank" rel="noopener noreferrer">Read these reviews on Google</a><small>Reviews are shown as returned by the Google review feed.</small></div></div></section>`;
}
