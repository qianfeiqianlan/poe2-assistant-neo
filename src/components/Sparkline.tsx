/** 轻量 7 日走势迷你折线图（纯 SVG，无第三方依赖） */
interface SparklineProps {
  points: number[];
  width?: number;
  height?: number;
}

export default function Sparkline({ points, width = 96, height = 28 }: SparklineProps) {
  if (points.length < 2) {
    return (
      <svg width={width} height={height} aria-hidden="true" className="spark spark-empty">
        <line x1={0} y1={height / 2} x2={width} y2={height / 2} className="spark-flat" />
      </svg>
    );
  }

  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const pad = 3;
  const stepX = (width - pad * 2) / (points.length - 1);
  const coords = points.map((p, i) => {
    const x = pad + i * stepX;
    const y = pad + (1 - (p - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });
  const line = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${pad},${height} ${line} ${width - pad},${height}`;

  const up = points[points.length - 1] >= points[0];
  const color = up ? 'var(--up)' : 'var(--down)';

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="spark"
      role="img"
    >
      <polygon points={area} fill={color} opacity={0.14} />
      <polyline points={line} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      <circle
        cx={coords[coords.length - 1][0]}
        cy={coords[coords.length - 1][1]}
        r={2}
        fill={color}
      />
    </svg>
  );
}
