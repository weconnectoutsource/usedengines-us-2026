// Render current-page navigation state on the server, before any client script runs.
const aliases = new Map([
  ['/about', '/aboutus'],
  ['/about-us', '/aboutus'],
  ['/contact-us', '/contact'],
  ['/privacy-policy', '/policies'],
  ['/policies.php', '/policies'],
  ['/warranty-policy', '/warranty'],
  ['/index.php', '/'],
  ['/used-ford-transmissions-for-sale', '/used-ford-transmissions'],
  ['/used-chevy-transmissions-for-sale', '/used-chevy-transmissions'],
  ['/used-dodge-transmissions-for-sale', '/used-dodge-transmissions'],
  ['/used-nissan-altima-cvt-transmission-for-sale', '/used-nissan-altima-cvt-transmission'],
  ['/used-5-7-hemi-engine-for-sale', '/used-5-7-hemi-engine']
]);
const policyPaths = new Set([
  '/warranty', '/shipping-policy', '/returns-and-refunds',
  '/policies', '/terms-conditions'
]);
const stateClasses = new Set(['is-current-page', 'is-current-section', 'nav-current-section']);
const openingTag = /<(?:a|summary|details)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi;

function pathname(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return null;
  const clean = value.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
  return aliases.get(clean) || clean;
}

function classNames(tag) {
  const match = tag.match(/\sclass\s*=\s*(["'])(.*?)\1/i);
  return match ? match[2].split(/\s+/).filter(Boolean) : [];
}

function addClass(tag, name) {
  const names = classNames(tag);
  if (names.includes(name)) return tag;
  const match = tag.match(/\sclass\s*=\s*(["'])(.*?)\1/i);
  return match
    ? tag.replace(match[0], ` class=${match[1]}${[...names, name].join(' ')}${match[1]}`)
    : tag.replace(/>$/, ` class="${name}">`);
}

function clearState(tag) {
  const match = tag.match(/\sclass\s*=\s*(["'])(.*?)\1/i);
  if (match) {
    const names = classNames(tag).filter(name => !stateClasses.has(name));
    tag = tag.replace(match[0], names.length ? ` class=${match[1]}${names.join(' ')}${match[1]}` : '');
  }
  return tag.replace(/\saria-current\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
}

function markLink(tag, state) {
  return addClass(tag, state === 'page' ? 'is-current-page' : 'is-current-section')
    .replace(/>$/, ` aria-current="${state}">`);
}

function linkPath(tag) {
  const match = tag.match(/\shref\s*=\s*(["'])(.*?)\1/i);
  return match ? pathname(match[2]) : null;
}

/**
 * Decorate the controlled, server-rendered #mainnav HTML without changing URLs.
 * Exact destination links use aria-current="page". A containing dropdown or a
 * product-category link uses aria-current="location" when it represents a section.
 */
export function markCurrentNavigation(navHtml, currentPath) {
  const current = pathname(currentPath);
  if (!current || typeof navHtml !== 'string') return navHtml;
  return navHtml.replace(
    /(<nav\b[^>]*\bid\s*=\s*["']mainnav["'][^>]*>)([\s\S]*?)(<\/nav>)/i,
    (_, start, body, end) => {
      let exactMatch = false;
      let currentGroup = false;
      body = body.replace(openingTag, clearState);
      body = body.replace(/<a\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi, tag => {
        if (linkPath(tag) !== current) return tag;
        exactMatch = true;
        return markLink(tag, 'page');
      });
      body = body.replace(/(<details\b[^>]*>)([\s\S]*?)(<\/details>)/gi, (whole, tag, content, close) => {
        const classes = classNames(tag);
        const containsCurrent = /<a\b[^>]*aria-current="page"/.test(content);
        const isPolicySection = classes.includes('policies-menu') && policyPaths.has(current);
        if (!(containsCurrent || isPolicySection)) return whole;
        currentGroup = true;
        const summary = content.replace(/<summary\b[^>]*>/i,
          value => addClass(value, 'is-current-section').replace(/>$/, ' aria-current="location">'));
        return addClass(tag, 'nav-current-section') + summary + close;
      });
      // Model-specific landing pages have no individual link in the header.
      // Keep their engine/transmission category identifiable without also
      // highlighting it on brand pages already represented in Shop by brand.
      if (!exactMatch && !currentGroup) {
        const category = /^\/used-.+-transmissions?$/.test(current) ? '/used-transmissions'
          : /^\/used-.+-engines?$/.test(current) ? '/used-engines' : null;
        if (category) body = body.replace(/<a\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi,
          tag => linkPath(tag) === category ? markLink(tag, 'location') : tag);
      }
      return start + body + end;
    }
  );
}
