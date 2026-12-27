import { getBcp47 } from './lexicons';
import type { Locale } from './types';

const HORIZONTAL_SPACES_REGEX = /[ \t\f\v\u00A0]+/g;

const wordSegmenters: Record<Locale, Intl.Segmenter> = {
  tr: new Intl.Segmenter('tr-TR', { granularity: 'word' }),
  en: new Intl.Segmenter('en-US', { granularity: 'word' }),
};

const graphemeSegmenters: Record<Locale, Intl.Segmenter> = {
  tr: new Intl.Segmenter('tr-TR', { granularity: 'grapheme' }),
  en: new Intl.Segmenter('en-US', { granularity: 'grapheme' }),
};

export function normalizeWhitespace(text: string): string {
  const normalizedLineEndings = text.replace(/\r\n?/g, '\n');
  const rawLines = normalizedLineEndings.split('\n');
  const outputLines: string[] = [];
  let consecutiveBlankLines = 0;

  for (const rawLine of rawLines) {
    const cleaned = rawLine.replace(HORIZONTAL_SPACES_REGEX, ' ').trim();
    if (cleaned.length === 0) {
      if (outputLines.length > 0 && consecutiveBlankLines < 2) {
        outputLines.push('');
        consecutiveBlankLines += 1;
      }
    } else {
      outputLines.push(cleaned);
      consecutiveBlankLines = 0;
    }
  }

  while (
    outputLines.length > 0 &&
    outputLines[outputLines.length - 1] === ''
  ) {
    outputLines.pop();
  }

  return outputLines.join('\n');
}

export function toLocaleUpper(text: string, locale: Locale): string {
  return text.toLocaleUpperCase(getBcp47(locale));
}

export function toLocaleLower(text: string, locale: Locale): string {
  return text.toLocaleLowerCase(getBcp47(locale));
}

export function toLocaleTitleCase(text: string, locale: Locale): string {
  const bcp47 = getBcp47(locale);
  const parts: string[] = [];

  for (const { segment, isWordLike } of wordSegmenters[locale].segment(text)) {
    if (!isWordLike) {
      parts.push(segment);
      continue;
    }

    let isFirstGrapheme = true;
    const transformedWord: string[] = [];
    for (const { segment: grapheme } of graphemeSegmenters[locale].segment(
      segment,
    )) {
      if (isFirstGrapheme) {
        transformedWord.push(grapheme.toLocaleUpperCase(bcp47));
        isFirstGrapheme = false;
      } else {
        transformedWord.push(grapheme.toLocaleLowerCase(bcp47));
      }
    }
    parts.push(transformedWord.join(''));
  }

  return parts.join('');
}
