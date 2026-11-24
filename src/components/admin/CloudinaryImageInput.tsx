import { useId, useState } from 'react';
import { toast } from 'sonner';
import { UploadCloud, X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { adminApi, type CloudinaryUploadResult } from '@/src/services/api';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export function CloudinaryImageInput({
  value,
  onChange,
  onUploaded,
  token,
  label = 'Image',
}: {
  value: string;
  onChange: (url: string) => void;
  onUploaded?: (result: CloudinaryUploadResult) => void;
  token: string | null;
  label?: string;
}) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error('Only JPEG, PNG and WebP images are supported');
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error('Image must be 5 MB or smaller');
      return;
    }

    setUploading(true);
    try {
      const result = await adminApi.uploadImage(token, file);
      onChange(result.url);
      onUploaded?.(result);
      toast.success('Image uploaded to Cloudinary');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId}>{label}</Label>
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={inputId}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-[#D8E2DC] bg-white px-3 text-xs font-semibold text-[#174B3A] hover:bg-[#ECF3EE]"
        >
          <UploadCloud className="h-4 w-4" aria-hidden="true" />
          <span>{uploading ? 'Uploading...' : 'Upload to Cloudinary'}</span>
        </label>
        <Input
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={handleFile}
          disabled={uploading}
        />
        {value && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange('')}
            disabled={uploading}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove</span>
          </Button>
        )}
      </div>
      {value ? (
        <div className="aspect-[16/9] w-full max-w-xs overflow-hidden rounded-lg border border-[#D8E2DC] bg-[#ECF3EE]">
          <ResponsiveImage
            src={value}
            alt={label}
            fallbackTitle={label}
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <p className="text-xs text-[#4D5B56]">
          JPEG, PNG or WebP up to 5 MB. Images are stored on Cloudinary.
        </p>
      )}
    </div>
  );
}
