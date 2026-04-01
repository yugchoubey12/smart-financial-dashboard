import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import FinancialScoreCard from '../components/FinancialScoreCard';
import { getDashboardSummary } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const StatCard = ({ label, value, sub, color = 'violet' }) => {
  const colors = {
    violet: 'from-violet-500/10 to-transparent border-violet-500/20',
    emerald: 'from-emerald-500/10 to-transparent border-emerald-500/20',
    red: 'from-red-500/10 to-transparent border-red-500/20',
    amber: 'from-amber-500/10 to-transparent border-amber-500/20',
  };
  const textColors = {
    violet: 'text-violet-400',
    emerald: 'text-emerald-400',
    red: 'text-red-400',
    amber: 'text-amber-400',
  };
  return (
    <div className={`relative bg-gradient-to-br ${colors[color]} border rounded-2xl p-5 backdrop-blur-sm overflow-hidden`}>
      <p className="text-zinc-500 text-xs font-medium uppercase tracking-widest mb-2">{label}</p>
      <p className={`text-2xl font-bold ${textColors[color]}`}>{value}</p>
      {sub && <p className="text-zinc-600 text-xs mt-1">{sub}</p>}
    </div>
  );
};

const COLORS = ['#8b5cf6', '#34d399', '#fbbf24', '#f87171', '#60a5fa', '#f472b6'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-[#141419] border border-white/10 rounded-xl px-4 py-3 text-sm">
        <p className="text-zinc-400">{payload[0].name}</p>
        <p className="text-white font-semibold">₹{Number(payload[0].value).toLocaleString('en-IN')}</p>
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getDashboardSummary();
        setSummary(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const pieData = summary?.category_breakdown
    ? Object.entries(summary.category_breakdown).map(([name, value]) => ({ name, value }))
    : [];

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        {/* Greeting */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
            <span className="text-violet-400">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-zinc-500 text-sm mt-1">Here's your financial snapshot</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Income" value={fmt(summary?.total_income)} color="emerald" sub="All time" />
          <StatCard label="Total Expenses" value={fmt(summary?.total_expenses)} color="red" sub="All time" />
          <StatCard label="Net Savings" value={fmt(summary?.savings)} color={summary?.savings >= 0 ? 'violet' : 'red'} sub={`${summary?.savings_rate}% rate`} />
          <StatCard label="Active Goals" value={summary?.active_goals || 0} color="amber" sub="In progress" />
        </div>

        {/* Main content grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Score card */}
          <div className="lg:col-span-1">
            <FinancialScoreCard
              income={summary?.total_income}
              expenses={summary?.total_expenses}
              savings={summary?.savings}
              savingsRate={summary?.savings_rate}
            />
          </div>

          {/* Pie chart */}
          <div className="lg:col-span-2 bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 backdrop-blur-sm">
            <p className="text-zinc-400 text-xs font-medium uppercase tracking-widest mb-4">Spending by Category</p>
            {pieData.length > 0 ? (
              <div className="flex items-center gap-6">
                <ResponsiveContainer width={180} height={180}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {pieData.map((item, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        <span className="text-zinc-400 text-xs capitalize">{item.name}</span>
                      </div>
                      <span className="text-white text-xs font-medium">{fmt(item.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-40">
                <p className="text-zinc-600 text-sm">No expense data yet</p>
              </div>
            )}
          </div>

          {/* Recent activity */}
          <div className="lg:col-span-3 bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 backdrop-blur-sm">
            <p className="text-zinc-400 text-xs font-medium uppercase tracking-widest mb-4">Recent Activity</p>
            {summary?.recent_activity?.length > 0 ? (
              <div className="space-y-3">
                {summary.recent_activity.map((log, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-white/[0.04] last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center">
                        <span className="text-violet-400 text-xs">
                          {log.action === 'login' ? '🔑' : log.action === 'create_transaction' ? '💸' : '📝'}
                        </span>
                      </div>
                      <div>
                        <p className="text-white text-sm font-medium capitalize">{log.action.replace(/_/g, ' ')}</p>
                        {log.details?.category && (
                          <p className="text-zinc-500 text-xs">{log.details.category}</p>
                        )}
                      </div>
                    </div>
                    <p className="text-zinc-600 text-xs">{new Date(log.timestamp).toLocaleDateString('en-IN')}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-24">
                <p className="text-zinc-600 text-sm">No activity yet — start by adding a transaction</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;