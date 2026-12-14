const DEFAULT_PUBLIC_SITE_URL = 'https://youthever.ishconnect.rw';

export function getPublicSiteUrl(): string {
  const configuredUrl = process.env.PUBLIC_SITE_URL?.trim();
  if (!configuredUrl) return DEFAULT_PUBLIC_SITE_URL;

  const url = new URL(configuredUrl);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('PUBLIC_SITE_URL must use HTTP or HTTPS.');
  }
  return url.origin;
}
