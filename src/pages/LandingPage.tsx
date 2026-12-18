import {
  ArrowRight,
  Check,
  ChevronDown,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useMemo } from 'react';
import { LetterPreview } from '../components/LetterPreview';
import {
  getDateForDayInReferenceWeek,
  getTodayIsoDate,
} from '../lib/date';
import type { NavigateOptions } from '../lib/router';
import {
  DEFAULT_ASSETS,
  REASON_PRESETS,
  SAMPLE_PROFILE,
} from '../lib/sampleData';
import { REPO_URL, SITE_NAME } from '../lib/siteConfig';
import type { LetterPayload } from '../types/letter';

interface LandingPageProps {
  onNavigate: (to: string, options?: NavigateOptions) => void;
}

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: '100% Diproses di Browser',
    description:
      'Tidak ada backend dan tidak ada data yang dikirim ke server',
  },
  {
    icon: Lock,
    title: 'KTP & Tanda Tangan Aman',
    description:
      'Foto lampiran dan tanda tangan hanya tersimpan lokal di perangkatmu lewat IndexedDB',
  },
  {
    icon: Sparkles,
    title: 'Gratis Tanpa Login',
    description:
      'Langsung pakai tanpa bikin akun dan tanpa watermark',
  },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Isi biodata & jadwal',
    description:
      'Masukkan nama, NIM, dan daftar dosen sekali di awal semester',
  },
  {
    number: '02',
    title: 'Centang matkul & alasan',
    description:
      'Pilih tanggal izin dan alasan, lalu cek pratinjau surat secara langsung',
  },
  {
    number: '03',
    title: 'Unduh PDF siap kirim',
    description:
      'Pilih 1 PDF gabungan atau file ZIP berisi PDF terpisah per dosen',
  },
] as const;

const KEY_FEATURES = [
  'Format surat resmi standar kampus Indonesia (ukuran A4, teks vektor tajam)',
  'Opsi tanda tangan mahasiswa saja atau mahasiswa + orang tua/wali',
  'Lampiran foto KTP wali atau surat dokter (bisa 1 halaman atau halaman terpisah)',
  'Backup jadwal mudah lewat fitur Ekspor & Impor JSON',
] as const;

const FAQ_ITEMS = [
  {
    question: 'Apakah foto KTP dan data saya aman?',
    answer:
      'Ya, semua proses pembuatan surat dan PDF berjalan 100% di browser perangkatmu tanpa server, biodata tersimpan di localStorage dan gambar hanya disimpan di IndexedDB browser lokal',
  },
  {
    question: 'Apakah bisa dipakai lewat HP?',
    answer:
      'Bisa, tampilan formulir dan pratinjau A4 dirancang responsif untuk layar HP maupun laptop, termasuk unduh PDF gabungan atau arsip ZIP langsung dari browser HP',
  },
  {
    question: 'Bagaimana kalau cache browser terhapus atau ganti perangkat?',
    answer:
      'Gunakan tombol Ekspor JSON di halaman Biodata & Jadwal untuk menyimpan cadangan jadwal per semester, file JSON tersebut tinggal diimpor ulang saat berpindah perangkat',
  },
  {
    question: 'Apakah format suratnya bisa dipakai di semua kampus?',
    answer:
      'Formatnya mengikuti tata naskah surat izin perkuliahan standar kampus di Indonesia dengan ukuran kertas A4 dan font serif resmi, serta mendukung kolom fakultas dan perguruan tinggi opsional',
  },
] as const;

