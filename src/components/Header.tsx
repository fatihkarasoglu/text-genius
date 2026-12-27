import { Feather, Moon, Sun } from 'lucide-react';
import type { Locale } from '../engine';
import type { Theme } from '../hooks/useTheme';
import type { Dictionary } from '../i18n';

interface HeaderProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  theme: Theme;
  onToggleTheme: () => void;
  dict: Dictionary;
}

export function Header({
  locale,
  onLocaleChange,
  theme,
  onToggleTheme,
  dict,
}: HeaderProps) {
  return (
    <header className="border-b border-stone-200/90 bg-white/80 backdrop-blur-sm dark:border-zinc-800/90 dark:bg-[#171A21]/85">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-[#FAF9F6] text-indigo-600 dark:border-zinc-700 dark:bg-[#0F1115] dark:text-indigo-400"
          >
            <Feather className="h-4 w-4" />
          </span>
          <div className="flex min-w-0 items-baseline gap-2.5">
            <h1 className="truncate text-base font-semibold tracking-tight text-zinc-900 sm:text-lg dark:text-zinc-50">
              {dict.appName}
            </h1>
            <span className="hidden text-xs font-medium text-zinc-500 sm:inline dark:text-zinc-400">
              {dict.studioSubtitle}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div
            role="group"
            aria-label={dict.languageLabel}
            className="inline-flex rounded-lg border border-stone-200 bg-stone-100/80 p-0.5 dark:border-zinc-800 dark:bg-[#0F1115]"
          >
            <button
              type="button"
              aria-pressed={locale === 'tr'}
              onClick={() => onLocaleChange('tr')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                locale === 'tr'
                  ? 'bg-white text-indigo-600 shadow-xs dark:bg-[#171A21] dark:text-indigo-400'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {dict.turkishLabel}
            </button>
            <button
              type="button"
              aria-pressed={locale === 'en'}
              onClick={() => onLocaleChange('en')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                locale === 'en'
                  ? 'bg-white text-indigo-600 shadow-xs dark:bg-[#171A21] dark:text-indigo-400'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {dict.englishLabel}
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? dict.themeToLight : dict.themeToDark}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-700 transition-colors hover:border-stone-300 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-zinc-800 dark:bg-[#0F1115] dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50 dark:focus-visible:ring-offset-[#171A21]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <a
            href="https://github.com/fatihkarasoglu/text-genius"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={dict.githubLabel}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-700 transition-colors hover:border-stone-300 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-zinc-800 dark:bg-[#0F1115] dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50 dark:focus-visible:ring-offset-[#171A21]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}
