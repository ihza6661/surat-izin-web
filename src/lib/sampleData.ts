import type { AppProfileData, LetterAssets } from '../types/letter';

export const EMPTY_PROFILE: AppProfileData = {
  version: 1,
  student: {
    nama: '',
    nim: '',
    prodi: '',
    fakultas: '',
    kampus: '',
    semesterAtauKelas: '',
    kota: '',
  },
  guardian: {
    nama: '',
    hubungan: 'Orang Tua / Wali',
  },
  courses: [],
};

export const DEFAULT_ASSETS: LetterAssets = {
  ttdMahasiswaDataUrl: null,
  ttdWaliDataUrl: null,
  lampiranDataUrl: null,
  lampiranLabel: 'Lampiran: Foto KTP Orang Tua/Wali',
};

export const SAMPLE_PROFILE: AppProfileData = {
  version: 1,
  student: {
    nama: 'Budi Santoso',
    nim: '23051204088',
    prodi: 'S1 Teknik Informatika',
    fakultas: 'Fakultas Teknik',
    kampus: 'Universitas Nusantara',
    semesterAtauKelas: 'Semester 5 / TI-5A',
    kota: 'Surabaya',
  },
  guardian: {
    nama: 'Slamet Santoso',
    hubungan: 'Orang Tua / Wali',
  },
  courses: [
    {
      id: 'mk-basis-data',
      namaMatkul: 'Sistem Basis Data Lanjut',
      namaDosen: 'Dr. Hendra Wijaya, M.Kom.',
      sapaanDosen: 'Bapak',
      hari: 'Senin',
      jam: '08:00 - 10:30 WIB',
      ruang: 'Lab Komputer 2',
    },
    {
      id: 'mk-jaringan',
      namaMatkul: 'Jaringan Komputer',
      namaDosen: 'Ir. Ratna Sari Dewi, M.T.',
      sapaanDosen: 'Ibu',
      hari: 'Selasa',
      jam: '10:30 - 13:00 WIB',
      ruang: 'Gedung B-304',
    },
    {
      id: 'mk-rekayasa-perangkat-lunak',
      namaMatkul: 'Rekayasa Perangkat Lunak',
      namaDosen: 'Ahmad Fauzi, S.Kom., M.Cs.',
      sapaanDosen: 'Bapak',
      hari: 'Rabu',
      jam: '13:30 - 16:00 WIB',
      ruang: 'Ruang Kuliah C-201',
    },
    {
      id: 'mk-kecerdasan-buatan',
      namaMatkul: 'Kecerdasan Buatan',
      namaDosen: 'Dr. Siti Rahmawati, M.Kom.',
      sapaanDosen: 'Ibu',
      hari: 'Jumat',
      jam: '08:00 - 10:30 WIB',
      ruang: 'Gedung A-102',
    },
  ],
};

export interface ReasonPreset {
  id: string;
  label: string;
  text: string;
}

export const REASON_PRESETS: readonly ReasonPreset[] = [
  {
    id: 'sakit',
    label: 'Sakit',
    text: 'sedang sakit dan memerlukan waktu istirahat sesuai anjuran dokter sehingga belum dapat mengikuti kegiatan perkuliahan secara langsung.',
  },
  {
    id: 'keluarga',
    label: 'Urusan Keluarga',
    text: 'terdapat keperluan keluarga yang mendesak dan tidak dapat diwakilkan pada waktu tersebut.',
  },
  {
    id: 'kegiatan',
    label: 'Kegiatan Kampus / Lomba',
    text: 'mengikuti kegiatan delegasi kemahasiswaan/lomba resmi yang berlangsung pada jadwal perkuliahan tersebut.',
  },
  {
    id: 'manual',
    label: 'Tulis Manual',
    text: '',
  },
] as const;

export const ATTACHMENT_LABEL_PRESETS: readonly string[] = [
  'Lampiran: Foto KTP Orang Tua/Wali',
  'Lampiran: Surat Keterangan Dokter',
  'Lampiran: Surat Tugas Kegiatan',
] as const;
