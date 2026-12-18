import type { LetterPayload } from '../types/letter';
import { formatDateIndonesia, formatDayAndDateIndonesia } from './date';

export interface BiodataRow {
  label: string;
  value: string;
}

export interface ScheduleRow {
  label: string;
  value: string;
}

export interface LetterCopy {
  dateHeader: string;
  subject: string;
  attachmentLine: string | null;
  salutationLine: string;
  lecturerCourseLine: string;
  placeLine: string;
  openingGreeting: string;
  openingIntro: string;
  biodataRows: BiodataRow[];
  bodyLead: string;
  scheduleRows: ScheduleRow[];
  reasonParagraph: string;
  closingParagraph: string;
  closingThanks: string;
  guardianHeading: string;
  guardianRelation: string;
  guardianName: string;
  studentHeading: string;
  studentRoleLabel: string;
  studentName: string;
  studentNimLine: string;
  hasAttachmentImage: boolean;
  attachmentLabel: string;
}

/**
 * Formats the user's reason text into a grammatically complete Indonesian clause.
 */
export function formatReasonSentence(alasan: string): string {
  const trimmed = alasan.trim().replace(/\s+/g, ' ');
  if (!trimmed) {
    return 'Adapun ketidakhadiran saya dikarenakan adanya keperluan mendesak yang tidak dapat ditinggalkan.';
  }

  const withPeriod = /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
  const startsWithBecause = /^(dikarenakan|karena|sebab)\b/i.test(withPeriod);
  if (startsWithBecause) {
    const normalized =
      withPeriod.charAt(0).toLowerCase() + withPeriod.slice(1);
    return `Adapun ketidakhadiran saya ${normalized}`;
  }

  const startsWithVerbOrState = /^(sedang|mengalami|terdapat|mengikuti|menghadiri|harus|perlu)\b/i.test(
    withPeriod,
  );
  if (startsWithVerbOrState) {
    const normalized =
      withPeriod.charAt(0).toLowerCase() + withPeriod.slice(1);
    return `Adapun ketidakhadiran saya dikarenakan ${normalized}`;
  }

  return `Adapun ketidakhadiran saya dikarenakan ${withPeriod.charAt(0).toLowerCase()}${withPeriod.slice(1)}`;
}

/**
 * Builds canonical formal Indonesian letter text shared between HTML preview and PDF.
 */
export function buildLetterCopy(payload: LetterPayload): LetterCopy {
  const { student, guardian, course } = payload;

  const kota = student.kota.trim() || 'Kota';
  const formattedLetterDate = formatDateIndonesia(payload.tanggalSurat);
  const formattedLeaveDate = formatDayAndDateIndonesia(payload.tanggalIzin);

  const hasAttachmentImage =
    payload.includeLampiran && Boolean(payload.assets.lampiranDataUrl);

  const biodataRows: BiodataRow[] = [
    { label: 'Nama', value: student.nama.trim() || '-' },
    { label: 'NIM / NPM', value: student.nim.trim() || '-' },
    { label: 'Program Studi', value: student.prodi.trim() || '-' },
    {
      label: 'Semester / Kelas',
      value: student.semesterAtauKelas.trim() || '-',
    },
  ];

  if (student.fakultas.trim()) {
    biodataRows.push({ label: 'Fakultas', value: student.fakultas.trim() });
  }
  if (student.kampus.trim()) {
    biodataRows.push({
      label: 'Perguruan Tinggi',
      value: student.kampus.trim(),
    });
  }

  const scheduleRows: ScheduleRow[] = [
    { label: 'Hari / Tanggal', value: formattedLeaveDate },
    { label: 'Mata Kuliah', value: course.namaMatkul.trim() || '-' },
    { label: 'Waktu', value: course.jam.trim() || '-' },
  ];
  if (course.ruang.trim()) {
    scheduleRows.push({ label: 'Ruang', value: course.ruang.trim() });
  }

  const sapaan = course.sapaanDosen;
  const namaDosen = course.namaDosen.trim() || 'Dosen Pengampu';

  return {
    dateHeader: `${kota}, ${formattedLetterDate}`,
    subject: 'Permohonan Izin Tidak Mengikuti Perkuliahan',
    attachmentLine: hasAttachmentImage ? '1 (satu) berkas' : null,
    salutationLine: `${sapaan} ${namaDosen}`,
    lecturerCourseLine: `Dosen Pengampu Mata Kuliah ${course.namaMatkul.trim() || '-'}`,
    placeLine: 'di tempat',
    openingGreeting: 'Dengan hormat,',
    openingIntro: 'Saya yang bertanda tangan di bawah ini:',
    biodataRows,
    bodyLead:
      'Dengan ini memohon izin untuk tidak dapat mengikuti kegiatan perkuliahan pada jadwal berikut:',
    scheduleRows,
    reasonParagraph: formatReasonSentence(payload.alasan),
    closingParagraph: `Demikian surat permohonan izin ini saya sampaikan dengan sebenar-benarnya. Besar harapan saya agar ${sapaan} dapat memaklumi serta mengizinkan ketidakhadiran saya pada perkuliahan tersebut. Saya bersedia memenuhi tugas maupun materi susulan yang diperlukan.`,
    closingThanks: `Atas perhatian dan kebijaksanaan ${sapaan}, saya ucapkan terima kasih.`,
    guardianHeading: 'Mengetahui,',
    guardianRelation: guardian.hubungan.trim() || 'Orang Tua / Wali',
    guardianName: guardian.nama.trim() || '( .................................... )',
    studentHeading: 'Hormat saya,',
    studentRoleLabel: 'Mahasiswa,',
    studentName: student.nama.trim() || '( .................................... )',
    studentNimLine: student.nim.trim() ? `NIM. ${student.nim.trim()}` : 'NIM. -',
    hasAttachmentImage,
    attachmentLabel:
      payload.assets.lampiranLabel.trim() || 'Lampiran Pendukung',
  };
}
