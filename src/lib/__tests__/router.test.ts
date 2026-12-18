import { describe, expect, it } from 'vitest';
import { isDemoQuery, isProfileEmpty, resolveRoute } from '../router';
import { EMPTY_PROFILE, SAMPLE_PROFILE } from '../sampleData';

describe('client router helpers', () => {
  it('resolves landing and builder routes accurately', () => {
    expect(resolveRoute('/')).toBe('landing');
    expect(resolveRoute('')).toBe('landing');
    expect(resolveRoute('/tentang')).toBe('landing');
    expect(resolveRoute('/buat')).toBe('builder');
    expect(resolveRoute('/buat/')).toBe('builder');
    expect(resolveRoute('/BUAT/')).toBe('builder');
  });

  it('detects demo=1 query parameter', () => {
    expect(isDemoQuery('?demo=1')).toBe(true);
    expect(isDemoQuery('?foo=bar&demo=1')).toBe(true);
    expect(isDemoQuery('?demo=0')).toBe(false);
    expect(isDemoQuery('')).toBe(false);
  });

  it('detects empty vs populated student profiles', () => {
    expect(isProfileEmpty(EMPTY_PROFILE)).toBe(true);
    expect(isProfileEmpty(SAMPLE_PROFILE)).toBe(false);
    expect(
      isProfileEmpty({
        ...EMPTY_PROFILE,
        student: { ...EMPTY_PROFILE.student, nama: 'Siti' },
      }),
    ).toBe(false);
    expect(
      isProfileEmpty({
        ...EMPTY_PROFILE,
        courses: [SAMPLE_PROFILE.courses[0]],
      }),
    ).toBe(false);
  });
});
