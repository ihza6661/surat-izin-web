import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { buildLetterCopy } from '../lib/letterText';
import type { LetterPayload } from '../types/letter';

interface LetterPreviewProps {
  letters: LetterPayload[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onOpenScheduleTab: () => void;
  hasCourses: boolean;
  variant?: 'default' | 'showcase';
}

export function LetterPreview({
  letters,
  activeIndex,
  onSelectIndex,
  onOpenScheduleTab,
  hasCourses,
  variant = 'default',
}: LetterPreviewProps) {
  if (letters.length === 0) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center border border-[#111111] bg-[#FFFFFF] p-8 text-center">
        <FileText
          className="mb-4 h-10 w-10 text-[#52524E]"
          aria-hidden="true"
        />
        <h3 className="text-base font-semibold text-[#111111]">
          Belum ada surat yang dipilih
        </h3>
        <p className="mt-2 max-w-sm text-sm text-[#52524E]">
          {hasCourses
            ? 'Centang minimal satu mata kuliah di panel kiri untuk melihat pratinjau kertas A4 di sini'
            : 'Tambahkan daftar mata kuliah terlebih dahulu atau muat data contoh di tab Biodata & Jadwal'}
        </p>
        {!hasCourses ? (
          <button
            type="button"
            onClick={onOpenScheduleTab}
            className="mt-4 h-10 border border-accent bg-accent px-4 text-xs font-semibold font-display uppercase tracking-wider text-on-solid transition-colors hover:border-accent-hover hover:bg-accent-hover"
          >
            Buka Biodata & Jadwal
          </button>
        ) : null}
      </div>
    );
  }

  const safeIndex = Math.min(Math.max(activeIndex, 0), letters.length - 1);
  const currentLetter = letters[safeIndex];
  const copy = buildLetterCopy(currentLetter);
  const isInlineAttachment =
    copy.hasAttachmentImage && currentLetter.attachmentLayout === 'inline';
  const isSeparateAttachment =
    copy.hasAttachmentImage &&
    currentLetter.attachmentLayout === 'separate_page';

  const isShowcase = variant === 'showcase';
  const paperClassName = isShowcase
    ? 'px-5 py-5 text-[9.5px] leading-[1.35] sm:px-7 sm:py-6 sm:text-[10.5px] overflow-hidden'
    : isInlineAttachment
      ? 'px-6 py-5 text-[11px] leading-[1.35] sm:px-10 sm:py-7 sm:text-[12px] overflow-y-auto'
      : 'px-6 py-6 text-[11.5px] leading-[1.42] sm:px-11 sm:py-9 sm:text-[12.5px] overflow-y-auto';

