import { validateImageFile } from './validation';

export interface ImageProcessOptions {
  maxDimension: number;
  preferredFormat: 'png' | 'jpeg';
  quality?: number;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar'));
      }
    };
    reader.onerror = () => {
      reject(new Error('Gagal membaca file gambar'));
    };
    reader.readAsDataURL(file);
  });
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('File gambar rusak atau tidak dapat diproses'));
    img.src = src;
  });
}

/**
 * Validates, resizes, and normalizes uploaded PNG/JPG/WebP images to PNG or JPEG
 * data URLs so @react-pdf/renderer (which only embeds PNG/JPEG) can render them cleanly.
 */
export async function processUploadedImage(
  file: File,
  options: ImageProcessOptions,
): Promise<string> {
  const validation = validateImageFile(file);
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadHtmlImage(rawDataUrl);

  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;

  if (!width || !height) {
    throw new Error('Dimensi gambar tidak valid');
  }

  const maxSide = Math.max(width, height);
  const scale =
    maxSide > options.maxDimension ? options.maxDimension / maxSide : 1;
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  // Keep original data URL when already PNG/JPEG and within dimension budget
  const isAlreadySupported =
    (file.type === 'image/png' && options.preferredFormat === 'png') ||
    (file.type === 'image/jpeg' && options.preferredFormat === 'jpeg');

  if (isAlreadySupported && scale === 1) {
    return rawDataUrl;
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan gambar kanvas');
  }

  if (options.preferredFormat === 'jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const targetMime =
    options.preferredFormat === 'png' ? 'image/png' : 'image/jpeg';
  const quality = options.quality ?? 0.88;

  return canvas.toDataURL(targetMime, quality);
}
