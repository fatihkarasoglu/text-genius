import {
  ABBREVIATIONS,
  getBcp47,
  getPronounSet,
  getStopWordSet,
} from './lexicons';
import type { Locale, TextAnalysis, WordFrequency } from './types';

const WORDS_PER_MINUTE_READING = 200;
const WORDS_PER_MINUTE_SPEAKING = 130;
const TOP_WORDS_LIMIT = 8;

const LETTER_REGEX = /\p{L}/u;
const WORD_CONTENT_REGEX = /[\p{L}\p{N}]/u;
const DIGIT_REGEX = /[0-9]/;
const WHITESPACE_ONLY_REGEX = /^\s+$/;
const SENTENCE_CLOSERS = new Set(['"', "'", '”', '’', ')', ']', '}']);

const wordSegmenters: Record<Locale, Intl.Segmenter> = {
  tr: new Intl.Segmenter('tr-TR', { granularity: 'word' }),
  en: new Intl.Segmenter('en-US', { granularity: 'word' }),
};

const graphemeSegmenters: Record<Locale, Intl.Segmenter> = {
  tr: new Intl.Segmenter('tr-TR', { granularity: 'grapheme' }),
  en: new Intl.Segmenter('en-US', { granularity: 'grapheme' }),
};

export function countGraphemes(text: string, locale: Locale): number {
  let count = 0;
  for (const _ of graphemeSegmenters[locale].segment(text)) {
    void _;
    count += 1;
  }
  return count;
}

function isSentenceTerminator(ch: string): boolean {
  return ch === '.' || ch === '!' || ch === '?' || ch === '…';
}

function extractPrecedingAbbreviationToken(
  text: string,
  dotIndex: number,
  bcp47: string,
): string {
  let start = dotIndex;
  while (start > 0) {
    const ch = text[start - 1];
    if (ch !== undefined && (LETTER_REGEX.test(ch) || ch === '.')) {
      start -= 1;
    } else {
      break;
    }
  }
  return text.slice(start, dotIndex).toLocaleLowerCase(bcp47);
}

function isDecimalDot(text: string, dotIndex: number): boolean {
  const prev = text[dotIndex - 1];
  const next = text[dotIndex + 1];
  return (
    prev !== undefined &&
    next !== undefined &&
    DIGIT_REGEX.test(prev) &&
    DIGIT_REGEX.test(next)
  );
}

function isInnerInitialismDot(text: string, dotIndex: number): boolean {
  const prev = text[dotIndex - 1];
  const next = text[dotIndex + 1];
  const afterNext = text[dotIndex + 2];
  return (
    prev !== undefined &&
    next !== undefined &&
    afterNext !== undefined &&
    LETTER_REGEX.test(prev) &&
    LETTER_REGEX.test(next) &&
    afterNext === '.'
  );
}

function countSentences(text: string, bcp47: string): number {
  const length = text.length;
  let sentences = 0;
  let hasContent = false;
  let i = 0;

  while (i < length) {
    const ch = text[i];
    if (ch === undefined) {
      break;
    }

    if (WORD_CONTENT_REGEX.test(ch)) {
      hasContent = true;
      i += 1;
      continue;
    }

    if (isSentenceTerminator(ch)) {
      if (ch === '.') {
        if (isDecimalDot(text, i) || isInnerInitialismDot(text, i)) {
          i += 1;
          continue;
        }
        const token = extractPrecedingAbbreviationToken(text, i, bcp47);
        if (token.length > 0 && ABBREVIATIONS.has(token)) {
          i += 1;
          continue;
        }
      }

      if (hasContent) {
        sentences += 1;
        hasContent = false;
      }

      i += 1;
      while (i < length) {
        const nextCh = text[i];
        if (
          nextCh !== undefined &&
          (isSentenceTerminator(nextCh) || SENTENCE_CLOSERS.has(nextCh))
        ) {
          i += 1;
        } else {
          break;
        }
      }
      continue;
    }

    i += 1;
  }

  if (hasContent) {
    sentences += 1;
  }

  return sentences;
}

function countParagraphs(text: string): number {
  if (text.length === 0) {
    return 0;
  }
  let count = 0;
  let lineHasNonSpace = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '\n' || ch === '\r') {
      if (lineHasNonSpace) {
        count += 1;
        lineHasNonSpace = false;
      }
      if (ch === '\r' && text[i + 1] === '\n') {
        i += 1;
      }
    } else if (ch !== undefined && !WHITESPACE_ONLY_REGEX.test(ch)) {
      lineHasNonSpace = true;
    }
  }

  if (lineHasNonSpace) {
    count += 1;
  }

  return count;
}