export function LandingPage({ onNavigate }: LandingPageProps) {
  const sampleLetters: LetterPayload[] = useMemo(() => {
    const today = getTodayIsoDate();
    const firstCourse = SAMPLE_PROFILE.courses[0];
    return [
      {
        student: SAMPLE_PROFILE.student,
        guardian: SAMPLE_PROFILE.guardian,
        course: firstCourse,
        tanggalSurat: today,
        tanggalIzin: getDateForDayInReferenceWeek(today, firstCourse.hari),
        alasan: REASON_PRESETS[0].text,
        signatureMode: 'student_and_guardian',
        includeLampiran: false,
        attachmentLayout: 'inline',
        assets: DEFAULT_ASSETS,
      },
    ];
  }, []);

  function handleLinkClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    to: string,
  ) {
    event.preventDefault();
    onNavigate(to);
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#111111]">
      <header className="sticky top-0 z-20 border-b border-[#111111] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="text-base font-bold tracking-tight text-[#111111] sm:text-lg"
          >
            {SITE_NAME}
          </a>

          <nav
            aria-label="Navigasi landing page"
            className="flex items-center gap-4 sm:gap-6"
          >
            <a
              href="#cara-kerja"
              onClick={(e) => handleLinkClick(e, '/#cara-kerja')}
              className="hidden text-xs font-semibold uppercase tracking-wider text-[#52524E] transition-colors hover:text-[#111111] sm:inline-block"
            >
              Cara Kerja
            </a>
            <a
              href="#privasi"
              onClick={(e) => handleLinkClick(e, '/#privasi')}
              className="hidden text-xs font-semibold uppercase tracking-wider text-[#52524E] transition-colors hover:text-[#111111] sm:inline-block"
            >
              Privasi
            </a>
            <a
              href="#faq"
              onClick={(e) => handleLinkClick(e, '/#faq')}
              className="hidden text-xs font-semibold uppercase tracking-wider text-[#52524E] transition-colors hover:text-[#111111] sm:inline-block"
            >
              FAQ
            </a>
            <a
              href="/buat"
              onClick={(e) => handleLinkClick(e, '/buat')}
              className="inline-flex h-10 items-center gap-2 border border-[#111111] bg-[#111111] px-4 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-[#111111]"
            >
              <span>Buat Surat</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="border-b border-[#111111] bg-[#FFFFFF]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-16">
            <div className="lg:col-span-6">
              <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-[#111111] sm:text-5xl">
                Bikin surat izin kuliah rapi dalam 1 menit, langsung jadi PDF
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#52524E] sm:text-lg">
                Isi jadwal kuliah sekali per semester, tinggal centang mata
                kuliah, pilih tanggal dan alasan, lalu unduh PDF per dosen atau
                1 file gabungan
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href="/buat"
                  onClick={(e) => handleLinkClick(e, '/buat')}
                  className="inline-flex h-12 items-center justify-center gap-2 border border-[#111111] bg-[#111111] px-6 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-[#111111]"
                >
                  <span>Mulai Buat Surat</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="/buat?demo=1"
                  onClick={(e) => handleLinkClick(e, '/buat?demo=1')}
                  className="inline-flex h-12 items-center justify-center border border-[#111111] bg-[#FFFFFF] px-6 text-xs font-semibold uppercase tracking-wider text-[#111111] transition-colors hover:bg-[#F7F6F2]"
                >
                  Coba Pakai Data Contoh
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="mx-auto max-w-[440px] lg:ml-auto lg:mr-0">
                <LetterPreview
                  variant="showcase"
                  letters={sampleLetters}
                  activeIndex={0}
                  onSelectIndex={() => {}}
                  onOpenScheduleTab={() => onNavigate('/buat')}
                  hasCourses={true}
                />
              </div>
            </div>
          </div>
        </section>

        <section
          id="privasi"
          className="border-b border-[#111111] bg-[#F7F6F2]"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
              {TRUST_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="border border-[#111111] bg-[#FFFFFF] p-6"
                  >
                    <Icon
                      className="h-5 w-5 text-[#111111]"
                      aria-hidden="true"
                    />
                    <h2 className="mt-4 text-base font-bold text-[#111111]">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#52524E]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="cara-kerja"
          className="border-b border-[#111111] bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
            <h2 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Cara Kerja
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {HOW_IT_WORKS_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="border border-[#111111] bg-[#F7F6F2] p-6"
                >
                  <span className="inline-block border border-[#111111] bg-[#111111] px-2.5 py-1 text-xs font-bold tracking-widest text-white">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-[#111111]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52524E]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-[#111111] bg-[#F7F6F2]">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
            <h2 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Fitur Utama
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
              {KEY_FEATURES.map((feature) => (
                <div
                  key={feature}
                  className="flex items-start gap-3 border border-[#111111] bg-[#FFFFFF] p-6"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-[#111111] bg-[#111111] text-white">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-medium leading-relaxed text-[#111111] sm:text-base">
                    {feature}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="border-b border-[#111111] bg-[#FFFFFF]">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
            <h2 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Pertanyaan Umum
            </h2>

            <div className="mt-8 divide-y divide-[#111111] border border-[#111111]">
              {FAQ_ITEMS.map((item) => (
                <details key={item.question} className="group bg-[#FFFFFF]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 text-sm font-bold text-[#111111] sm:p-6 sm:text-base [&::-webkit-details-marker]:hidden">
                    <span>{item.question}</span>
                    <ChevronDown
                      className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="border-t border-[#D4D4D0] bg-[#F7F6F2] p-4 text-sm leading-relaxed text-[#52524E] sm:p-6">
                    {item.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#111111] text-[#F7F6F2]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex flex-col justify-between gap-6 border-b border-[#3A3A36] pb-10 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                Siap bikin surat izin kuliah tanpa ribet atur format?
              </h2>
              <p className="mt-2 text-sm text-[#D4D4D0]">
                Semua diproses langsung di browser perangkatmu, gratis dan siap
                pakai
              </p>
            </div>
            <a
              href="/buat"
              onClick={(e) => handleLinkClick(e, '/buat')}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 border border-white bg-white px-6 text-xs font-semibold uppercase tracking-wider text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
            >
              <span>Mulai Buat Surat</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-3 text-xs text-[#D4D4D0] sm:flex-row sm:items-center">
            <p>{SITE_NAME}, dibuat untuk mahasiswa Indonesia</p>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 hover:text-white"
            >
              Repository GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
