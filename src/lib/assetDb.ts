import type { LetterAssets } from '../types/letter';
import { DEFAULT_ASSETS } from './sampleData';

const DB_NAME = 'surat-izin-web-assets';
const STORE_NAME = 'kv';
const ASSETS_KEY = 'assets-v1';

function openAssetsDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, 1);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        resolve(null);
      };

      request.onblocked = () => {
        resolve(null);
      };
    } catch {
      resolve(null);
    }
  });
}

export async function loadAssetsFromDb(): Promise<LetterAssets> {
  const db = await openAssetsDb();
  if (!db) {
    return { ...DEFAULT_ASSETS };
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(ASSETS_KEY);

      req.onsuccess = () => {
        const val = req.result as Partial<LetterAssets> | undefined;
        db.close();
        if (!val || typeof val !== 'object') {
          resolve({ ...DEFAULT_ASSETS });
          return;
        }
        resolve({
          ttdMahasiswaDataUrl:
            typeof val.ttdMahasiswaDataUrl === 'string'
              ? val.ttdMahasiswaDataUrl
              : null,
          ttdWaliDataUrl:
            typeof val.ttdWaliDataUrl === 'string' ? val.ttdWaliDataUrl : null,
          lampiranDataUrl:
            typeof val.lampiranDataUrl === 'string'
              ? val.lampiranDataUrl
              : null,
          lampiranLabel:
            typeof val.lampiranLabel === 'string' && val.lampiranLabel.trim()
              ? val.lampiranLabel
              : DEFAULT_ASSETS.lampiranLabel,
        });
      };

      req.onerror = () => {
        db.close();
        resolve({ ...DEFAULT_ASSETS });
      };
    } catch {
      db.close();
      resolve({ ...DEFAULT_ASSETS });
    }
  });
}

export async function saveAssetsToDb(assets: LetterAssets): Promise<void> {
  const db = await openAssetsDb();
  if (!db) {
    return;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(assets, ASSETS_KEY);

      tx.oncomplete = () => {
        db.close();
        resolve();
      };

      tx.onerror = () => {
        db.close();
        resolve();
      };

      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function clearAssetsDb(): Promise<void> {
  const db = await openAssetsDb();
  if (!db) {
    return;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(ASSETS_KEY);

      tx.oncomplete = () => {
        db.close();
        resolve();
      };

      tx.onerror = () => {
        db.close();
        resolve();
      };

      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
