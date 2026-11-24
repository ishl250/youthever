import { v2 as cloudinary } from 'cloudinary';
import { HttpError } from './http';

let configured = false;

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

function ensureConfigured(): void {
  if (!isCloudinaryConfigured()) {
    throw new HttpError(
      503,
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.'
    );
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME!.trim(),
      api_key: process.env.CLOUDINARY_API_KEY!.trim(),
      api_secret: process.env.CLOUDINARY_API_SECRET!.trim(),
      secure: true,
    });
    configured = true;
  }
}

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
}

export function uploadImageBuffer(buffer: Buffer, mimetype: string): Promise<CloudinaryUploadResult> {
  ensureConfigured();

  const folder = process.env.CLOUDINARY_FOLDER?.trim() || 'yetf';
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(mimetype)) {
    throw new HttpError(400, 'Only JPEG, PNG and WebP images are supported');
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error || !result) {
          reject(new HttpError(502, 'Cloudinary upload failed. Please try again.'));
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function uploadMemberFileBuffer(
  buffer: Buffer,
  mimetype: string,
  kind: 'avatar' | 'document'
): Promise<CloudinaryUploadResult> {
  ensureConfigured();

  const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
  const documentTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  if (kind === 'avatar' && !imageTypes.includes(mimetype)) {
    throw new HttpError(400, 'Profile photos must be JPEG, PNG, or WebP images');
  }
  if (kind === 'document' && ![...imageTypes, ...documentTypes].includes(mimetype)) {
    throw new HttpError(400, 'Documents must be PDF, Word, JPEG, PNG, or WebP files');
  }

  const isDocument = kind === 'document' && documentTypes.includes(mimetype);
  const folder = `${process.env.CLOUDINARY_FOLDER?.trim() || 'yetf'}/members/${
    kind === 'avatar' ? 'avatars' : 'documents'
  }`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: isDocument ? 'raw' : 'image',
        allowed_formats:
          kind === 'avatar'
            ? ['jpg', 'jpeg', 'png', 'webp']
            : ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'webp'],
        ...(isDocument ? {} : { transformation: [{ quality: 'auto', fetch_format: 'auto' }] }),
      },
      (error, result) => {
        if (error || !result) {
          reject(new HttpError(502, 'Cloudinary upload failed. Please try again.'));
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteCloudinaryImage(publicId: string): Promise<void> {
  ensureConfigured();
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true });
}

export async function deleteCloudinaryMemberFile(publicId: string): Promise<void> {
  ensureConfigured();
  const rawResult = await cloudinary.uploader.destroy(publicId, {
    resource_type: 'raw',
    invalidate: true,
  });
  if (rawResult.result === 'ok') return;
  if (rawResult.result !== 'not found') {
    throw new Error(`Unexpected Cloudinary raw deletion result: ${rawResult.result}`);
  }

  const imageResult = await cloudinary.uploader.destroy(publicId, {
    resource_type: 'image',
    invalidate: true,
  });
  if (imageResult.result !== 'ok' && imageResult.result !== 'not found') {
    throw new Error(`Unexpected Cloudinary image deletion result: ${imageResult.result}`);
  }
}
