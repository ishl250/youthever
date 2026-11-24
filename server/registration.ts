export function isAdminRegistrationOpen(
  settingsOpen: boolean | undefined,
  environmentValue = process.env.ADMIN_REGISTRATION_OPEN
): boolean {
  return environmentValue !== 'false' && settingsOpen !== false;
}
