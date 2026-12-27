import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { EditorPanel } from './components/EditorPanel';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StatsPanel } from './components/StatsPanel';
import { analyzeText } from './engine';
import { useLocale } from './hooks/useLocale';
import { useTheme } from './hooks/useTheme';
import { getDictionary } from './i18n';

const MAX_UNDO_HISTORY = 30;

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { locale, setLocale } = useLocale();
  const [text, setText] = useState('');
  const [undoStack, setUndoStack] = useState<string[]>([]);

  const dict = getDictionary(locale);

  useEffect(() => {
    document.title = dict.pageTitle;
  }, [dict.pageTitle]);

  const deferredText = useDeferredValue(text);
  const analysis = useMemo(
    () => analyzeText(deferredText, locale),
    [deferredText, locale],
  );

  const pushHistoryAndSet = useCallback(
    (nextText: string) => {
      if (text === nextText) {
        return;
      }
      setUndoStack((prev) => [...prev.slice(-(MAX_UNDO_HISTORY - 1)), text]);
      setText(nextText);
    },
    [text],
  );

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) {
      return;
    }
    const previousText = undoStack[undoStack.length - 1];
    if (previousText !== undefined) {
      setText(previousText);
    }
    setUndoStack((prev) => prev.slice(0, -1));
  }, [undoStack]);

  const handleLoadSample = useCallback(() => {
    pushHistoryAndSet(dict.sampleText);
  }, [dict.sampleText, pushHistoryAndSet]);

  const handleClear = useCallback(() => {
    pushHistoryAndSet('');
  }, [pushHistoryAndSet]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF9F6] text-zinc-900 selection:bg-indigo-500/20 dark:bg-[#0F1115] dark:text-zinc-100">
      <Header
        locale={locale}
        onLocaleChange={setLocale}
        theme={theme}
        onToggleTheme={toggleTheme}
        dict={dict}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="min-w-0 lg:col-span-7">
            <EditorPanel
              text={text}
              locale={locale}
              dict={dict}
              canUndo={undoStack.length > 0}
              onChange={setText}
              onApplyTransform={pushHistoryAndSet}
              onUndo={handleUndo}
              onLoadSample={handleLoadSample}
              onClear={handleClear}
            />
          </div>
          <div className="min-w-0 lg:col-span-5">
            <StatsPanel
              analysis={analysis}
              locale={locale}
              dict={dict}
              hasText={text.trim().length > 0}
            />
          </div>
        </div>
      </main>

      <Footer dict={dict} />
    </div>
  );
}
