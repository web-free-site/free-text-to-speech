/**
 * Static HTML placed inside #root at build time for crawlers and no-JS users.
 * Vue replaces this subtree on mount (single H1 in the live app).
 */
import {
  FAQ_ITEMS,
  GUIDE_BODY_HTML,
  PAGE_H1,
  PAGE_TAGLINE,
  faqPageJsonLd,
} from '../src/content/homepage-seo-content.js';

export const FAQ_PAGE_JSON_LD = faqPageJsonLd();

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getHomepagePrerenderInnerHtml() {
  const faqDl = FAQ_ITEMS.map(
    (item) =>
      `<dt>${escapeHtml(item.question)}</dt><dd>${escapeHtml(item.answer)}</dd>`,
  ).join('\n        ');

  return `
<div id="wf-static-shell" data-wf-prerender="homepage">
  <header>
    <h1>${escapeHtml(PAGE_H1)}</h1>
    <p>${escapeHtml(PAGE_TAGLINE)}</p>
  </header>
  <main>
    <article aria-labelledby="seo-guide-heading">
      ${GUIDE_BODY_HTML}
    </article>
    <section aria-labelledby="faq-heading">
      <h2 id="faq-heading">Frequently asked questions</h2>
      <dl>
        ${faqDl}
      </dl>
    </section>
  </main>
</div>`.trim();
}