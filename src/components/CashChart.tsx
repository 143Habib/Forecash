import { useEffect, useId, useRef, useState } from 'react';
import { RESERVE, dayDate } from '../data';
import { fmtDate, taka, useLang } from '../i18n';

export type Series = { name: string; values: number[]; color: string; dashed?: boolean };

const WIDE = { W: 720, H: 260, PAD: { l: 92, r: 16, t: 16, b: 32 }, days: [0, 7, 14, 21, 28] };
const PHONE = { W: 380, H: 250, PAD: { l: 84, r: 10, t: 16, b: 30 }, days: [0, 14, 28] };

/** Glide from the old line to the new one when the numbers change (a slider, a plan). */
function useTween(target: number[], ms = 520): number[] {
  const [shown, setShown] = useState(target);
  const last = useRef(target);
  const key = target.join(',');
  useEffect(() => {
    const from = last.current;
    if (from.length !== target.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { last.current = target; setShown(target); return; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      const cur = target.map((v, i) => from[i] + (v - from[i]) * e);
      last.current = cur;
      setShown(cur);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [key, ms]);
  return shown;
}

/** Line chart with a soft glow: the shortfall zone under the reserve is hatched red. */
export function CashChart({ series: input, markBreach = true }: { series: Series[]; markBreach?: boolean }) {
  const { lang } = useLang();
  const { W, H, PAD, days: marks } = window.innerWidth < 760 ? PHONE : WIDE;
  const first = useTween(input[0].values);
  const series = [{ ...input[0], values: first }, ...input.slice(1)];
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const all = series.flatMap((s) => s.values).concat(RESERVE);
  const max = Math.max(...all) * 1.08;
  const min = Math.min(...all, 0) * 1.12;
  const days = series[0].values.length - 1;
  const x = (d: number) => PAD.l + (d / days) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - (v - min) / (max - min)) * (H - PAD.t - PAD.b);
  const path = (vals: number[]) => vals.map((v, d) => `${d === 0 ? 'M' : 'L'}${x(d).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const main = series[0].values;
  const breach = main.findIndex((v) => v < RESERVE);
  // y ticks, minus any that would crowd the reserve line and its label
  const ticks = [max * 0.9, (max + min) / 2, min * 0.9].map((v) => Math.round(v / 10_000) * 10_000)
    .filter((v) => Math.abs(y(v) - y(RESERVE)) > 22);
  const label = lang === 'bn'
    ? `আগামী ৩০ দিনের ক্যাশের পূর্বাভাস। ${breach > 0 ? `${fmtDate(dayDate(breach), lang)} নিরাপদ সীমার নিচে নামে।` : 'নিরাপদ সীমার ওপরে থাকে।'}`
    : `Cash projection for the next 30 days. ${breach > 0 ? `Falls below the safe limit on ${fmtDate(dayDate(breach), lang)}.` : 'Stays above the safe limit.'}`;

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <defs>
        <pattern id={`hatch-${uid}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" style={{ stroke: 'var(--short)' }} strokeWidth="1.4" opacity=".35" />
        </pattern>
      </defs>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="grid" />
          <text x={PAD.l - 10} y={y(v) + 4} textAnchor="end" className="axis">{taka(v, lang)}</text>
        </g>
      ))}
      <rect x={PAD.l} y={y(RESERVE)} width={W - PAD.l - PAD.r} height={Math.max(0, y(min) - y(RESERVE))} fill={`url(#hatch-${uid})`} />
      <line x1={PAD.l} x2={W - PAD.r} y1={y(RESERVE)} y2={y(RESERVE)} className="reserve" />
      <text x={x(days * 0.46)} y={y(RESERVE) + 17} textAnchor="middle" className="axis reserve-label">{lang === 'bn' ? 'নিরাপদ সীমা' : 'Safe limit'} {taka(RESERVE, lang)}</text>
      {[...series].reverse().map((s) => (s.dashed
        ? <path key={s.name} d={path(s.values)} fill="none" style={{ stroke: s.color }} strokeWidth={2} strokeDasharray="5 6" strokeLinejoin="round" opacity={0.75} />
        : (
          <g key={s.name}>
            <path d={path(s.values)} fill="none" style={{ stroke: s.color }} strokeWidth={5} className="ghost" transform="translate(1.6 2.2)" strokeLinejoin="round" />
            <path d={path(s.values)} fill="none" style={{ stroke: s.color }} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round"
              pathLength={1} strokeDasharray="1" className="series" />
          </g>
        )))}
      {markBreach && breach > 0 && (
        <g>
          <circle cx={x(breach)} cy={y(main[breach])} r={7} style={{ fill: 'var(--paper)', stroke: 'var(--short)' }} strokeWidth={3} />
          <text x={x(breach) + 12} y={y(main[breach]) + 20} className="breach-label">
            {fmtDate(dayDate(breach), lang)}
          </text>
        </g>
      )}
      {marks.map((d) => (
        <text key={d} x={x(d)} y={H - 8} textAnchor="middle" className="axis">
          {fmtDate(dayDate(d), lang, { day: 'numeric', month: 'short' })}
        </text>
      ))}
    </svg>
  );
}
