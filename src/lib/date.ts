import type { DayOfWeek } from '../types/letter';

export const COURSE_DAYS: readonly DayOfWeek[] = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

export const DAY_NAMES_ID: readonly string[] = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

export const MONTH_NAMES_ID: readonly string[] = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const COURSE_DAY_INDEX: Record<DayOfWeek, number> = {
  Senin: 0,
  Selasa: 1,
  Rabu: 2,
  Kamis: 3,
  Jumat: 4,
  Sabtu: 5,
};

function toLocalDateMidnight(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatDateToIso(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function resolveFallbackDate(fallbackDate?: Date): Date {
  if (fallbackDate && !Number.isNaN(fallbackDate.getTime())) {
    return toLocalDateMidnight(fallbackDate);
  }
  return toLocalDateMidnight(new Date());
}

/**
 * Returns today's local date formatted as YYYY-MM-DD without UTC drift.
 */
export function getTodayIsoDate(now?: Date): string {
  return formatDateToIso(resolveFallbackDate(now));
}

/**
 * Parses an ISO YYYY-MM-DD string safely into a local midnight Date.
 * Falls back safely on empty, malformed, or calendar-overflow strings.
 */
export function parseIsoDateSafe(
  input: string | undefined | null,
  fallbackDate?: Date,
): Date {
  const fallback = resolveFallbackDate(fallbackDate);
  if (typeof input !== 'string') {
    return fallback;
  }

  const trimmed = input.trim();
  const match = ISO_DATE_PATTERN.exec(trimmed);
  if (!match) {
    return fallback;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return fallback;
  }

  const candidate = new Date(year, month - 1, day);
  if (
    Number.isNaN(candidate.getTime()) ||
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return fallback;
  }

  return candidate;
}

/**
 * Normalizes any ISO date input into a guaranteed valid YYYY-MM-DD string.
 */
export function normalizeIsoDate(
  input: string | undefined | null,
  fallbackDate?: Date,
): string {
  return formatDateToIso(parseIsoDateSafe(input, fallbackDate));
}

/**
 * Formats a date as Indonesian long date, e.g. "18 Desember 2026".
 */
export function formatDateIndonesia(
  isoDate: string | undefined | null,
  fallbackDate?: Date,
): string {
  const parsed = parseIsoDateSafe(isoDate, fallbackDate);
  const day = parsed.getDate();
  const monthName = MONTH_NAMES_ID[parsed.getMonth()];
  const year = parsed.getFullYear();
  return `${day} ${monthName} ${year}`;
}

/**
 * Formats a date with weekday in Indonesian, e.g. "Jumat, 18 Desember 2026".
 */
export function formatDayAndDateIndonesia(
  isoDate: string | undefined | null,
  fallbackDate?: Date,
): string {
  const parsed = parseIsoDateSafe(isoDate, fallbackDate);
  const dayName = DAY_NAMES_ID[parsed.getDay()];
  return `${dayName}, ${formatDateIndonesia(formatDateToIso(parsed), fallbackDate)}`;
}

/**
 * Calculates the YYYY-MM-DD date for targetDay (Senin..Sabtu) within the
 * Monday-to-Sunday week containing referenceIsoDate.
 */
export function getDateForDayInReferenceWeek(
  referenceIsoDate: string | undefined | null,
  targetDay: DayOfWeek,
  fallbackDate?: Date,
): string {
  const ref = parseIsoDateSafe(referenceIsoDate, fallbackDate);
  const jsDay = ref.getDay();
  const offsetToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(
    ref.getFullYear(),
    ref.getMonth(),
    ref.getDate() + offsetToMonday,
  );
  const targetOffset = COURSE_DAY_INDEX[targetDay];
  const targetDate = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + targetOffset,
  );
  return formatDateToIso(targetDate);
}
