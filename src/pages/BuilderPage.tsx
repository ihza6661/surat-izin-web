import { AlertTriangle, ArrowLeft, FileText, UserCog, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ComposeTab } from '../components/ComposeTab';
import { PrivacyBanner } from '../components/PrivacyBanner';
import { ProfileScheduleTab } from '../components/ProfileScheduleTab';
import {
  clearAssetsDb,
  loadAssetsFromDb,
  saveAssetsToDb,
} from '../lib/assetDb';
import { isProfileEmpty, type NavigateOptions } from '../lib/router';
import {
  DEFAULT_ASSETS,
  EMPTY_PROFILE,
  SAMPLE_PROFILE,
} from '../lib/sampleData';
import { SITE_NAME } from '../lib/siteConfig';
import {
  clearProfileStorage,
  loadProfileFromStorage,
  saveProfileToStorage,
} from '../lib/storage';
import type {
  AppProfileData,
  Course,
  Guardian,
  LetterAssets,
  Student,
} from '../types/letter';

type ActiveTab = 'compose' | 'profile';

interface ToastState {
  message: string;
  tone: 'info' | 'error';
}

interface BuilderPageProps {
  isDemo: boolean;
  onNavigate: (to: string, options?: NavigateOptions) => void;
}

export default function BuilderPage({ isDemo, onNavigate }: BuilderPageProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('compose');
  const [profile, setProfile] = useState<AppProfileData>(
    () => loadProfileFromStorage() ?? EMPTY_PROFILE,
  );
  const [assets, setAssets] = useState<LetterAssets>(DEFAULT_ASSETS);
  const [assetsHydrated, setAssetsHydrated] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [pendingDemoConfirm, setPendingDemoConfirm] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    loadAssetsFromDb().then((storedAssets) => {
      if (active) {
        setAssets(storedAssets);
        setAssetsHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    saveProfileToStorage(profile);
  }, [profile]);

  useEffect(() => {
    if (!assetsHydrated) {
      return;
    }
    void saveAssetsToDb(assets);
  }, [assets, assetsHydrated]);

  useEffect(() => {
    if (!isDemo) {
      return;
    }
    if (isProfileEmpty(profile)) {
      setProfile(SAMPLE_PROFILE);
      setToast({
        message: 'Data contoh Budi Santoso berhasil dimuat',
        tone: 'info',
      });
      onNavigate('/buat', { replace: true });
    } else {
      setPendingDemoConfirm(true);
    }
  }, [isDemo, profile, onNavigate]);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function notify(message: string, tone: 'info' | 'error' = 'info') {
    setToast({ message, tone });
  }

  function handleUpdateStudent(student: Student) {
    setProfile((prev) => ({ ...prev, student }));
  }

  function handleUpdateGuardian(guardian: Guardian) {
    setProfile((prev) => ({ ...prev, guardian }));
  }

  function handleUpdateCourses(courses: Course[]) {
    setProfile((prev) => ({ ...prev, courses }));
  }

  function handleLoadSample() {
    setProfile(SAMPLE_PROFILE);
    notify('Data contoh Budi Santoso berhasil dimuat');
  }

  function handleConfirmDemoOverwrite() {
    setProfile(SAMPLE_PROFILE);
    setPendingDemoConfirm(false);
    notify('Data contoh Budi Santoso berhasil dimuat');
    onNavigate('/buat', { replace: true });
  }

  function handleKeepExistingData() {
    setPendingDemoConfirm(false);
    onNavigate('/buat', { replace: true });
  }

  function handleImportProfile(data: AppProfileData) {
    setProfile(data);
  }

  function handleResetAll() {
    clearProfileStorage();
    void clearAssetsDb();
    setProfile(EMPTY_PROFILE);
    setAssets(DEFAULT_ASSETS);
    notify('Semua data lokal berhasil dihapus');
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PrivacyBanner />

      <header className="border-b border-ink bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 py-6 sm:flex-row sm:items-end sm:px-6">
          <div>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold font-display uppercase tracking-wider text-ink-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </a>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="font-brand text-2xl text-accent hover:underline sm:text-3xl"
              >
                {SITE_NAME}
              </a>
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              Buat surat izin resmi standar Indonesia ukuran A4 siap cetak dan
              kirim
            </p>
          </div>

          <nav
            aria-label="Navigasi utama"
            className="grid grid-cols-2 border border-ink bg-surface sm:flex"
          >
            <button
              type="button"
              onClick={() => setActiveTab('compose')}
              className={`flex h-11 items-center justify-center gap-2 px-4 text-xs font-semibold uppercase tracking-wider transition-colors ${
                activeTab === 'compose'
                  ? 'bg-accent text-on-solid'
                  : 'bg-surface text-ink hover:bg-canvas'
              }`}
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Buat Surat</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex h-11 items-center justify-center gap-2 border-l border-ink px-4 text-xs font-semibold uppercase tracking-wider transition-colors ${
                activeTab === 'profile'
                  ? 'bg-accent text-on-solid'
                  : 'bg-surface text-ink hover:bg-canvas'
              }`}
            >
              <UserCog className="h-4 w-4" aria-hidden="true" />
              <span>Biodata & Jadwal</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {pendingDemoConfirm ? (
          <div className="mb-6 flex flex-col justify-between gap-4 border border-ink bg-surface p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5 text-xs text-ink">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Mode contoh dibuka, tetapi sudah ada biodata atau jadwal
                  tersimpan di browser ini
                </p>
                <p className="mt-0.5 text-ink-muted">
                  Timpa dengan data contoh Budi Santoso atau pertahankan data
                  yang sudah ada
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={handleConfirmDemoOverwrite}
                className="h-9 border border-accent bg-accent px-3 text-xs font-semibold font-display uppercase tracking-wider text-on-solid transition-colors hover:border-accent-hover hover:bg-accent-hover"
              >
                Ya, Muat Data Contoh
              </button>
              <button
                type="button"
                onClick={handleKeepExistingData}
                className="h-9 border border-ink bg-surface px-3 text-xs font-semibold font-display uppercase tracking-wider text-ink hover:bg-canvas"
              >
                Pertahankan Data Saya
              </button>
            </div>
          </div>
        ) : null}

        {toast ? (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between gap-4 border px-4 py-3 text-xs font-medium ${
              toast.tone === 'error'
                ? 'border-danger bg-danger-subtle text-danger'
                : 'border-ink bg-surface text-ink'
            }`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              aria-label="Tutup notifikasi"
              onClick={() => setToast(null)}
              className="p-0.5 hover:opacity-70"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {activeTab === 'compose' ? (
          <ComposeTab
            profile={profile}
            assets={assets}
            onUpdateAssets={setAssets}
            onLoadSample={handleLoadSample}
            onOpenScheduleTab={() => setActiveTab('profile')}
          />
        ) : (
          <ProfileScheduleTab
            profile={profile}
            onUpdateStudent={handleUpdateStudent}
            onUpdateGuardian={handleUpdateGuardian}
            onUpdateCourses={handleUpdateCourses}
            onLoadSample={handleLoadSample}
            onImportProfile={handleImportProfile}
            onResetAll={handleResetAll}
            onNotify={notify}
          />
        )}
      </main>
    </div>
  );
}
