// Reading ease (Flesch) and a small plain-language helper.

export function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '')
  if (!w) return 0
  if (w.length <= 3) return 1
  const groups = w.replace(/e$/, '').match(/[aeiouy]+/g)
  return Math.max(1, groups ? groups.length : 1)
}

export type ReadingStats = {
  words: number
  sentences: number
  syllables: number
  flesch: number
  grade: number
  level: string
  avgSentenceWords: number
  longWords: number
}

export function readingStats(text: string): ReadingStats | null {
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return null
  const sentences = Math.max(1, (text.match(/[.!?]+/g) || []).length || 1)
  const syllables = words.reduce((a, w) => a + countSyllables(w), 0)
  const flesch = 206.835 - 1.015 * (words.length / sentences) - 84.6 * (syllables / words.length)
  const grade = 0.39 * (words.length / sentences) + 11.8 * (syllables / words.length) - 15.59
  const level =
    flesch >= 90 ? 'Very easy, age 11' :
    flesch >= 80 ? 'Easy, age 12' :
    flesch >= 70 ? 'Fairly easy, age 13' :
    flesch >= 60 ? 'Plain English, age 14 to 15' :
    flesch >= 50 ? 'Fairly hard, age 16 to 18' :
    flesch >= 30 ? 'Hard, university level' : 'Very hard, professional level'
  return {
    words: words.length,
    sentences,
    syllables,
    flesch: Math.round(Math.max(0, Math.min(100, flesch)) * 10) / 10,
    grade: Math.round(Math.max(0, grade) * 10) / 10,
    level,
    avgSentenceWords: Math.round((words.length / sentences) * 10) / 10,
    longWords: words.filter((w) => countSyllables(w) >= 3).length,
  }
}

const SWAPS: Array<[RegExp, string]> = [
  [/\butilize\b/gi, 'use'],
  [/\butilise\b/gi, 'use'],
  [/\bapproximately\b/gi, 'about'],
  [/\bsufficient\b/gi, 'enough'],
  [/\bpurchase\b/gi, 'buy'],
  [/\bcommence\b/gi, 'start'],
  [/\bterminate\b/gi, 'end'],
  [/\bdemonstrate\b/gi, 'show'],
  [/\bassistance\b/gi, 'help'],
  [/\bassist\b/gi, 'help'],
  [/\bprovide\b/gi, 'give'],
  [/\brequire\b/gi, 'need'],
  [/\bobtain\b/gi, 'get'],
  [/\badditionally\b/gi, 'also'],
  [/\bhowever\b/gi, 'but'],
  [/\btherefore\b/gi, 'so'],
  [/\bprior to\b/gi, 'before'],
  [/\bsubsequent to\b/gi, 'after'],
  [/\bin order to\b/gi, 'to'],
  [/\bdue to the fact that\b/gi, 'because'],
  [/\ba large number of\b/gi, 'many'],
  [/\bwhether or not\b/gi, 'whether'],
  [/\bindividuals\b/gi, 'people'],
  [/\bpersons\b/gi, 'people'],
  [/\bendeavour\b/gi, 'try'],
  [/\bendeavor\b/gi, 'try'],
  [/\bfacilitate\b/gi, 'help'],
  [/\bimplement\b/gi, 'set up'],
  [/\bmaintain\b/gi, 'keep'],
  [/\bregarding\b/gi, 'about'],
  [/\bconcerning\b/gi, 'about'],
  [/\binitiate\b/gi, 'start'],
  [/\bfinalize\b/gi, 'finish'],
  [/\bfinalise\b/gi, 'finish'],
  [/\bnotify\b/gi, 'tell'],
  [/\binform\b/gi, 'tell'],
  [/\brequest\b/gi, 'ask'],
  [/\bverify\b/gi, 'check'],
  [/\bconfirm\b/gi, 'check'],
  [/\bselected\b/gi, 'chosen'],
  [/\bcomplimentary\b/gi, 'free'],
  [/\bmandatory\b/gi, 'must'],
  [/\bprohibited\b/gi, 'not allowed'],
  [/\bpermitted\b/gi, 'allowed'],
  [/\baccessible\b/gi, 'easy to reach'],
]

export type SimplifyResult = { text: string; changes: Array<{ from: string; to: string }> }

export function simplify(text: string): SimplifyResult {
  let out = text
  const changes: Array<{ from: string; to: string }> = []
  for (const [re, to] of SWAPS) {
    out = out.replace(re, (match) => {
      changes.push({ from: match, to })
      return /^[A-Z]/.test(match) ? to.charAt(0).toUpperCase() + to.slice(1) : to
    })
  }
  // Split very long sentences at ", and" / ", but" so each idea stands alone.
  out = out.replace(/,\s+(and|but)\s+/gi, (m, conj: string, offset: number, full: string) => {
    const before = full.slice(0, offset)
    const lastStop = Math.max(before.lastIndexOf('. '), before.lastIndexOf('! '), before.lastIndexOf('? '))
    const current = before.slice(lastStop + 1)
    if (current.split(/\s+/).length >= 18) {
      changes.push({ from: ', ' + conj, to: '. ' + conj.charAt(0).toUpperCase() + conj.slice(1) })
      return '. ' + conj.charAt(0).toUpperCase() + conj.slice(1) + ' '
    }
    return m
  })
  return { text: out, changes }
}
