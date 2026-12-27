import { describe, expect, it } from 'vitest';
import {
  normalizeWhitespace,
  toLocaleLower,
  toLocaleTitleCase,
  toLocaleUpper,
} from '../transforms';

describe('transforms', () => {
  it('cleans extra horizontal spaces and collapses more than two consecutive blank lines', () => {
    const input =
      '   Merhaba    dünya!  \t  \n\n\n\n\n   İkinci   paragraf.   \r\n\r\n   Üçüncü\t\tparagraf.  \n\n';
    expect(normalizeWhitespace(input)).toBe(
      'Merhaba dünya!\n\n\nİkinci paragraf.\n\nÜçüncü paragraf.',
    );
  });

  it('handles Turkish İ/ı upper, lower, and title case rules', () => {
    expect(toLocaleUpper('istanbul ığdır çiçek', 'tr')).toBe(
      'İSTANBUL IĞDIR ÇİÇEK',
    );
    expect(toLocaleLower('İSTANBUL IĞDIR', 'tr')).toBe('istanbul ığdır');
    expect(toLocaleTitleCase('istanbul IĞDIR çığlık', 'tr')).toBe(
      'İstanbul Iğdır Çığlık',
    );
  });

  it('handles English upper, lower, and title case rules', () => {
    expect(toLocaleUpper('idea index', 'en')).toBe('IDEA INDEX');
    expect(toLocaleLower('IDEA INDEX', 'en')).toBe('idea index');
    expect(toLocaleTitleCase('modern text analysis studio', 'en')).toBe(
      'Modern Text Analysis Studio',
    );
  });
});
