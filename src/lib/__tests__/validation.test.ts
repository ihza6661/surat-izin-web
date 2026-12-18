import { describe, expect, it } from 'vitest';
import { SAMPLE_PROFILE } from '../sampleData';
import {
  MAX_IMAGE_BYTES,
  validateImageFile,
  validateProfileImport,
} from '../validation';

describe('profile JSON validation', () => {
  it('accepts valid JSON string and object payloads', () => {
    const fromObj = validateProfileImport(SAMPLE_PROFILE);
    expect(fromObj.ok).toBe(true);

    const fromJson = validateProfileImport(JSON.stringify(SAMPLE_PROFILE));
    expect(fromJson.ok).toBe(true);
    if (fromJson.ok) {
      expect(fromJson.data.student.nama).toBe('Budi Santoso');
      expect(fromJson.data.courses).toHaveLength(4);
    }
  });

  it('defaults optional student and guardian fields gracefully', () => {
    const minimal = {
      student: {
        nama: 'Ani',
        nim: '12345',
        prodi: 'Informatika',
        semesterAtauKelas: '3A',
        kota: 'Bandung',
      },
      courses: [
        {
          namaMatkul: 'Matematika Diskrit',
          namaDosen: 'Dr. Rina',
          sapaanDosen: 'Ibu',
          hari: 'Rabu',
        },
      ],
    };

    const res = validateProfileImport(minimal);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.student.fakultas).toBe('');
      expect(res.data.student.kampus).toBe('');
      expect(res.data.guardian.hubungan).toBe('Orang Tua / Wali');
      expect(res.data.courses[0].id).toBe('mk-1');
    }
  });

  it('deduplicates duplicate course ids during import', () => {
    const payload = {
      ...SAMPLE_PROFILE,
      courses: [
        { ...SAMPLE_PROFILE.courses[0], id: 'dup' },
        { ...SAMPLE_PROFILE.courses[1], id: 'dup' },
      ],
    };

    const res = validateProfileImport(payload);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.courses[0].id).toBe('dup');
      expect(res.data.courses[1].id).not.toBe('dup');
    }
  });

  it('rejects malformed JSON, unsupported version, and invalid course fields', () => {
    expect(validateProfileImport('{invalid json').ok).toBe(false);
    expect(validateProfileImport([]).ok).toBe(false);
    expect(validateProfileImport({ ...SAMPLE_PROFILE, version: 99 }).ok).toBe(
      false,
    );

    const badDay = validateProfileImport({
      ...SAMPLE_PROFILE,
      courses: [{ ...SAMPLE_PROFILE.courses[0], hari: 'Minggu' }],
    });
    expect(badDay.ok).toBe(false);

    const badSalutation = validateProfileImport({
      ...SAMPLE_PROFILE,
      courses: [{ ...SAMPLE_PROFILE.courses[0], sapaanDosen: 'Prof' }],
    });
    expect(badSalutation.ok).toBe(false);

    const emptyCourseName = validateProfileImport({
      ...SAMPLE_PROFILE,
      courses: [{ ...SAMPLE_PROFILE.courses[0], namaMatkul: '   ' }],
    });
    expect(emptyCourseName.ok).toBe(false);
  });
});

describe('image file validation', () => {
  it('accepts PNG, JPEG, and WebP within 5 MB', () => {
    expect(validateImageFile({ type: 'image/png', size: 1024 }).ok).toBe(true);
    expect(validateImageFile({ type: 'image/jpeg', size: 2048 }).ok).toBe(true);
    expect(validateImageFile({ type: 'image/webp', size: 4096 }).ok).toBe(true);
  });

  it('rejects unsupported MIME types, empty files, and oversized images', () => {
    expect(validateImageFile({ type: 'image/svg+xml', size: 1024 }).ok).toBe(
      false,
    );
    expect(validateImageFile({ type: 'application/pdf', size: 1024 }).ok).toBe(
      false,
    );
    expect(validateImageFile({ type: 'image/png', size: 0 }).ok).toBe(false);
    expect(
      validateImageFile({ type: 'image/png', size: MAX_IMAGE_BYTES + 1 }).ok,
    ).toBe(false);
  });
});
