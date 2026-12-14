import assert from 'node:assert/strict';
import test from 'node:test';
import { renderOpportunitySharePage } from './opportunitySharePage';
import type { Opportunity } from '../src/types/foundation';

const opportunity: Opportunity = {
  id: 'opp-1',
  slug: 'community-leadership-fellowship',
  category: 'mentorship',
  title: {
    en: 'Community Leadership Fellowship',
    rw: "Umwanya w'Ubujyanama mu Buyobozi",
  },
  organization: 'Youth Ever Taskforce Foundation',
  location: 'Nyakaliro, Rwanda',
  deadline: '2026-12-20',
  summary: {
    en: 'A mentored fellowship for young community leaders.',
    rw: "Umwanya w'ubujyanama ku rubyiruko rukiri guto.",
  },
  description: {
    en: 'Fellows receive coaching, peer review, and practical project support.',
    rw: 'Abahitamo bahabwa ubujyanama n inkunga y umishinga.',
  },
  requirements: {
    en: ['Aged 18-30', 'Based in Rwamagana'],
    rw: ['Kuva ku myaka 18 kugeza 30', 'Utuye mu Rwamagana'],
  },
  internalApply: true,
  status: 'open',
  createdAt: '2026-12-01',
  imageUrl: 'https://res.cloudinary.com/yetf/image/upload/fellowship.jpg',
};

test('renders opportunity image and share metadata', () => {
  const html = renderOpportunitySharePage(opportunity);

  assert.match(html, /property="og:type" content="website"/);
  assert.match(html, /property="og:title" content="Community Leadership Fellowship"/);
  assert.match(
    html,
    /property="og:description" content="A mentored fellowship for young community leaders\."/
  );
  assert.match(
    html,
    /property="og:image" content="https:\/\/res\.cloudinary\.com\/yetf\/image\/upload\/fellowship\.jpg"/
  );
  assert.match(html, /twitter:image/);
  assert.match(html, /"@type":"WebPage"/);
  assert.match(html, /Aged 18-30/);
  assert.match(html, /2026-12-20/);
});

test('renders localized opportunity content and escapes unsafe text', () => {
  const html = renderOpportunitySharePage(
    {
      ...opportunity,
      title: { en: '<script>alert("x")</script>', rw: "Umwanya w'ubujyanama" },
      summary: { en: '', rw: 'Amahirwe y ubujyanama ku rubyiruko.' },
      description: { en: '', rw: 'Abahitamo bahabwa ubujyanama.' },
      imageUrl: '',
    },
    'rw'
  );

  assert.match(html, /<html lang="rw">/);
  assert.match(html, /Umwanya w&#39;ubujyanama/);
  assert.doesNotMatch(html, /<script>alert/);
  assert.match(html, /Amahirwe y ubujyanama ku rubyiruko\./);
  assert.match(
    html,
    /https:\/\/youthever\.ishconnect\.rw\/src\/assets\/images\/hero_rwandan_youth_library_1795455207752\.jpg/
  );
});
