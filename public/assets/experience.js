// Add motion without changing quoting, vehicle matching or lead submission.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const root = document.documentElement;
const all = selector => [...document.querySelectorAll(selector)];

function syncVisibility() {
  root.classList.toggle('ue-page-hidden', document.hidden);
}
document.addEventListener('visibilitychange', syncVisibility);
syncVisibility();

// Native details remains the primary control; these listeners add dismissal.
const policiesMenus = all('.policies-menu');
for (const menu of policiesMenus) {
  menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    for (const sibling of document.querySelectorAll('.mega[open],.policies-menu[open]')) {
      if (sibling !== menu) sibling.open = false;
    }
  });
}
for (const mega of all('.mega')) {
  mega.addEventListener('toggle', () => {
    if (mega.open) policiesMenus.forEach(menu => { menu.open = false; });
  });
}
document.addEventListener('pointerdown', event => {
  for (const menu of policiesMenus) if (!menu.contains(event.target)) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  for (const menu of policiesMenus) {
    if (!menu.open) continue;
    const focusWasInside = menu.contains(document.activeElement);
    menu.open = false;
    if (focusWasInside) menu.querySelector('summary')?.focus();
  }
});

// Infinite review playback is opt-in enhancement. Without JS all reviews scroll.
const carousels = all('[data-review-carousel]');
const carouselControllers = [];
for (const carousel of carousels) {
  const section = carousel.closest('.google-reviews-section');
  const toggle = section?.querySelector('[data-reviews-toggle]');
  const track = carousel.querySelector('.reviews-track');
  if (!track) continue;
  const duplicate = carousel.querySelector('.reviews-group[aria-hidden="true"]');
  if (duplicate) {
    duplicate.inert = true;
    duplicate.querySelectorAll('a,button,input,select,textarea,[tabindex]').forEach(item => item.setAttribute('tabindex','-1'));
  }
  carousel.setAttribute('aria-live', 'off');
  if (!carousel.hasAttribute('tabindex')) carousel.tabIndex = 0;
  if (!carousel.hasAttribute('aria-label')) carousel.setAttribute('aria-label', 'Customer reviews. Pause to read, or scroll when motion is off.');
  let manuallyPaused = false;
  const update = () => {
    const reduced = motionPreference.matches;
    carousel.classList.toggle('is-animated', !reduced && Boolean(duplicate));
    carousel.classList.toggle('is-paused', manuallyPaused || reduced);
    if (toggle) {
      toggle.disabled = reduced || !duplicate;
      toggle.setAttribute('aria-pressed', String(manuallyPaused || reduced));
      toggle.textContent = reduced ? 'Motion off' : manuallyPaused ? 'Play reviews' : 'Pause reviews';
      toggle.setAttribute('aria-label', reduced ? 'Review animation is off to match your motion preference' : manuallyPaused ? 'Play the review carousel' : 'Pause the review carousel');
    }
  };
  toggle?.addEventListener('click', () => {
    manuallyPaused = !manuallyPaused;
    update();
  });
  carouselControllers.push(update);
  update();
}

// Never pre-hide content. Intersection starts a finite entrance animation only.
const entranceSelectors = '.section-head,.benefit,.brand,.product-card,.process-grid article,.article-card,.faq-grid details,.warranty-art,.ship-art,.model-card,.contact-card,.ue-review-tile,.review-card,.category-card,.usp-card,.google-reviews-heading';
let entranceObserver;
let activityObserver;
const seen = new WeakSet();
const entranceElements = all(entranceSelectors);
const activeElements = all('.category-card,.usp-card,.warehouse-hero,[data-review-carousel]');

function initializeMotion() {
  entranceObserver?.disconnect();
  activityObserver?.disconnect();
  root.classList.toggle('motion-enabled', !motionPreference.matches);
  for (const element of entranceElements) element.classList.remove('is-revealing');
  for (const update of carouselControllers) update();
  if (motionPreference.matches || !('IntersectionObserver' in window)) {
    activeElements.forEach(element => element.classList.add('motion-active'));
    return;
  }
  activityObserver = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('motion-active', entry.isIntersecting);
  }, {rootMargin: '80px 0px',threshold: 0});
  activeElements.forEach(element => activityObserver.observe(element));
  entranceObserver = new IntersectionObserver(entries => {
    const entering = entries.filter(entry => entry.isIntersecting);
    entering.forEach((entry,index) => {
      const element = entry.target;
      entranceObserver.unobserve(element);
      if (seen.has(element)) return;
      seen.add(element);
      element.style.setProperty('--enter-delay', `${Math.min(index % 5,4)*55}ms`);
      element.classList.add('is-revealing');
      // A bounded fallback removes the class even if an animation is interrupted.
      const finish = () => element.classList.remove('is-revealing');
      const onEnd = event => {
        if (event.target !== element || event.animationName !== 'ue-section-enter') return;
        finish();
        element.removeEventListener('animationend',onEnd);
      };
      element.addEventListener('animationend',onEnd);
      window.setTimeout(() => {
        finish();
        element.removeEventListener('animationend',onEnd);
      },1300);
    });
  }, {threshold: .08,rootMargin: '0px 0px -25px 0px'});
  entranceElements.forEach(element => { if (!seen.has(element)) entranceObserver.observe(element); });
}

// The two category panels use event-driven tilting, with no continuous JS loop.
for (const card of all('.category-card')) {
  let frame = 0;
  let position;
  const reset = () => {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    card.style.setProperty('--tilt-x','0deg');
    card.style.setProperty('--tilt-y','0deg');
  };
  card.addEventListener('pointermove',event => {
    if (!finePointer.matches || motionPreference.matches || !card.classList.contains('motion-active')) return;
    position = {x:event.clientX,y:event.clientY};
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const box = card.getBoundingClientRect();
      const x = Math.max(0,Math.min(1,(position.x-box.left)/box.width));
      const y = Math.max(0,Math.min(1,(position.y-box.top)/box.height));
      card.style.setProperty('--tilt-x',`${(y-.5)*-5}deg`);
      card.style.setProperty('--tilt-y',`${(x-.5)*6}deg`);
      card.style.setProperty('--pointer-x',`${x*100}%`);
      card.style.setProperty('--pointer-y',`${y*100}%`);
    });
  },{passive:true});
  card.addEventListener('pointerleave',reset);
  card.addEventListener('pointercancel',reset);
  motionPreference.addEventListener('change',reset);
}
motionPreference.addEventListener('change',initializeMotion);
initializeMotion();
