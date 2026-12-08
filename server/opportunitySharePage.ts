import { getLocalizedText } from '../src/utils/cmsHelpers';
import type { Language, Opportunity } from '../src/types/foundation';
import { getPublicSiteUrl } from './siteUrl';

const DEFAULT_SHARE_IMAGE = '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg';

const COPY = {
  en: {
    brand: 'Youth Ever Taskforce Foundation',
    deadline: 'Application deadline',
    location: 'Location',
    organization: 'Organization',
    requirements: 'Key requirements',
    cta: 'View this opportunity and apply',
    category: 'Opportunity',
  },
  rw: {
    brand: 'Youth Ever Taskforce Foundation',
    deadline: 'Itariki ntarengwa',
    location: 'Aho biherereye',
    organization: 'Ikigo gitanga amahirwe',
    requirements: "Ibisabwa by'ingenzi",
    cta: 'Reba aya mahirwe unasabe',
    category: "Amahirwe y'akazi",
  },
} as const;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

function absoluteImageUrl(imageUrl: string, siteOrigin: string): string {
  const fallbackImage = `${siteOrigin}${DEFAULT_SHARE_IMAGE}`;
  try {
    const url = new URL(imageUrl || DEFAULT_SHARE_IMAGE, siteOrigin);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : fallbackImage;
  } catch {
    return fallbackImage;
  }
}

function metaDescription(summary: string, description: string): string {
  const text = (summary || description).replace(/\s+/g, ' ').trim();
  const characters = Array.from(text);
  return characters.length > 300 ? `${characters.slice(0, 297).join('')}...` : text;
}

export function renderOpportunitySharePage(
  opportunity: Opportunity,
  language: Language = 'en'
): string {
  const copy = COPY[language];
  const title = getLocalizedText(opportunity.title, language);
  const summary = getLocalizedText(opportunity.summary, language);
  const description = getLocalizedText(opportunity.description, language);
  const metaCopy = metaDescription(summary, description);
  const requirements = opportunity.requirements?.[language]?.length
    ? opportunity.requirements[language]
    : opportunity.requirements?.en || [];
  const siteOrigin = getPublicSiteUrl();
  const imageUrl = absoluteImageUrl(opportunity.imageUrl || '', siteOrigin);
  const opportunityUrl = `${siteOrigin}/opportunities/${encodeURIComponent(opportunity.slug)}`;
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(metaCopy);
  const safeImageUrl = escapeHtml(imageUrl);
  const safeOpportunityUrl = escapeHtml(opportunityUrl);
  const safeOrganization = escapeHtml(opportunity.organization);
  const safeLocation = escapeHtml(opportunity.location);
  const safeDeadline = escapeHtml(opportunity.deadline);
  const safeSummary = escapeHtml(summary);
  const safeBody = escapeHtml(description).replace(/\r?\n/g, '<br>');
  const locale = language === 'rw' ? 'rw_RW' : 'en_RW';
  const requirementsMarkup = requirements
    .filter((item) => item.trim().length > 0)
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');
  const structuredData = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description: metaCopy,
    image: [imageUrl],
    url: opportunityUrl,
    isPartOf: {
      '@type': 'WebSite',
      name: copy.brand,
      url: siteOrigin,
    },
    about: {
      '@type': 'Organization',
      name: opportunity.organization,
    },
  }).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="${language}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${safeTitle} | ${copy.brand}</title>
    <meta name="description" content="${safeDescription}">
    <link rel="canonical" href="${safeOpportunityUrl}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${copy.brand}">
    <meta property="og:locale" content="${locale}">
    <meta property="og:url" content="${safeOpportunityUrl}">
    <meta property="og:title" content="${safeTitle}">
    <meta property="og:description" content="${safeDescription}">
    <meta property="og:image" content="${safeImageUrl}">
    <meta property="og:image:alt" content="${safeTitle}">
    <meta property="og:image:secure_url" content="${safeImageUrl}">
    <script type="application/ld+json">${structuredData}</script>
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${safeTitle}">
    <meta name="twitter:description" content="${safeDescription}">
    <meta name="twitter:image" content="${safeImageUrl}">
    <meta name="twitter:image:alt" content="${safeTitle}">
    <style>
      body{margin:0;background:#f6f8f5;color:#0b100d;font:16px/1.7 "Open Sans",Arial,sans-serif}
      main{max-width:860px;margin:0 auto;padding:32px 20px 64px}
      article{overflow:hidden;border:1px solid #dde7e0;border-radius:20px;background:#fff}
      .hero{display:block;width:100%;max-height:420px;object-fit:cover;background:#e3efe7}
      .content{padding:clamp(24px,6vw,52px)}
      .brand{color:#174b3a;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
      h1{margin:10px 0 16px;font:800 clamp(28px,5vw,44px)/1.15 Nunito,Arial,sans-serif}
      .summary{color:#4b5a52;font-size:18px}
      .facts{display:grid;gap:12px;margin:24px 0;padding:18px;border:1px solid #dde7e0;border-radius:14px;background:#f7fbf8}
      .fact span{display:block;color:#4b5a52;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
      .fact strong{display:block;margin-top:2px;font-size:14px;color:#0b100d}
      .body p{margin:0 0 18px}
      .body h2{margin:30px 0 12px;font:800 20px/1.3 Nunito,Arial,sans-serif}
      .body ul{margin:0 0 20px;padding-left:22px}
      .body li{margin:0 0 8px;color:#374151}
      .cta{display:inline-flex;align-items:center;margin-top:24px;padding:12px 20px;border-radius:12px;background:#174b3a;color:#fff;text-decoration:none;font-weight:700}
      .cta:hover{background:#0e3628}
      a{color:#174b3a}
    </style>
  </head>
  <body>
    <main>
      <article>
        <img class="hero" src="${safeImageUrl}" alt="${safeTitle}">
        <div class="content">
          <div class="brand">${copy.brand} · ${copy.category}</div>
          <h1>${safeTitle}</h1>
          <p class="summary">${safeSummary}</p>
          <div class="facts">
            <div class="fact">
              <span>${copy.organization}</span>
              <strong>${safeOrganization}</strong>
            </div>
            <div class="fact">
              <span>${copy.location}</span>
              <strong>${safeLocation}</strong>
            </div>
            <div class="fact">
              <span>${copy.deadline}</span>
              <strong>${safeDeadline}</strong>
            </div>
          </div>
          <div class="body">
            <p>${safeBody}</p>
            ${
              requirementsMarkup
                ? `<h2>${copy.requirements}</h2><ul>${requirementsMarkup}</ul>`
                : ''
            }
          </div>
          <a class="cta" href="${safeOpportunityUrl}">${copy.cta}</a>
        </div>
      </article>
    </main>
  </body>
</html>`;
}
