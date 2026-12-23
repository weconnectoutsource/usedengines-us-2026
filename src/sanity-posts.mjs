// Blog posts from Sanity (https://www.sanity.io).
//
// Editors write and publish posts in the Sanity Studio (see /studio). This module
// pulls the published posts over the GROQ HTTP API with plain fetch (no SDK) and
// maps each one into the same shape as src/blog-posts.json, so render.mjs can
// treat Sanity posts and the legacy JSON posts the same way.
//
// When SANITY_PROJECT_ID is unset, nothing is fetched and the site serves the
// JSON posts only.
import crypto from 'node:crypto';

const API_VERSION = '2025-02-19';
const FETCH_TIMEOUT_MS = 10000;
const SLUG = /^[a-z0-9][a-z0-9-]{0,150}$/i;

export const sanityConfig = () => ({
  projectId: (process.env.SANITY_PROJECT_ID || '').trim(),
  dataset: (process.env.SANITY_DATASET || 'production').trim(),
  token: (process.env.SANITY_READ_TOKEN || '').trim(),
  intervalMs: Math.max(15, Number(process.env.SANITY_SYNC_SECONDS) || 60) * 1000,
  webhookSecret: (process.env.SANITY_WEBHOOK_SECRET || '').trim()
});

export const sanityEnabled = () => Boolean(sanityConfig().projectId);

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// Only published posts whose publish date has passed appear on the site.
export const POSTS_QUERY = `*[_type == "post" && defined(slug.current) && publishedAt <= now()] | order(publishedAt desc){
  "slug": slug.current,
  title,
  excerpt,
  publishedAt,
  _updatedAt,
  "image": mainImage.asset->url,
  "imageAlt": mainImage.alt,
  seo,
  body[]{
    ...,
    _type == "image" => { ..., "url": asset->url }
  }
}`;

// ---------- Portable Text → HTML ----------

const imageUrl = (url, width) => {
  if (!url) return '';
  const u = new URL(url);
  u.searchParams.set('w', String(width));
  u.searchParams.set('auto', 'format');
  u.searchParams.set('fit', 'max');
  return u.toString();
};

const safeHref = href => {
  const value = String(href || '').trim();
  if (/^(https?:|mailto:|tel:)/i.test(value) || value.startsWith('/') || value.startsWith('#')) return value;
  return '';
};

function renderSpans(block) {
  const defs = new Map((block.markDefs || []).map(d => [d._key, d]));
  return (block.children || []).map(span => {
    if (span._type !== 'span') return '';
    let html = esc(span.text || '').replace(/\n/g, '<br>');
    for (const mark of span.marks || []) {
      if (mark === 'strong') html = `<strong>${html}</strong>`;
      else if (mark === 'em') html = `<em>${html}</em>`;
      else if (mark === 'underline') html = `<u>${html}</u>`;
      else if (mark === 'code') html = `<code>${html}</code>`;
      else {
        const def = defs.get(mark);
        if (def?._type === 'link') {
          const href = safeHref(def.href);
          if (!href) continue;
          const external = /^https?:/i.test(href) && !/^https?:\/\/(www\.)?usedengines\.us(\/|$)/i.test(href);
          const newTab = def.openInNewTab || external;
          html = `<a href="${esc(href)}"${newTab ? ' target="_blank" rel="noopener noreferrer"' : ''}>${html}</a>`;
        }
      }
    }
    return html;
  }).join('');
}

const BLOCK_TAGS = {normal: 'p', h2: 'h2', h3: 'h3', h4: 'h4', blockquote: 'blockquote'};

export function portableTextToHtml(blocks = []) {
  let html = '';
  const openLists = []; // stack of 'ul' | 'ol'
  const closeListsTo = level => { while (openLists.length > level) html += `</li></${openLists.pop()}>`; };

  for (const block of Array.isArray(blocks) ? blocks : []) {
    if (block?._type === 'block' && block.listItem) {
      const level = Math.max(1, block.level || 1);
      const tag = block.listItem === 'number' ? 'ol' : 'ul';
      if (openLists.length > level) closeListsTo(level);
      if (openLists.length === level && openLists[level - 1] !== tag) closeListsTo(level - 1);
      if (openLists.length === level) html += '</li><li>';
      while (openLists.length < level) { html += `<${tag}><li>`; openLists.push(tag); }
      html += renderSpans(block);
      continue;
    }
    closeListsTo(0);
    if (block?._type === 'block') {
      const inner = renderSpans(block);
      if (!inner.trim()) continue;
      const tag = BLOCK_TAGS[block.style] || 'p';
      html += `<${tag}>${inner}</${tag}>`;
    } else if (block?._type === 'image' && block.url) {
      const img = `<img src="${esc(imageUrl(block.url, 1200))}" alt="${esc(block.alt || '')}" loading="lazy" decoding="async">`;
      html += block.caption ? `<figure>${img}<figcaption>${esc(block.caption)}</figcaption></figure>` : img;
    }
  }
  closeListsTo(0);
  return html;
}

