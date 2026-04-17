import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '../lib/portfolio';

const COLORS = [
  '#2E6547',
  '#C69645',
  '#538664',
  '#A87A30',
  '#7BA385',
  '#8F3B32',
  '#6E7A3C',
  '#E5C887',
  '#183B28',
];

interface Row {
  label: string;
  value: number;
  weight: number;
}

export default function PortfolioPie({ rows, height = 300 }: { rows: Row[]; height?: number }) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: '1px solid #E6EBF2',
              boxShadow: '0 10px 32px rgba(15,82,186,0.10)',
              padding: 10,
              fontSize: 12,
            }}
            formatter={(v: number, _n, entry) => [
              `${formatCurrency(v)} · ${entry.payload.weight.toFixed(1)}%`,
              entry.payload.label,
            ]}
          />
          <Pie
            data={rows}
            dataKey="value"
            nameKey="label"
            cx="50%"
            cy="50%"
            innerRadius="55%"
            outerRadius="85%"
            paddingAngle={2}
            stroke="#FFFFFF"
            strokeWidth={3}
          >
            {rows.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
