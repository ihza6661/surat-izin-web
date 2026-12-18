import {
  AlertCircle,
  CheckSquare,
  Download,
  Eye,
  FileArchive,
  FileDown,
  RotateCcw,
  SlidersHorizontal,
  Square,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatDateIndonesia,
  formatDayAndDateIndonesia,
  getDateForDayInReferenceWeek,
  getTodayIsoDate,
  normalizeIsoDate,
} from '../lib/date';
import {
  buildCombinedPdfFilename,
  buildZipFilename,
} from '../lib/filename';
import {
  ATTACHMENT_LABEL_PRESETS,
  REASON_PRESETS,
} from '../lib/sampleData';
import {
  generateCombinedPdfBlob,
  generateZipByLecturerBlob,
  triggerBlobDownload,
} from '../pdf/exportService';
import type {
  AppProfileData,
  AttachmentLayout,
  LetterAssets,
  LetterPayload,
  SignatureMode,
} from '../types/letter';
import { ImageUploadField } from './ImageUploadField';
import { LetterPreview } from './LetterPreview';

interface ComposeTabProps {
  profile: AppProfileData;
  assets: LetterAssets;
  onUpdateAssets: (updater: (prev: LetterAssets) => LetterAssets) => void;
  onLoadSample: () => void;
  onOpenScheduleTab: () => void;
}

type MobilePane = 'controls' | 'preview';

