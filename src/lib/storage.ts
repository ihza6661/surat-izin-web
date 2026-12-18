import type { AppProfileData } from '../types/letter';
import { validateProfileImport } from './validation';

export const PROFILE_STORAGE_KEY = 'surat-izin-web:profile:v1';

export function loadProfileFromStorage(): AppProfileData | null {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const result = validateProfileImport(raw);
    return result.ok ? result.data : null;
  } catch {
    return null;
  }
}

export function saveProfileToStorage(data: AppProfileData): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearProfileStorage(): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.removeItem(PROFILE_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors in restricted browser contexts
  }
}
