import { useEffect, useState } from 'react';
import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts';
import { getSparkline } from '../lib/finnhub';

interface Props {
  ticker: string;
  height?: number;
  color?: string;
}

export default function Sparkline({ ticker, height = 40, color = '#2E6547' }: Props) {
  const [data, setData] = useState<{ t: number; v: number }[] | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancel = false;
    getSparkline(ticker, 30).then((d) => {
      if (cancel) return;
      setData(d);
      setLoaded(true);
    });
    return () => {
      cancel = true;
    };
  }, [ticker]);

  if (!loaded) {
    return (
      <div
        className="w-full animate-pulse rounded-md bg-line/60"
        style={{ height }}
        aria-hidden
      />
    );
  }

  if (!data || data.length < 2) {
    // synth fallback — simple sine with stable shape
    const synth = Array.from({ length: 30 }, (_, i) => ({
      t: i,
      v: 100 + Math.sin(i / 3 + ticker.length) * 4 + i * 0.2,
    }));
    return <Chart data={synth} height={height} color={color} faded />;
  }

  return <Chart data={data} height={height} color={color} />;
}

function Chart({
  data,
  height,
  color,
  faded = false,
}: {
  data: { t: number; v: number }[];
  height: number;
  color: string;
  faded?: boolean;
}) {
  const id = `spark-${color.replace('#', '')}`;
  return (
    <div style={{ height }} className={faded ? 'opacity-40' : ''}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.45} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={2}
            fill={`url(#${id})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