export function ComposeTab({
  profile,
  assets,
  onUpdateAssets,
  onLoadSample,
  onOpenScheduleTab,
}: ComposeTabProps) {
  const [referenceDate, setReferenceDate] = useState<string>(() =>
    getTodayIsoDate(),
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    profile.courses.length > 0 ? [profile.courses[0].id] : [],
  );
  const prevCourseCountRef = useRef<number>(profile.courses.length);

  useEffect(() => {
    const prevCount = prevCourseCountRef.current;
    const nextCount = profile.courses.length;
    prevCourseCountRef.current = nextCount;
    if (prevCount === 0 && nextCount > 0) {
      setSelectedIds([profile.courses[0].id]);
    }
  }, [profile.courses]);
  const [manualDates, setManualDates] = useState<Record<string, string>>({});
  const [selectedPresetId, setSelectedPresetId] = useState<string>('sakit');
  const [reasonText, setReasonText] = useState<string>(REASON_PRESETS[0].text);
  const [signatureMode, setSignatureMode] =
    useState<SignatureMode>('student_only');
  const [includeLampiran, setIncludeLampiran] = useState<boolean>(true);
  const [attachmentLayout, setAttachmentLayout] =
    useState<AttachmentLayout>('inline');
  const [previewIndex, setPreviewIndex] = useState<number>(0);
  const [mobilePane, setMobilePane] = useState<MobilePane>('controls');
  const [isExporting, setIsExporting] = useState<
    'none' | 'pdf' | 'zip'
  >('none');
  const [zipProgress, setZipProgress] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const safeReferenceDate = useMemo(
    () => normalizeIsoDate(referenceDate),
    [referenceDate],
  );

  // Keep selectedIds synchronized with existing profile courses
  const validSelectedIds = useMemo(() => {
    const existingIds = new Set(profile.courses.map((c) => c.id));
    return selectedIds.filter((id) => existingIds.has(id));
  }, [profile.courses, selectedIds]);

  const missingStudentFields = useMemo(() => {
    const missing: string[] = [];
    if (!profile.student.nama.trim()) missing.push('Nama');
    if (!profile.student.nim.trim()) missing.push('NIM / NPM');
    if (!profile.student.prodi.trim()) missing.push('Program Studi');
    return missing;
  }, [profile.student]);

  const letters: LetterPayload[] = useMemo(() => {
    const selectedSet = new Set(validSelectedIds);
    return profile.courses
      .filter((course) => selectedSet.has(course.id))
      .map((course) => {
        const autoDate = getDateForDayInReferenceWeek(
          safeReferenceDate,
          course.hari,
        );
        const manualDate = manualDates[course.id];
        const tanggalIzin = manualDate
          ? normalizeIsoDate(manualDate)
          : autoDate;

        return {
          student: profile.student,
          guardian: profile.guardian,
          course,
          tanggalSurat: safeReferenceDate,
          tanggalIzin,
          alasan: reasonText,
          signatureMode,
          includeLampiran,
          attachmentLayout,
          assets,
        };
      });
  }, [
    validSelectedIds,
    profile,
    safeReferenceDate,
    manualDates,
    reasonText,
    signatureMode,
    includeLampiran,
    attachmentLayout,
    assets,
  ]);

  function handleReferenceDateChange(nextValue: string) {
    setReferenceDate(nextValue || getTodayIsoDate());
  }

  function handleToggleCourse(courseId: string) {
    setExportError(null);
    setSelectedIds((prev) => {
      if (prev.includes(courseId)) {
        return prev.filter((id) => id !== courseId);
      }
      return [...prev, courseId];
    });
  }

  function handleSelectAllCourses() {
    setExportError(null);
    setSelectedIds(profile.courses.map((c) => c.id));
  }

  function handleClearCourses() {
    setExportError(null);
    setSelectedIds([]);
  }

  function handleManualDateChange(courseId: string, value: string) {
    setManualDates((prev) => {
      if (!value) {
        const next = { ...prev };
        delete next[courseId];
        return next;
      }
      return { ...prev, [courseId]: normalizeIsoDate(value) };
    });
  }

  function handleResetManualDate(courseId: string) {
    setManualDates((prev) => {
      const next = { ...prev };
      delete next[courseId];
      return next;
    });
  }

  function handleSelectReasonPreset(presetId: string) {
    setSelectedPresetId(presetId);
    const found = REASON_PRESETS.find((item) => item.id === presetId);
    if (found && presetId !== 'manual') {
      setReasonText(found.text);
    } else if (presetId === 'manual') {
      setReasonText('');
    }
  }

  async function handleDownloadCombinedPdf() {
    setExportError(null);
    if (letters.length === 0) {
      setExportError('Pilih minimal satu mata kuliah terlebih dahulu');
      return;
    }
    if (missingStudentFields.length > 0) {
      setExportError(
        `Lengkapi biodata wajib (${missingStudentFields.join(', ')}) di tab Biodata & Jadwal`,
      );
      return;
    }

    setIsExporting('pdf');
    try {
      const blob = await generateCombinedPdfBlob(letters);
      triggerBlobDownload(blob, buildCombinedPdfFilename(safeReferenceDate));
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat membuat PDF gabungan',
      );
    } finally {
      setIsExporting('none');
    }
  }

  async function handleDownloadZip() {
    setExportError(null);
    setZipProgress(null);
    if (letters.length === 0) {
      setExportError('Pilih minimal satu mata kuliah terlebih dahulu');
      return;
    }
    if (missingStudentFields.length > 0) {
      setExportError(
        `Lengkapi biodata wajib (${missingStudentFields.join(', ')}) di tab Biodata & Jadwal`,
      );
      return;
    }

    setIsExporting('zip');
    try {
      const blob = await generateZipByLecturerBlob(letters, (done, total) => {
        setZipProgress(`Memproses ${done}/${total}`);
      });
      triggerBlobDownload(blob, buildZipFilename(safeReferenceDate));
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : 'Terjadi kesalahan saat membuat arsip ZIP',
      );
    } finally {
      setIsExporting('none');
      setZipProgress(null);
    }
  }

  const canExport =
    letters.length > 0 &&
    missingStudentFields.length === 0 &&
    isExporting === 'none';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 border border-[#111111] bg-[#FFFFFF] lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('controls')}
          className={`flex h-10 items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
            mobilePane === 'controls'
              ? 'bg-[#111111] text-white'
              : 'bg-white text-[#111111]'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>Atur Surat</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex h-10 items-center justify-center gap-2 border-l border-[#111111] text-xs font-semibold uppercase tracking-wider transition-colors ${
            mobilePane === 'preview'
              ? 'bg-[#111111] text-white'
              : 'bg-white text-[#111111]'
          }`}
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          <span>Pratinjau A4 ({letters.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          className={`space-y-6 lg:col-span-5 ${
            mobilePane === 'controls' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="border border-[#111111] bg-[#FFFFFF] p-4 sm:p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#111111]">
              1. Tanggal Patokan
            </h2>
            <p className="mt-1 text-xs text-[#52524E]">
              Tanggal surat dan minggu rujukan untuk menghitung tanggal tiap mata
              kuliah otomatis
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="date"
                aria-label="Tanggal Patokan"
                value={safeReferenceDate}
                onChange={(e) => handleReferenceDateChange(e.target.value)}
                className="h-10 w-full border border-[#111111] bg-[#FFFFFF] px-3 text-sm text-[#111111] sm:w-48"
              />
              <button
                type="button"
                onClick={() => setReferenceDate(getTodayIsoDate())}
                className="h-10 border border-[#D4D4D0] bg-[#F7F6F2] px-3 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
              >
                Hari Ini
              </button>
            </div>
            <p className="mt-2 text-xs font-medium text-[#111111]">
              Terbaca: {formatDayAndDateIndonesia(safeReferenceDate)}
            </p>
          </div>

          <div className="border border-[#111111] bg-[#FFFFFF] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#111111]">
                  2. Pilih Mata Kuliah
                </h2>
                <p className="mt-1 text-xs text-[#52524E]">
                  Setiap mata kuliah yang dicentang menghasilkan satu halaman
                  surat resmi
                </p>
              </div>
              {profile.courses.length > 0 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAllCourses}
                    className="inline-flex h-8 items-center gap-1 border border-[#111111] px-2 text-xs font-medium text-[#111111] hover:bg-[#111111] hover:text-white"
                  >
                    <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pilih Semua</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClearCourses}
                    className="inline-flex h-8 items-center gap-1 border border-[#D4D4D0] px-2 text-xs font-medium text-[#52524E] hover:border-[#111111] hover:text-[#111111]"
                  >
                    <Square className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Kosongkan</span>
                  </button>
                </div>
              ) : null}
            </div>

            {profile.courses.length === 0 ? (
              <div className="mt-4 border border-dashed border-[#111111] bg-[#F7F6F2] p-4">
                <p className="text-sm font-medium text-[#111111]">
                  Daftar mata kuliah masih kosong
                </p>
                <p className="mt-1 text-xs text-[#52524E]">
                  Muat data contoh untuk langsung mencoba atau isi jadwal kuliah
                  Anda sendiri
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onLoadSample}
                    className="h-10 border border-[#111111] bg-[#111111] px-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white hover:text-[#111111]"
                  >
                    Muat Data Contoh
                  </button>
                  <button
                    type="button"
                    onClick={onOpenScheduleTab}
                    className="h-10 border border-[#111111] bg-white px-4 text-xs font-semibold uppercase tracking-wider text-[#111111] hover:bg-[#F7F6F2]"
                  >
                    Isi Biodata & Jadwal
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                {profile.courses.map((course) => {
                  const isChecked = validSelectedIds.includes(course.id);
                  const autoDate = getDateForDayInReferenceWeek(
                    safeReferenceDate,
                    course.hari,
                  );
                  const manualDate = manualDates[course.id];
                  const effectiveDate = manualDate
                    ? normalizeIsoDate(manualDate)
                    : autoDate;

                  return (
                    <div
                      key={course.id}
                      className={`border p-3 transition-colors ${
                        isChecked
                          ? 'border-[#111111] bg-[#F7F6F2]'
                          : 'border-[#D4D4D0] bg-white'
                      }`}
                    >
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleCourse(course.id)}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[#111111]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-sm font-semibold text-[#111111]">
                              {course.namaMatkul}
                            </span>
                            <span className="border border-[#D4D4D0] bg-white px-1.5 py-0.5 text-[11px] font-medium text-[#111111]">
                              {course.hari}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#52524E]">
                            {course.sapaanDosen} {course.namaDosen}
                            {course.jam ? `, ${course.jam}` : ''}
                            {course.ruang ? `, ${course.ruang}` : ''}
                          </p>
                        </div>
                      </label>

                      {isChecked ? (
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#D4D4D0] pt-2 pl-7">
                          <span className="text-xs text-[#52524E]">
                            Tanggal izin:
                          </span>
                          <input
                            type="date"
                            aria-label={`Tanggal izin ${course.namaMatkul}`}
                            value={effectiveDate}
                            onChange={(e) =>
                              handleManualDateChange(course.id, e.target.value)
                            }
                            className="h-8 border border-[#111111] bg-white px-2 text-xs text-[#111111]"
                          />
                          <span className="text-xs font-medium text-[#111111]">
                            ({formatDateIndonesia(effectiveDate)})
                          </span>
                          {manualDate ? (
                            <button
                              type="button"
                              onClick={() => handleResetManualDate(course.id)}
                              title="Kembalikan ke tanggal otomatis minggu patokan"
                              className="inline-flex h-8 items-center gap-1 border border-[#D4D4D0] bg-white px-2 text-[11px] font-medium text-[#111111] hover:border-[#111111]"
                            >
                              <RotateCcw
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              <span>Ikuti Jadwal</span>
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border border-[#111111] bg-[#FFFFFF] p-4 sm:p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#111111]">
              3. Alasan Izin
            </h2>
            <p className="mt-1 text-xs text-[#52524E]">
              Pilih preset cepat lalu sesuaikan isi kalimatnya sesuai kebutuhan
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {REASON_PRESETS.map((preset) => {
                const active = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectReasonPreset(preset.id)}
                    className={`h-8 border px-3 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#111111] bg-[#111111] text-white'
                        : 'border-[#D4D4D0] bg-[#F7F6F2] text-[#111111] hover:border-[#111111]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <textarea
              aria-label="Isi alasan izin"
              rows={3}
              value={reasonText}
              onChange={(e) => {
                setSelectedPresetId('manual');
                setReasonText(e.target.value);
              }}
              placeholder="Tuliskan alasan ketidakhadiran secara singkat dan jelas"
              className="mt-3 w-full border border-[#111111] bg-white p-3 text-sm text-[#111111]"
            />
          </div>

          <div className="border border-[#111111] bg-[#FFFFFF] p-4 sm:p-6 space-y-4">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#111111]">
                4. Opsi Surat & Tanda Tangan
              </h2>
              <p className="mt-1 text-xs text-[#52524E]">
                Jika gambar tanda tangan dikosongkan, surat menyediakan ruang
                kosong untuk tanda tangan manual
              </p>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#111111]">
                Mode Tanda Tangan
              </p>
              <div className="grid grid-cols-2 border border-[#111111]">
                <button
                  type="button"
                  onClick={() => setSignatureMode('student_only')}
                  className={`h-10 text-xs font-semibold transition-colors ${
                    signatureMode === 'student_only'
                      ? 'bg-[#111111] text-white'
                      : 'bg-white text-[#111111] hover:bg-[#F7F6F2]'
                  }`}
                >
                  Mahasiswa Saja
                </button>
                <button
                  type="button"
                  onClick={() => setSignatureMode('student_and_guardian')}
                  className={`h-10 border-l border-[#111111] text-xs font-semibold transition-colors ${
                    signatureMode === 'student_and_guardian'
                      ? 'bg-[#111111] text-white'
                      : 'bg-white text-[#111111] hover:bg-[#F7F6F2]'
                  }`}
                >
                  Mahasiswa + Wali
                </button>
              </div>
            </div>

            <div className="space-y-3 border-t border-[#D4D4D0] pt-4">
              <label className="flex cursor-pointer items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
                  Sertakan Lampiran di PDF
                </span>
                <input
                  type="checkbox"
                  checked={includeLampiran}
                  onChange={(e) => setIncludeLampiran(e.target.checked)}
                  className="h-4 w-4 accent-[#111111]"
                />
              </label>

              {includeLampiran ? (
                <div className="space-y-3">
                  <div>
                    <p className="mb-2 text-xs font-medium text-[#52524E]">
                      Tata Letak Lampiran
                    </p>
                    <div className="grid grid-cols-2 border border-[#111111]">
                      <button
                        type="button"
                        onClick={() => setAttachmentLayout('inline')}
                        className={`h-9 text-xs font-medium transition-colors ${
                          attachmentLayout === 'inline'
                            ? 'bg-[#111111] text-white'
                            : 'bg-white text-[#111111] hover:bg-[#F7F6F2]'
                        }`}
                      >
                        Gabung 1 Halaman
                      </button>
                      <button
                        type="button"
                        onClick={() => setAttachmentLayout('separate_page')}
                        className={`h-9 border-l border-[#111111] text-xs font-medium transition-colors ${
                          attachmentLayout === 'separate_page'
                            ? 'bg-[#111111] text-white'
                            : 'bg-white text-[#111111] hover:bg-[#F7F6F2]'
                        }`}
                      >
                        Halaman Terpisah
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="lampiran-label"
                      className="mb-1 block text-xs font-medium text-[#52524E]"
                    >
                      Judul Keterangan Lampiran
                    </label>
                    <input
                      id="lampiran-label"
                      type="text"
                      value={assets.lampiranLabel}
                      onChange={(e) =>
                        onUpdateAssets((prev) => ({
                          ...prev,
                          lampiranLabel: e.target.value,
                        }))
                      }
                      className="h-9 w-full border border-[#111111] bg-white px-3 text-xs text-[#111111]"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {ATTACHMENT_LABEL_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            onUpdateAssets((prev) => ({
                              ...prev,
                              lampiranLabel: preset,
                            }))
                          }
                          className="border border-[#D4D4D0] bg-[#F7F6F2] px-2 py-1 text-[11px] text-[#111111] hover:border-[#111111]"
                        >
                          {preset.replace('Lampiran: ', '')}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="space-y-3 border-t border-[#D4D4D0] pt-4">
              <ImageUploadField
                label="TTD Mahasiswa (Opsional)"
                helperText="PNG latar transparan, JPG, atau WebP maksimal 5 MB"
                value={assets.ttdMahasiswaDataUrl}
                preferredFormat="png"
                maxDimension={700}
                onChange={(dataUrl) =>
                  onUpdateAssets((prev) => ({
                    ...prev,
                    ttdMahasiswaDataUrl: dataUrl,
                  }))
                }
              />

              {signatureMode === 'student_and_guardian' ? (
                <ImageUploadField
                  label="TTD Orang Tua / Wali (Opsional)"
                  helperText="PNG latar transparan, JPG, atau WebP maksimal 5 MB"
                  value={assets.ttdWaliDataUrl}
                  preferredFormat="png"
                  maxDimension={700}
                  onChange={(dataUrl) =>
                    onUpdateAssets((prev) => ({
                      ...prev,
                      ttdWaliDataUrl: dataUrl,
                    }))
                  }
                />
              ) : null}

              {includeLampiran ? (
                <ImageUploadField
                  label="Foto Lampiran (KTP / Surat Dokter)"
                  helperText="Disimpan lokal di IndexedDB browser, tidak dikirim ke server"
                  value={assets.lampiranDataUrl}
                  preferredFormat="jpeg"
                  maxDimension={1400}
                  onChange={(dataUrl) =>
                    onUpdateAssets((prev) => ({
                      ...prev,
                      lampiranDataUrl: dataUrl,
                    }))
                  }
                />
              ) : null}
            </div>
          </div>

          <div className="border border-[#111111] bg-[#FFFFFF] p-4 sm:p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#111111]">
              5. Unduh Dokumen
            </h2>

            {missingStudentFields.length > 0 ? (
              <div className="mt-3 flex items-start gap-2 border border-[#B91C1C] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">
                    Biodata wajib belum lengkap ({missingStudentFields.join(', ')})
                  </p>
                  <button
                    type="button"
                    onClick={onOpenScheduleTab}
                    className="mt-1 underline font-medium"
                  >
                    Lengkapi di tab Biodata & Jadwal
                  </button>
                </div>
              </div>
            ) : null}

            {exportError ? (
              <div className="mt-3 flex items-start gap-2 border border-[#B91C1C] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{exportError}</span>
              </div>
            ) : null}

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={!canExport}
                onClick={handleDownloadCombinedPdf}
                className="flex h-12 items-center justify-center gap-2 border border-[#111111] bg-[#111111] px-4 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-[#111111] disabled:cursor-not-allowed disabled:border-[#D4D4D0] disabled:bg-[#EAE8E1] disabled:text-[#52524E]"
              >
                {isExporting === 'pdf' ? (
                  <>
                    <Download
                      className="h-4 w-4 animate-pulse"
                      aria-hidden="true"
                    />
                    <span>Membuat PDF...</span>
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    <span>Unduh PDF Gabungan</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!canExport}
                onClick={handleDownloadZip}
                className="flex h-12 items-center justify-center gap-2 border border-[#111111] bg-white px-4 text-xs font-semibold uppercase tracking-wider text-[#111111] transition-colors hover:bg-[#111111] hover:text-white disabled:cursor-not-allowed disabled:border-[#D4D4D0] disabled:bg-[#F7F6F2] disabled:text-[#52524E]"
              >
                <FileArchive className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isExporting === 'zip'
                    ? zipProgress ?? 'Membuat ZIP...'
                    : 'Unduh ZIP per Dosen'}
                </span>
              </button>
            </div>

            <p className="mt-3 text-xs text-[#52524E]">
              {letters.length > 0
                ? `${letters.length} surat siap diunduh sebagai PDF vektor A4`
                : 'Centang minimal satu mata kuliah untuk mengaktifkan tombol unduh'}
            </p>
          </div>
        </section>

        <section
          className={`lg:col-span-7 ${
            mobilePane === 'preview' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="lg:sticky lg:top-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#111111]">
                Pratinjau Kertas A4
              </h2>
              <span className="text-xs text-[#52524E]">
                {letters.length > 0
                  ? `${letters.length} mata kuliah dipilih`
                  : 'Belum ada pilihan'}
              </span>
            </div>

            <LetterPreview
              letters={letters}
              activeIndex={previewIndex}
              onSelectIndex={setPreviewIndex}
              onOpenScheduleTab={onOpenScheduleTab}
              hasCourses={profile.courses.length > 0}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
