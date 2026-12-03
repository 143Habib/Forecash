// One drawn icon family: 24px grid, 1.9 stroke, round caps. Pictograms double as labels for owners who do not read.
const PATHS: Record<string, string> = {
  today: 'M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  add: 'M12 5v14M5 12h14',
  radar: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 12m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M12 12l6-6',
  users: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6a3 3 0 0 0 0 6M22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8',
  bank: 'M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9c-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5l4.5-5',
  bell: 'M6 9a6 6 0 1 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0',
  mic: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3M5 11a7 7 0 0 0 14 0M12 18v3',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8a4 4 0 0 0 0 8',
  sms: 'M4 5h16v11H8l-4 4zM8 10h8M8 13h5',
  check: 'M5 12l5 5L20 7',
  x: 'M6 6l12 12M18 6L6 18',
  arrow: 'M5 12h14M13 6l6 6l-6 6',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  alert: 'M12 4l9 16H3zM12 10v4M12 17v.5',
  globe: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  send: 'M4 12l16-8-6 16-3-7z',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  clock: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 7v5l3 2',
  eye: 'M2 12s3.6-7 10-7s10 7 10 7s-3.6 7-10 7s-10-7-10-7M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  star: 'M12 3l2.7 5.6l6.1.9l-4.4 4.3l1 6.1L12 17l-5.4 2.9l1-6.1L3.2 9.5l6.1-.9z',
  sun: 'M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5',
  speaker: 'M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
  stop: 'M7 7h10v10H7z',
  shop: 'M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0a2.7 2.7 0 0 0 5.4 0a2.7 2.7 0 0 0 5.3 0M10 20v-5h4v5',
  truck: 'M2 6h11v10H2zM13 10h4l3 3v3h-7M6 18.5m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0M17 18.5m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0',
  bolt: 'M13 2L4 14h7l-1 8l9-12h-7z',
  coins: 'M9 8m-6 0a6 3 0 1 0 12 0a6 3 0 1 0 -12 0M3 8v4c0 1.7 2.7 3 6 3M3 12v4c0 1.7 2.7 3 6 3M15 13m-6 0a6 3 0 1 0 12 0a6 3 0 1 0 -12 0M9 13v4c0 1.7 2.7 3 6 3s6-1.3 6-3v-4',
  cup: 'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5c-1 1.2 1 2.3 0 3.5M12 2.5c-1 1.2 1 2.3 0 3.5',
  wage: 'M8 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1M12 14v4',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  tear: 'M3 12h2M8 12h2M13 12h2M18 12h3M6 5h12v4H6zM6 15h12v4H6z',
};

export function Icon({ name, size = 20, strokeWidth = 1.9 }: { name: keyof typeof PATHS | string; size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name] ?? ''} />
    </svg>
  );
}

/**
 * The Forecash mark: the coin is the cash in hand today, the road climbs and turns, the arrow points to tomorrow. Together they are an F.
 * Under 24px a heavier cut keeps the arrow and the coin readable.
 */
export function Logo({ size = 32 }: { size?: number }) {
  const small = size < 24;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="logo" focusable="false">
      <rect x=".6" y=".6" width="46.8" height="46.8" rx="13" className="logo-tile" />
      <path d={small ? 'M14.4 28.4V20.6A6.2 6.2 0 0 1 20.6 14.4H35M29.2 8.6L35 14.4L29.2 20.2M14.4 25.4H21.8' : 'M15.8 29.6V21.6A7 7 0 0 1 22.8 14.6H33.8M28.9 9.7L33.8 14.6L28.9 19.5M15.8 24.8H23.6'} fill="none" className="logo-mark" strokeWidth={small ? 5.6 : 4} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={small ? 14.4 : 15.8} cy={small ? 38.2 : 37.8} r={small ? 4 : 3.2} className="logo-coin" />
    </svg>
  );
}
