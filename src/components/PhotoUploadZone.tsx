import React, { useRef, useState } from 'react';
import { Lock, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { readPhotoPrivately } from '../services/storageService';
import { UploadedPhoto } from '../types/pixora';

interface PhotoUploadZoneProps {
  photos: UploadedPhoto[];
  onChange: (photos: UploadedPhoto[]) => void;
  multiple?: boolean;
  maxPhotos?: number;
  label?: string;
  helperText?: string;
  selectedPhotoId?: string;
  onSelectPhoto?: (id: string) => void;
}

export function PhotoUploadZone({
  photos,
  onChange,
  multiple = true,
  maxPhotos = 20,
  label = 'Upload your photographs',
  helperText = 'JPG, PNG, or WEBP up to 15 MB per file.',
  selectedPhotoId,
  onSelectPhoto,
}: PhotoUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    setIsReading(true);

    try {
      const files = Array.from(fileList).slice(0, multiple ? maxPhotos - photos.length : 1);
      if (files.length === 0 && photos.length >= maxPhotos) {
        setErrorMsg(`Maximum of ${maxPhotos} photos reached for this studio batch.`);
        return;
      }

      const loaded: UploadedPhoto[] = [];
      for (const file of files) {
        const photo = await readPhotoPrivately(file);
        loaded.push(photo);
      }

      const next = multiple ? [...photos, ...loaded] : loaded;
      onChange(next);
      if (loaded.length > 0 && onSelectPhoto) {
        onSelectPhoto(loaded[0].id);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setIsReading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const removePhoto = (id: string) => {
    const next = photos.filter((p) => p.id !== id);
    onChange(next);
    if (selectedPhotoId === id && onSelectPhoto && next[0]) {
      onSelectPhoto(next[0].id);
    }
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-xl border border-dashed p-5 transition-colors ${
          isDragging
            ? 'border-[#123D2A] bg-[#123D2A]/5'
            : 'border-[#123D2A]/25 bg-white hover:border-[#C6A15B]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          className="hidden"
          onChange={(e) => void handleFiles(e.target.files)}
        />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#F8F5EC] border border-[#E8E6DF] flex items-center justify-center shrink-0">
              <Upload className="w-4 h-4 text-[#123D2A]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#123D2A]">{label}</p>
              <p className="text-xs text-[#52635A] mt-0.5">
                {isReading ? 'Validating & reading privately...' : `Drag and drop or browse · ${helperText}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            {photos.length > 0 && !multiple ? 'Change Photo' : 'Choose Files'}
          </button>
        </div>

        <div className="mt-3 pt-3 border-t border-[#E8E6DF] flex items-center gap-2 text-xs text-[#52635A]">
          <Lock className="w-3.5 h-3.5 text-[#123D2A] shrink-0" />
          <span>
            Private order upload: your photographs stay strictly confidential and are used exclusively to craft your order.
          </span>
        </div>
      </div>

      {errorMsg && (
        <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {errorMsg}
        </p>
      )}

      {photos.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#52635A]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#123D2A]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C6A15B]" />
              {photos.length} private {photos.length === 1 ? 'photo' : 'photos'} attached
            </span>
            {multiple && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="text-xs text-[#52635A] hover:text-red-700 underline underline-offset-2"
              >
                Remove all
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
            {photos.map((photo) => {
              const isSelected = selectedPhotoId === photo.id;
              return (
                <div
                  key={photo.id}
                  onClick={() => onSelectPhoto?.(photo.id)}
                  className={`group relative aspect-square rounded-lg overflow-hidden border bg-[#E8E6DF] cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#C6A15B] ring-2 ring-[#C6A15B]/40'
                      : 'border-[#E8E6DF] hover:border-[#123D2A]/40'
                  }`}
                >
                  <img
                    src={photo.dataUrl}
                    alt={photo.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label={`Remove ${photo.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      removePhoto(photo.id);
                    }}
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-md bg-white/95 text-[#123D2A] hover:text-red-700 flex items-center justify-center shadow-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
