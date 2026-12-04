# AccessLens

Make any page easier for everyone. A free accessibility studio that runs fully in your browser: WCAG contrast checker, text reader with dyslexia friendly mode, plain language helper, and a quick WCAG checklist.

## Why it exists

1 in 6 people live with a disability. Most small websites fail them on the basics: grey text on white, tiny buttons, hard words. The big audit tools are built for teams with budgets. AccessLens gives a student, a small business owner, or a community group the same core checks in plain words, free, with no account.

## Tools

1. Contrast checker: pick two colours, get the exact WCAG ratio, pass or fail for AA and AAA at normal and large sizes, a live preview, and a one-click suggested fix colour that passes.
2. Reader: paste text, listen with text to speech, change speed, text size and line spacing. Dyslexia friendly mode switches to Atkinson Hyperlegible with wider letter and word spacing on a cream background, plus an optional reading ruler that follows the mouse.
3. Plain language: Flesch reading ease score, reading level, words per sentence, long word count. One click swaps hard words for plain ones and splits very long sentences, with every change listed.
4. WCAG quick checklist: 12 checks in three groups (See it, Use it, Understand it) with a progress score.

## Tech

React, TypeScript, Vite. No backend, no tracking. Contrast maths follows the WCAG 2.1 relative luminance formula. Reading ease uses the Flesch formula. Speech uses the browser speechSynthesis API.

## Run it

npm install
npm run dev

## Test it

npm test (9 tests: contrast ratios, WCAG grades, fix suggester, syllables, reading stats, simplifier)

## Build it

npm run build

Built by Ibrahim Yahaya for Hack4Service: AcessHack.
