export function getAllowedOrigins(): Set<string> {
  return new Set(
    [
      'https://youthever.vercel.app',
      'https://youthevertaskforce.onrender.com',
      process.env.APP_URL?.trim(),
      ...(process.env.ALLOWED_ORIGINS?.split(',').map((origin) => origin.trim()) || []),
    ]
      .filter((origin): origin is string => Boolean(origin))
      .map((origin) => origin.replace(/\/$/, ''))
  );
}
