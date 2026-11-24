import type {
  AuditLogEntry,
  CmsPage,
  ContactInquiry,
  MediaAsset,
  MemberProfile,
  MembershipApplication,
  NewsArticle,
  Opportunity,
  Partner,
  Program,
  Project,
  SiteSettings,
} from '../src/types/foundation';

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'reviewer';
  passwordHash: string;
  createdAt: string;
}

export interface MemberAccountRecord extends MemberProfile {
  passwordHash: string;
}

export interface FoundationStore {
  admins: AdminUserRecord[];
  pages: CmsPage[];
  programs: Program[];
  projects: Project[];
  news: NewsArticle[];
  opportunities: Opportunity[];
  partners: Partner[];
  media: MediaAsset[];
  members: MemberAccountRecord[];
  applications: MembershipApplication[];
  inquiries: ContactInquiry[];
  auditLogs: AuditLogEntry[];
  settings: SiteSettings;
}

export const HERO_LIBRARY_IMG = '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg';
export const LEADERSHIP_WORKSHOP_IMG = '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg';
export const ENTREPRENEURS_IMG = '/src/assets/images/youth_entrepreneurs_rwanda_1795455207513.jpg';
export const TECH_INNOVATION_IMG = '/src/assets/images/youth_tech_innovation_1795455207660.jpg';
export const COMMUNITY_IMPACT_IMG = '/src/assets/images/community_impact_rwanda_1795455207207.jpg';

