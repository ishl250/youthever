import assert from 'node:assert/strict';
import test from 'node:test';
import { renderNewsSharePage } from './newsSharePage';
import type { NewsArticle } from '../src/types/foundation';

const article: NewsArticle = {
  id: 'news-1',
  slug: 'community-meeting',
  category: 'leadership',
  title: {
    en: 'Community leaders meet',
    rw: 'Abayobozi bahuye',
  },
  excerpt: {
    en: 'Eleven young leaders met to plan a village ambassador program.',
    rw: 'Abayobozi bato cumi n\'umwe bahuye.',
  },
  body: {
    en: 'They discussed local outreach and youth leadership.',
    rw: 'Baganiriye ku bikorwa byo kwegera abaturage.',
  },
  author: 'YETF Editorial Team',
  publishedAt: '2026-11-30',
  featured: false,
  status: 'published',
  imageUrl: 'https://res.cloudinary.com/yetf/image/upload/meeting.jpg',
  imageCaption: {
    en: 'Youth leaders at a community meeting',
    rw: 'Urubyiruko mu nama y\'abaturage',
  },
};

test('renders uploaded news image and article-specific sharing metadata', () => {
  const html = renderNewsSharePage(article);

  assert.match(html, /property="og:type" content="article"/);
  assert.match(html, /property="og:title" content="Community leaders meet"/);
  assert.match(
    html,
    /property="og:description" content="Eleven young leaders met to plan a village ambassador program\."/
  );
  assert.match(
    html,
    /property="og:image" content="https:\/\/res\.cloudinary\.com\/yetf\/image\/upload\/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto\/meeting\.jpg"/
  );
  assert.match(html, /property="og:image:width" content="1200"/);
  assert.match(html, /property="og:image:height" content="630"/);
  assert.match(
    html,
    /<img src="https:\/\/res\.cloudinary\.com\/yetf\/image\/upload\/meeting\.jpg"/
  );
  assert.match(html, /<div class="body"><p>They discussed local outreach and youth leadership\.<\/p><\/div>/);
  assert.match(html, /twitter:image/);
  assert.match(html, /"@type":"NewsArticle"/);
  assert.match(html, /"headline":"Community leaders meet"/);
  assert.match(html, /They discussed local outreach and youth leadership\./);
  assert.match(html, /YETF Editorial Team/);
});

test('renders localized text and escapes unsafe article content', () => {
  const html = renderNewsSharePage(
    {
      ...article,
      title: { en: '<script>alert("x")</script>', rw: 'Inkuru y\'umuryango' },
      excerpt: { en: '', rw: 'Urubyiruko rwasangiye amakuru.' },
      body: { en: '', rw: 'Baganiriye ku iterambere.' },
      imageUrl: 'javascript:alert(1)',
    },
    'rw'
  );

  assert.match(html, /<html lang="rw">/);
  assert.match(html, /Inkuru y&#39;umuryango/);
  assert.doesNotMatch(html, /<script>alert/);
  assert.match(html, /Urubyiruko rwasangiye amakuru\./);
  assert.match(html, /https:\/\/youthever\.ishconnect\.rw\/yetf-icon-192\.png/);
});
