import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const tooltipStyle = {
  backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px', fontSize: '12px', padding: '8px 12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
};

export default function TrendAreaChart({ data, xKey, areas }) {
  return (
    <div className="w-full h-full min-h-0">
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        <AreaChart data={data} margin={{ top: 12, right: 14, left: -10, bottom: 4 }}>
          <defs>
            {areas.map((area, i) => (
              <linearGradient key={i} id={`color${area.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={area.color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={area.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.35} />
          <XAxis dataKey={xKey} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} dy={10} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
          <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#e2e8f0' }} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
          {areas.map((area) => (
            <Area key={area.key} type="monotone" dataKey={area.key} name={area.name} stroke={area.color} strokeWidth={3} fillOpacity={1} fill={`url(#color${area.key})`} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
