/** Tiny dependency-free SVG charts. On-brand, flat, no animation library. */

export const CHART_COLORS = ["#9a7b45", "#46688a", "#3f7a52", "#a8463c", "#7d6a56", "#b07d2e", "#8a6d8a"];

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}

export function BarChart({
  data,
  height = 200,
  format = (n: number) => String(n),
  color = CHART_COLORS[0],
}: {
  data: { label: string; value: number }[];
  height?: number;
  format?: (n: number) => string;
  color?: string;
}) {
  const padB = 26;
  const padT = 10;
  const max = niceMax(Math.max(...data.map((d) => d.value), 1));
  const n = data.length;
  const W = Math.max(n * 52, 260);
  const gap = 14;
  const bw = (W - gap * (n + 1)) / n;
  const plotH = height - padB - padT;

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" role="img">
      <line x1={0} y1={height - padB} x2={W} y2={height - padB} stroke="var(--line)" />
      {data.map((d, i) => {
        const h = (d.value / max) * plotH;
        const x = gap + i * (bw + gap);
        const y = height - padB - h;
        return (
          <g key={i}>
            <title>{`${d.label}: ${format(d.value)}`}</title>
            <rect x={x} y={y} width={bw} height={Math.max(h, 1)} rx={4} fill={color} opacity={0.9} />
            <text x={x + bw / 2} y={height - padB + 16} textAnchor="middle" fontSize={11} fill="var(--faint)">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function AreaChart({
  data,
  height = 200,
  color = CHART_COLORS[0],
  format = (n: number) => String(n),
}: {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
  format?: (n: number) => string;
}) {
  const padB = 26;
  const padT = 10;
  const padX = 8;
  const max = niceMax(Math.max(...data.map((d) => d.value), 1));
  const n = data.length;
  const W = Math.max(n * 52, 260);
  const plotH = height - padB - padT;
  const step = n > 1 ? (W - padX * 2) / (n - 1) : 0;
  const pt = (i: number, v: number) => [padX + i * step, height - padB - (v / max) * plotH] as const;
  const line = data.map((d, i) => `${i === 0 ? "M" : "L"}${pt(i, d.value).join(" ")}`).join(" ");
  const area = `${line} L${pt(n - 1, 0)[0]} ${height - padB} L${pt(0, 0)[0]} ${height - padB} Z`;
  const id = "g" + color.replace("#", "");

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" role="img">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.22} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <line x1={0} y1={height - padB} x2={W} y2={height - padB} stroke="var(--line)" />
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {data.map((d, i) => {
        const [x, y] = pt(i, d.value);
        return (
          <g key={i}>
            <title>{`${d.label}: ${format(d.value)}`}</title>
            <circle cx={x} cy={y} r={2.5} fill={color} />
            {i % Math.ceil(n / 7) === 0 || i === n - 1 ? (
              <text x={x} y={height - padB + 16} textAnchor="middle" fontSize={11} fill="var(--faint)">
                {d.label}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

export function Donut({
  data,
  size = 170,
  centerLabel,
  centerValue,
}: {
  data: { label: string; value: number; color?: string }[];
  size?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = size / 2;
  const stroke = size * 0.16;
  const rr = r - stroke / 2;
  const C = 2 * Math.PI * rr;
  let offset = 0;

  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img">
        <g transform={`rotate(-90 ${r} ${r})`}>
          {data.map((d, i) => {
            const frac = d.value / total;
            const len = frac * C;
            const el = (
              <circle
                key={i}
                cx={r}
                cy={r}
                r={rr}
                fill="none"
                stroke={d.color ?? CHART_COLORS[i % CHART_COLORS.length]}
                strokeWidth={stroke}
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-offset}
              >
                <title>{`${d.label}: ${d.value}`}</title>
              </circle>
            );
            offset += len;
            return el;
          })}
        </g>
        {centerValue ? (
          <text x={r} y={r - 2} textAnchor="middle" fontSize={size * 0.17} fontWeight={600} fill="var(--text)">
            {centerValue}
          </text>
        ) : null}
        {centerLabel ? (
          <text x={r} y={r + size * 0.13} textAnchor="middle" fontSize={size * 0.075} fill="var(--faint)">
            {centerLabel}
          </text>
        ) : null}
      </svg>
      <ul className="space-y-1.5 text-xs">
        {data.map((d, i) => (
          <li key={i} className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ background: d.color ?? CHART_COLORS[i % CHART_COLORS.length] }}
            />
            <span className="erp-muted">{d.label}</span>
            <span className="erp-num ml-auto font-medium">{d.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Sparkline({ data, color = CHART_COLORS[0], height = 36, width = 110 }: { data: number[]; color?: string; height?: number; width?: number }) {
  if (data.length === 0) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const span = max - min || 1;
  const step = data.length > 1 ? width / (data.length - 1) : 0;
  const d = data.map((v, i) => `${i === 0 ? "M" : "L"}${i * step} ${height - ((v - min) / span) * height}`).join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={d} fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
