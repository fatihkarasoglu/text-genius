import type { Locale, WordFrequency } from '../engine';
import type { Dictionary } from '../i18n';
import { formatNumber, formatPercent } from '../utils/format';

interface TopWordsCardProps {
  topWords: WordFrequency[];
  locale: Locale;
  dict: Dictionary;
}

export function TopWordsCard({ topWords, locale, dict }: TopWordsCardProps) {
  const maxCount = topWords[0]?.count ?? 1;

  return (
    <section className="rounded-xl border border-stone-200/90 bg-white p-4 dark:border-zinc-800 dark:bg-[#171A21]">
      <h2 className="text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
        {dict.metrics.topWords}
      </h2>

      {topWords.length === 0 ? (
        <p className="mt-3 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          {dict.emptyTopWords}
        </p>
      ) : (
        <ol className="mt-3.5 space-y-2.5">
          {topWords.map((item) => {
            const widthPercent = Math.max(
              6,
              Math.round((item.count / maxCount) * 100),
            );
            return (
              <li key={item.word} className="min-w-0">
                <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
                    {item.word}
                  </span>
                  <span className="shrink-0 font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                    {formatNumber(item.count, locale)} ·{' '}
                    {formatPercent(item.percentage, locale)}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-[width] duration-200 dark:bg-indigo-400"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
