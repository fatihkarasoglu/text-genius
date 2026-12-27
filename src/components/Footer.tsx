import { ShieldCheck } from 'lucide-react';
import type { Dictionary } from '../i18n';

interface FooterProps {
  dict: Dictionary;
}

const DEDICATION_TEXT =
  "Ömrüme kattığın dostluğuna, gönülden bir karşılık niyetiyle, Melike'ye";

export function Footer({ dict }: FooterProps) {
  return (
    <footer className="border-t border-stone-200/90 bg-white/60 dark:border-zinc-800/90 dark:bg-[#171A21]/60">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-2.5 px-4 py-4 text-xs text-zinc-500 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-4 lg:px-8 dark:text-zinc-400">
        <p className="text-center lg:justify-self-start lg:text-left">
          {dict.footerPrefix ? `${dict.footerPrefix} ` : ''}
          <a
            href="https://fatihkarasoglu.github.io/portfolio/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-zinc-800 underline decoration-stone-300 underline-offset-4 transition-colors hover:text-indigo-600 hover:decoration-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:text-zinc-200 dark:decoration-zinc-700 dark:hover:text-indigo-400 dark:focus-visible:ring-offset-[#0F1115]"
          >
            {dict.footerAuthor}
          </a>
          {dict.footerSuffix ? ` ${dict.footerSuffix}` : ''}
        </p>

        <p
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          className="text-balance text-center italic leading-relaxed text-zinc-500/85 lg:justify-self-center dark:text-zinc-400/80"
        >
          {DEDICATION_TEXT}
        </p>

        <p className="inline-flex items-center justify-center gap-1.5 text-center lg:justify-self-end lg:text-right">
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400"
            aria-hidden="true"
          />
          <span>{dict.privacyNote}</span>
        </p>
      </div>
    </footer>
  );
}
