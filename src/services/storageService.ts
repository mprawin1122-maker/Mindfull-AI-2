import { UploadedPhoto } from '../types/pixora';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
]);

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePhotoFile(file: File): ValidationResult {
  if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    return {
      valid: false,
      error: `Unsupported file "${file.name}". Please upload JPG, PNG, or WEBP photographs.`,
    };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 15 MB studio upload limit.`,
    };
  }
  return { valid: true };
}

/**
 * Private client-side photo reader.
 * In production with Firebase Storage or Supabase Storage, replace this
 * with an authenticated signed-URL upload scoped strictly to orderId & userId.
 */
export function readPhotoPrivately(file: File): Promise<UploadedPhoto> {
  return new Promise((resolve, reject) => {
    const validation = validatePhotoFile(file);
    if (!validation.valid) {
      reject(new Error(validation.error));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      resolve({
        id: `photo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type,
        dataUrl: result,
        caption: '',
        transform: {
          zoom: 1,
          rotate: 0,
          panX: 0,
          panY: 0,
        },
        uploadedAt: new Date().toISOString(),
      });
    };
    reader.onerror = () => reject(new Error(`Unable to read "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export function safeLoadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeSaveJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded (e.g., large base64 previews); fail silently without crashing UI
  }
}