  return (
    <div className="space-y-4">
      {!isShowcase && letters.length > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border border-[#111111] bg-[#FFFFFF] p-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectIndex(Math.max(0, safeIndex - 1))}
              disabled={safeIndex === 0}
              aria-label="Surat sebelumnya"
              className="flex h-8 w-8 items-center justify-center border border-[#111111] text-[#111111] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
              Surat {safeIndex + 1} dari {letters.length}
            </span>
            <button
              type="button"
              onClick={() =>
                onSelectIndex(Math.min(letters.length - 1, safeIndex + 1))
              }
              disabled={safeIndex === letters.length - 1}
              aria-label="Surat berikutnya"
              className="flex h-8 w-8 items-center justify-center border border-[#111111] text-[#111111] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <select
            aria-label="Pilih pratinjau mata kuliah"
            value={safeIndex}
            onChange={(e) => onSelectIndex(Number(e.target.value))}
            className="h-8 max-w-[260px] border border-[#D4D4D0] bg-[#F7F6F2] px-2 text-xs text-[#111111]"
          >
            {letters.map((item, idx) => (
              <option key={item.course.id} value={idx}>
                {idx + 1}. {item.course.namaMatkul}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="border border-[#111111] bg-[#FFFFFF] shadow-[6px_6px_0px_#111111]">
        <div
          className={`font-serif-letter aspect-[210/297] w-full bg-white text-[#111111] ${paperClassName}`}
        >
          <p className="mb-3 text-right">{copy.dateHeader}</p>

          <div className="mb-3 space-y-0.5">
            <div className="flex">
              <span className="w-20 shrink-0">Perihal</span>
              <span className="w-3 shrink-0">:</span>
              <span className="font-bold">{copy.subject}</span>
            </div>
            {copy.attachmentLine ? (
              <div className="flex">
                <span className="w-20 shrink-0">Lampiran</span>
                <span className="w-3 shrink-0">:</span>
                <span>{copy.attachmentLine}</span>
              </div>
            ) : null}
          </div>

          <div className="mb-4">
            <p>Kepada Yth.</p>
            <p className="font-bold">{copy.salutationLine}</p>
            <p>{copy.lecturerCourseLine}</p>
            <p className="italic">{copy.placeLine}</p>
          </div>

          <p className="mb-1">{copy.openingGreeting}</p>
          <p className="mb-2">{copy.openingIntro}</p>

          <div className="mb-3 ml-3 space-y-0.5 sm:ml-5">
            {copy.biodataRows.map((row) => (
              <div key={row.label} className="flex">
                <span className="w-28 shrink-0 sm:w-32">{row.label}</span>
                <span className="w-3 shrink-0">:</span>
                <span className="flex-1 break-words">{row.value}</span>
              </div>
            ))}
          </div>

          <p className="mb-2 text-justify">{copy.bodyLead}</p>

          <div className="mb-3 ml-3 space-y-0.5 sm:ml-5">
            {copy.scheduleRows.map((row) => (
              <div key={row.label} className="flex">
                <span className="w-28 shrink-0 sm:w-32">{row.label}</span>
                <span className="w-3 shrink-0">:</span>
                <span className="flex-1 break-words">{row.value}</span>
              </div>
            ))}
          </div>

          <p className="mb-2 text-justify">{copy.reasonParagraph}</p>
          <p className="mb-2 text-justify">{copy.closingParagraph}</p>
          <p className="mb-4 text-justify">{copy.closingThanks}</p>

          {currentLetter.signatureMode === 'student_and_guardian' ? (
            <div className="mt-2 flex justify-between gap-4">
              <div className="w-[46%]">
                <p>{copy.guardianHeading}</p>
                <p>{copy.guardianRelation}</p>
                <div className="my-1.5 flex h-12 items-center">
                  {currentLetter.assets.ttdWaliDataUrl ? (
                    <img
                      src={currentLetter.assets.ttdWaliDataUrl}
                      alt="Tanda tangan wali"
                      className="max-h-12 max-w-[140px] object-contain"
                    />
                  ) : null}
                </div>
                <p className="font-bold">{copy.guardianName}</p>
              </div>

              <div className="w-[46%]">
                <p>{copy.studentHeading}</p>
                <p>{copy.studentRoleLabel}</p>
                <div className="my-1.5 flex h-12 items-center">
                  {currentLetter.assets.ttdMahasiswaDataUrl ? (
                    <img
                      src={currentLetter.assets.ttdMahasiswaDataUrl}
                      alt="Tanda tangan mahasiswa"
                      className="max-h-12 max-w-[140px] object-contain"
                    />
                  ) : null}
                </div>
                <p className="font-bold">{copy.studentName}</p>
                <p>{copy.studentNimLine}</p>
              </div>
            </div>
          ) : (
            <div className="mt-2 flex justify-end">
              <div className="w-48 sm:w-52">
                <p>{copy.studentHeading}</p>
                <div className="my-1.5 flex h-12 items-center">
                  {currentLetter.assets.ttdMahasiswaDataUrl ? (
                    <img
                      src={currentLetter.assets.ttdMahasiswaDataUrl}
                      alt="Tanda tangan mahasiswa"
                      className="max-h-12 max-w-[140px] object-contain"
                    />
                  ) : null}
                </div>
                <p className="font-bold">{copy.studentName}</p>
                <p>{copy.studentNimLine}</p>
              </div>
            </div>
          )}

          {isInlineAttachment && currentLetter.assets.lampiranDataUrl ? (
            <div className="mt-4 border-t border-[#999999] pt-2">
              <p className="mb-1.5 text-[10px] font-bold">
                {copy.attachmentLabel}
              </p>
              <div className="flex justify-center">
                <img
                  src={currentLetter.assets.lampiranDataUrl}
                  alt={copy.attachmentLabel}
                  className="max-h-24 max-w-[260px] object-contain"
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {isSeparateAttachment && currentLetter.assets.lampiranDataUrl ? (
        <div className="border border-[#111111] bg-[#FFFFFF] shadow-[6px_6px_0px_#111111]">
          <div className="font-serif-letter aspect-[210/297] flex w-full flex-col bg-white px-6 py-6 text-[#111111] sm:px-11 sm:py-9">
            <div className="mb-4 border-b border-[#111111] pb-2">
              <p className="text-sm font-bold">{copy.attachmentLabel}</p>
              <p className="mt-1 text-xs text-[#333333]">
                Lampiran surat izin kuliah: {copy.studentName} (
                {copy.studentNimLine}) | {currentLetter.course.namaMatkul}
              </p>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-hidden">
              <img
                src={currentLetter.assets.lampiranDataUrl}
                alt={copy.attachmentLabel}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
