import { normalizeIsoDate } from './date';

const MAX_SLUG_LENGTH = 60;

/**
 * Converts arbitrary text into an ASCII lowercase URL/file-safe slug.
 */
export function slugify(text: string, fallback = 'matkul'): string {
  const normalized = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, '');

  return normalized.length > 0 ? normalized : fallback;
}

/**
 * Deduplicates filename stems in-order by appending -2, -3, etc.
 */
export function uniqueFilenameStems(stems: string[]): string[] {
  const used = new Set<string>();
  return stems.map((rawStem) => {
    const base = rawStem.trim() || 'dokumen';
    if (!used.has(base)) {
      used.add(base);
      return base;
    }

    let counter = 2;
    while (used.has(`${base}-${counter}`)) {
      counter += 1;
    }
    const unique = `${base}-${counter}`;
    used.add(unique);
    return unique;
  });
}

/**
 * Builds deduplicated PDF filenames: izin-<slug-matkul>-<YYYY-MM-DD>.pdf
 */
export function buildCoursePdfFilenames(
  entries: ReadonlyArray<{ namaMatkul: string; tanggalIzin: string }>,
): string[] {
  const rawStems = entries.map((entry) => {
    const slug = slugify(entry.namaMatkul, 'matkul');
    const safeDate = normalizeIsoDate(entry.tanggalIzin);
    return `izin-${slug}-${safeDate}`;
  });
  return uniqueFilenameStems(rawStems).map((stem) => `${stem}.pdf`);
}

export function buildCombinedPdfFilename(tanggalSurat: string): string {
  return `surat-izin-kuliah-${normalizeIsoDate(tanggalSurat)}.pdf`;
}

export function buildZipFilename(tanggalSurat: string): string {
  return `surat-izin-kuliah-${normalizeIsoDate(tanggalSurat)}.zip`;
}
