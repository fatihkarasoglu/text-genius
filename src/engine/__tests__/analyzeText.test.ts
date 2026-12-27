import { describe, expect, it } from 'vitest';
import { analyzeText } from '../analyzeText';

describe('analyzeText', () => {
  it('returns zeroed metrics for empty string', () => {
    const result = analyzeText('', 'tr');
    expect(result).toEqual({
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
    });
  });

  it('returns zero words, sentences, and paragraphs for whitespace-only input', () => {
    const result = analyzeText('   \n  \t \n\n   ', 'en');
    expect(result.words).toBe(0);
    expect(result.sentences).toBe(0);
    expect(result.paragraphs).toBe(0);
    expect(result.charactersWithoutSpaces).toBe(0);
    expect(result.charactersWithSpaces).toBeGreaterThan(0);
    expect(result.longestWord).toBe('');
  });

  it('returns zero words and sentences for punctuation-only input', () => {
    const result = analyzeText('... ?! --- ;;; ()', 'tr');
    expect(result.words).toBe(0);
    expect(result.sentences).toBe(0);
    expect(result.longestWord).toBe('');
    expect(result.longestWordLength).toBe(0);
  });

  it('counts emoji and compound grapheme clusters accurately', () => {
    const result = analyzeText('👋🏽 👨‍👩‍👧‍👦 a', 'en');
    expect(result.charactersWithSpaces).toBe(5);
    expect(result.charactersWithoutSpaces).toBe(3);
  });

  it('does not produce Turkish pronoun false positives on çiçek, iş, çoğu, iğne', () => {
    const result = analyzeText('çiçek iş çoğu iğne kişi', 'tr');
    expect(result.words).toBe(5);
    expect(result.pronouns).toBe(0);
  });

  it('matches şu and inflected Turkish pronouns accurately', () => {
    const text =
      'Ben beni bana, sen seni sana, o onu ona, biz bizi bize, siz sizi size, onlar onları, bu şu bunlar şunlar, kendimiz.';
    const result = analyzeText(text, 'tr');
    expect(result.pronouns).toBe(22);
  });

  it('matches English pronouns and contractions while isolating locales', () => {
    const enText = "I told her that we saw them, and he's sharing his notes.";
    const enResult = analyzeText(enText, 'en');
    expect(enResult.pronouns).toBe(7);

    const trWordsInEn = analyzeText('ben sen o şu biz siz', 'en');
    expect(trWordsInEn.pronouns).toBe(0);

    const enWordsInTr = analyzeText('he she it us my they', 'tr');
    expect(enWordsInTr.pronouns).toBe(0);
  });

  it('handles abbreviations, decimals, ellipsis, and combined punctuation in sentence counting', () => {
    expect(
      analyzeText('Dr. Ali ve Prof. Yılmaz 3.14 sayısını anlattı.', 'tr')
        .sentences,
    ).toBe(1);
    expect(
      analyzeText('Av. Demir elma, armut vb. ürünleri inceledi. Sonra ayrıldı.', 'tr')
        .sentences,
    ).toBe(2);
    expect(
      analyzeText(
        'Mr. Smith and Mrs. Brown used tools, e.g. Vite, i.e. fast bundlers. Great!',
        'en',
      ).sentences,
    ).toBe(2);
    expect(analyzeText('Bekle... Gerçekten mi?! Harika.', 'tr').sentences).toBe(
      3,
    );
    expect(analyzeText('Merhaba. ', 'tr').sentences).toBe(1);
  });

  it('ignores whitespace-only lines when counting paragraphs', () => {
    const text = 'Birinci paragraf.\n   \n\t\nİkinci paragraf.\n\nÜçüncü paragraf.';
    const result = analyzeText(text, 'tr');
    expect(result.paragraphs).toBe(3);
  });

  it('strips surrounding punctuation from longestWord', () => {
    const result = analyzeText('(merhaba)!!! sürdürülebilirlik... kısa.', 'tr');
    expect(result.longestWord).toBe('sürdürülebilirlik');
    expect(result.longestWordLength).toBe(17);
  });

  it('computes reading time, speaking time, lexical diversity, and stop-word-filtered topWords', () => {
    const words = [
      ...Array.from({ length: 10 }, () => 'analiz'),
      ...Array.from({ length: 6 }, () => 'metin'),
      ...Array.from({ length: 4 }, () => 've'),
      'rapor',
      'kelime',
      'cümle',
      'paragraf',
      'stil',
      'tasarım',
      'kalite',
      'hız',
    ];
    const result = analyzeText(words.join(' '), 'tr');

    expect(result.words).toBe(28);
    expect(result.readingTimeSeconds).toBe(Math.ceil((28 / 200) * 60));
    expect(result.speakingTimeSeconds).toBe(Math.ceil((28 / 130) * 60));
    expect(result.uniqueWordCount).toBe(11);
    expect(result.lexicalDiversity).toBe(Math.round((11 / 28) * 1000) / 10);
    expect(result.topWords.length).toBe(8);
    expect(result.topWords[0]?.word).toBe('analiz');
    expect(result.topWords[0]?.count).toBe(10);
    expect(result.topWords.some((item) => item.word === 've')).toBe(false);
  });
});
