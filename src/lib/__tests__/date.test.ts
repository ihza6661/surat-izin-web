import { describe, expect, it } from 'vitest';
import {
  formatDateIndonesia,
  formatDayAndDateIndonesia,
  getDateForDayInReferenceWeek,
  getTodayIsoDate,
  normalizeIsoDate,
  parseIsoDateSafe,
} from '../date';

describe('date utilities', () => {
  const fallback = new Date(2026, 11, 18); // Jumat, 18 Desember 2026

  it('formats local today ISO date without UTC shift', () => {
    const lateNightLocal = new Date(2026, 11, 18, 23, 55, 0);
    expect(getTodayIsoDate(lateNightLocal)).toBe('2026-12-18');
  });

  it('formats Indonesian dates accurately', () => {
    expect(formatDateIndonesia('2026-12-18', fallback)).toBe('18 Desember 2026');
    expect(formatDayAndDateIndonesia('2026-12-18', fallback)).toBe(
      'Jumat, 18 Desember 2026',
    );
  });

  it('falls back safely when date input is empty, malformed, or calendar-invalid', () => {
    const invalidInputs = [
      '',
      '   ',
      null,
      undefined,
      'bukan-tanggal',
      '2026-13-01',
      '2026-02-30',
      '2026-04-31',
    ];

    for (const input of invalidInputs) {
      const parsed = parseIsoDateSafe(input, fallback);
      expect(Number.isNaN(parsed.getTime())).toBe(false);
      expect(normalizeIsoDate(input, fallback)).toBe('2026-12-18');
      expect(formatDateIndonesia(input, fallback)).toBe('18 Desember 2026');
      expect(formatDayAndDateIndonesia(input, fallback)).not.toContain('NaN');
    }
  });

  it('computes Senin..Sabtu dates within the reference Monday-Sunday week', () => {
    // Reference: Jumat, 18 Desember 2026 (Monday of that week is 2026-12-14)
    expect(getDateForDayInReferenceWeek('2026-12-18', 'Senin', fallback)).toBe(
      '2026-12-14',
    );
    expect(getDateForDayInReferenceWeek('2026-12-18', 'Selasa', fallback)).toBe(
      '2026-12-15',
    );
    expect(getDateForDayInReferenceWeek('2026-12-18', 'Rabu', fallback)).toBe(
      '2026-12-16',
    );
    expect(getDateForDayInReferenceWeek('2026-12-18', 'Kamis', fallback)).toBe(
      '2026-12-17',
    );
    expect(getDateForDayInReferenceWeek('2026-12-18', 'Jumat', fallback)).toBe(
      '2026-12-18',
    );
    expect(getDateForDayInReferenceWeek('2026-12-18', 'Sabtu', fallback)).toBe(
      '2026-12-19',
    );
  });

  it('handles Sunday reference date and year-end rollover correctly', () => {
    // Sunday, 20 Desember 2026 belongs to Monday 2026-12-14 .. Sunday 2026-12-20
    expect(getDateForDayInReferenceWeek('2026-12-20', 'Senin', fallback)).toBe(
      '2026-12-14',
    );
    expect(getDateForDayInReferenceWeek('2026-12-20', 'Sabtu', fallback)).toBe(
      '2026-12-19',
    );

    // Wednesday, 30 Desember 2026 -> Monday 2026-12-28, Saturday 2027-01-02
    expect(getDateForDayInReferenceWeek('2026-12-30', 'Senin', fallback)).toBe(
      '2026-12-28',
    );
    expect(getDateForDayInReferenceWeek('2026-12-30', 'Sabtu', fallback)).toBe(
      '2027-01-02',
    );
  });
});
