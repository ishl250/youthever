import assert from 'node:assert/strict';
import test from 'node:test';
import { getMaxUploadBytes } from './http';
import { isAdminRegistrationOpen } from './registration';
import { adminPermissionForRoute } from './roles';
import { memberMediaUploadSchema, memberUpdateSchema, settingsUpdateSchema } from './validation';

test('maps full administrator URLs to their required permission', () => {
  assert.equal(adminPermissionForRoute('POST', '/api/admin/pages'), 'content.pages');
  assert.equal(adminPermissionForRoute('PATCH', '/api/admin/applications/app-1'), 'applications.review');
  assert.equal(adminPermissionForRoute('DELETE', '/api/admin/attendance/att-1'), 'meetings.manage');
});

test('supports Express mount-relative paths and removes query strings', () => {
  assert.equal(adminPermissionForRoute('PUT', '/pages/page-1'), 'content.pages');
  assert.equal(adminPermissionForRoute('POST', '/members/member-1?notify=true'), 'members.manage');
  assert.equal(adminPermissionForRoute('GET', '/unknown'), null);
});

test('validates member media upload metadata and protects media fields from profile updates', () => {
  assert.equal(memberMediaUploadSchema.safeParse({ kind: 'avatar' }).success, true);
  assert.equal(
    memberMediaUploadSchema.safeParse({ kind: 'document', type: 'unknown' }).success,
    false
  );
  assert.equal(
    memberMediaUploadSchema.safeParse({ kind: 'document', title: 'x'.repeat(121) }).success,
    false
  );
  assert.deepEqual(memberUpdateSchema.parse({ avatarUrl: 'https://example.com', documents: [] }), {});
});

test('rejects invalid upload-size configuration rather than disabling the limit', () => {
  const previous = process.env.MAX_UPLOAD_MB;
  try {
    process.env.MAX_UPLOAD_MB = '2.5';
    assert.equal(getMaxUploadBytes(), 2.5 * 1024 * 1024);
    process.env.MAX_UPLOAD_MB = 'invalid';
    assert.throws(() => getMaxUploadBytes(), /MAX_UPLOAD_MB must be a positive number/);
  } finally {
    if (previous === undefined) delete process.env.MAX_UPLOAD_MB;
    else process.env.MAX_UPLOAD_MB = previous;
  }
});

test('admin registration respects the stored setting and environment kill switch', () => {
  assert.equal(isAdminRegistrationOpen(true, 'true'), true);
  assert.equal(isAdminRegistrationOpen(undefined, ''), true);
  assert.equal(isAdminRegistrationOpen(false, 'true'), false);
  assert.equal(isAdminRegistrationOpen(true, 'false'), false);
  assert.equal(isAdminRegistrationOpen(undefined, 'false'), false);
  assert.equal(settingsUpdateSchema.safeParse({ adminRegistrationOpen: false }).success, true);
  assert.equal(settingsUpdateSchema.safeParse({ adminRegistrationOpen: 'false' }).success, false);
});
