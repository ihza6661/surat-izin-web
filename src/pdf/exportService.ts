import { pdf } from '@react-pdf/renderer';
import JSZip from 'jszip';
import { createElement } from 'react';
import { buildCoursePdfFilenames } from '../lib/filename';
import type { LetterPayload } from '../types/letter';
import { LetterDocument } from './LetterDocument';

export async function generateCombinedPdfBlob(
  letters: LetterPayload[],
): Promise<Blob> {
  if (letters.length === 0) {
    throw new Error('Pilih minimal satu mata kuliah sebelum mengunduh PDF');
  }

  const doc = createElement(LetterDocument, { letters });
  const instance = pdf(doc as Parameters<typeof pdf>[0]);
  return instance.toBlob();
}

export async function generateZipByLecturerBlob(
  letters: LetterPayload[],
  onProgress?: (done: number, total: number) => void,
): Promise<Blob> {
  if (letters.length === 0) {
    throw new Error('Pilih minimal satu mata kuliah sebelum mengunduh ZIP');
  }

  const filenames = buildCoursePdfFilenames(
    letters.map((item) => ({
      namaMatkul: item.course.namaMatkul,
      tanggalIzin: item.tanggalIzin,
    })),
  );

  const zip = new JSZip();

  for (let index = 0; index < letters.length; index += 1) {
    const letter = letters[index];
    const filename = filenames[index];
    const doc = createElement(LetterDocument, { letters: [letter] });
    const instance = pdf(doc as Parameters<typeof pdf>[0]);
    const blob = await instance.toBlob();
    zip.file(filename, blob);
    onProgress?.(index + 1, letters.length);
  }

  return zip.generateAsync({ type: 'blob' });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}
