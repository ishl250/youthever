import crypto from 'node:crypto';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { z } from 'zod';

export class HttpError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(status: number, message: string, options?: { code?: string; details?: unknown }) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = options?.code;
    this.details = options?.details;
  }
}

export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function parseOrThrow<T>(schema: z.ZodType<T>, data: unknown): T {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new HttpError(400, 'Invalid request payload', {
      code: 'VALIDATION_ERROR',
      details: parsed.error.issues,
    });
  }
  return parsed.data;
}

export function getMaxUploadBytes(): number {
  const configuredMegabytes = process.env.MAX_UPLOAD_MB?.trim();
  if (!configuredMegabytes) return 5 * 1024 * 1024;

  const megabytes = Number(configuredMegabytes);
  if (!Number.isFinite(megabytes) || megabytes <= 0) {
    throw new Error('MAX_UPLOAD_MB must be a positive number');
  }
  return Math.floor(Math.max(1, megabytes) * 1024 * 1024);
}

export function generateId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export function generateAttendanceId(): string {
  const year = new Date().getFullYear();
  const sequence = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `YETF-${sequence}-${year}`;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizePhone(phone?: string | null): string {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 10) {
    digits = `250${digits.slice(1)}`;
  }
  return digits;
}

export function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function dedupeStrings(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const trimmed = value.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof HttpError) {
    res.status(err.status).json({
      error: err.message,
      ...(err.code ? { code: err.code } : {}),
      ...(err.details ? { issues: err.details } : {}),
    });
    return;
  }

  if (err instanceof z.ZodError) {
    res.status(400).json({ error: 'Invalid request payload', issues: err.issues });
    return;
  }

  if (typeof err === 'object' && err !== null) {
    const maybeMongoError = err as {
      code?: number;
      keyPattern?: Record<string, unknown>;
      name?: string;
      message?: string;
    };

    if (maybeMongoError.code === 11000) {
      const field = maybeMongoError.keyPattern ? Object.keys(maybeMongoError.keyPattern)[0] : undefined;
      const friendlyField =
        field === 'email'
          ? 'email address'
          : field === 'phoneNormalized'
            ? 'phone number'
            : field === 'slug'
              ? 'slug'
              : field === 'publicId'
                ? 'image'
                : field === 'dedupeKey'
                  ? 'submission'
                  : field;
      res.status(409).json({
        error: friendlyField
          ? `A record with this ${friendlyField} already exists`
          : 'A duplicate record already exists',
        code: 'DUPLICATE_RECORD',
      });
      return;
    }

    if (maybeMongoError.name === 'MulterError') {
      res.status(400).json({ error: maybeMongoError.message || 'Image upload failed' });
      return;
    }

    if (maybeMongoError.name === 'CastError') {
      res.status(400).json({ error: 'Invalid identifier supplied' });
      return;
    }
  }

  console.error('Unhandled request error:', err);
  res.status(500).json({ error: 'Internal server error' });
}
