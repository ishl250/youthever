import { getLocalizedText, splitArticleBody } from '../src/utils/cmsHelpers';
import type { Language, NewsArticle } from '../src/types/foundation';
import { getPublicSiteUrl } from './siteUrl';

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
  const fallbackImage = `${siteOrigin}/yetf-icon-192.png`;
  try {
    const url = new URL(imageUrl, siteOrigin);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : fallbackImage;
  } catch {
    return fallbackImage;
  }
}

function socialImageUrl(imageUrl: string): { url: string; optimized: boolean } {
  const url = new URL(imageUrl);
  if (
    url.hostname === 'res.cloudinary.com' &&
    /\/image\/upload\//.test(url.pathname)
  ) {
    url.pathname = url.pathname.replace(
      '/image/upload/',
      '/image/upload/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/'
    );
    return { url: url.href, optimized: true };
  }
  return { url: imageUrl, optimized: false };
}

function metaDescription(excerpt: string, body: string): string {
  const text = (excerpt || body).replace(/\s+/g, ' ').trim();
  const characters = Array.from(text);
  return characters.length > 300 ? `${characters.slice(0, 297).join('')}...` : text;
}

export function renderNewsSharePage(
  article: NewsArticle,
  language: Language = 'en'
): string {
  const title = getLocalizedText(article.title, language);
  const excerpt = getLocalizedText(article.excerpt, language);
  const body = getLocalizedText(article.body, language);
  const imageCaption = getLocalizedText(article.imageCaption, language) || title;
  const description = metaDescription(excerpt, body);
  const siteOrigin = getPublicSiteUrl();
  const originalImageUrl = absoluteImageUrl(article.imageUrl, siteOrigin);
  const socialImage = socialImageUrl(originalImageUrl);
  const imageUrl = socialImage.url;
  const articleUrl = `${siteOrigin}/news/${encodeURIComponent(article.slug)}`;
  const paragraphs = splitArticleBody(body)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\r?\n/g, '<br>')}</p>`)
    .join('');
  const date = escapeHtml(article.publishedAt);
  const author = escapeHtml(article.author);
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const safeImageUrl = escapeHtml(imageUrl);
  const safeImageCaption = escapeHtml(imageCaption);
  const safeArticleUrl = escapeHtml(articleUrl);
  const safeCategory = escapeHtml(article.category);
  const locale = language === 'rw' ? 'rw_RW' : 'en_RW';
  const socialImageMetadata = socialImage.optimized
    ? `
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">`
    : '';
  const structuredData = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: title,
    description,
    image: [imageUrl],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: { '@type': 'Person', name: article.author },
    publisher: {
      '@type': 'Organization',
      name: 'Youth Ever Taskforce Foundation',
      logo: { '@type': 'ImageObject', url: `${siteOrigin}/yetf-icon-192.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
  }).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="${language}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${safeTitle} | Youth Ever Taskforce Foundation</title>
    <meta name="description" content="${safeDescription}">
    <link rel="canonical" href="${safeArticleUrl}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="Youth Ever Taskforce Foundation">
    <meta property="og:locale" content="${locale}">
    <meta property="og:url" content="${safeArticleUrl}">
    <meta property="og:title" content="${safeTitle}">
    <meta property="og:description" content="${safeDescription}">
    <meta property="og:image" content="${safeImageUrl}">
    <meta property="og:image:url" content="${safeImageUrl}">
    <meta property="og:image:alt" content="${safeImageCaption}">
    <meta property="og:image:secure_url" content="${safeImageUrl}">
    ${socialImageMetadata}
    <meta property="article:published_time" content="${date}">
    <meta property="article:author" content="${author}">
    <meta property="article:section" content="${safeCategory}">
    <script type="application/ld+json">${structuredData}</script>
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${safeTitle}">
    <meta name="twitter:description" content="${safeDescription}">
    <meta name="twitter:image" content="${safeImageUrl}">
    <meta name="twitter:image:alt" content="${safeImageCaption}">
    <style>
      body{margin:0;background:#f6f8f5;color:#0b100d;font:16px/1.7 "Open Sans",Arial,sans-serif}
      main{max-width:860px;margin:0 auto;padding:32px 20px 64px}
      article{overflow:hidden;border:1px solid #dde7e0;border-radius:20px;background:#fff}
      article>img{display:block;width:100%;max-height:520px;object-fit:cover;background:#e3efe7}
      .content{padding:clamp(24px,6vw,52px)}
      .brand{color:#174b3a;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
      h1{margin:10px 0 16px;font:800 clamp(28px,5vw,44px)/1.15 Nunito,Arial,sans-serif}
      .excerpt{color:#4b5a52;font-size:18px}
      .meta{margin:20px 0 28px;color:#4b5a52;font-size:14px}
      .body p{margin:0 0 18px}
      a{color:#174b3a;font-weight:700}
    </style>
  </head>
  <body>
    <main>
      <article>
        <img src="${escapeHtml(originalImageUrl)}" alt="${safeImageCaption}">
        <div class="content">
          <div class="brand">Youth Ever Taskforce Foundation · ${safeCategory}</div>
          <h1>${safeTitle}</h1>
          <p class="excerpt">${safeDescription}</p>
          <p class="meta"><time datetime="${date}">${date}</time> · ${author}</p>
          <div class="body">${paragraphs}</div>
          <a href="${safeArticleUrl}">Read the full story</a>
        </div>
      </article>
    </main>
  </body>
</html>`;
}
