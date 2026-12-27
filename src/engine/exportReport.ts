import type { Locale, TextAnalysis } from './types';

const FORMULA_TRIGGER_REGEX = /^[=+\-@\t\r]/;
const CSV_QUOTE_NEEDED_REGEX = /[",\n\r\t]/;

function sanitizeCsvValue(value: string | number): string {
  const raw = String(value);
  const safe = FORMULA_TRIGGER_REGEX.test(raw) ? `'${raw}` : raw;
  if (CSV_QUOTE_NEEDED_REGEX.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function formatCsvRow(cells: ReadonlyArray<string | number>): string {
  return cells.map(sanitizeCsvValue).join(',');
}

export function serializeReportToJson(
  analysis: TextAnalysis,
  locale: Locale,
): string {
  return JSON.stringify(
    {
      locale,
      metrics: {
        words: analysis.words,
        charactersWithSpaces: analysis.charactersWithSpaces,
        charactersWithoutSpaces: analysis.charactersWithoutSpaces,
        sentences: analysis.sentences,
        paragraphs: analysis.paragraphs,
        pronouns: analysis.pronouns,
        longestWord: analysis.longestWord,
        longestWordLength: analysis.longestWordLength,
        readingTimeSeconds: analysis.readingTimeSeconds,
        speakingTimeSeconds: analysis.speakingTimeSeconds,
        uniqueWordCount: analysis.uniqueWordCount,
        lexicalDiversity: analysis.lexicalDiversity,
      },
      topWords: analysis.topWords,
    },
    null,
    2,
  );
}

export function serializeReportToCsv(
  analysis: TextAnalysis,
  locale: Locale,
): string {
  const rows: string[] = [
    formatCsvRow(['section', 'key', 'value', 'extra']),
    formatCsvRow(['meta', 'locale', locale, '']),
    formatCsvRow(['metric', 'words', analysis.words, '']),
    formatCsvRow([
      'metric',
      'charactersWithSpaces',
      analysis.charactersWithSpaces,
      '',
    ]),
    formatCsvRow([
      'metric',
      'charactersWithoutSpaces',
      analysis.charactersWithoutSpaces,
      '',
    ]),
    formatCsvRow(['metric', 'sentences', analysis.sentences, '']),
    formatCsvRow(['metric', 'paragraphs', analysis.paragraphs, '']),
    formatCsvRow(['metric', 'pronouns', analysis.pronouns, '']),
    formatCsvRow([
      'metric',
      'longestWord',
      analysis.longestWord,
      analysis.longestWordLength,
    ]),
    formatCsvRow([
      'metric',
      'readingTimeSeconds',
      analysis.readingTimeSeconds,
      '',
    ]),
    formatCsvRow([
      'metric',
      'speakingTimeSeconds',
      analysis.speakingTimeSeconds,
      '',
    ]),
    formatCsvRow(['metric', 'uniqueWordCount', analysis.uniqueWordCount, '']),
    formatCsvRow(['metric', 'lexicalDiversity', analysis.lexicalDiversity, '']),
  ];

  for (const item of analysis.topWords) {
    rows.push(
      formatCsvRow(['topWord', item.word, item.count, `${item.percentage}%`]),
    );
  }

  return rows.join('\r\n');
}
