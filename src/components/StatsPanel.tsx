import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  ClipboardCheck,
  Clock,
  FileJson,
  FileSpreadsheet,
  Mic,
} from 'lucide-react';
import {
  serializeReportToCsv,
  serializeReportToJson,
  type Locale,
  type TextAnalysis,
} from '../engine';
import type { Dictionary } from '../i18n';
import { downloadTextFile } from '../utils/download';
import { formatNumber, formatPercent } from '../utils/format';
import { TopWordsCard } from './TopWordsCard';

interface StatsPanelProps {
  analysis: TextAnalysis;
  locale: Locale;
  dict: Dictionary;
  hasText: boolean;
}

function formatDuration(
  seconds: number,
  locale: Locale,
  dict: Dictionary,
): string {
  if (seconds <= 0) {
    return `${formatNumber(0, locale)} ${dict.secondsShort}`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (minutes === 0) {
    return `${formatNumber(remainingSeconds, locale)} ${dict.secondsShort}`;
  }
  if (remainingSeconds === 0) {
    return `${formatNumber(minutes, locale)} ${dict.minutesShort}`;
  }
  return `${formatNumber(minutes, locale)} ${dict.minutesShort} ${formatNumber(remainingSeconds, locale)} ${dict.secondsShort}`;
}

function buildSummaryText(
  analysis: TextAnalysis,
  locale: Locale,
  dict: Dictionary,
): string {
  const longestWordDetail =
    analysis.longestWordLength > 0
      ? `${analysis.longestWord} (${formatNumber(analysis.longestWordLength, locale)} ${dict.charsUnit})`
      : dict.emptyLongestWord;

  const lines = [
    `${dict.appName} (${locale.toUpperCase()})`,
    `${dict.metrics.words}: ${formatNumber(analysis.words, locale)}`,
    `${dict.metrics.charactersWithSpaces}: ${formatNumber(analysis.charactersWithSpaces, locale)} (${formatNumber(analysis.charactersWithoutSpaces, locale)} ${dict.withoutSpacesShort})`,
    `${dict.metrics.sentences}: ${formatNumber(analysis.sentences, locale)}`,
    `${dict.metrics.paragraphs}: ${formatNumber(analysis.paragraphs, locale)}`,
    `${dict.metrics.pronouns} (${locale.toUpperCase()}): ${formatNumber(analysis.pronouns, locale)}`,
    `${dict.metrics.longestWord}: ${longestWordDetail}`,
    `${dict.metrics.readingTime}: ${formatDuration(analysis.readingTimeSeconds, locale, dict)}`,
    `${dict.metrics.speakingTime}: ${formatDuration(analysis.speakingTimeSeconds, locale, dict)}`,
    `${dict.metrics.lexicalDiversity}: ${formatPercent(analysis.lexicalDiversity, locale)} (${formatNumber(analysis.uniqueWordCount, locale)} ${dict.uniqueSuffix})`,
  ];
  return lines.join('\n');
}

const EXPORT_BUTTON_CLASS =
  'inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-stone-300 hover:bg-stone-50 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-800 dark:bg-[#0F1115] dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-50 dark:focus-visible:ring-offset-[#171A21]';

export function StatsPanel({
  analysis,
  locale,
  dict,
  hasText,
}: StatsPanelProps) {
  const [feedback, setFeedback] = useState('');
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const announce = (message: string) => {
    setFeedback(message);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback('');
      feedbackTimerRef.current = null;
    }, 2200);
  };

  const handleCopySummary = async () => {
    if (!hasText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(
        buildSummaryText(analysis, locale, dict),
      );
      announce(dict.export.summaryCopied);
    } catch {
      return;
    }
  };

  const handleDownloadJson = () => {
    if (!hasText) {
      return;
    }
    const content = serializeReportToJson(analysis, locale);
    downloadTextFile(
      content,
      'text-genius-report.json',
      'application/json;charset=utf-8',
    );
    announce(dict.export.jsonDownloaded);
  };

  const handleDownloadCsv = () => {
    if (!hasText) {
      return;
    }
    const content = serializeReportToCsv(analysis, locale);
    downloadTextFile(
      content,
      'text-genius-report.csv',
      'text/csv;charset=utf-8',
    );
    announce(dict.export.csvDownloaded);
  };

  return (
    <aside aria-label={dict.statsRegionLabel} className="space-y-4">
      <div className="grid grid-cols-3 gap-2 rounded-xl border border-stone-200/90 bg-white p-3 dark:border-zinc-800 dark:bg-[#171A21]">
        <div className="min-w-0 rounded-lg bg-stone-50/90 px-2.5 py-2 dark:bg-[#12151B]">
          <div className="flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <Clock
              className="h-3 w-3 shrink-0 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
            <span className="truncate">{dict.metrics.readingTime}</span>
          </div>
          <div className="mt-1 truncate font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {formatDuration(analysis.readingTimeSeconds, locale, dict)}
          </div>
        </div>

        <div className="min-w-0 rounded-lg bg-stone-50/90 px-2.5 py-2 dark:bg-[#12151B]">
          <div className="flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <Mic
              className="h-3 w-3 shrink-0 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
            <span className="truncate">{dict.metrics.speakingTime}</span>
          </div>
          <div className="mt-1 truncate font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {formatDuration(analysis.speakingTimeSeconds, locale, dict)}
          </div>
        </div>

        <div className="min-w-0 rounded-lg bg-stone-50/90 px-2.5 py-2 dark:bg-[#12151B]">
          <div className="flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <BarChart3
              className="h-3 w-3 shrink-0 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
            <span className="truncate">{dict.metrics.lexicalDiversity}</span>
          </div>
          <div className="mt-1 truncate font-mono text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
            {formatPercent(analysis.lexicalDiversity, locale)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-stone-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#171A21]">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {dict.metrics.words}
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            {formatNumber(analysis.words, locale)}
          </div>
          <div className="mt-1 truncate font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
            {formatNumber(analysis.uniqueWordCount, locale)} {dict.uniqueSuffix}
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-stone-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#171A21]">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {dict.metrics.charactersWithSpaces}
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            {formatNumber(analysis.charactersWithSpaces, locale)}
          </div>
          <div className="mt-1 truncate font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
            {formatNumber(analysis.charactersWithoutSpaces, locale)}{' '}
            {dict.withoutSpacesShort}
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-stone-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#171A21]">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {dict.metrics.sentences}
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            {formatNumber(analysis.sentences, locale)}
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-stone-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#171A21]">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {dict.metrics.paragraphs}
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            {formatNumber(analysis.paragraphs, locale)}
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-stone-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#171A21]">
          <div className="flex items-center justify-between gap-1.5">
            <span className="truncate text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {dict.metrics.pronouns}
            </span>
            <span className="shrink-0 rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              {locale.toUpperCase()}
            </span>
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            {formatNumber(analysis.pronouns, locale)}
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-stone-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#171A21]">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {dict.metrics.longestWord}
          </div>
          <div className="mt-1.5 font-mono text-base font-semibold leading-snug break-all [overflow-wrap:anywhere] text-zinc-900 dark:text-zinc-50">
            {analysis.longestWord || dict.emptyLongestWord}
          </div>
          {analysis.longestWordLength > 0 && (
            <div className="mt-1 font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
              {formatNumber(analysis.longestWordLength, locale)}{' '}
              {dict.charsUnit}
            </div>
          )}
        </div>
      </div>

      <TopWordsCard topWords={analysis.topWords} locale={locale} dict={dict} />

      <section className="rounded-xl border border-stone-200/90 bg-white p-4 dark:border-zinc-800 dark:bg-[#171A21]">
        <h2 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
          {dict.export.title}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!hasText}
            onClick={handleCopySummary}
            className={EXPORT_BUTTON_CLASS}
          >
            <ClipboardCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.export.copySummary}</span>
          </button>
          <button
            type="button"
            disabled={!hasText}
            onClick={handleDownloadJson}
            className={EXPORT_BUTTON_CLASS}
          >
            <FileJson className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.export.downloadJson}</span>
          </button>
          <button
            type="button"
            disabled={!hasText}
            onClick={handleDownloadCsv}
            className={EXPORT_BUTTON_CLASS}
          >
            <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.export.downloadCsv}</span>
          </button>
        </div>
        <p
          role="status"
          aria-live="polite"
          className="mt-2 min-h-4 text-xs font-medium text-indigo-600 dark:text-indigo-400"
        >
          {feedback}
        </p>
      </section>
    </aside>
  );
}
