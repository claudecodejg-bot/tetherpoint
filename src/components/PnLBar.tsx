import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '../lib/portfolio';

interface Row {
  name: string;
  gain: number;
}

export default function PnLBar({ rows, height = 320 }: { rows: Row[]; height?: number }) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 8, right: 28, bottom: 8, left: 8 }}>
          <CartesianGrid stroke="#E3D6B8" horizontal={false} />
          <XAxis
            type="number"
            stroke="#6B7A6F"
            fontSize={11}
            tickFormatter={(v) => formatCurrency(v, { compact: true })}
          />
          <YAxis
            type="category"
            dataKey="name"
            stroke="#6B7A6F"
            fontSize={12}
            width={130}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: '1px solid #E3D6B8',
              boxShadow: '0 10px 32px rgba(20,37,26,0.14)',
              fontSize: 12,
            }}
            formatter={(v: number) => [formatCurrency(v), 'Gain']}
          />
          <Bar dataKey="gain" radius={[0, 8, 8, 0]}>
            {rows.map((r, i) => (
              <Cell key={i} fill={r.gain >= 0 ? '#2E6547' : '#8F3B32'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
