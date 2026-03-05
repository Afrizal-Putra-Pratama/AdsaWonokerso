import React from 'react';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function AdminDashboardChart({ data, stats }) {
  const pieData = [
    { name: 'Menunggu', value: stats.pending || 0, color: '#eab308' },
    { name: 'Diproses', value: stats.in_progress || 0, color: '#3b82f6' },
    { name: 'Selesai', value: stats.completed || 0, color: '#22c55e' },
    { name: 'Ditolak', value: stats.rejected || 0, color: '#ef4444' }
  ].filter(item => item.value > 0);

  const formattedLineData = data && data.length ? 
    data.map(item => ({
      date: new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
      total: item.total
    })) : [];

  if (Object.values(stats).every(v => v === 0) && (!data || data.length === 0)) {
    return <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-md p-8 text-center"><p className="text-slate-500 dark:text-slate-400">Tidak ada data</p></div>;
  }

  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 shadow-lg">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            {payload[0].name}: <span className="font-bold text-lg">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomLineTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 shadow-lg">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Total: <span className="font-bold">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Line Chart */}
      <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-md p-6">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={formattedLineData} margin={{ top: 10, right: 20, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" stroke="#64748b" className="text-xs" />
            <YAxis stroke="#64748b" className="text-xs" />
            <Tooltip content={<CustomLineTooltip />} />
            <Line type="monotone" dataKey="total" stroke="#4f46e5" strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart */}
      <div className="bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl shadow-md p-6">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie 
              data={pieData} 
              cx="50%" 
              cy="50%" 
              labelLine={false} 
              label={false} 
              outerRadius={90} 
              dataKey="value"
            >
              {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
            </Pie>
            <Tooltip content={<CustomPieTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default AdminDashboardChart;