function isPronounToken(
  rawWord: string,
  normalizedWord: string,
  pronouns: ReadonlySet<string>,
  bcp47: string,
): boolean {
  if (pronouns.has(normalizedWord)) {
    return true;
  }

  const straightIndex = rawWord.indexOf("'");
  const curlyIndex = rawWord.indexOf('’');
  const apostropheIndex =
    straightIndex === -1
      ? curlyIndex
      : curlyIndex === -1
        ? straightIndex
        : Math.min(straightIndex, curlyIndex);

  if (apostropheIndex <= 0 || apostropheIndex >= rawWord.length - 1) {
    return false;
  }

  const suffix = rawWord.slice(apostropheIndex + 1);
  if (suffix !== suffix.toLocaleLowerCase(bcp47)) {
    return false;
  }

  const stem = rawWord.slice(0, apostropheIndex).toLocaleLowerCase(bcp47);
  return pronouns.has(stem);
}

export function analyzeText(text: string, locale: Locale): TextAnalysis {
  if (text.length === 0) {
    return {
      words: 0,
      charactersWithSpaces: 0,
      charactersWithoutSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      pronouns: 0,
      longestWord: '',
      longestWordLength: 0,
      readingTimeSeconds: 0,
      speakingTimeSeconds: 0,
      uniqueWordCount: 0,
      lexicalDiversity: 0,
      topWords: [],
    };
  }

  const bcp47 = getBcp47(locale);
  const pronounSet = getPronounSet(locale);
  const stopWords = getStopWordSet(locale);

  let charactersWithSpaces = 0;
  let charactersWithoutSpaces = 0;

  for (const { segment } of graphemeSegmenters[locale].segment(text)) {
    charactersWithSpaces += 1;
    if (!WHITESPACE_ONLY_REGEX.test(segment)) {
      charactersWithoutSpaces += 1;
    }
  }

  let words = 0;
  let pronouns = 0;
  let longestWord = '';
  let longestWordLength = 0;
  let fallbackLongestWord = '';
  let fallbackLongestWordLength = 0;

  const uniqueWords = new Set<string>();
  const wordFrequencies = new Map<string, number>();

  for (const { segment, isWordLike } of wordSegmenters[locale].segment(text)) {
    if (!isWordLike) {
      continue;
    }

    words += 1;
    const normalized = segment.toLocaleLowerCase(bcp47);
    uniqueWords.add(normalized);

    if (isPronounToken(segment, normalized, pronounSet, bcp47)) {
      pronouns += 1;
    }

    const segmentLength = countGraphemes(segment, locale);
    if (LETTER_REGEX.test(segment)) {
      if (segmentLength > longestWordLength) {
        longestWord = segment;
        longestWordLength = segmentLength;
      }
      if (segmentLength >= 2 && !stopWords.has(normalized)) {
        wordFrequencies.set(normalized, (wordFrequencies.get(normalized) ?? 0) + 1);
      }
    } else if (segmentLength > fallbackLongestWordLength) {
      fallbackLongestWord = segment;
      fallbackLongestWordLength = segmentLength;
    }
  }

  if (longestWordLength === 0 && fallbackLongestWordLength > 0) {
    longestWord = fallbackLongestWord;
    longestWordLength = fallbackLongestWordLength;
  }

  const sentences = countSentences(text, bcp47);
  const paragraphs = countParagraphs(text);
  const uniqueWordCount = uniqueWords.size;
  const lexicalDiversity =
    words === 0 ? 0 : Math.round((uniqueWordCount / words) * 1000) / 10;

  const readingTimeSeconds =
    words === 0 ? 0 : Math.ceil((words / WORDS_PER_MINUTE_READING) * 60);
  const speakingTimeSeconds =
    words === 0 ? 0 : Math.ceil((words / WORDS_PER_MINUTE_SPEAKING) * 60);

  const topWords: WordFrequency[] = Array.from(wordFrequencies.entries())
    .sort((a, b) => {
      if (b[1] !== a[1]) {
        return b[1] - a[1];
      }
      return a[0].localeCompare(b[0], bcp47);
    })
    .slice(0, TOP_WORDS_LIMIT)
    .map(([word, count]) => ({
      word,
      count,
      percentage: words === 0 ? 0 : Math.round((count / words) * 1000) / 10,
    }));

  return {
    words,
    charactersWithSpaces,
    charactersWithoutSpaces,
    sentences,
    paragraphs,
    pronouns,
    longestWord,
    longestWordLength,
    readingTimeSeconds,
    speakingTimeSeconds,
    uniqueWordCount,
    lexicalDiversity,
    topWords,
  };
}
