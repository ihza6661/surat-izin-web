import {
  AlertTriangle,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { COURSE_DAYS, getTodayIsoDate } from '../lib/date';
import { validateProfileImport } from '../lib/validation';
import { triggerBlobDownload } from '../pdf/exportService';
import type {
  AppProfileData,
  Course,
  DayOfWeek,
  Guardian,
  LecturerSalutation,
  Student,
} from '../types/letter';

interface ProfileScheduleTabProps {
  profile: AppProfileData;
  onUpdateStudent: (student: Student) => void;
  onUpdateGuardian: (guardian: Guardian) => void;
  onUpdateCourses: (courses: Course[]) => void;
  onLoadSample: () => void;
  onImportProfile: (data: AppProfileData) => void;
  onResetAll: () => void;
  onNotify: (message: string, tone?: 'info' | 'error') => void;
}

interface CourseDraft {
  namaMatkul: string;
  namaDosen: string;
  sapaanDosen: LecturerSalutation;
  hari: DayOfWeek;
  jam: string;
  ruang: string;
}

const EMPTY_COURSE_DRAFT: CourseDraft = {
  namaMatkul: '',
  namaDosen: '',
  sapaanDosen: 'Bapak',
  hari: 'Senin',
  jam: '',
  ruang: '',
};

export function ProfileScheduleTab({
  profile,
  onUpdateStudent,
  onUpdateGuardian,
  onUpdateCourses,
  onLoadSample,
  onImportProfile,
  onResetAll,
  onNotify,
}: ProfileScheduleTabProps) {
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseDraft, setCourseDraft] =
    useState<CourseDraft>(EMPTY_COURSE_DRAFT);
  const [courseFormError, setCourseFormError] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState<boolean>(false);

  function updateStudentField<K extends keyof Student>(
    key: K,
    value: Student[K],
  ) {
    onUpdateStudent({
      ...profile.student,
      [key]: value,
    });
  }

  function updateGuardianField<K extends keyof Guardian>(
    key: K,
    value: Guardian[K],
  ) {
    onUpdateGuardian({
      ...profile.guardian,
      [key]: value,
    });
  }

  function handleSaveCourse(event: React.FormEvent) {
    event.preventDefault();
    setCourseFormError(null);

    const namaMatkul = courseDraft.namaMatkul.trim();
    const namaDosen = courseDraft.namaDosen.trim();
    const jam = courseDraft.jam.trim();
    const ruang = courseDraft.ruang.trim();

    if (!namaMatkul) {
      setCourseFormError('Nama mata kuliah wajib diisi');
      return;
    }
    if (!namaDosen) {
      setCourseFormError('Nama dosen pengampu wajib diisi');
      return;
    }

    if (editingCourseId) {
      const updated = profile.courses.map((item) =>
        item.id === editingCourseId
          ? {
              ...item,
              namaMatkul,
              namaDosen,
              sapaanDosen: courseDraft.sapaanDosen,
              hari: courseDraft.hari,
              jam,
              ruang,
            }
          : item,
      );
      onUpdateCourses(updated);
      setEditingCourseId(null);
      setCourseDraft(EMPTY_COURSE_DRAFT);
      onNotify('Perubahan mata kuliah tersimpan');
      return;
    }

    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `mk-${crypto.randomUUID().slice(0, 8)}`
        : `mk-${Date.now()}`;

    onUpdateCourses([
      ...profile.courses,
      {
        id,
        namaMatkul,
        namaDosen,
        sapaanDosen: courseDraft.sapaanDosen,
        hari: courseDraft.hari,
        jam,
        ruang,
      },
    ]);
    setCourseDraft(EMPTY_COURSE_DRAFT);
    onNotify('Mata kuliah baru ditambahkan');
  }

  function handleEditCourse(course: Course) {
    setCourseFormError(null);
    setEditingCourseId(course.id);
    setCourseDraft({
      namaMatkul: course.namaMatkul,
      namaDosen: course.namaDosen,
      sapaanDosen: course.sapaanDosen,
      hari: course.hari,
      jam: course.jam,
      ruang: course.ruang,
    });
  }

  function handleCancelEdit() {
    setCourseFormError(null);
    setEditingCourseId(null);
    setCourseDraft(EMPTY_COURSE_DRAFT);
  }

  function handleDeleteCourse(courseId: string) {
    onUpdateCourses(profile.courses.filter((item) => item.id !== courseId));
    if (editingCourseId === courseId) {
      handleCancelEdit();
    }
    onNotify('Mata kuliah dihapus');
  }

  function handleExportJson() {
    const json = JSON.stringify(profile, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    triggerBlobDownload(blob, `backup-surat-izin-${getTodayIsoDate()}.json`);
    onNotify('Backup JSON berhasil diunduh');
  }

  async function handleImportJsonFile(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      const result = validateProfileImport(text);
      if (!result.ok) {
        onNotify(result.error, 'error');
        return;
      }
      onImportProfile(result.data);
      handleCancelEdit();
      onNotify(
        `Impor berhasil, ${result.data.courses.length} mata kuliah dimuat`,
      );
    } catch {
      onNotify('Gagal membaca file JSON', 'error');
    } finally {
      if (importInputRef.current) {
        importInputRef.current.value = '';
      }
    }
  }

  function handleConfirmReset() {
    onResetAll();
    handleCancelEdit();
    setConfirmingReset(false);
  }

  return (
    <div className="space-y-6">
      <div className="border border-ink bg-surface p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold font-display uppercase tracking-wider text-ink">
              Kelola Data & Backup
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Biodata dan jadwal tersimpan otomatis di browser ini, ekspor JSON
              untuk backup per semester
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex h-10 items-center gap-2 border border-accent bg-accent px-3 text-xs font-semibold font-display uppercase tracking-wider text-on-solid transition-colors hover:border-accent-hover hover:bg-accent-hover"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Muat Data Contoh</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex h-10 items-center gap-2 border border-ink bg-surface px-3 text-xs font-semibold font-display uppercase tracking-wider text-ink hover:bg-canvas"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ekspor JSON</span>
            </button>

            <label className="inline-flex h-10 cursor-pointer items-center gap-2 border border-ink bg-surface px-3 text-xs font-semibold font-display uppercase tracking-wider text-ink hover:bg-canvas">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Impor JSON</span>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJsonFile}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex h-10 items-center gap-2 border border-danger bg-surface px-3 text-xs font-semibold font-display uppercase tracking-wider text-danger transition-colors hover:bg-danger-subtle"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Semua Data</span>
            </button>
          </div>
        </div>

        {confirmingReset ? (
          <div className="mt-4 flex flex-col justify-between gap-3 border border-danger bg-danger-subtle p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2 text-xs text-danger">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Hapus seluruh biodata, jadwal kuliah, tanda tangan, dan
                  lampiran tersimpan?
                </p>
                <p className="mt-0.5">
                  Tindakan ini mengosongkan penyimpanan lokal browser dan tidak
                  bisa dibatalkan
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="h-9 border border-danger bg-danger px-3 text-xs font-semibold font-display uppercase tracking-wider text-on-solid"
              >
                Ya, Reset Semua
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="h-9 border border-ink bg-surface px-3 text-xs font-semibold font-display uppercase tracking-wider text-ink"
              >
                Batal
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="border border-ink bg-surface p-4 sm:p-6">
            <h2 className="text-sm font-semibold font-display uppercase tracking-wider text-ink">
              Biodata Mahasiswa
            </h2>
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="student-nama"
                  className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                >
                  Nama Lengkap *
                </label>
                <input
                  id="student-nama"
                  type="text"
                  value={profile.student.nama}
                  onChange={(e) => updateStudentField('nama', e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="h-10 w-full border border-ink bg-surface px-3 text-sm text-ink"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="student-nim"
                    className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                  >
                    NIM / NPM *
                  </label>
                  <input
                    id="student-nim"
                    type="text"
                    value={profile.student.nim}
                    onChange={(e) => updateStudentField('nim', e.target.value)}
                    placeholder="Contoh: 23051204088"
                    className="h-10 w-full border border-ink bg-surface px-3 text-sm text-ink"
                  />
                </div>
                <div>
                  <label
                    htmlFor="student-kota"
                    className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                  >
                    Kota Surat
                  </label>
                  <input
                    id="student-kota"
                    type="text"
                    value={profile.student.kota}
                    onChange={(e) => updateStudentField('kota', e.target.value)}
                    placeholder="Contoh: Surabaya"
                    className="h-10 w-full border border-ink bg-surface px-3 text-sm text-ink"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="student-prodi"
                  className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                >
                  Program Studi *
                </label>
                <input
                  id="student-prodi"
                  type="text"
                  value={profile.student.prodi}
                  onChange={(e) => updateStudentField('prodi', e.target.value)}
                  placeholder="Contoh: S1 Teknik Informatika"
                  className="h-10 w-full border border-ink bg-surface px-3 text-sm text-ink"
                />
              </div>

              <div>
                <label
                  htmlFor="student-semester"
                  className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                >
                  Semester / Kelas
                </label>
                <input
                  id="student-semester"
                  type="text"
                  value={profile.student.semesterAtauKelas}
                  onChange={(e) =>
                    updateStudentField('semesterAtauKelas', e.target.value)
                  }
                  placeholder="Contoh: Semester 5 / TI-5A"
                  className="h-10 w-full border border-ink bg-surface px-3 text-sm text-ink"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="student-fakultas"
                    className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                  >
                    Fakultas (Opsional)
                  </label>
                  <input
                    id="student-fakultas"
                    type="text"
                    value={profile.student.fakultas}
                    onChange={(e) =>
                      updateStudentField('fakultas', e.target.value)
                    }
                    placeholder="Contoh: Fakultas Teknik"
                    className="h-10 w-full border border-line bg-surface px-3 text-sm text-ink"
                  />
                </div>
                <div>
                  <label
                    htmlFor="student-kampus"
                    className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                  >
                    Kampus (Opsional)
                  </label>
                  <input
                    id="student-kampus"
                    type="text"
                    value={profile.student.kampus}
                    onChange={(e) =>
                      updateStudentField('kampus', e.target.value)
                    }
                    placeholder="Contoh: Universitas Nusantara"
                    className="h-10 w-full border border-line bg-surface px-3 text-sm text-ink"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="border border-ink bg-surface p-4 sm:p-6">
            <h2 className="text-sm font-semibold font-display uppercase tracking-wider text-ink">
              Orang Tua / Wali
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Digunakan saat mode tanda tangan Mahasiswa + Wali aktif
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="guardian-nama"
                  className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                >
                  Nama Wali
                </label>
                <input
                  id="guardian-nama"
                  type="text"
                  value={profile.guardian.nama}
                  onChange={(e) => updateGuardianField('nama', e.target.value)}
                  placeholder="Contoh: Slamet Santoso"
                  className="h-10 w-full border border-ink bg-surface px-3 text-sm text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="guardian-hubungan"
                  className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                >
                  Hubungan
                </label>
                <input
                  id="guardian-hubungan"
                  type="text"
                  value={profile.guardian.hubungan}
                  onChange={(e) =>
                    updateGuardianField('hubungan', e.target.value)
                  }
                  placeholder="Contoh: Orang Tua / Wali"
                  className="h-10 w-full border border-ink bg-surface px-3 text-sm text-ink"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <form
            onSubmit={handleSaveCourse}
            className="border border-ink bg-surface p-4 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold font-display uppercase tracking-wider text-ink">
                {editingCourseId
                  ? 'Ubah Mata Kuliah'
                  : 'Tambah Mata Kuliah & Dosen'}
              </h2>
              {editingCourseId ? (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-xs font-medium text-ink-muted underline hover:text-ink"
                >
                  Batalkan Ubah
                </button>
              ) : null}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-7">
                <label
                  htmlFor="course-matkul"
                  className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                >
                  Nama Mata Kuliah *
                </label>
                <input
                  id="course-matkul"
                  type="text"
                  value={courseDraft.namaMatkul}
                  onChange={(e) =>
                    setCourseDraft((prev) => ({
                      ...prev,
                      namaMatkul: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Sistem Basis Data Lanjut"
                  className="h-10 w-full border border-ink bg-surface px-3 text-sm text-ink"
                />
              </div>

              <div className="sm:col-span-5">
                <label
                  htmlFor="course-hari"
                  className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                >
                  Hari Kuliah
                </label>
                <select
                  id="course-hari"
                  value={courseDraft.hari}
                  onChange={(e) =>
                    setCourseDraft((prev) => ({
                      ...prev,
                      hari: e.target.value as DayOfWeek,
                    }))
                  }
                  className="h-10 w-full border border-ink bg-surface px-3 text-sm text-ink"
                >
                  {COURSE_DAYS.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="course-sapaan"
                  className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                >
                  Sapaan
                </label>
                <select
                  id="course-sapaan"
                  value={courseDraft.sapaanDosen}
                  onChange={(e) =>
                    setCourseDraft((prev) => ({
                      ...prev,
                      sapaanDosen: e.target.value as LecturerSalutation,
                    }))
                  }
                  className="h-10 w-full border border-ink bg-surface px-3 text-sm text-ink"
                >
                  <option value="Bapak">Bapak</option>
                  <option value="Ibu">Ibu</option>
                </select>
              </div>

              <div className="sm:col-span-9">
                <label
                  htmlFor="course-dosen"
                  className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                >
                  Nama Dosen Pengampu *
                </label>
                <input
                  id="course-dosen"
                  type="text"
                  value={courseDraft.namaDosen}
                  onChange={(e) =>
                    setCourseDraft((prev) => ({
                      ...prev,
                      namaDosen: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Dr. Hendra Wijaya, M.Kom."
                  className="h-10 w-full border border-ink bg-surface px-3 text-sm text-ink"
                />
              </div>

              <div className="sm:col-span-6">
                <label
                  htmlFor="course-jam"
                  className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                >
                  Jam Kuliah
                </label>
                <input
                  id="course-jam"
                  type="text"
                  value={courseDraft.jam}
                  onChange={(e) =>
                    setCourseDraft((prev) => ({ ...prev, jam: e.target.value }))
                  }
                  placeholder="Contoh: 08:00 - 10:30 WIB"
                  className="h-10 w-full border border-line bg-surface px-3 text-sm text-ink"
                />
              </div>

              <div className="sm:col-span-6">
                <label
                  htmlFor="course-ruang"
                  className="mb-1 block text-xs font-semibold font-display uppercase tracking-wider text-ink"
                >
                  Ruang
                </label>
                <input
                  id="course-ruang"
                  type="text"
                  value={courseDraft.ruang}
                  onChange={(e) =>
                    setCourseDraft((prev) => ({
                      ...prev,
                      ruang: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Lab Komputer 2"
                  className="h-10 w-full border border-line bg-surface px-3 text-sm text-ink"
                />
              </div>
            </div>

            {courseFormError ? (
              <p className="mt-3 text-xs font-medium text-danger">
                {courseFormError}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 border border-accent bg-accent px-4 text-xs font-semibold font-display uppercase tracking-wider text-on-solid transition-colors hover:border-accent-hover hover:bg-accent-hover"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {editingCourseId
                    ? 'Simpan Perubahan'
                    : 'Tambah Mata Kuliah'}
                </span>
              </button>
              {editingCourseId ? (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="h-10 border border-line bg-surface px-4 text-xs font-semibold font-display uppercase tracking-wider text-ink hover:border-ink"
                >
                  Batal
                </button>
              ) : null}
            </div>
          </form>

          <div className="border border-ink bg-surface p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold font-display uppercase tracking-wider text-ink">
                Daftar Mata Kuliah ({profile.courses.length})
              </h2>
            </div>

            {profile.courses.length === 0 ? (
              <p className="mt-4 border border-dashed border-line bg-canvas p-4 text-xs text-ink-muted">
                Belum ada mata kuliah tersimpan, tambahkan melalui formulir di
                atas atau muat data contoh
              </p>
            ) : (
              <div className="mt-4 divide-y divide-line border border-line">
                {profile.courses.map((course) => (
                  <div
                    key={course.id}
                    className="flex flex-col justify-between gap-3 bg-surface p-3 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="border border-ink bg-canvas px-1.5 py-0.5 text-[11px] font-semibold font-display uppercase">
                          {course.hari}
                        </span>
                        <h3 className="text-sm font-semibold text-ink">
                          {course.namaMatkul}
                        </h3>
                      </div>
                      <p className="mt-1 text-xs text-ink-muted">
                        {course.sapaanDosen} {course.namaDosen}
                        {course.jam ? `, ${course.jam}` : ''}
                        {course.ruang ? `, ${course.ruang}` : ''}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditCourse(course)}
                        className="inline-flex h-8 items-center gap-1 border border-ink bg-surface px-2.5 text-xs font-medium text-ink transition-colors hover:bg-canvas"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Ubah</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(course.id)}
                        className="inline-flex h-8 items-center gap-1 border border-danger bg-surface px-2.5 text-xs font-medium text-danger transition-colors hover:bg-danger-subtle"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
