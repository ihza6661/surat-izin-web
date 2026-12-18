export type DayOfWeek =
  | 'Senin'
  | 'Selasa'
  | 'Rabu'
  | 'Kamis'
  | 'Jumat'
  | 'Sabtu';

export type LecturerSalutation = 'Bapak' | 'Ibu';

export type SignatureMode = 'student_only' | 'student_and_guardian';

export type AttachmentLayout = 'inline' | 'separate_page';

export interface Student {
  nama: string;
  nim: string;
  prodi: string;
  fakultas: string;
  kampus: string;
  semesterAtauKelas: string;
  kota: string;
}

export interface Guardian {
  nama: string;
  hubungan: string;
}

export interface Course {
  id: string;
  namaMatkul: string;
  namaDosen: string;
  sapaanDosen: LecturerSalutation;
  hari: DayOfWeek;
  jam: string;
  ruang: string;
}

export interface LetterAssets {
  ttdMahasiswaDataUrl: string | null;
  ttdWaliDataUrl: string | null;
  lampiranDataUrl: string | null;
  lampiranLabel: string;
}

export interface AppProfileData {
  version: 1;
  student: Student;
  guardian: Guardian;
  courses: Course[];
}

export interface LetterPayload {
  student: Student;
  guardian: Guardian;
  course: Course;
  tanggalSurat: string;
  tanggalIzin: string;
  alasan: string;
  signatureMode: SignatureMode;
  includeLampiran: boolean;
  attachmentLayout: AttachmentLayout;
  assets: LetterAssets;
}
