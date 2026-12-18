import { Trash2, Upload } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { processUploadedImage } from '../lib/imageProcessor';

interface ImageUploadFieldProps {
  label: string;
  helperText: string;
  value: string | null;
  preferredFormat: 'png' | 'jpeg';
  maxDimension: number;
  onChange: (dataUrl: string | null) => void;
}

export function ImageUploadField({
  label,
  helperText,
  value,
  preferredFormat,
  maxDimension,
  onChange,
}: ImageUploadFieldProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setError(null);
    setIsProcessing(true);
    try {
      const dataUrl = await processUploadedImage(file, {
        maxDimension,
        preferredFormat,
      });
      onChange(dataUrl);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal memproses gambar';
      setError(message);
    } finally {
      setIsProcessing(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }

  function handleRemove() {
    setError(null);
    onChange(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }

  return (
    <div className="border border-[#D4D4D0] bg-[#FFFFFF] p-4">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold uppercase tracking-wider text-[#111111]"
          >
            {label}
          </label>
          <p className="mt-1 text-xs text-[#52524E]">{helperText}</p>
        </div>

        {value ? (
          <button
            type="button"
            onClick={handleRemove}
            className="inline-flex h-8 shrink-0 items-center gap-1 border border-[#B91C1C] px-2 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#B91C1C] hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hapus</span>
          </button>
        ) : null}
      </div>

      {value ? (
        <div className="mt-2 flex items-center justify-between gap-4 border border-[#D4D4D0] bg-[#F7F6F2] p-2">
          <img
            src={value}
            alt={label}
            className="max-h-16 max-w-[160px] object-contain bg-white p-1"
          />
          <label
            htmlFor={inputId}
            className="cursor-pointer border border-[#111111] bg-white px-3 py-1.5 text-xs font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
          >
            Ganti Gambar
          </label>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className="mt-2 flex h-12 cursor-pointer items-center justify-center gap-2 border border-dashed border-[#111111] bg-[#F7F6F2] px-4 text-xs font-medium text-[#111111] transition-colors hover:bg-[#EAE8E1]"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>{isProcessing ? 'Memproses gambar...' : 'Pilih File PNG, JPG, atau WebP'}</span>
        </label>
      )}

      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
        disabled={isProcessing}
        className="sr-only"
      />

      {error ? (
        <p className="mt-2 text-xs font-medium text-[#B91C1C]">{error}</p>
      ) : null}
    </div>
  );
}
