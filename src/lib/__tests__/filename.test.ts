import { describe, expect, it } from 'vitest';
import {
  buildCombinedPdfFilename,
  buildCoursePdfFilenames,
  buildZipFilename,
  slugify,
  uniqueFilenameStems,
} from '../filename';

describe('filename utilities', () => {
  it('slugifies course names cleanly and handles symbols and empty input', () => {
    expect(slugify('Sistem Basis Data Lanjut')).toBe('sistem-basis-data-lanjut');
    expect(slugify('Pemrograman Web & Mobile (TI-5A)')).toBe(
      'pemrograman-web-mobile-ti-5a',
    );
    expect(slugify('   ---   ')).toBe('matkul');
    expect(slugify('')).toBe('matkul');
    expect(slugify('A'.repeat(100)).length).toBeLessThanOrEqual(60);
  });

  it('deduplicates filename stems with -2, -3 suffixes cleanly', () => {
    expect(
      uniqueFilenameStems([
        'izin-basis-data-2026-12-14',
        'izin-jaringan-2026-12-15',
        'izin-basis-data-2026-12-14',
        'izin-basis-data-2026-12-14',
      ]),
    ).toEqual([
      'izin-basis-data-2026-12-14',
      'izin-jaringan-2026-12-15',
      'izin-basis-data-2026-12-14-2',
      'izin-basis-data-2026-12-14-3',
    ]);
  });

  it('handles pre-existing numbered stems without collision', () => {
    expect(uniqueFilenameStems(['doc', 'doc-2', 'doc'])).toEqual([
      'doc',
      'doc-2',
      'doc-3',
    ]);
  });

  it('builds formatted PDF and ZIP filenames', () => {
    const names = buildCoursePdfFilenames([
      { namaMatkul: 'Algoritma & Struktur Data', tanggalIzin: '2026-12-14' },
      { namaMatkul: 'Algoritma & Struktur Data', tanggalIzin: '2026-12-14' },
      { namaMatkul: 'Kalkulus II', tanggalIzin: '2026-12-15' },
    ]);

    expect(names).toEqual([
      'izin-algoritma-struktur-data-2026-12-14.pdf',
      'izin-algoritma-struktur-data-2026-12-14-2.pdf',
      'izin-kalkulus-ii-2026-12-15.pdf',
    ]);

    expect(buildCombinedPdfFilename('2026-12-18')).toBe(
      'surat-izin-kuliah-2026-12-18.pdf',
    );
    expect(buildZipFilename('2026-12-18')).toBe(
      'surat-izin-kuliah-2026-12-18.zip',
    );
  });
});
