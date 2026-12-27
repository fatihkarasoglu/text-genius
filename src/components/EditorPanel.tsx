import { useEffect, useRef, useState } from 'react';
import {
  CaseLower,
  CaseUpper,
  Check,
  Copy,
  Heading,
  Sparkles,
  Trash2,
  Undo2,
  WrapText,
} from 'lucide-react';
import {
  normalizeWhitespace,
  toLocaleLower,
  toLocaleTitleCase,
  toLocaleUpper,
  type Locale,
} from '../engine';
import type { Dictionary } from '../i18n';

interface EditorPanelProps {
  text: string;
  locale: Locale;
  dict: Dictionary;
  canUndo: boolean;
  onChange: (value: string) => void;
  onApplyTransform: (nextText: string) => void;
  onUndo: () => void;
  onLoadSample: () => void;
  onClear: () => void;
}

const TOOLBAR_BUTTON_CLASS =
  'inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-stone-300 hover:bg-stone-50 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-800 dark:bg-[#0F1115] dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-50 dark:focus-visible:ring-offset-[#171A21]';

export function EditorPanel({
  text,
  locale,
  dict,
  canUndo,
  onChange,
  onApplyTransform,
  onUndo,
  onLoadSample,
  onClear,
}: EditorPanelProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const hasText = text.length > 0;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (!hasText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      return;
    }
  };

  return (
    <section className="flex flex-col overflow-hidden rounded-xl border border-stone-200/90 bg-white transition-colors focus-within:border-indigo-500/70 focus-within:ring-2 focus-within:ring-indigo-500/15 dark:border-zinc-800 dark:bg-[#171A21] dark:focus-within:border-indigo-400/70">
      <div
        role="toolbar"
        aria-label={dict.editorToolbarLabel}
        className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/90 bg-stone-50/75 px-3 py-2.5 sm:px-4 dark:border-zinc-800 dark:bg-[#12151B]"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!hasText}
            onClick={() => onApplyTransform(normalizeWhitespace(text))}
            className={TOOLBAR_BUTTON_CLASS}
          >
            <WrapText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.transforms.normalizeWhitespace}</span>
          </button>
          <button
            type="button"
            disabled={!hasText}
            onClick={() => onApplyTransform(toLocaleUpper(text, locale))}
            className={TOOLBAR_BUTTON_CLASS}
          >
            <CaseUpper className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.transforms.uppercase}</span>
          </button>
          <button
            type="button"
            disabled={!hasText}
            onClick={() => onApplyTransform(toLocaleLower(text, locale))}
            className={TOOLBAR_BUTTON_CLASS}
          >
            <CaseLower className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.transforms.lowercase}</span>
          </button>
          <button
            type="button"
            disabled={!hasText}
            onClick={() => onApplyTransform(toLocaleTitleCase(text, locale))}
            className={TOOLBAR_BUTTON_CLASS}
          >
            <Heading className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.transforms.titleCase}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className={TOOLBAR_BUTTON_CLASS}
          >
            <Undo2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.undo}</span>
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50/70 px-2.5 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:border-indigo-300 hover:bg-indigo-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-500/20 dark:focus-visible:ring-offset-[#171A21]"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.loadSample}</span>
          </button>
          <button
            type="button"
            disabled={!hasText}
            onClick={handleCopy}
            className={TOOLBAR_BUTTON_CLASS}
          >
            {copied ? (
              <Check
                className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                aria-hidden="true"
              />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{copied ? dict.copied : dict.copyText}</span>
          </button>
          <button
            type="button"
            disabled={!hasText}
            onClick={onClear}
            className={TOOLBAR_BUTTON_CLASS}
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.clearText}</span>
          </button>
        </div>
      </div>

      <label htmlFor="studio-editor" className="sr-only">
        {dict.editorLabel}
      </label>
      <textarea
        id="studio-editor"
        value={text}
        onChange={(event) => onChange(event.target.value)}
        placeholder={dict.editorPlaceholder}
        spellCheck
        className="min-h-[300px] w-full flex-1 resize-y bg-transparent p-4 text-[15px] leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-none sm:min-h-[420px] sm:p-5 lg:min-h-[560px] dark:text-zinc-100 dark:placeholder:text-zinc-500"
      />
    </section>
  );
}
