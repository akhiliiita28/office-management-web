import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const tooltipStyle = {
  backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px', fontSize: '12px', padding: '8px 12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
};

export default function HorizontalBarChart({ data, yKey, barKey, color }) {
  return (
    <div className="w-full h-full min-h-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 24, left: 48, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#cbd5e1" opacity={0.35} />
          <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
          <YAxis dataKey={yKey} type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} width={86} />
          <Tooltip cursor={{ fill: 'transparent' }} contentStyle={tooltipStyle} />
          <Bar dataKey={barKey} fill={color} radius={[0, 999, 999, 0]} barSize={14} isAnimationActive animationDuration={800} animationBegin={200} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
