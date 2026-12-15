import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

type Direction = 'ltr' | 'rtl';
type OverflowMode = 'auto' | 'hidden' | 'clip';
const value = (x: number) => Math.round(x * 10) / 10;
const headings = ['Record', 'Status', 'Updated', 'Owner', 'Team', 'Region', 'Priority'];
const sample = ['In review', '15 Dec', 'N. Kamali', 'Platform', 'West', 'Normal'];

function Probe() {
  const [dir, setDir] = useState<Direction>('ltr');
  const [overflow, setOverflow] = useState<OverflowMode>('auto');
  const [result, setResult] = useState<{
    vertical: number; horizontal: number; header: number; column: number; css: string;
  } | null>(null);
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLTableCellElement>(null);
  const column = useRef<HTMLTableCellElement>(null);
  const queue = useRef(0);

  function measure() {
    cancelAnimationFrame(queue.current);
    queue.current = requestAnimationFrame(() => {
      const o = outer.current, i = inner.current, h = header.current, c = column.current;
      if (!o || !i || !h || !c) return;
      const ir = i.getBoundingClientRect(), cr = c.getBoundingClientRect();
      const style = getComputedStyle(i);
      setResult({
        vertical: value(o.scrollTop), horizontal: value(Math.abs(i.scrollLeft)),
        header: value(h.getBoundingClientRect().top - o.getBoundingClientRect().top),
        column: value(i.dir === 'rtl' ? ir.right - cr.right : cr.left - ir.left),
        css: style.overflowX + ' / ' + style.overflowY,
      });
    });
  }

  function run(on: boolean) {
    if (!outer.current || !inner.current) return;
    outer.current.scrollTop = on ? 160 : 0;
    inner.current.scrollLeft = on ? (dir === 'rtl' ? -180 : 180) : 0;
    measure();
  }
  function change(action: () => void) {
    run(false);
    action();
  }

  return <>
    <header className="hero"><p className="eyebrow">LAYOUT LAB / 01</p><h1>Sticky Axis Probe</h1><p>Measure a sticky table on each scroll axis. Same fixture, different overflow.</p></header>
    <section className="panel" aria-labelledby="controls">
      <h2 id="controls">Experiment</h2>
      <div className="controls">
        <label>Inner overflow<select value={overflow} onChange={(e) => change(() => setOverflow(e.target.value as OverflowMode))}><option value="auto">auto</option><option value="hidden">hidden</option><option value="clip">clip</option></select></label>
        <label>Table direction<select value={dir} onChange={(e) => change(() => setDir(e.target.value as Direction))}><option value="ltr">LTR</option><option value="rtl">RTL</option></select></label>
        <button type="button" className="primary" onClick={() => run(true)}>Run probe</button>
        <button type="button" onClick={() => run(false)}>Reset scroll</button>
      </div>
      <p className="hint">The probe requests 160 px of outer vertical scroll and 180 px of inner horizontal scroll. It reports the actual offsets, including when a container cannot scroll.</p>
    </section>
    <section className="panel" aria-labelledby="fixture">
      <h2 id="fixture">Nested-scroller fixture</h2>
      <div className="outer" tabIndex={0} role="region" aria-label="Outer vertical scroll" ref={outer} onScroll={measure}>
        <p className="lead">Scroll past this strip to reach the table header.</p>
        <div className="inner" tabIndex={0} role="region" aria-label="Inner table scroll" dir={dir} ref={inner} style={{ overflow }} onScroll={measure}>
          <table><caption className="sr-only">Synthetic dashboard records</caption>
          <thead><tr>{headings.map((label, n) => <th scope="col" key={label} ref={n === 1 ? header : null}>{label}</th>)}</tr></thead>
          <tbody>{Array.from({ length: 24 }, (_, n) => <tr key={n}>
            <th scope="row" ref={n === 4 ? column : null}>Record {String(n + 1).padStart(2, '0')}</th>
            {sample.map((text, j) => <td key={j}>{text}</td>)}
          </tr>)}</tbody></table>
        </div>
      </div>
    </section>
    <section className="panel" aria-labelledby="readout"><h2 id="readout">Measurements</h2>
      {!result ? <p>Run the probe or scroll to measure.</p> : <dl>
        <div><dt>Outer vertical scroll</dt><dd data-testid="outer">{result.vertical} px</dd></div>
        <div><dt>Inner horizontal scroll</dt><dd data-testid="inner">{result.horizontal} px</dd></div>
        <div><dt>Header from outer top</dt><dd data-testid="header">{result.header} px</dd></div>
        <div><dt>Column from inner start</dt><dd data-testid="column">{result.column} px</dd></div>
        <div><dt>Computed overflow X / Y</dt><dd>{result.css}</dd></div>
      </dl>}
      <p className="hint">Near zero means the sampled edge aligns with its reference edge. Negative means it moved past the reference. If an axis did not move, an aligned edge alone does not demonstrate stickiness. Results describe this fixture in this browser.</p>
    </section>
  </>;
}

createRoot(document.getElementById('root')!).render(<Probe />);
