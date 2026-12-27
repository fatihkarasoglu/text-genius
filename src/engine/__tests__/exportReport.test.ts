import { describe, expect, it } from 'vitest';
import { serializeReportToCsv, serializeReportToJson } from '../exportReport';
import type { TextAnalysis } from '../types';

function createSampleAnalysis(overrides?: Partial<TextAnalysis>): TextAnalysis {
  return {
    words: 12,
    charactersWithSpaces: 64,
    charactersWithoutSpaces: 53,
    sentences: 2,
    paragraphs: 1,
    pronouns: 3,
    longestWord: 'analiz',
    longestWordLength: 6,
    readingTimeSeconds: 4,
    speakingTimeSeconds: 6,
    uniqueWordCount: 10,
    lexicalDiversity: 83.3,
    topWords: [
      { word: 'analiz', count: 3, percentage: 25 },
      { word: 'metin', count: 2, percentage: 16.7 },
    ],
    ...overrides,
  };
}

describe('exportReport', () => {
  it('serializes analysis to valid structured JSON', () => {
    const analysis = createSampleAnalysis();
    const json = serializeReportToJson(analysis, 'tr');
    const parsed = JSON.parse(json) as {
      locale: string;
      metrics: { words: number; longestWord: string };
      topWords: Array<{ word: string; count: number }>;
    };

    expect(parsed.locale).toBe('tr');
    expect(parsed.metrics.words).toBe(12);
    expect(parsed.metrics.longestWord).toBe('analiz');
    expect(parsed.topWords).toHaveLength(2);
  });

  it('neutralizes CSV formula injection payloads and escapes RFC 4180 special characters', () => {
    const dangerous = createSampleAnalysis({
      longestWord: '=SUM(A1)',
      topWords: [
        { word: '+cmd', count: 2, percentage: 10 },
        { word: '-2+3', count: 2, percentage: 10 },
        { word: '@evil', count: 1, percentage: 5 },
        { word: '\t=1+1', count: 1, percentage: 5 },
        { word: '\r=2+2', count: 1, percentage: 5 },
        { word: 'quote,"comma"', count: 1, percentage: 5 },
      ],
    });

    const csv = serializeReportToCsv(dangerous, 'en');
    const lines = csv.split('\r\n');

    expect(lines).toContain("metric,longestWord,'=SUM(A1),6");
    expect(lines).toContain("topWord,'+cmd,2,10%");
    expect(lines).toContain("topWord,'-2+3,2,10%");
    expect(lines).toContain("topWord,'@evil,1,5%");
    expect(lines).toContain('topWord,"\'\t=1+1",1,5%');
    expect(csv).toContain('topWord,"\'\r=2+2",1,5%');
    expect(lines).toContain('topWord,"quote,""comma""",1,5%');
  });
});
