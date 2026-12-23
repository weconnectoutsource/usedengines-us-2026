// The benefits banner has no links, so customers stay on their current page.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
for (const ticker of document.querySelectorAll('[data-benefit-ticker]')) {
  const toggle = ticker.querySelector('[data-ticker-toggle]');
  let manuallyPaused = false;
  const update = () => {
    const moving = !reducedMotion.matches;
    ticker.classList.toggle('is-running', moving);
    ticker.classList.toggle('is-paused', manuallyPaused || !moving);
    if (toggle) {
      toggle.hidden = !moving;
      toggle.setAttribute('aria-pressed', String(manuallyPaused));
      toggle.setAttribute('aria-label', manuallyPaused ? 'Play the benefits banner' : 'Pause the benefits banner');
      toggle.title = manuallyPaused ? 'Play benefits' : 'Pause benefits';
    }
  };
  toggle?.addEventListener('click', () => {
    manuallyPaused = !manuallyPaused;
    update();
  });
  reducedMotion.addEventListener('change', update);
  update();
}

// Hero sizing uses the actual masthead height, never a changing scroll offset.
const mastheadParts = [...document.querySelectorAll('.preview-note,.topline,.header')];
let lastMastheadHeight = -1;
function measureMasthead() {
  const height = Math.ceil(mastheadParts.reduce((sum, element) => sum + element.getBoundingClientRect().height, 0));
  if (height === lastMastheadHeight) return;
  lastMastheadHeight = height;
  document.documentElement.style.setProperty('--ue-masthead-height', `${height}px`);
}
measureMasthead();
if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(measureMasthead);
  for (const element of mastheadParts) observer.observe(element);
} else {
  window.addEventListener('resize', measureMasthead, { passive: true });
}

// Keep the floating call action clear of forms and the footer; their own call CTAs remain available.
const floatingCall = document.querySelector('.ue-floating-call');
if (floatingCall && 'IntersectionObserver' in window) {
  const visibleForms = new Set();
  const formObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visibleForms.add(entry.target);
      else visibleForms.delete(entry.target);
    }
    floatingCall.hidden = visibleForms.size > 0;
  }, { threshold: 0 });
  for (const panel of document.querySelectorAll('.quote-panel, footer')) formObserver.observe(panel);
}