export function createInitialStore(): FoundationStore {
  return {
    admins: [],
    pages: [
      {
        id: 'page-charter',
        slug: 'foundational-charter',
        title: {
          en: 'Foundational Charter & Governance',
          rw: 'Amategeko Shingiro n’Imiyoborere',
        },
        subtitle: {
          en: 'Our institutional commitment to youth agency and verified reporting',
          rw: 'Isezerano ry’ikigo mu guha urubyiruko ijambo no gutangaza ukuri gusa',
        },
        body: {
          en: 'Youth Ever Taskforce Foundation operates from Inzozi Library in Nyakaliro, Rwanda as an independent, youth-driven non-governmental organization. Every program undergoes board review prior to public activation, and member profiles remain private by default.',
          rw: 'Youth Ever Taskforce Foundation ikorera muri Inzozi Library i Nyakaliro mu Rwanda nk’umuryango wigenga uyobowe n’urubyiruko. Buri gahunda ibanza kwemezwa n’ubuyobozi mbere yo gutangazwa, kandi amakuru y’abanyamuryango arindwa mu buryo bw’umwimerere.',
        },
        seoDescription: {
          en: 'Foundational charter and institutional governance standards of Youth Ever Taskforce Foundation.',
          rw: 'Amategeko shingiro n’imiyoborere bya Youth Ever Taskforce Foundation.',
        },
        status: 'published',
        updatedAt: '2026-11-10',
      },
    ],
    programs: [
      {
        id: 'prog-leadership-academy',
        slug: 'nyakaliro-youth-leadership-academy',
        pillarId: 'leadership',
        category: 'leadership-academy',
        title: {
          en: 'Nyakaliro Youth Leadership & Civic Academy',
          rw: 'Ishuri ry’Ubuyobozi n’Imiyoborere Myiza i Nyakaliro',
        },
        summary: {
          en: 'An interactive seminar and practical governance cohort equipping young leaders with ethical decision-making, public speaking, and civic project stewardship skills.',
          rw: 'Icyiciro cy’amahugurwa n’imyitozo giha abayobozi bato ubumenyi mu gufata ibyemezo bifite indangagaciro, kuvugira mu ruhame no kuyobora imishinga y’abaturage.',
        },
        description: {
          en: 'Hosted at Inzozi Library, this approved program brings together emerging youth organizers to study institutional accountability, community facilitation, and transparent project management. Participants design and defend a local civic initiative.',
          rw: 'Iyi gahunda yemejwe ibera muri Inzozi Library, ihuza urubyiruko ruri kwiyubaka mu buyobozi kugira ngo rwige imiyoborere ibazwa inshingano, kuyobora ibiganiro by’abaturage no gucunga imishinga mu mucyo.',
        },
        objectives: {
          en: [
            'Develop ethical leadership habits grounded in integrity and unity.',
            'Practice structured community facilitation and conflict resolution.',
            'Prepare an actionable local civic initiative for peer and mentor review.',
          ],
          rw: [
            'Kubaka umuco w’ubuyobozi bufite ubunyangamugayo n’ubumwe.',
            'Kwitoza kuyobora ibiganiro by’abaturage no gukemura amakimbirane.',
            'Gutegura umushinga ufatika w’imibereho myiza usuzumwa n’abajyanama.',
          ],
        },
        eligibility: {
          en: 'Youth aged 18–30 residing in Nyakaliro or surrounding Rwamagana sectors with demonstrated community interest.',
          rw: 'Urubyiruko rufite imyaka 18–30 rutuye i Nyakaliro cyangwa mu mirenge ihakikije mu karere ka Rwamagana.',
        },
        schedule: {
          en: 'Saturdays · 09:00 – 12:00 CAT (8-week approved curriculum)',
          rw: 'Kuwa Gatandatu · 09:00 – 12:00 (Amasomo y’ibyumweru 8 yemejwe)',
        },
        location: 'Inzozi Library, Nyakaliro, Rwanda',
        imageUrl: LEADERSHIP_WORKSHOP_IMG,
        imageCaption: {
          en: 'Representative documentary scene of a community leadership and civic dialogue session.',
          rw: 'Ifoto igaragaza imiterere y’ibiganiro ku buyobozi n’uruhare rw’abaturage.',
        },
        approvalStatus: 'approved_active',
        approvedByBoard: true,
        registrationOpen: true,
        updatedAt: '2026-11-12',
      },
      {
        id: 'prog-enterprise-readiness',
        slug: 'youth-innovation-enterprise-clinic',
        pillarId: 'investment',
        category: 'innovation-entrepreneurship',
        title: {
          en: 'Youth Innovation & Enterprise Readiness Clinic',
          rw: 'Ihuriro ry’Udushya no Gutegura Imishinga y’Urubyiruko',
        },
        summary: {
          en: 'Practical venture design, financial recordkeeping, and cooperative entrepreneurship coaching for young founders building locally rooted enterprises.',
          rw: 'Inyigisho ngiro zo gutegura imishinga, kubara umutungo no gushinga amakoperative kuri ba rwiyemezamirimo bato.',
        },
        description: {
          en: 'Participants test assumptions with local customers, structure realistic budgets, and build pitch-ready enterprise documentation reviewed by experienced mentors before seeking external capital.',
          rw: 'Abitabira bagenzura ibitekerezo byabo ku isoko ry’aho batuye, bategura ingengo y’imari ikwiye kandi bakandika gahunda z’ubucuruzi zisuzumwa n’abajyanama.',
        },
        objectives: {
          en: [
            'Validate local market demand before committing scarce capital.',
            'Establish accurate bookkeeping and cash-flow discipline.',
            'Prepare verifiable business plans for ethical partner or seed review.',
          ],
          rw: [
            'Gusuzuma icyo isoko rikeneye mbere yo gushora igishoro gito.',
            'Kugira umuco wo kwandika ibitabo by’imari n’icungamutungo.',
            'Gutegura inyandiko z’imishinga zizewe zisuzumwa n’abafatanyabikorwa.',
          ],
        },
        eligibility: {
          en: 'Registered youth members with an early-stage business or social enterprise concept.',
          rw: 'Abanyamuryango banditse bafite igitekerezo cy’umushinga w’ubucuruzi cyangwa uw’imibereho myiza.',
        },
        schedule: {
          en: 'Bi-weekly Thursdays · 14:00 – 17:00 CAT',
          rw: 'Buri wa Kane wa kabiri · 14:00 – 17:00',
        },
        location: 'Inzozi Library, Nyakaliro, Rwanda',
        imageUrl: ENTREPRENEURS_IMG,
        imageCaption: {
          en: 'Representative documentary scene of young entrepreneurs reviewing business plans together.',
          rw: 'Ifoto igaragaza ba rwiyemezamirimo bato basuzumira hamwe gahunda z’imishinga.',
        },
        approvalStatus: 'approved_active',
        approvedByBoard: true,
        registrationOpen: true,
        updatedAt: '2026-11-15',
      },
      {
        id: 'prog-digital-career-bootcamp',
        slug: 'digital-literacy-career-connectivity-bootcamp',
        pillarId: 'youth-database',
        category: 'bootcamps',
        title: {
          en: 'Digital Literacy & Career Connectivity Bootcamp',
          rw: 'Amahugurwa y’Ikoranabuhanga no Guhuzwa n’Imirimo',
        },
        summary: {
          en: 'Hands-on training in digital productivity, online portfolio documentation, and scholarship or internship readiness connected to our Youth Database.',
          rw: 'Amahugurwa ngiro ku mikoreshereze y’ikoranabuhanga, gutegura dosiye ku murongo no kwitegura buruse n’imenyerezamwuga.',
        },
        description: {
          en: 'Designed to bridge the digital access gap, this board-approved upcoming bootcamp helps young learners build clean CVs, structured skill portfolios, and secure digital literacy habits.',
          rw: 'Yateguwe kugira ngo igabanye icyuho mu ikoranabuhanga, ifasha urubyiruko gutegura imyirondoro inoze no gucunga amakuru mu mutekano.',
        },
        objectives: {
          en: [
            'Master foundational digital tools, spreadsheets, and collaborative documents.',
            'Complete a verified Member Portal profile with privacy-by-default controls.',
            'Prepare complete applications for open scholarships and internships.',
          ],
          rw: [
            'Kumenya neza gukoresha porogaramu z’ikoranabuhanga n’inyandiko zikorerwa hamwe.',
            'Kuzuza umwirondoro mu Biro by’Abanyamuryango ufite uburinzi bw’ibanga.',
            'Gutegura neza ubusabe bwa buruse n’imenyerezamwuga.',
          ],
        },
        eligibility: {
          en: 'Secondary school graduates, TVET trainees, and university students.',
          rw: 'Abasoje amashuri yisumbuye, abiga imyuga (TVET) n’abanyeshuri ba kaminuza.',
        },
        schedule: {
          en: 'Upcoming Cycle · Registration Open',
          rw: 'Icyiciro Gitegerejwe · Kwiyandikisha Birafunguye',
        },
        location: 'Inzozi Library, Nyakaliro, Rwanda',
        imageUrl: TECH_INNOVATION_IMG,
        imageCaption: {
          en: 'Representative documentary scene of young learners collaborating on laptops.',
          rw: 'Ifoto igaragaza urubyiruko rukorera hamwe kuri mudasobwa.',
        },
        approvalStatus: 'approved_upcoming',
        approvedByBoard: true,
        registrationOpen: true,
        updatedAt: '2026-11-18',
      },
      {
        id: 'prog-wellness-mentorship',
        slug: 'holistic-wellness-and-peer-mentorship',
        pillarId: 'youth-development',
        category: 'wellness',
        title: {
          en: 'Holistic Wellness & Financial Literacy Circles',
          rw: 'Ibiganiro ku Buzima Bwose n’Ubumenyi bw’Imari',
        },
        summary: {
          en: 'Peer-supported dialogues on mental resilience, physical health habits, personal budgeting, and responsible saving.',
          rw: 'Ibiganiro bihuza urubyiruko ku buzima bwo mu mutwe, ubuzima bw’umubiri, gutegura ingengo y’imari no kuzigama.',
        },
        description: {
          en: 'Healthy leadership starts with personal stability. These facilitated sessions connect youth with mentors to discuss stress management, personal finance fundamentals, and constructive peer support.',
          rw: 'Ubuyobozi bwiza butangirira ku mibereho myiza y’umuntu ku giti cye. Ibi biganiro bihuza urubyiruko n’abajyanama ku buzima n’icungamutungo.',
        },
        objectives: {
          en: [
            'Build practical personal budgeting and savings habits.',
            'Normalize constructive dialogue around youth mental wellbeing.',
            'Connect participants to peer accountability partners.',
          ],
          rw: [
            'Kubaka umuco wo gutegura ingengo y’imari no kuzigama.',
            'Guteza imbere ibiganiro byubaka ku buzima bwo mu mutwe.',
            'Guhuza abitabira n’abagenzi babafasha kugera ku ntego.',
          ],
        },
        eligibility: {
          en: 'Open to youth aged 16–30.',
          rw: 'Byugururiwe urubyiruko rufite imyaka 16–30.',
        },
        schedule: {
          en: 'First Saturday of each month · 14:00 – 16:30 CAT',
          rw: 'Kuwa Gatandatu wa mbere w’ukwezi · 14:00 – 16:30',
        },
        location: 'Inzozi Library, Nyakaliro, Rwanda',
        imageUrl: HERO_LIBRARY_IMG,
        imageCaption: {
          en: 'Representative documentary scene of youth collaborating in a library study room.',
          rw: 'Ifoto igaragaza urubyiruko ruri kungurana ibitekerezo mu isomero.',
        },
        approvalStatus: 'approved_active',
        approvedByBoard: true,
        registrationOpen: true,
        updatedAt: '2026-11-16',
      },
      {
        id: 'prog-draft-proposal',
        slug: 'regional-agritech-exchange-proposal',
        pillarId: 'investment',
        category: 'community-engagement',
        title: {
          en: 'Regional Agritech Youth Exchange (Proposed)',
          rw: 'Urugendo-shuri rw’Urubyiruko mu Buhinzi Bugezweho (Umushinga)',
        },
        summary: {
          en: 'Draft curriculum awaiting formal foundation board approval before public launch.',
          rw: 'Umushinga w’amasomo utegereje kwemezwa n’inama y’ubuyobozi mbere yo gutangazwa.',
        },
        description: {
          en: 'Internal draft program under review by the governance committee. Must not appear on public pages until approved.',
          rw: 'Gahunda irimo gusuzumwa n’ubuyobozi. Ntigaragara ku rubuga rusange itaremezwa.',
        },
        objectives: {
          en: ['Pending board curriculum sign-off.'],
          rw: ['Itegereje kwemezwa n’ubuyobozi.'],
        },
        eligibility: {
          en: 'TBD upon board approval',
          rw: 'Bizamenyeshwa nyuma yo kwemezwa',
        },
        schedule: {
          en: 'Pending Authorization',
          rw: 'Itegereje Uruhushya',
        },
        location: 'Nyakaliro, Rwanda',
        imageUrl: COMMUNITY_IMPACT_IMG,
        imageCaption: {
          en: 'Representative scene of rural youth community collaboration.',
          rw: 'Ifoto igaragaza ubufatanye bw’urubyiruko mu muryango.',
        },
        approvalStatus: 'pending_approval',
        approvedByBoard: false,
        registrationOpen: false,
        updatedAt: '2026-11-19',
      },
    ],
    projects: [
      {
        id: 'proj-inzozi-hub',
        slug: 'inzozi-library-youth-hub-launch',
        pillarId: 'youth-development',
        title: {
          en: 'Inzozi Library Youth Dialogue & Study Hub',
          rw: 'Ihuriro ry’Ibiganiro n’Ubushakashatsi muri Inzozi Library',
        },
        summary: {
          en: 'Established a structured weekly learning and mentorship calendar anchored at Inzozi Library in Nyakaliro.',
          rw: 'Hashyizweho gahunda ihoraho yo kwiga no gutangirwa ubujyanama muri Inzozi Library i Nyakaliro.',
        },
        outcomes: {
          en: 'Verified physical gathering space operational for leadership seminars, reading circles, and career clinics.',
          rw: 'Ahantu nyakuri ho guhurira harakora neza mu mahugurwa y’ubuyobozi, gusoma no kwitegura imirimo.',
        },
        location: 'Nyakaliro, Rwamagana, Rwanda',
        year: '2026',
        status: 'completed',
        verified: true,
        imageUrl: HERO_LIBRARY_IMG,
        imageCaption: {
          en: 'Representative documentary scene of collaborative study inside a community library.',
          rw: 'Ifoto igaragaza urubyiruko ruri kwigira hamwe mu isomero.',
        },
      },
      {
        id: 'proj-community-outreach',
        slug: 'nyakaliro-civic-greening-day',
        pillarId: 'leadership',
        title: {
          en: 'Nyakaliro Youth Civic & Environmental Stewardship Initiative',
          rw: 'Igikorwa cy’Urubyiruko cyo Kurengera Ibidukikije i Nyakaliro',
        },
        summary: {
          en: 'Youth-coordinated community mobilization integrating environmental care with civic literacy outreach.',
          rw: 'Ibikorwa biyobowe n’urubyiruko bihuza kubungabunga ibidukikije n’ubukangurambaga ku burere mboneragihugu.',
        },
        outcomes: {
          en: 'Documented community engagement initiative strengthening youth teamwork and local civic visibility.',
          rw: 'Igikorwa cyanditswe cyashimangiye ubufatanye bw’urubyiruko n’uruhare rwarwo mu baturage.',
        },
        location: 'Nyakaliro, Rwanda',
        year: '2026',
        status: 'in_progress',
        verified: true,
        imageUrl: COMMUNITY_IMPACT_IMG,
        imageCaption: {
          en: 'Representative documentary scene of Rwandan youth volunteers working outdoors together.',
          rw: 'Ifoto igaragaza urubyiruko rw’abakorerabushake mu gikorwa cy’umuganda n’ibidukikije.',
        },
      },
    ],
    news: [
      {
        id: 'news-platform-launch',
        slug: 'launch-of-bilingual-digital-platform',
        category: 'announcement',
        title: {
          en: 'Youth Ever Taskforce Foundation Launches Bilingual Digital Platform & Member Registry',
          rw: 'Youth Ever Taskforce Foundation Yatangije Urubuga mu Ndimi Zombi n’Ububiko bw’Abanyamuryango',
        },
        excerpt: {
          en: 'Our new institutional platform brings English and Kinyarwanda access, verified opportunities, and private-by-default youth profiles to Nyakaliro and beyond.',
          rw: 'Urubuga rushya rutanga serivisi mu Cyongereza n’Ikinyarwanda, amahirwe yagenzuwe n’ububiko bw’imyirondoro burinda ibanga ry’urubyiruko.',
        },
        body: {
          en: 'Youth Ever Taskforce Foundation has officially launched its institutional digital platform based out of Inzozi Library in Nyakaliro, Rwanda.\n\nDesigned with strict attention to truthfulness and member privacy, the platform enables young people to explore board-approved development programs, apply to vetted scholarships and internships, and maintain a private-by-default record of their skills and verified achievements.\n\nEvery public section is maintained simultaneously in English and Kinyarwanda so language is never a barrier to youth participation or institutional collaboration.',
          rw: 'Youth Ever Taskforce Foundation yatangije ku mugaragaro urubuga rwayo rwa interineti rukorera muri Inzozi Library i Nyakaliro mu Rwanda.\n\nUru rubuga rwubatswe rugamije ukuri no kurinda ibanga ry’abanyamuryango, rufasha urubyiruko kureba gahunda zemejwe n’ikigo, gusaba buruse n’imenyerezamwuga byagenzuwe, no kubika neza ibikorwa rwagezeho.\n\nIgice cyose cy’urubuga kiboneka mu Cyongereza no mu Kinyarwanda kugira ngo ururimi rutabera inzitizi urubyiruko cyangwa abafatanyabikorwa.',
        },
        author: 'Foundation Secretariat · Nyakaliro',
        publishedAt: '2026-11-20',
        featured: true,
        status: 'published',
        imageUrl: HERO_LIBRARY_IMG,
        imageCaption: {
          en: 'Representative documentary scene of youth collaborating at a library study table.',
          rw: 'Ifoto igaragaza urubyiruko ruri gukorera hamwe mu isomero.',
        },
      },
      {
        id: 'news-leadership-cohort',
        slug: 'applications-open-nyakaliro-leadership-academy',
        category: 'program-update',
        title: {
          en: 'Applications Open for the Approved Leadership & Civic Dialogue Cohort',
          rw: 'Kwiyandikisha mu Cyiciro cy’Ishuri ry’Ubuyobozi n’Ibiganiro Birafunguye',
        },
        excerpt: {
          en: 'Young people in Nyakaliro and Rwamagana are invited to apply for Saturday leadership seminars hosted at Inzozi Library.',
          rw: 'Urubyiruko rwa Nyakaliro na Rwamagana ruratumiwe gusaba kwitabira amasomo y’ubuyobozi abera muri Inzozi Library buri wa Gatandatu.',
        },
        body: {
          en: 'Following formal authorization by the foundation governance committee, registration is now open for the Nyakaliro Youth Leadership & Civic Academy.\n\nParticipants will examine ethical leadership principles, civic dialogue facilitation, and community project planning across an eight-week Saturday schedule. Interested applicants can submit their details through the Get Involved page.',
          rw: 'Nyuma yo kwemezwa n’inama y’ubuyobozi bw’ikigo, kwiyandikisha mu Ishuri ry’Ubuyobozi bw’Urubyiruko rya Nyakaliro ubu birafunguye.\n\nAbitabira baziga amahame y’ubuyobozi bwiza, kuyobora ibiganiro by’abaturage no gutegura imishinga mu gihe cy’ibyumweru umunani. Ababyifuza bashobora kohereza ubusabe binyuze ku rupapuro rwa Gira Uruhare.',
        },
        author: 'Program Coordination Desk',
        publishedAt: '2026-11-15',
        featured: false,
        status: 'published',
        imageUrl: LEADERSHIP_WORKSHOP_IMG,
        imageCaption: {
          en: 'Representative documentary scene of young adults in a civic leadership discussion.',
          rw: 'Ifoto igaragaza urubyiruko mu biganiro by’ubuyobozi.',
        },
      },
      {
        id: 'news-enterprise-brief',
        slug: 'building-accountable-youth-enterprises',
        category: 'community',
        title: {
          en: 'Why Recordkeeping & Customer Validation Come Before Capital for Youth Ventures',
          rw: 'Impamvu Ibitabo by’Imari no Gusuzuma Isoko Bibanziriza Igishoro mu Mishinga y’Urubyiruko',
        },
        excerpt: {
          en: 'Key principles shared inside our Innovation & Entrepreneurship readiness clinics in Nyakaliro.',
          rw: 'Amahame y’ingenzi atangwa mu mahugurwa yo kwihangira imirimo no gutegura imishinga i Nyakaliro.',
        },
        body: {
          en: 'Many promising youth ideas stall not from a lack of ambition, but from skipping foundational market validation and basic financial tracking.\n\nInside our approved Innovation & Entrepreneurship clinics, founders begin by documenting customer interviews, unit costs, and governance responsibilities—ensuring that when investment or grant opportunities arrive, their ventures are resilient and verifiable.',
          rw: 'Ibitekerezo byinshi byiza by’urubyiruko bidindira atari ukubura ubushake, ahubwo kubera gusimbuka igenzura ry’isoko n’inyandiko z’imari.\n\nMu mahugurwa yacu yo kwihangira imirimo, ba rwiyemezamirimo batangira bandika ibitekerezo by’abakiliya, igiciro cyo gukora n’inshingano z’ubuyobozi kugira ngo igihe amahirwe y’ishoramari abonetse basange imishinga yabo yiteguye.',
        },
        author: 'Enterprise Mentorship Circle',
        publishedAt: '2026-11-08',
        featured: false,
        status: 'published',
        imageUrl: ENTREPRENEURS_IMG,
        imageCaption: {
          en: 'Representative documentary scene of young founders reviewing business plans.',
          rw: 'Ifoto igaragaza ba rwiyemezamirimo bato basuzuma imishinga yabo.',
        },
      },
    ],
    opportunities: [
      {
        id: 'opp-leadership-fellow',
        slug: 'community-library-leadership-fellowship',
        category: 'mentorship',
        title: {
          en: 'Inzozi Library Youth Mentorship & Civic Facilitation Track',
          rw: 'Gahunda y’Ubujyanama n’Ubufasha bw’Ibiganiro muri Inzozi Library',
        },
        organization: 'Youth Ever Taskforce Foundation',
        location: 'Nyakaliro, Rwamagana, Rwanda',
        deadline: '2026-12-20',
        summary: {
          en: 'Structured peer-and-mentor placement for emerging youth organizers supporting reading clubs and digital readiness workshops.',
          rw: 'Umwanya w’ubujyanama ku rubyiruko rufasha mu matsinda yo gusoma n’amahugurwa y’ikoranabuhanga.',
        },
        description: {
          en: 'Selected youth members partner with senior mentors at Inzozi Library to co-facilitate weekly youth literacy and career readiness sessions while receiving structured leadership coaching and verified achievement certification.',
          rw: 'Abanyamuryango bazatoranywa bazakorana n’abajyanama muri Inzozi Library mu gutegura ibiganiro bya buri cyumweru, banahabwe impamyabushobozi y’ibyagezweho.',
        },
        requirements: {
          en: [
            'Active or pending Youth Ever Taskforce Foundation membership.',
            'Commitment to 4 hours per week at Inzozi Library, Nyakaliro.',
            'Strong interpersonal communication in Kinyarwanda and/or English.',
          ],
          rw: [
            'Kuba umunyamuryango cyangwa warasabye kwinjira muri Youth Ever Taskforce Foundation.',
            'Kuboneka nibura amasaha 4 mu cyumweru muri Inzozi Library i Nyakaliro.',
            'Ubushobozi bwo gukorana n’abandi mu Kinyarwanda cyangwa mu Cyongereza.',
          ],
        },
        internalApply: true,
        status: 'open',
        createdAt: '2026-11-12',
      },
      {
        id: 'opp-digital-bootcamp-cohort',
        slug: 'digital-skills-portfolio-bootcamp-2026',
        category: 'training',
        title: {
          en: 'Digital Productivity & Career Portfolio Bootcamp',
          rw: 'Amahugurwa y’Ikoranabuhanga no Gutegura Dosiye y’Akazi',
        },
        organization: 'Youth Ever Taskforce Foundation',
        location: 'Inzozi Library, Nyakaliro',
        deadline: '2026-12-15',
        summary: {
          en: 'Intensive practical training covering document collaboration, spreadsheet literacy, CV preparation, and scholarship application standards.',
          rw: 'Amahugurwa ngiro ku gukoresha inyandiko z’ikoranabuhanga, imbonerahamwe, gutegura CV no gusaba buruse.',
        },
        description: {
          en: 'Open to secondary graduates, TVET students, and undergraduates preparing for internships and scholarships. Participants leave with a complete portfolio inside the Member Portal.',
          rw: 'Yugururiwe abasoje amashuri yisumbuye, abiga TVET n’abanyeshuri ba kaminuza bitegura imenyerezamwuga na buruse.',
        },
        requirements: {
          en: [
            'Aged 17–28 and available for in-person sessions in Nyakaliro.',
            'Motivation to apply digital tools to academic or enterprise goals.',
          ],
          rw: [
            'Kuba ufite imyaka 17–28 kandi ukaboneka i Nyakaliro mu gihe cy’amahugurwa.',
            'Ubushake bwo gukoresha ikoranabuhanga mu masomo cyangwa mu mishinga.',
          ],
        },
        internalApply: true,
        status: 'open',
        createdAt: '2026-11-14',
      },
      {
        id: 'opp-venture-incubator',
        slug: 'nyakaliro-youth-enterprise-incubation-track',
        category: 'entrepreneurship',
        title: {
          en: 'Nyakaliro Youth Social Enterprise Incubation Track',
          rw: 'Gahunda yo Gukuza Imishinga y’Urubyiruko i Nyakaliro',
        },
        organization: 'YETF Investment & Entrepreneurship Pillar',
        location: 'Nyakaliro, Rwanda',
        deadline: '2027-01-15',
        summary: {
          en: 'Advisory clinic for youth teams building agribusiness, digital services, or community sustainability ventures.',
          rw: 'Ubujyanama ku matsinda y’urubyiruko akora imishinga y’ubuhinzi, serivisi z’ikoranabuhanga cyangwa ibidukikije.',
        },
        description: {
          en: 'Teams receive structured coaching on financial modeling, customer discovery, and ethical cooperative governance to prepare credible proposals.',
          rw: 'Amatsinda ahabwa ubujyanama ku kubara umutungo, gusuzuma isoko n’imiyoborere myiza y’amakoperative.',
        },
        requirements: {
          en: [
            'Team of 1–3 youth founders with a defined local problem.',
            'Willingness to document milestones transparently.',
          ],
          rw: [
            'Itsinda ry’urubyiruko 1–3 rifite umushinga ukemura ikibazo cy’aho batuye.',
            'Ubushake bwo kwandika intambwe zose mu mucyo.',
          ],
        },
        internalApply: true,
        status: 'open',
        createdAt: '2026-11-16',
      },
      {
        id: 'opp-scholarship-advisory',
        slug: 'scholarship-application-readiness-advisory',
        category: 'scholarship',
        title: {
          en: 'Higher Education & TVET Scholarship Readiness Advisory',
          rw: 'Inama n’Imyiteguro ya Buruse za Kaminuza n’Imyuga (TVET)',
        },
        organization: 'YETF Youth Database & Career Pillar',
        location: 'Inzozi Library & Online',
        deadline: '2027-01-31',
        summary: {
          en: 'Guided review of personal statements, academic transcripts organization, and referee preparation for national and regional scholarships.',
          rw: 'Ubufasha mu kunoza inyandiko zisaba buruse, gutegura impamyabumenyi n’abishingizi ku mahugurwa yo mu gihugu no hanze.',
        },
        description: {
          en: 'Provides individualized feedback on scholarship essays and achievement verification so candidates present authentic, well-evidenced applications.',
          rw: 'Itanga inama ku nyandiko zisaba buruse no kwemeza ibikorwa byagezweho kugira ngo ubusabe bw’umunyeshuri bube bwizewe.',
        },
        requirements: {
          en: [
            'Completed secondary or current undergraduate academic records.',
            'Registered Youth Ever Taskforce Foundation member account.',
          ],
          rw: [
            'Kuba warasoje amashuri yisumbuye cyangwa wiga muri kaminuza.',
            'Kuba ufite konti y’umunyamuryango wa Youth Ever Taskforce Foundation.',
          ],
        },
        internalApply: true,
        status: 'open',
        createdAt: '2026-11-17',
      },
    ],
    partners: [
      {
        id: 'partner-inzozi',
        name: 'Inzozi Library — Nyakaliro',
        sector: {
          en: 'Community Library & Learning Host',
          rw: 'Isomero ry’Abaturage n’Ihuriro ry’Ubumenyi',
        },
        description: {
          en: 'Founding community host venue in Nyakaliro providing reading spaces, seminar rooms, and educational access for youth programs.',
          rw: 'Ahantu nyamukuru i Nyakaliro hatangirwa amasomero, ibyumba by’amahugurwa n’ibikorwa by’urubyiruko.',
        },
        verifiedStatus: 'verified',
      },
      {
        id: 'partner-open-track',
        name: 'Institutional & Development Partnerships Open',
        sector: {
          en: 'Civic, Academic & Development Collaboration',
          rw: 'Ubufatanye bw’Inzego, Amashuri n’Iterambere',
        },
        description: {
          en: 'Verified partner organizations, schools, employers, and NGOs are published here once formal partnership agreements are signed.',
          rw: 'Imiryango, amashuri n’abakoresha basinyanye natwe amasezerano y’ubufatanye yemejwe bashyirwa hano mu mucyo.',
        },
        verifiedStatus: 'collaboration_open',
      },
    ],
    media: [
      {
        id: 'media-library',
        title: 'Youth Library Collaboration',
        url: HERO_LIBRARY_IMG,
        altText: {
          en: 'Young Rwandan students collaborating around a wooden library table',
          rw: 'Urubyiruko rw’Abanyarwanda ruri gufatanya kwiga mu isomero',
        },
        caption: {
          en: 'Representative documentary scene of collaborative study inside a sunlit community library.',
          rw: 'Ifoto igaragaza imyigire n’ubufatanye bw’urubyiruko mu isomero.',
        },
        category: 'library',
        isRepresentative: true,
        createdAt: '2026-11-01',
      },
      {
        id: 'media-leadership',
        title: 'Leadership & Civic Seminar',
        url: LEADERSHIP_WORKSHOP_IMG,
        altText: {
          en: 'Young Rwandan woman speaking during a community leadership seminar',
          rw: 'Umukobwa w’Umunyarwandakazi atanga igitekerezo mu mahugurwa y’ubuyobozi',
        },
        caption: {
          en: 'Representative documentary scene of participatory leadership and civic dialogue.',
          rw: 'Ifoto igaragaza ibiganiro ku buyobozi n’uruhare rw’urubyiruko.',
        },
        category: 'leadership',
        isRepresentative: true,
        createdAt: '2026-11-01',
      },
      {
        id: 'media-entrepreneurs',
        title: 'Entrepreneurship Business Planning',
        url: ENTREPRENEURS_IMG,
        altText: {
          en: 'Three young Rwandan entrepreneurs discussing business plans at a wooden desk',
          rw: 'Ba rwiyemezamirimo bato batatu b’Abanyarwanda bungurana ibitekerezo ku mushinga',
        },
        caption: {
          en: 'Representative documentary scene of youth enterprise modeling and financial planning.',
          rw: 'Ifoto igaragaza ba rwiyemezamirimo bato bategura imishinga y’ubucuruzi.',
        },
        category: 'entrepreneurship',
        isRepresentative: true,
        createdAt: '2026-11-01',
      },
      {
        id: 'media-tech',
        title: 'Technology & Innovation Workspace',
        url: TECH_INNOVATION_IMG,
        altText: {
          en: 'Young Rwandan students working side by side on laptops in a tech hub',
          rw: 'Urubyiruko rw’Abanyarwanda ruri gukora ku ikoranabuhanga na mudasobwa',
        },
        caption: {
          en: 'Representative documentary scene of peer digital literacy and software mentorship.',
          rw: 'Ifoto igaragaza ubufatanye mu ikoranabuhanga n’ubumenyi bwa mudasobwa.',
        },
        category: 'technology',
        isRepresentative: true,
        createdAt: '2026-11-01',
      },
      {
        id: 'media-community',
        title: 'Community Service & Greening',
        url: COMMUNITY_IMPACT_IMG,
        altText: {
          en: 'Young Rwandan volunteers working together outdoors on a community outreach initiative',
          rw: 'Urubyiruko rw’abakorerabushake mu gikorwa cy’umuryango n’ibidukikije mu Rwanda',
        },
        caption: {
          en: 'Representative documentary scene of youth-led community engagement outdoors.',
          rw: 'Ifoto igaragaza ibikorwa by’umuganda n’ubwitange bw’urubyiruko.',
        },
        category: 'community',
        isRepresentative: true,
        createdAt: '2026-11-01',
      },
    ],
    members: [],
    applications: [],
    inquiries: [],
    auditLogs: [
      {
        id: 'audit-init',
        actor: 'System Initializer',
        actorRole: 'system',
        action: 'REGISTRY_INITIALIZED',
        targetType: 'settings',
        targetId: 'global',
        summary: 'Initialized institutional registry with verified board-approved baseline records.',
        timestamp: '2026-11-20T08:00:00.000Z',
      },
    ],
    settings: {
      announcement: {
        active: true,
        text: {
          en: 'Membership Registration Open · Upcoming Leadership & Digital Readiness Cohorts at Inzozi Library, Nyakaliro.',
          rw: 'Kwiyandikisha kw’Abanyamuryango Birafunguye · Ibyiciro by’Ubuyobozi n’Ikoranabuhanga muri Inzozi Library, Nyakaliro.',
        },
        ctaLabel: {
          en: 'Apply Now',
          rw: 'Saba Ubu',
        },
        ctaLink: '/get-involved',
      },
      adminRegistrationOpen: true,
      membershipRegistrationOpen: true,
      contactEmail: 'contact@youthevertaskforce.org',
      contactPhone: '0787377750',
      address: 'Inzozi Library, Nyakaliro, Rwamagana District, Rwanda',
      socialLinks: {
        linkedin: 'https://www.linkedin.com',
        x: 'https://x.com',
        instagram: 'https://www.instagram.com',
      },
      updatedAt: '2026-11-20',
    },
  };
}
