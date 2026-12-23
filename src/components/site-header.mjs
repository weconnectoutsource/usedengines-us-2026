// Site header component.
// One data-driven renderer for the desktop bar, the mobile drawer and every dropdown,
// so the navigation is defined once and styled by public/assets/header.css (spacing tokens).
//
// Kept hooks (used by site.js, experience.js, conversion.js and navigation-state.mjs):
//   header.header · #mainnav · .menu-toggle · details.mega · details.policies-menu · .scroll-line

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const chevron = '<svg class="site-nav__chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>';
const menuIcon = '<svg class="site-header__toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path class="site-header__toggle-open" d="M4 7h16M4 12h16M4 17h16"/><path class="site-header__toggle-close" d="M6 6l12 12M18 6 6 18"/></svg>';

/** A plain top-level link. */
export const renderNavLink = ({ label, href }) =>
  `<a class="site-nav__link" href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;

/**
 * A disclosure menu (native <details>, keyboard operable without JS).
 * variant "mega" lays groups out side by side with multi-column links; "list" is a single column.
 * `hook` keeps the legacy class the existing scripts look for (mega / policies-menu).
 */
export const renderNavMenu = ({ label, variant = 'list', hook = '', groups = [] }) => {
  const body = groups.map(group => `<div class="site-nav__group">${group.title ? `<p class="site-nav__group-title">${escapeHtml(group.title)}</p>` : ''}<div class="site-nav__group-links">${group.links.map(link => `<a class="site-nav__menu-link" href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`).join('')}</div></div>`).join('');
  return `<details class="site-nav__menu site-nav__menu--${variant}${hook ? ` ${hook}` : ''}"><summary class="site-nav__link site-nav__summary">${escapeHtml(label)}${chevron}</summary><div class="site-nav__panel">${body}</div></details>`;
};

export const renderNavItem = item => (item.groups ? renderNavMenu(item) : renderNavLink(item));

/**
 * @param {object} options
 * @param {string} options.logoHtml  Logo link markup.
 * @param {Array}  options.items     Nav items: { label, href } or { label, variant, hook, groups: [{ title, links: [{ label, href }] }] }.
 * @param {string} options.actionsHtml  Right-hand actions (phone, primary CTA).
 * @param {string} [options.beforeHtml] Anything rendered above the header (e.g. the benefit ticker).
 */
export function renderSiteHeader({ logoHtml, items, actionsHtml, beforeHtml = '' }) {
  return `${beforeHtml}
<header class="header site-header"><div class="wrap site-header__inner">
<div class="site-header__brand">${logoHtml}</div>
<nav id="mainnav" class="site-nav" aria-label="Main navigation">${items.map(renderNavItem).join('')}</nav>
<div class="site-header__actions">${actionsHtml}</div>
<button class="menu-toggle site-header__toggle" type="button" aria-expanded="false" aria-controls="mainnav" aria-label="Open menu">${menuIcon}</button>
</div><div class="scroll-line"></div></header>`;
}
