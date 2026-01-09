import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Cell, PieChart as RePieChart, Pie } from 'recharts';
import { TrendingUp, CreditCard, Wallet, DollarSign } from 'lucide-react';
import { Card } from './Card';
import { SummaryData } from '../types';
import { COLORS } from '../constants';

interface DashboardViewProps {
  summary: SummaryData;
  currentCash: number;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ summary, currentCash }) => (
  <div className="space-y-6 animate-fade-in">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card title="মোট নিজস্ব বিনিয়োগ" amount={summary.totalInvestmentReceived} icon={TrendingUp} color="bg-emerald-600" subtitle="মালিকানা মূলধন" />
      <Card title="মোট ঋণ গ্রহণ" amount={summary.totalLoanReceived} icon={CreditCard} color="bg-blue-600" subtitle="পরিশোধযোগ্য ঋণ" />
      <Card title="সর্বমোট খরচ" amount={summary.totalExpense} icon={Wallet} color="bg-rose-600" subtitle="প্রকল্প ব্যয়" />
      <Card title="হাতে জমা (Cash)" amount={currentCash} icon={DollarSign} color="bg-purple-600" subtitle="বর্তমান স্থিতি" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80 grid grid-rows-[auto_1fr]">
        <h3 className="text-md font-semibold text-slate-600 mb-4">খরচের খাতসমূহ (Category)</h3>
        <div className="w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary.categoryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
              <RechartsTooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px' }} />
              <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]}>
                {summary.categoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80 grid grid-rows-[auto_1fr]">
        <h3 className="text-md font-semibold text-slate-600 mb-4">খরচের উৎস (Expenses by Source)</h3>
        <div className="w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <RePieChart>
              <Pie data={summary.sourceData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5} dataKey="value">
                {summary.sourceData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <RechartsTooltip contentStyle={{ borderRadius: '8px' }} />
              <Legend verticalAlign="bottom" height={36} />
            </RePieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  </div>
);