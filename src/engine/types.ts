export type Locale = 'tr' | 'en';

export interface WordFrequency {
  word: string;
  count: number;
  percentage: number;
}

export interface TextAnalysis {
  words: number;
  charactersWithSpaces: number;
  charactersWithoutSpaces: number;
  sentences: number;
  paragraphs: number;
  pronouns: number;
  longestWord: string;
  longestWordLength: number;
  readingTimeSeconds: number;
  speakingTimeSeconds: number;
  uniqueWordCount: number;
  lexicalDiversity: number;
  topWords: WordFrequency[];
}