// ---------- Fetch + map ----------

export function mapSanityPost(doc) {
  if (!doc || !SLUG.test(doc.slug || '') || !doc.title) return null;
  const excerpt = String(doc.excerpt || '').trim();
  const description = String(doc.seo?.description || excerpt).trim();
  return {
    slug: doc.slug,
    title: doc.title,
    excerpt,
    description,
    ...(doc.seo?.title ? {metaTitle: doc.seo.title} : {}),
    ...(doc.seo?.description ? {metaDescription: doc.seo.description} : {}),
    image: doc.image ? imageUrl(doc.image, 1600) : '',
    imageAlt: doc.imageAlt || '',
    html: portableTextToHtml(doc.body),
    publishedAt: doc.publishedAt || '',
    updatedAt: doc._updatedAt || '',
    noindex: Boolean(doc.seo?.noIndex),
    source: 'sanity'
  };
}

export async function fetchSanityPosts({fresh = false} = {}) {
  const {projectId, dataset, token} = sanityConfig();
  if (!projectId) return [];
  // Polling reads the cached CDN. Webhook refreshes (fresh) and token reads use the live API,
  // so a just-published post is not missed while the CDN catches up.
  const host = token || fresh ? 'api.sanity.io' : 'apicdn.sanity.io';
  const url = new URL(`https://${projectId}.${host}/v${API_VERSION}/data/query/${encodeURIComponent(dataset)}`);
  url.searchParams.set('query', POSTS_QUERY);
  url.searchParams.set('perspective', 'published');
  const res = await fetch(url, {
    headers: token ? {Authorization: `Bearer ${token}`} : {},
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)
  });
  if (!res.ok) throw Error(`Sanity query returned ${res.status}`);
  const {result} = await res.json();
  if (!Array.isArray(result)) throw Error('Sanity query returned no result array');
  return result.map(mapSanityPost).filter(Boolean);
}

// ---------- Sync loop ----------

let lastSignature = '';

/**
 * Fetches posts and passes them to `apply` when they changed.
 * Errors are logged and the last good set stays live; a request never waits on Sanity.
 */
export async function syncSanityPosts(apply, {fresh = false} = {}) {
  if (!sanityEnabled()) return false;
  try {
    const posts = await fetchSanityPosts({fresh});
    const signature = crypto.createHash('sha1').update(JSON.stringify(posts)).digest('hex');
    if (signature === lastSignature) return false;
    lastSignature = signature;
    apply(posts);
    console.log(`Sanity blog sync: ${posts.length} published post(s)`);
    return true;
  } catch (err) {
    console.error('Sanity blog sync failed; keeping the current posts.', err.message);
    return false;
  }
}

export function startSanitySync(apply) {
  if (!sanityEnabled()) return null;
  let busy = false;
  const tick = async () => {
    if (busy) return;
    busy = true;
    try { await syncSanityPosts(apply); } finally { busy = false; }
  };
  return setInterval(tick, sanityConfig().intervalMs).unref();
}

// ---------- Webhook signature ----------

/**
 * Verifies the `sanity-webhook-signature` header ("t=<ms>,v1=<base64url HMAC-SHA256>")
 * that Sanity sends when a webhook has a secret.
 */
export function verifySanitySignature(rawBody, header, secret, toleranceMs = 5 * 60 * 1000) {
  if (!secret || typeof header !== 'string') return false;
  const parts = Object.fromEntries(header.split(',').map(p => p.trim().split('=')));
  const t = Number(parts.t);
  if (!t || !parts.v1 || Math.abs(Date.now() - t) > toleranceMs) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${t}.${rawBody}`).digest('base64url');
  const a = Buffer.from(expected), b = Buffer.from(parts.v1);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
