# Text Genius

A fast, privacy-first, bilingual (Turkish / English) text analysis and transformation studio that runs 100% client-side in the browser.

**Live Demo:** [https://fatihkarasoglu.github.io/text-genius/](https://fatihkarasoglu.github.io/text-genius/)

## Features

- **Unicode-Accurate Analysis (`Intl.Segmenter`)**: Counts words (`isWordLike`) and grapheme clusters (characters with and without spaces, including compound emojis) cleanly with zero false counts on empty or punctuation-only text.
- **Smart Sentence & Paragraph Detection**: Linear-time sentence boundary detection handling ellipsis (`...`), combined punctuation (`?!`), decimals (`3.14`), and common Turkish/English abbreviations (`Dr.`, `Prof.`, `Av.`, `vb.`, `Mr.`, `Mrs.`, `e.g.`, `i.e.`).
- **Locale-Aware Pronoun & Stop-Word Engine**: Separate Turkish (including `şu` and inflected forms without ASCII boundary false positives) and English lexicons, plus reading/speaking time estimates, lexical diversity, and top-8 frequent words.
- **Locale-Safe Quick Transforms & Undo**: Whitespace normalization and `tr-TR` (`i ↔ İ`, `ı ↔ I`) / `en-US` case transforms (`UPPER`, `lower`, `Title`) with one-click Undo history.
- **Safe Client-Side Exports**: Copy formatted summaries or download JSON and RFC 4180 CSV reports with built-in CSV Formula Injection protection (`=`, `+`, `-`, `@`, `\t`, `\r`).
- **Editorial Studio UI**: Minimal light and dark themes (`localStorage` + `prefers-color-scheme`), responsive layout, keyboard-accessible controls, and `useDeferredValue` optimization for large texts.
- **Automated Testing & CI/CD**: Unit-tested analysis, transform, and export engine with Vitest, deployed automatically via GitHub Actions to GitHub Pages.

## Tech Stack

- [Vite](https://vite.dev/)
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/) (`strict: true`)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/)
- [Vitest](https://vitest.dev/) & [ESLint](https://eslint.org/)

## Local Development

```bash
npm install
npm run dev
```

### Scripts

```bash
npm run test
npm run lint
npx tsc --noEmit
npm run build
```
