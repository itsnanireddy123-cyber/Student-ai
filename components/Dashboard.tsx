
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Expense, Category, Budget } from '../types';

interface DashboardProps {
  expenses: Expense[];
  budget?: Budget;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

const Dashboard: React.FC<DashboardProps> = ({ expenses, budget }) => {
  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    expenses.forEach(e => {
      counts[e.category] = (counts[e.category] || 0) + e.amount;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const totalSpent = useMemo(() => expenses.reduce((acc, curr) => acc + curr.amount, 0), [expenses]);
  
  const budgetProgress = useMemo(() => {
    if (!budget) return null;
    return Math.min(100, (totalSpent / budget.monthlyLimit) * 100);
  }, [totalSpent, budget]);

  const dailyAvg = useMemo(() => {
    if (expenses.length === 0) return 0;
    const dates = expenses.map(e => e.date);
    const uniqueDates = new Set(dates).size;
    return totalSpent / (uniqueDates || 1);
  }, [expenses, totalSpent]);

  const topCategory = useMemo(() => {
    if (categoryData.length === 0) return null;
    return [...categoryData].sort((a, b) => b.value - a.value)[0];
  }, [categoryData]);

  const recentHistory = useMemo(() => {
    const days: Record<string, number> = {};
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    last7Days.forEach(day => days[day] = 0);
    expenses.forEach(e => {
      if (days[e.date] !== undefined) {
        days[e.date] += e.amount;
      }
    });

    return Object.entries(days).map(([date, amount]) => ({
      date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
      amount
    }));
  }, [expenses]);

  return (
    <div className="space-y-6">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Total Spent</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">${totalSpent.toFixed(2)}</p>
          {budget && (
            <div className="mt-3">
              <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400 mb-1">
                <span>Budget Progress</span>
                <span>{budgetProgress?.toFixed(0)}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${ (budgetProgress || 0) > 90 ? 'bg-rose-500' : 'bg-indigo-600' }`} 
                  style={{ width: `${budgetProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Daily Avg</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">${dailyAvg.toFixed(2)}</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">Keep it low! 📉</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Remaining</p>
          <p className={`text-2xl font-bold mt-1 ${budget && (budget.monthlyLimit - totalSpent) < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
            ${budget ? (budget.monthlyLimit - totalSpent).toFixed(2) : '--'}
          </p>
          <p className="text-xs text-slate-400 mt-1">Left for the month</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-slate-500 text-sm font-medium">Top Category</p>
          <p className="text-xl font-bold text-slate-900 mt-1 truncate">{topCategory?.name || 'None'}</p>
          <p className="text-xs text-indigo-600 font-medium mt-1">${topCategory?.value.toFixed(2) || '0.00'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Category Mix</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">7-Day Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={recentHistory}>
                <XAxis dataKey="date" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: '#f1f5f9'}} formatter={(value: number) => `$${value.toFixed(2)}`} />
                <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
