import { useEffect, useId, useRef, useState } from 'react';
import { RESERVE, dayDate } from '../data';
import { fmtDate, taka, useLang } from '../i18n';

export type Series = { name: string; values: number[]; color: string; dashed?: boolean };

const WIDE = { W: 640, H: 330, PAD: { l: 4, r: 18, t: 22, b: 34 }, days: [0, 7, 14, 21, 28], back: [11, -9] };
const PHONE = { W: 380, H: 270, PAD: { l: 2, r: 12, t: 20, b: 30 }, days: [0, 7, 14, 21, 28], back: [7, -6] };

/** Glide from the old line to the new one when the numbers change (a slider, a plan). */
function useTween(target: number[], ms = 620): number[] {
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
      const e = 1 - Math.pow(1 - k, 4);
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

/** The next 30 days as a road with thickness: green above the safe limit, red where it sinks below.
 *  Pass the same `domain` for every view so a plan can be seen lifting the road. */
export function CashChart({ series: input, markBreach = true, domain }: { series: Series[]; markBreach?: boolean; domain?: [number, number] }) {
  const { lang } = useLang();
  const { W, H, PAD, days: marks, back: [ox, oy] } = window.innerWidth < 760 ? PHONE : WIDE;
  const first = useTween(input[0].values);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const all = input.flatMap((s) => s.values).concat(RESERVE, domain ?? []);
  const max = Math.max(...all) * 1.04;
  const min = Math.min(...all, 0) * 1.1;
  const days = first.length - 1;
  const x = (d: number) => PAD.l + (d / days) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - (v - min) / (max - min)) * (H - PAD.t - PAD.b);
  const pt = (d: number, v: number, dx = 0, dy = 0) => `${(x(d) + dx).toFixed(1)} ${(y(v) + dy).toFixed(1)}`;
  const path = (vals: number[]) => vals.map((v, d) => `${d === 0 ? 'M' : 'L'}${pt(d, v)}`).join(' ');
  const target = input[0].values;
  const breach = target.findIndex((v) => v < RESERVE);
  const ticks = [max / 1.04, 0, min / 1.1].map((v) => Math.round(v / 10_000) * 10_000).filter((v, i, a) => a.indexOf(v) === i && Math.abs(y(v) - y(RESERVE)) > 20);
  const label = lang === 'bn'
    ? `আগামী ৩০ দিনের ক্যাশের পূর্বাভাস। ${breach > 0 ? `${fmtDate(dayDate(breach), lang)} নিরাপদ সীমার নিচে নামে।` : 'নিরাপদ সীমার ওপরে থাকে।'}`
    : `Cash projection for the next 30 days. ${breach > 0 ? `Falls below the safe limit on ${fmtDate(dayDate(breach), lang)}.` : 'Stays above the safe limit.'}`;

  // The top of the road: one quad per day, lighter where it is level, darker where it falls away.
  const quads = first.slice(0, -1).map((v, d) => {
    const slope = y(first[d + 1]) - y(v);
    const dim = Math.abs(slope) < 1.5 ? 1 : slope > 0 ? 0.5 : 0.78;
    return <path key={d} d={`M${pt(d, v)}L${pt(d + 1, first[d + 1])}L${pt(d + 1, first[d + 1], ox, oy)}L${pt(d, v, ox, oy)}Z`} opacity={dim} />;
  });
  const floor = H - PAD.b;
  const curtain = `${path(first)} L${x(days).toFixed(1)} ${floor} L${x(0).toFixed(1)} ${floor} Z`;
  const road = (side: 'up' | 'down') => (
    <g className={`road ${side}`} clipPath={`url(#${side}-${uid})`}>
      <path d={curtain} fill={`url(#fade-${side}-${uid})`} />
      <g className="road-top">{quads}</g>
      <path d={path(first)} className="road-edge" />
    </g>
  );

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <defs>
        <clipPath id={`up-${uid}`}><rect x="0" y="-20" width={W + 20} height={y(RESERVE) + 20} /></clipPath>
        <clipPath id={`down-${uid}`}><rect x="0" y={y(RESERVE)} width={W + 20} height={H} /></clipPath>
        {(['up', 'down'] as const).map((s) => (
          <linearGradient key={s} id={`fade-${s}-${uid}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={s === 'up' ? PAD.t : y(RESERVE)} y2={floor} className={`road ${s}`}>
            <stop offset="0" stopColor="currentColor" stopOpacity={s === 'up' ? 0.3 : 0.06} /><stop offset="1" stopColor="currentColor" stopOpacity={s === 'up' ? 0.02 : 0.2} />
          </linearGradient>
        ))}
      </defs>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="grid" />
          <text x={PAD.l} y={y(v) - 6} className="axis">{taka(v, lang)}</text>
        </g>
      ))}
      {marks.map((d) => (
        <text key={d} x={x(d)} y={H - 6} textAnchor={d === 0 ? 'start' : d === 28 && W < 500 ? 'end' : 'middle'} className="axis">
          {fmtDate(dayDate(d), lang, { day: 'numeric', month: 'short' })}
        </text>
      ))}
      {input.slice(1).map((s) => <path key={s.name} d={path(s.values)} fill="none" style={{ stroke: s.color }} className="other" />)}
      {road('down')}{road('up')}
      <line x1={PAD.l} x2={W - PAD.r} y1={y(RESERVE)} y2={y(RESERVE)} className="reserve" />
      <text x={x(days * 0.5)} y={y(RESERVE) + (breach < 0 ? 19 : -9)} textAnchor="middle" className="reserve-label">{lang === 'bn' ? 'নিরাপদ সীমা' : 'Safe limit'} {taka(RESERVE, lang)}</text>
      {markBreach && breach > 0 && (
        <g className="breach">
          <line x1={x(breach)} x2={x(breach)} y1={y(RESERVE)} y2={y(first[breach])} />
          <circle cx={x(breach)} cy={y(RESERVE)} r={5} />
          <text x={x(breach) + 10} y={y(RESERVE) + 20}>{fmtDate(dayDate(breach), lang)}</text>
        </g>
      )}
    </svg>
  );
}
