import { defineConfig, type Plugin } from 'vite';
import baseConfig from './vite.config';

const img = (name: string) => `/src/assets/images/${name}`;

const payload = {
  pages: [],
  programs: [
    {
      id: 'p1',
      slug: 'youth-leadership-academy',
      pillarId: 'leadership',
      category: 'leadership-academy',
      title: {
        en: 'Youth Leadership Academy',
        rw: 'Ishuri ry\'Ubunyamwuga bw\'Urubyiruko',
      },
      summary: {
        en: 'A structured leadership formation programme preparing young people for civic responsibility and ethical governance.',
        rw: 'Gahunda y\'ubunyamwuga itegura urubyiruko ku nshingano z\'ubaturage n\'ubuyobozi bwiza.',
      },
      description: {
        en: 'A structured leadership formation programme preparing young people for civic responsibility and ethical governance.',
        rw: 'Gahunda y\'ubunyamwuga itegura urubyiruko ku nshingano z\'ubaturage n\'ubuyobozi bwiza.',
      },
      objectives: { en: ['Build civic leadership'], rw: ['Guteza imbere ubuyobozi'] },
      eligibility: { en: 'Young people aged 18-30', rw: 'Urubyiruko hagati ya 18-30' },
      schedule: { en: 'Cohort 4 · Starts March 2027', rw: 'Icyiciro cya 4 · Gitangira Werurwe 2027' },
      location: 'Nyakaliro, Rwanda',
      imageUrl: img('leadership_workshop_rwanda_1795455207600.jpg'),
      imageCaption: { en: 'Leadership workshop', rw: 'Amahugurwa y\'ubuyobozi' },
      approvalStatus: 'approved_active',
      approvedByBoard: true,
      registrationOpen: true,
      updatedAt: '2026-11-01T00:00:00.000Z',
    },
    {
      id: 'p2',
      slug: 'digital-skills-lab',
      pillarId: 'youth-database',
      category: 'innovation-entrepreneurship',
      title: { en: 'Digital Skills & Innovation Lab', rw: 'Laboratwari y\'Ubumenyi bw\'Ikoranabuhanga' },
      summary: {
        en: 'Hands-on technology training that connects young people to career pathways in the digital economy.',
        rw: 'Amahugurwa y\'ikoranabuhanga ahuza urubyiruko n\'amahirwe mu bukungu bwa digitale.',
      },
      description: {
        en: 'Hands-on technology training that connects young people to career pathways in the digital economy.',
        rw: 'Amahugurwa y\'ikoranabuhanga ahuza urubyiruko n\'amahirwe mu bukungu bwa digitale.',
      },
      objectives: { en: ['Digital fluency'], rw: ['Ubumenyi bw\'ikoranabuhanga'] },
      eligibility: { en: 'Open to all youth', rw: 'Urubyiruko rwose' },
      schedule: { en: 'Every Saturday', rw: 'Buri w\'umunsi wa gatandatu' },
      location: 'Inzozi Library',
      imageUrl: img('youth_tech_innovation_1795455207660.jpg'),
      imageCaption: { en: 'Tech lab', rw: 'Laboratwari' },
      approvalStatus: 'approved_active',
      approvedByBoard: true,
      registrationOpen: true,
      updatedAt: '2026-10-12T00:00:00.000Z',
    },
    {
      id: 'p3',
      slug: 'community-mentorship-circle',
      pillarId: 'youth-development',
      category: 'youth-mentorship',
      title: { en: 'Community Mentorship Circle', rw: 'Umukoro w\'Abajyanama' },
      summary: {
        en: 'A peer and mentor network supporting wellbeing, confidence, and academic persistence.',
        rw: 'Urusobe rw\'abajyanama n\'urubyiruko rushyigikira ubuzima n\'ubwigenge.',
      },
      description: {
        en: 'A peer and mentor network supporting wellbeing, confidence, and academic persistence.',
        rw: 'Urusobe rw\'abajyanama n\'urubyiruko rushyigikira ubuzima n\'ubwigenge.',
      },
      objectives: { en: ['Mentorship'], rw: ['Ubujyanama'] },
      eligibility: { en: 'Ages 15-25', rw: 'Hagati ya 15-25' },
      schedule: { en: 'Monthly circles', rw: 'Buri kwezi' },
      location: 'Nyakaliro',
      imageUrl: img('hero_rwandan_youth_library_1795455207752.jpg'),
      imageCaption: { en: 'Mentorship circle', rw: 'Umukoro' },
      approvalStatus: 'approved_upcoming',
      approvedByBoard: true,
      registrationOpen: true,
      updatedAt: '2026-09-20T00:00:00.000Z',
    },
    {
      id: 'p4',
      slug: 'enterprise-starter-track',
      pillarId: 'investment',
      category: 'financial-literacy',
      title: { en: 'Enterprise Starter Track', rw: 'Inzira y\'Ubucuruzi' },
      summary: {
        en: 'Financial literacy and business incubation for young entrepreneurs building community solutions.',
        rw: 'Ubumenyi bw\'imari n\'ubucuruzi ku rubyiruko rukora ibisubizo by\'umuryango.',
      },
      description: {
        en: 'Financial literacy and business incubation for young entrepreneurs building community solutions.',
        rw: 'Ubumenyi bw\'imari n\'ubucuruzi ku rubyiruko rukora ibisubizo by\'umuryango.',
      },
      objectives: { en: ['Business skills'], rw: ['Ubumenyi bw\'ubucuruzi'] },
      eligibility: { en: 'Young entrepreneurs', rw: 'Abakiri bato bacuruza' },
      schedule: { en: 'Quarterly cohorts', rw: 'Ibyiciro buri gihembwe' },
      location: 'Nyakaliro',
      imageUrl: img('youth_entrepreneurs_rwanda_1795455207513.jpg'),
      imageCaption: { en: 'Entrepreneurs', rw: 'Abacuruzi' },
      approvalStatus: 'approved_active',
      approvedByBoard: true,
      registrationOpen: true,
      updatedAt: '2026-08-15T00:00:00.000Z',
    },
  ],
  projects: [],
  news: [
    {
      id: 'n1',
      slug: 'new-learning-hub-opens',
      category: 'community',
      title: { en: 'New community learning hub opens its doors in Nyakaliro', rw: 'Ikigo gishya cy\'ubwiga cyafunguwe i Nyakaliro' },
      excerpt: {
        en: 'A new space for study, mentorship, and collaboration is now welcoming young people across the district.',
        rw: 'Ahantu hashya ho kwiga, ubujyanama n\'ubufatanye hwakirwa urubyiruko mu akarere.',
      },
      body: { en: 'Full story.', rw: 'Inkuru yuzuye.' },
      author: 'YETF Communications',
      publishedAt: '2026-11-18T00:00:00.000Z',
      featured: true,
      status: 'published',
      imageUrl: img('hero_rwandan_youth_library_1795455207752.jpg'),
      imageCaption: { en: 'Learning hub', rw: 'Ikigo cy\'ubwiga' },
    },
    {
      id: 'n2',
      slug: 'leadership-cohort-graduates',
      category: 'leadership',
      title: { en: 'Leadership cohort graduates 42 young changemakers', rw: 'Icyiciro cy\'ubuyobozi cyahawe impamyabumenyi 42' },
      excerpt: {
        en: 'The latest leadership academy cohort completed months of formation in ethics, governance, and community service.',
        rw: 'Icyiciro gishya cy\'ishuri ry\'ubuyobozi cyarangiye amezi y\'amahugurwa.',
      },
      body: { en: 'Full story.', rw: 'Inkuru yuzuye.' },
      author: 'YETF Communications',
      publishedAt: '2026-10-30T00:00:00.000Z',
      featured: false,
      status: 'published',
      imageUrl: img('leadership_workshop_rwanda_1795455207600.jpg'),
      imageCaption: { en: 'Graduates', rw: 'Abanyeshuri' },
    },
    {
      id: 'n3',
      slug: 'digital-skills-scholarships',
      category: 'announcement',
      title: { en: 'Applications open for digital skills scholarships', rw: 'Abasaba ubufasha mu bumenyi bwa digitale batangiye kwakirwa' },
      excerpt: {
        en: 'Twenty full scholarships are available for young people ready to build careers in technology.',
        rw: 'Amahirwe 20 y\'ubufasha bwuzuye arahari ku rubyiruko rwifuza gukora mu ikoranabuhanga.',
      },
      body: { en: 'Full story.', rw: 'Inkuru yuzuye.' },
      author: 'YETF Communications',
      publishedAt: '2026-10-05T00:00:00.000Z',
      featured: false,
      status: 'published',
      imageUrl: img('youth_tech_innovation_1795455207660.jpg'),
      imageCaption: { en: 'Scholarships', rw: 'Ubufasha' },
    },
  ],
  opportunities: [
    {
      id: 'o1',
      slug: 'programs-coordinator',
      category: 'employment',
      title: { en: 'Programs Coordinator', rw: 'Umuhuzabikorwa w\'Gahunda' },
      organization: 'Youth Ever Taskforce Foundation',
      location: 'Nyakaliro, Rwanda',
      deadline: '2027-01-15T00:00:00.000Z',
      summary: {
        en: 'Coordinate youth programmes, support mentors, and track verified community outcomes.',
        rw: 'Huza gahunda z\'urubyiruko, shyigikira abajyanama, kandi ukurikirane ibisubizo.',
      },
      description: { en: 'Coordinate programmes.', rw: 'Huza gahunda.' },
      requirements: { en: ['3 years experience'], rw: ['Uburambe bw\'imyaka 3'] },
      internalApply: true,
      status: 'open',
      createdAt: '2026-11-20T00:00:00.000Z',
    },
    {
      id: 'o2',
      slug: 'technology-mentor',
      category: 'mentorship',
      title: { en: 'Technology Mentor (Volunteer)', rw: 'Umujyanama mu Ikoranabuhanga' },
      organization: 'Inzozi Library',
      location: 'Remote / Nyakaliro',
      deadline: '2027-02-01T00:00:00.000Z',
      summary: {
        en: 'Guide small cohorts of young learners through practical digital skills projects.',
        rw: 'Yobora itsinda ry\'urubyiruko mu mishyikirano y\'ikoranabuhanga.',
      },
      description: { en: 'Mentor learners.', rw: 'Yigisha abanyeshuri.' },
      requirements: { en: ['Digital skills'], rw: ['Ubumenyi bwa digitale'] },
      internalApply: true,
      status: 'open',
      createdAt: '2026-11-10T00:00:00.000Z',
    },
    {
      id: 'o3',
      slug: 'community-health-internship',
      category: 'internship',
      title: { en: 'Community Health Internship', rw: 'Imyitozo mu Buzima bw\'Umuryango' },
      organization: 'Nyakaliro Health Center',
      location: 'Nyakaliro, Rwanda',
      deadline: '2026-12-30T00:00:00.000Z',
      summary: {
        en: 'Six-month placement for students in public health and community development.',
        rw: 'Amezi atandatu y\'imyitozo ku banyeshuri b\'ubuzima rusange.',
      },
      description: { en: 'Health internship.', rw: 'Imyitozo y\'ubuzima.' },
      requirements: { en: ['Health student'], rw: ['Umunyeshuri w\'ubuzima'] },
      internalApply: true,
      status: 'open',
      createdAt: '2026-10-22T00:00:00.000Z',
    },
  ],
  partners: [
    {
      id: 'pt1',
      name: 'Inzozi Library',
      sector: { en: 'Education', rw: 'Uburezi' },
      description: {
        en: 'A community library and learning space powering youth study, research, and collaboration.',
        rw: 'Isomero ry\'umuryango n\'ahantu ho kwigira gushyigikira urubyiruko.',
      },
      verifiedStatus: 'verified',
      websiteUrl: 'https://example.org',
    },
    {
      id: 'pt2',
      name: 'Nyakaliro Health Center',
      sector: { en: 'Health', rw: 'Ubuzima' },
      description: {
        en: 'Local health partner supporting wellbeing, outreach, and clinical placements for youth.',
        rw: 'Umufatanyabikorwa w\'ubuzima ushyigikira urubyiruko.',
      },
      verifiedStatus: 'verified',
    },
  ],
  media: [],
  settings: {
    announcement: {
      active: false,
      text: { en: 'Announcement', rw: 'Itangazo' },
      ctaLabel: { en: 'Learn more', rw: 'Menya byinshi' },
      ctaLink: '/news',
    },
    adminRegistrationOpen: false,
    membershipRegistrationOpen: true,
    contactEmail: 'hello@yetf.org',
    contactPhone: '+250 788 000 000',
    address: 'Inzozi Library, Nyakaliro, Rwanda',
    socialLinks: {
      linkedin: 'https://example.org',
      instagram: 'https://example.org',
      youtube: 'https://example.org',
    },
    updatedAt: '2026-11-01T00:00:00.000Z',
  },
  publicMembers: [
    {
      id: 'm1',
      fullName: 'Aline Uwase',
      district: 'Nyakaliro',
      headline: 'Leadership academy alumna now mentoring younger students.',
      role: 'mentor',
      primaryPillar: 'leadership',
    },
    {
      id: 'm2',
      fullName: 'Eric Nkurunziza',
      district: 'Nyakaliro',
      headline: 'Digital skills graduate building a community tech studio.',
      role: 'member',
      primaryPillar: 'youth-database',
    },
    {
      id: 'm3',
      fullName: 'Diane Mukamana',
      district: 'Nyakaliro',
      headline: 'Enterprise track participant running a local bakery.',
      role: 'member',
      primaryPillar: 'investment',
    },
  ],
  stats: {
    approvedActiveProgramsCount: 8,
    approvedUpcomingProgramsCount: 3,
    publishedNewsCount: 12,
    openOpportunitiesCount: 6,
    verifiedProjectsCount: 14,
    verifiedPartnersCount: 9,
  },
};

function mockApiPlugin(): Plugin {
  return {
    name: 'yetf-mock-api',
    configureServer(server) {
      server.middlewares.use('/api/public/bootstrap', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(payload));
      });
    },
  };
}

export default defineConfig(async (env) => {
  const base = typeof baseConfig === 'function' ? await baseConfig(env) : baseConfig;
  return {
    ...base,
    plugins: [...(base.plugins || []), mockApiPlugin()],
  };
});
