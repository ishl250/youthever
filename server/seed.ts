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

export async function seedDatabase(): Promise<void> {
  await ensureDefaultAdminRoles();
  const force = process.env.SEED_DATABASE === 'true';
  const hasContent = (await PageModel.estimatedDocumentCount()) > 0;

  if (!hasContent || force) {
    await seedBaselineContent();
    console.log(force ? 'Baseline content upserted (SEED_DATABASE=true)' : 'Baseline content seeded');
  }

  await seedAdminFromEnvironment();
}
