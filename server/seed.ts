import mongoose from 'mongoose';
import { createInitialStore } from './seedData';
import {
  AdminModel,
  ApplicationModel,
  AuditLogModel,
  InquiryModel,
  MediaModel,
  MemberModel,
  NewsModel,
  OpportunityModel,
  PageModel,
  PartnerModel,
  ProgramModel,
  ProjectModel,
  SettingModel,
  TeamUnitModel,
} from './models';
import { hashPassword } from './auth';
import { generateId } from './http';
import { ensureDefaultAdminRoles } from './roles';

async function upsertMany<T extends { id: string }>(
  Model: mongoose.Model<any>,
  docs: T[]
): Promise<void> {
  if (docs.length === 0) return;
  await Model.bulkWrite(
    docs.map((doc) => ({
      updateOne: {
        filter: { id: doc.id },
        update: { $set: doc },
        upsert: true,
      },
    })),
    { ordered: false }
  );
}

async function seedBaselineContent(): Promise<void> {
  const initial = createInitialStore();

  await upsertMany(PageModel, initial.pages);
  await upsertMany(ProgramModel, initial.programs);
  await upsertMany(ProjectModel, initial.projects);
  await upsertMany(NewsModel, initial.news);
  await upsertMany(OpportunityModel, initial.opportunities);
  await upsertMany(PartnerModel, initial.partners);
  await upsertMany(MediaModel, initial.media);
  await upsertMany(ApplicationModel, initial.applications);
  await upsertMany(InquiryModel, initial.inquiries);

  if ((await AuditLogModel.estimatedDocumentCount()) === 0) {
    await upsertMany(AuditLogModel, initial.auditLogs);
  }

  await SettingModel.updateOne(
    { key: 'global' },
    { $setOnInsert: { key: 'global', ...initial.settings } },
    { upsert: true }
  );
}

async function seedAdminFromEnvironment(): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) return;

  const existing = await AdminModel.exists({ email });
  if (existing) return;

  const passwordHash = await hashPassword(password);
  await AdminModel.create({
    id: generateId('adm'),
    name: process.env.ADMIN_NAME?.trim() || 'Foundation Administrator',
    email,
    role: 'admin',
    passwordHash,
    createdAt: new Date().toISOString(),
  });
  console.log(`Seeded initial administrator account for ${email}`);
}

async function seedDefaultTeamUnits(): Promise<void> {
  if ((await TeamUnitModel.estimatedDocumentCount()) > 0) return;
  const now = new Date().toISOString();
  await TeamUnitModel.insertMany([
    {
      id: 'team-executive',
      key: 'executive',
      role: { en: 'Governance & Strategy', rw: 'Imiyoborere n’Icyerekezo' },
      title: { en: 'Founding Executive Taskforce', rw: 'Komite Nyobozi y’Urubyiruko' },
      description: {
        en: 'Sets institutional priorities, authorizes program curricula, and upholds transparent accountability across all five strategic pillars.',
        rw: 'Ishyiraho umurongo ngenderwaho w’ikigo, yemeza imiterere ya gahunda zose kandi ikagenzura imikorere mu nkingi eshanu.',
      },
      focus: { en: 'Board review · Institutional partnerships', rw: 'Kwemeza gahunda · Ubufatanye' },
      targetRoute: '/contact?type=partnership',
      sortOrder: 0,
      active: true,
      createdAt: now,
    },
    {
      id: 'team-programs',
      key: 'programs',
      role: { en: 'Inzozi Library Hub', rw: 'Icyicaro cya Inzozi Library' },
      title: { en: 'Programs & Mentorship Coordinators', rw: 'Abahuzabikorwa ba Gahunda n’Ubujyanama' },
      description: {
        en: 'Facilitates weekly Leadership Academy seminars, peer wellness circles, financial literacy sessions, and study hub schedules in Nyakaliro.',
        rw: 'Bayobora amasomo y’Ishuri ry’Ubuyobozi, ibiganiro ku buzima, ubumenyi bw’imari n’amatsinda yo gusoma i Nyakaliro.',
      },
      focus: { en: 'Nyakaliro cohorts · Mentor pairing', rw: 'Ibyiciro by’i Nyakaliro · Ubujyanama' },
      targetRoute: '/get-involved?track=mentor',
      sortOrder: 1,
      active: true,
      createdAt: now,
    },
    {
      id: 'team-registry',
      key: 'registry',
      role: { en: 'Data Protection & Careers', rw: 'Kurinda Amakuru n’Imirimo' },
      title: { en: 'Youth Database & Career Stewardship', rw: 'Abashinzwe Ububiko bw’Urubyiruko' },
      description: {
        en: 'Manages verified member onboarding, opportunity vetting, and privacy-by-default portfolio and achievement verification.',
        rw: 'Bagenzura iyandikwa ry’abanyamuryango, basuzuma amahirwe y’akazi na buruse kandi bakarinda umwirondoro w’abanyamuryango.',
      },
      focus: { en: 'Member privacy · Verified credentials', rw: 'Ibanga ry’amakuru · Ibyemezo byizewe' },
      targetRoute: '/member',
      sortOrder: 2,
      active: true,
      createdAt: now,
    },
    {
      id: 'team-ventures',
      key: 'ventures',
      role: { en: 'Enterprise Readiness', rw: 'Kwihangira Imirimo' },
      title: { en: 'Entrepreneurship & Community Advisory', rw: 'Inama y’Imishinga n’Abaturage' },
      description: {
        en: 'Guides youth founders on financial recordkeeping, market validation, cooperative governance, and community outreach initiatives.',
        rw: 'Ifasha ba rwiyemezamirimo bato mu kubara umutungo, gusuzuma isoko, imiyoborere y’amakoperative n’ibikorwa by’abaturage.',
      },
      focus: { en: 'Venture clinics · Civic impact', rw: 'Gutegura imishinga · Impinduka' },
      targetRoute: '/contact?type=mentorship',
      sortOrder: 3,
      active: true,
      createdAt: now,
    },
  ]);
}

export async function seedDatabase(): Promise<void> {
  await ensureDefaultAdminRoles();
  await seedDefaultTeamUnits();
  const force = process.env.SEED_DATABASE === 'true';

  if (force) {
    await seedBaselineContent();
    console.log('Baseline content upserted (SEED_DATABASE=true)');
  }

  await seedAdminFromEnvironment();
}
