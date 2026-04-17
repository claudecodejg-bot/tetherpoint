import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '../lib/portfolio';

interface Row {
  quarter: string;
  value: number;
}

export default function ValueArea({ rows, height = 320 }: { rows: Row[]; height?: number }) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
          <defs>
            <linearGradient id="value-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2E6547" stopOpacity={0.45} />
              <stop offset="55%" stopColor="#538664" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#C69645" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="value-stroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2E6547" />
              <stop offset="100%" stopColor="#C69645" />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#E3D6B8" vertical={false} />
          <XAxis dataKey="quarter" stroke="#6B7A6F" fontSize={11} tickLine={false} />
          <YAxis
            stroke="#6B7A6F"
            fontSize={11}
            tickFormatter={(v) => formatCurrency(v, { compact: true })}
            width={60}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: '1px solid #E3D6B8',
              boxShadow: '0 10px 32px rgba(20,37,26,0.14)',
              fontSize: 12,
            }}
            formatter={(v: number) => [formatCurrency(v), 'Portfolio value']}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="url(#value-stroke)"
            strokeWidth={2.5}
            fill="url(#value-grad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
