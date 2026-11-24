import mongoose from 'mongoose';
import { AuditLogModel, SettingModel } from './models';
import { createInitialStore } from './seedData';
import { escapeRegex, generateId, HttpError, nowIso } from './http';
import { toSafeSlug } from '../src/utils/cmsHelpers';

export async function getSettings() {
  const initial = createInitialStore().settings;
  return SettingModel.findOneAndUpdate(
    { key: 'global' },
    { $setOnInsert: { key: 'global', ...initial } },
    { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
  );
}

export async function appendAuditLog(
  actor: string,
  actorRole: 'admin' | 'member' | 'system',
  action: string,
  targetType: string,
  targetId: string,
  summary: string
): Promise<void> {
  await AuditLogModel.create({
    id: generateId('audit'),
    actor,
    actorRole,
    action,
    targetType,
    targetId,
    summary,
    timestamp: nowIso(),
  });
}

export async function uniqueSlug(
  Model: mongoose.Model<any>,
  input: string,
  excludeId?: string
): Promise<string> {
  const root = toSafeSlug(input) || 'record';
  let candidate = root;
  let suffix = 2;

  while (
    await Model.exists({
      slug: candidate,
      ...(excludeId ? { id: { $ne: excludeId } } : {}),
    })
  ) {
    candidate = `${root}-${suffix}`;
    suffix += 1;
    if (suffix > 500) {
      throw new HttpError(409, 'Unable to generate a unique slug');
    }
  }

  return candidate;
}

export async function assertUniqueTitle(
  Model: mongoose.Model<any>,
  title: string,
  excludeId?: string,
  field = 'title.en'
): Promise<void> {
  const normalized = title.trim();
  if (!normalized) return;

  const query: Record<string, unknown> = {
    [field]: { $regex: `^${escapeRegex(normalized)}$`, $options: 'i' },
  };
  if (excludeId) {
    query.id = { $ne: excludeId };
  }

  const existing = await Model.exists(query);
  if (existing) {
    throw new HttpError(409, 'A record with this title or name already exists');
  }
}
