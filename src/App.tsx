import { useMemo, useRef, useState } from 'react'
import { contrastRatio, grades, suggestFix } from './lib/contrast'
import { readingStats, simplify } from './lib/readability'

type Tab = 'contrast' | 'reader' | 'plain' | 'checklist'

const SAMPLE =
  'Accessibility is not an extra feature. It is the difference between a door that opens for everyone and a door that only opens for some people. When text is hard to read, when buttons are too small, or when colour is the only way to understand a message, real people get locked out of school, work, banking and health care. Small fixes change that. Clear words, strong contrast and big tap targets cost very little, and they help every single visitor, not only disabled visitors.'

const CHECKS: Array<{ group: string; items: string[] }> = [
  {
    group: 'See it',
    items: [
      'Text contrast is at least 4.5 to 1 for normal text',
      'Meaning is never carried by colour alone',
      'Text still works at 200 percent zoom',
      'Focus outline is visible when tabbing with a keyboard',
    ],
  },
  {
    group: 'Use it',
    items: [
      'Every button and link works with a keyboard only',
      'Tap targets are at least 44 by 44 pixels',
      'Forms have real labels, not only placeholder text',
      'Error messages say what to fix, in words',
    ],
  },
  {
    group: 'Understand it',
    items: [
      'Headings follow a clear order, h1 then h2 then h3',
      'Images that matter have alt text, decoration has empty alt',
      'Link text says where it goes, no bare "click here"',
      'Sentences are short and words are plain',
    ],
  },
]

