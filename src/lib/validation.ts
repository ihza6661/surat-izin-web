import type {
  AppProfileData,
  Course,
  DayOfWeek,
  Guardian,
  LecturerSalutation,
  Student,
} from '../types/letter';
import { COURSE_DAYS } from './date';

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export const ALLOWED_IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(
  obj: Record<string, unknown>,
  key: string,
  fallback = '',
): string | null {
  const val = obj[key];
  if (val === undefined || val === null) {
    return fallback;
  }
  if (typeof val !== 'string') {
    return null;
  }
  return val.trim();
}

function isValidDayOfWeek(value: unknown): value is DayOfWeek {
  return typeof value === 'string' && COURSE_DAYS.includes(value as DayOfWeek);
}

function isValidSalutation(value: unknown): value is LecturerSalutation {
  return value === 'Bapak' || value === 'Ibu';
}

function validateStudent(raw: unknown): ValidationResult<Student> {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Data mahasiswa tidak valid' };
  }

  const nama = readString(raw, 'nama');
  const nim = readString(raw, 'nim');
  const prodi = readString(raw, 'prodi');
  const fakultas = readString(raw, 'fakultas', '');
  const kampus = readString(raw, 'kampus', '');
  const semesterAtauKelas = readString(raw, 'semesterAtauKelas');
  const kota = readString(raw, 'kota');

  if (
    nama === null ||
    nim === null ||
    prodi === null ||
    fakultas === null ||
    kampus === null ||
    semesterAtauKelas === null ||
    kota === null
  ) {
    return {
      ok: false,
      error: 'Kolom biodata mahasiswa harus berupa teks yang valid',
    };
  }

  return {
    ok: true,
    data: {
      nama,
      nim,
      prodi,
      fakultas,
      kampus,
      semesterAtauKelas,
      kota,
    },
  };
}

function validateGuardian(raw: unknown): ValidationResult<Guardian> {
  if (raw === undefined || raw === null) {
    return {
      ok: true,
      data: { nama: '', hubungan: 'Orang Tua / Wali' },
    };
  }

  if (!isRecord(raw)) {
    return { ok: false, error: 'Data orang tua atau wali tidak valid' };
  }

  const nama = readString(raw, 'nama', '');
  const hubunganRaw = readString(raw, 'hubungan', 'Orang Tua / Wali');

  if (nama === null || hubunganRaw === null) {
    return {
      ok: false,
      error: 'Kolom orang tua atau wali harus berupa teks yang valid',
    };
  }

  return {
    ok: true,
    data: {
      nama,
      hubungan: hubunganRaw || 'Orang Tua / Wali',
    },
  };
}

function validateCourses(raw: unknown): ValidationResult<Course[]> {
  if (!Array.isArray(raw)) {
    return { ok: false, error: 'Daftar mata kuliah harus berupa array' };
  }

  const usedIds = new Set<string>();
  const courses: Course[] = [];

  for (let index = 0; index < raw.length; index += 1) {
    const item = raw[index];
    if (!isRecord(item)) {
      return {
        ok: false,
        error: `Data mata kuliah baris ke-${index + 1} tidak valid`,
      };
    }

    const rawId = readString(item, 'id', '');
    const namaMatkul = readString(item, 'namaMatkul');
    const namaDosen = readString(item, 'namaDosen');
    const jam = readString(item, 'jam', '');
    const ruang = readString(item, 'ruang', '');
    const sapaanDosen = item.sapaanDosen;
    const hari = item.hari;

    if (
      rawId === null ||
      namaMatkul === null ||
      namaDosen === null ||
      jam === null ||
      ruang === null
    ) {
      return {
        ok: false,
        error: `Kolom teks pada mata kuliah baris ke-${index + 1} tidak valid`,
      };
    }

    if (!namaMatkul) {
      return {
        ok: false,
        error: `Nama mata kuliah baris ke-${index + 1} tidak boleh kosong`,
      };
    }

    if (!namaDosen) {
      return {
        ok: false,
        error: `Nama dosen pada mata kuliah "${namaMatkul}" tidak boleh kosong`,
      };
    }

    if (!isValidSalutation(sapaanDosen)) {
      return {
        ok: false,
        error: `Sapaan dosen pada "${namaMatkul}" harus "Bapak" atau "Ibu"`,
      };
    }

    if (!isValidDayOfWeek(hari)) {
      return {
        ok: false,
        error: `Hari kuliah pada "${namaMatkul}" harus antara Senin hingga Sabtu`,
      };
    }

    let id = rawId || `mk-${index + 1}`;
    while (usedIds.has(id)) {
      id = `${id}-${index + 1}`;
    }
    usedIds.add(id);

    courses.push({
      id,
      namaMatkul,
      namaDosen,
      sapaanDosen,
      hari,
      jam,
      ruang,
    });
  }

  return { ok: true, data: courses };
}

/**
 * Validates and normalizes JSON profile import (either raw JSON string or object).
 */
export function validateProfileImport(
  raw: unknown,
): ValidationResult<AppProfileData> {
  let parsed: unknown = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { ok: false, error: 'File JSON tidak dapat dibaca, periksa formatnya' };
    }
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'Struktur file JSON harus berupa objek utama' };
  }

  if (parsed.version !== undefined && parsed.version !== 1) {
    return {
      ok: false,
      error: 'Versi berkas backup tidak dikenali, gunakan berkas dari aplikasi ini',
    };
  }

  const studentRes = validateStudent(parsed.student);
  if (!studentRes.ok) {
    return studentRes;
  }

  const guardianRes = validateGuardian(parsed.guardian);
  if (!guardianRes.ok) {
    return guardianRes;
  }

  const coursesRes = validateCourses(parsed.courses);
  if (!coursesRes.ok) {
    return coursesRes;
  }

  return {
    ok: true,
    data: {
      version: 1,
      student: studentRes.data,
      guardian: guardianRes.data,
      courses: coursesRes.data,
    },
  };
}

/**
 * Validates image MIME type (PNG, JPEG, WebP) and byte size.
 */
export function validateImageFile(
  file: { type: string; size: number },
  maxBytes: number = MAX_IMAGE_BYTES,
): { ok: true } | { ok: false; error: string } {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return {
      ok: false,
      error: 'Format gambar harus PNG, JPG, atau WebP',
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      error: 'File gambar kosong atau rusak',
    };
  }

  if (file.size > maxBytes) {
    const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return {
      ok: false,
      error: `Ukuran file terlalu besar, maksimal ${maxMb} MB`,
    };
  }

  return { ok: true };
}
