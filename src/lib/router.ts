import { useCallback, useEffect, useState } from 'react';
import type { AppProfileData } from '../types/letter';

export type AppRoute = 'landing' | 'builder';

export interface RouterLocation {
  pathname: string;
  search: string;
}

export interface NavigateOptions {
  replace?: boolean;
}

export function resolveRoute(pathname: string): AppRoute {
  const normalized = pathname.trim().toLowerCase().replace(/\/+$/, '') || '/';
  if (normalized === '/buat') {
    return 'builder';
  }
  return 'landing';
}

export function isDemoQuery(search: string): boolean {
  return new URLSearchParams(search).get('demo') === '1';
}

export function isProfileEmpty(profile: AppProfileData): boolean {
  const hasStudentInfo =
    profile.student.nama.trim().length > 0 ||
    profile.student.nim.trim().length > 0 ||
    profile.student.prodi.trim().length > 0;
  return !hasStudentInfo && profile.courses.length === 0;
}

function readWindowLocation(): RouterLocation {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '' };
  }
  return {
    pathname: window.location.pathname,
    search: window.location.search,
  };
}

export function useClientRouter() {
  const [location, setLocation] = useState<RouterLocation>(readWindowLocation);

  useEffect(() => {
    function handlePopState() {
      setLocation(readWindowLocation());
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (to: string, options?: NavigateOptions) => {
      if (typeof window === 'undefined') {
        return;
      }

      const url = new URL(to, window.location.origin);
      const prevPathname = window.location.pathname;
      const targetUrl = `${url.pathname}${url.search}${url.hash}`;

      if (options?.replace) {
        window.history.replaceState(null, '', targetUrl);
      } else {
        window.history.pushState(null, '', targetUrl);
      }

      setLocation({
        pathname: url.pathname,
        search: url.search,
      });

      if (url.hash) {
        const targetId = url.hash.slice(1);
        window.requestAnimationFrame(() => {
          const el = document.getElementById(targetId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        });
      } else if (url.pathname !== prevPathname) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [],
  );

  return {
    pathname: location.pathname,
    search: location.search,
    route: resolveRoute(location.pathname),
    isDemo: isDemoQuery(location.search),
    navigate,
  };
}