export default function App() {
  const [tab, setTab] = useState<Tab>('contrast')
  const [fg, setFg] = useState('#8a8f98')
  const [bg, setBg] = useState('#ffffff')
  const [text, setText] = useState(SAMPLE)
  const [dyslexia, setDyslexia] = useState(false)
  const [fontSize, setFontSize] = useState(19)
  const [lineHeight, setLineHeight] = useState(1.7)
  const [ruler, setRuler] = useState(false)
  const [rate, setRate] = useState(1)
  const [speaking, setSpeaking] = useState(false)
  const [paused, setPaused] = useState(false)
  const [simplified, setSimplified] = useState<ReturnType<typeof simplify> | null>(null)
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const readerRef = useRef<HTMLDivElement>(null)

  const ratio = useMemo(() => contrastRatio(fg, bg), [fg, bg])
  const gradeList = ratio !== null ? grades(ratio) : []
  const fixed = ratio !== null && ratio < 4.5 ? suggestFix(fg, bg, 4.5) : null
  const stats = useMemo(() => readingStats(text), [text])
  const totalChecks = CHECKS.reduce((a, g) => a + g.items.length, 0)
  const doneChecks = Object.values(checked).filter(Boolean).length

  function speak() {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.rate = rate
    u.onend = () => { setSpeaking(false); setPaused(false) }
    u.onerror = () => { setSpeaking(false); setPaused(false) }
    window.speechSynthesis.speak(u)
    setSpeaking(true)
    setPaused(false)
  }
  function pauseResume() {
    if (!('speechSynthesis' in window)) return
    if (paused) { window.speechSynthesis.resume(); setPaused(false) }
    else { window.speechSynthesis.pause(); setPaused(true) }
  }
  function stopSpeak() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeaking(false); setPaused(false)
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15" fill="#0e5f56"/><circle cx="17" cy="17" r="8.5" fill="#fdf6e9"/><circle cx="17" cy="17" r="4" fill="#e9a13b"/></svg>
          <div>
            <strong>AccessLens</strong>
            <span>make any page easier for everyone</span>
          </div>
        </div>
        <a className="skip" href="#main">Skip to tools</a>
      </header>

      <section className="hero">
        <h1>Can everyone actually <em>use</em> your page?</h1>
        <p>Check colour contrast against WCAG rules, listen to your text read aloud, switch on a dyslexia friendly reading mode, and turn hard writing into plain words. Free, in your browser, nothing leaves your device.</p>
        <div className="hero-stats" aria-label="Quick facts">
          <div><strong>4.5 : 1</strong><span>minimum contrast for normal text</span></div>
          <div><strong>1 in 6</strong><span>people live with a disability</span></div>
          <div><strong>44 px</strong><span>minimum tap target size</span></div>
        </div>
      </section>

      <nav className="tabs" aria-label="Tools" role="tablist">
        {([['contrast', 'Contrast checker'], ['reader', 'Reader'], ['plain', 'Plain language'], ['checklist', 'WCAG checklist']] as Array<[Tab, string]>).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'tab active' : 'tab'} onClick={() => setTab(id)}>{label}</button>
        ))}
      </nav>

      <main id="main" className="panel">
        {tab === 'contrast' && (
          <section aria-labelledby="contrast-h">
            <h2 id="contrast-h">Contrast checker</h2>
            <p className="lede">Pick a text colour and a background colour. AccessLens does the WCAG maths and tells you plainly if people can read it.</p>
            <div className="contrast-grid">
              <div className="pickers">
                <label>Text colour
                  <span className="picker-row">
                    <input type="color" value={fg} onChange={(e) => setFg(e.target.value)} aria-label="Text colour picker" />
                    <input type="text" value={fg} onChange={(e) => setFg(e.target.value)} aria-label="Text colour hex" spellCheck={false} />
                  </span>
                </label>
                <button type="button" className="ghost" onClick={() => { setFg(bg); setBg(fg) }}>Swap colours</button>
                <label>Background colour
                  <span className="picker-row">
                    <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} aria-label="Background colour picker" />
                    <input type="text" value={bg} onChange={(e) => setBg(e.target.value)} aria-label="Background colour hex" spellCheck={false} />
                  </span>
                </label>
                <div className="swatches" aria-label="Common pairs">
                  {[['#1a1a1a', '#ffffff'], ['#ffffff', '#0e5f56'], ['#7a5c00', '#fff3c4'], ['#b00020', '#ffffff'], ['#5b21b6', '#ede9fe']].map(([f, b]) => (
                    <button key={f + b} type="button" className="swatch" style={{ background: b, color: f }} onClick={() => { setFg(f); setBg(b) }}>Aa</button>
                  ))}
                </div>
              </div>
              <div className="result-card">
                <div className="ratio">{ratio !== null ? ratio.toFixed(2) + ' : 1' : 'Check the hex codes'}</div>
                <ul className="grades">
                  {gradeList.map((g) => (
                    <li key={g.label} className={g.pass ? 'pass' : 'fail'}>
                      <span>{g.pass ? 'Pass' : 'Fail'}</span> {g.label} <small>(needs {g.needed} : 1)</small>
                    </li>
                  ))}
                </ul>
                {fixed && (
                  <p className="fix-note">Try this text colour instead: <button type="button" className="chip" onClick={() => setFg(fixed)}>{fixed}</button> it passes AA on this background.</p>
                )}
              </div>
            </div>
            <div className="preview" style={{ background: bg, color: fg }}>
              <p className="p-large">Large heading text, 24 pixels and up</p>
              <p className="p-normal">Normal body text. If you can read this easily at arm length, most visitors can too. If you are squinting, the pair fails people with low vision first, then everyone else in bright sunlight.</p>
              <p className="p-small">Small print, captions and footnotes need the strongest contrast of all.</p>
            </div>
          </section>
        )}

        {tab === 'reader' && (
          <section aria-labelledby="reader-h">
            <h2 id="reader-h">Reader</h2>
            <p className="lede">Paste any text. Listen to it, make the letters bigger, or switch on dyslexia friendly mode with a reading ruler.</p>
            <label className="block-label" htmlFor="reader-input">Your text</label>
            <textarea id="reader-input" rows={6} value={text} onChange={(e) => setText(e.target.value)} />
            <div className="controls">
              <button type="button" className="primary" onClick={speak} disabled={!text.trim()}>Listen</button>
              <button type="button" onClick={pauseResume} disabled={!speaking}>{paused ? 'Resume' : 'Pause'}</button>
              <button type="button" onClick={stopSpeak} disabled={!speaking}>Stop</button>
              <label>Speed {rate.toFixed(2)}x
                <input type="range" min={0.6} max={1.6} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
              </label>
            </div>
            <div className="controls">
              <label className="switch"><input type="checkbox" checked={dyslexia} onChange={(e) => setDyslexia(e.target.checked)} /> Dyslexia friendly mode</label>
              <label className="switch"><input type="checkbox" checked={ruler} onChange={(e) => setRuler(e.target.checked)} /> Reading ruler</label>
              <label>Text size {fontSize}px
                <input type="range" min={15} max={30} step={1} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
              </label>
              <label>Line spacing {lineHeight.toFixed(1)}
                <input type="range" min={1.3} max={2.4} step={0.1} value={lineHeight} onChange={(e) => setLineHeight(Number(e.target.value))} />
              </label>
            </div>
            <div
              ref={readerRef}
              className={'reader-box' + (dyslexia ? ' dyslexia' : '')}
              style={{ fontSize, lineHeight }}
              onMouseMove={(e) => {
                if (!ruler || !readerRef.current) return
                const rect = readerRef.current.getBoundingClientRect()
                readerRef.current.style.setProperty('--ruler-y', (e.clientY - rect.top) + 'px')
              }}
            >
              {ruler && <div className="ruler" aria-hidden="true" />}
              {text.split(/\n+/).map((para, i) => <p key={i}>{para}</p>)}
            </div>
          </section>
        )}

        {tab === 'plain' && (
          <section aria-labelledby="plain-h">
            <h2 id="plain-h">Plain language</h2>
            <p className="lede">Hard writing locks people out just like bad contrast does. Check the reading level, then simplify the words.</p>
            <label className="block-label" htmlFor="plain-input">Your text</label>
            <textarea id="plain-input" rows={6} value={text} onChange={(e) => { setText(e.target.value); setSimplified(null) }} />
            {stats && (
              <div className="stat-row">
                <div><strong>{stats.flesch}</strong><span>reading ease, 100 is easiest</span></div>
                <div><strong>{stats.level}</strong><span>reading level</span></div>
                <div><strong>{stats.avgSentenceWords}</strong><span>words per sentence</span></div>
                <div><strong>{stats.longWords}</strong><span>long words (3+ syllables)</span></div>
              </div>
            )}
            <button type="button" className="primary" onClick={() => setSimplified(simplify(text))} disabled={!text.trim()}>Make it plainer</button>
            {simplified && (
              <div className="simplified">
                <h3>Plainer version</h3>
                <p>{simplified.text}</p>
                {simplified.changes.length > 0 ? (
                  <>
                    <h4>{simplified.changes.length} change{simplified.changes.length === 1 ? '' : 's'} made</h4>
                    <ul>{simplified.changes.slice(0, 24).map((c, i) => <li key={i}><s>{c.from}</s> becomes <strong>{c.to}</strong></li>)}</ul>
                    <button type="button" onClick={() => { setText(simplified.text); setSimplified(null) }}>Use this version</button>
                  </>
                ) : <p>No hard words found. This text is already plain.</p>}
              </div>
            )}
          </section>
        )}

        {tab === 'checklist' && (
          <section aria-labelledby="check-h">
            <h2 id="check-h">WCAG quick checklist</h2>
            <p className="lede">Twelve checks that catch most real problems. Tick them off for your page and watch the score.</p>
            <div className="score" role="status">{doneChecks} of {totalChecks} done{doneChecks === totalChecks ? ', nice work, now test with real people' : ''}</div>
            <div className="progress" aria-hidden="true"><div style={{ width: (doneChecks / totalChecks) * 100 + '%' }} /></div>
            {CHECKS.map((group) => (
              <fieldset key={group.group} className="check-group">
                <legend>{group.group}</legend>
                {group.items.map((item) => (
                  <label key={item} className="check-item">
                    <input type="checkbox" checked={!!checked[item]} onChange={(e) => setChecked({ ...checked, [item]: e.target.checked })} />
                    <span>{item}</span>
                  </label>
                ))}
              </fieldset>
            ))}
          </section>
        )}
      </main>

      <footer className="footer">
        <p>AccessLens runs fully in your browser. No account, no tracking, no text ever leaves your device. Built for Hack4Service: AcessHack.</p>
      </footer>
    </div>
  )
}
