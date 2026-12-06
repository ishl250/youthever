import { useEffect } from 'react';

interface DocumentMetaOptions {
  title: string;
  description?: string;
  imageUrl?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
}

function getAbsoluteImageUrl(imageUrl: string | undefined): string {
  const fallback = `${window.location.origin}/yetf-logo.svg`;
  if (!imageUrl) return fallback;

  try {
    const url = new URL(imageUrl, window.location.origin);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : fallback;
  } catch {
    return fallback;
  }
}

export function useDocumentMeta({
  title,
  description,
  imageUrl,
  imageAlt,
  type = 'website',
}: DocumentMetaOptions): void {
  useEffect(() => {
    const fullTitle = title.includes('Youth Ever Taskforce')
      ? title
      : `${title} | Youth Ever Taskforce Foundation`;
    document.title = fullTitle;

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    canonical?.setAttribute('href', canonicalUrl);

    const absoluteImage = getAbsoluteImageUrl(imageUrl);
    const resolvedImageAlt = imageAlt || fullTitle;

    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', description);

      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', description);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', fullTitle);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);

    const ogType = document.querySelector('meta[property="og:type"]');
    if (ogType) ogType.setAttribute('content', type);

    const ogImage = document.querySelector('meta[property="og:image"]');
    if (ogImage) ogImage.setAttribute('content', absoluteImage);

    const ogImageAlt = document.querySelector('meta[property="og:image:alt"]');
    if (ogImageAlt) ogImageAlt.setAttribute('content', resolvedImageAlt);

    const secureImage = document.querySelector('meta[property="og:image:secure_url"]');
    if (secureImage) secureImage.setAttribute('content', absoluteImage);

    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) twitterTitle.setAttribute('content', fullTitle);

    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    if (twitterDescription && description) {
      twitterDescription.setAttribute('content', description);
    }

    const twitterImage = document.querySelector('meta[name="twitter:image"]');
    if (twitterImage) twitterImage.setAttribute('content', absoluteImage);

    const twitterImageAlt = document.querySelector('meta[name="twitter:image:alt"]');
    if (twitterImageAlt) twitterImageAlt.setAttribute('content', resolvedImageAlt);
  }, [description, imageAlt, imageUrl, title, type]);
}
