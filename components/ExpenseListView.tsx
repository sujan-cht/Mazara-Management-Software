import React, { useState, useMemo } from 'react';
import { Search, Plus, Edit, Trash2 } from 'lucide-react';
import { Expense } from '../types';
import { Badge } from './Badge';

interface ExpenseListViewProps {
  expenses: Expense[];
  handleEdit: (item: Expense) => void;
  handleDeleteExpense: (id: number) => void;
  handleAddClick: (type: 'loan' | 'investment') => void;
}

export const ExpenseListView: React.FC<ExpenseListViewProps> = ({ expenses, handleEdit, handleDeleteExpense, handleAddClick }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredExpenses = useMemo(() =>
    expenses.filter(expense =>
      expense.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.category.toLowerCase().includes(searchTerm.toLowerCase())
    ), [expenses, searchTerm]);

  const filteredTotal = useMemo(() => filteredExpenses.reduce((sum, item) => sum + item.amount, 0), [filteredExpenses]);
  const filteredLoanTotal = useMemo(() => filteredExpenses.filter(e => e.type === 'loan').reduce((sum, item) => sum + item.amount, 0), [filteredExpenses]);
  const filteredOwnTotal = useMemo(() => filteredExpenses.filter(e => e.type === 'investment').reduce((sum, item) => sum + item.amount, 0), [filteredExpenses]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden animate-fade-in flex flex-col h-[calc(100vh-120px)] md:h-full relative">
      <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h3 className="font-bold text-slate-700">সকল খরচের তালিকা</h3>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input type="text" placeholder="বিবরণ খুঁজুন..." className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
      </div>

      <div className="overflow-y-auto flex-grow pb-28">
        <table className="w-full text-left text-sm relative">
          <thead className="bg-slate-50 text-slate-500 sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="p-4">তারিখ</th>
              <th className="p-4">বিবরণ</th>
              <th className="p-4">ক্যাটাগরি</th>
              <th className="p-4">উৎস</th>
              <th className="p-4 text-right">পরিমাণ</th>
              <th className="p-4 text-center">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredExpenses.map((expense) => (
              <tr key={expense.id} className="hover:bg-slate-50">
                <td className="p-4 text-slate-600 whitespace-nowrap">{expense.date}</td>
                <td className="p-4 font-medium text-slate-800">{expense.details}</td>
                <td className="p-4 text-slate-500"><span className="px-2 py-1 bg-slate-100 rounded text-xs">{expense.category}</span></td>
                <td className="p-4"><div className="flex flex-col"><span className="font-medium text-slate-700">{expense.source}</span><Badge type={expense.type} /></div></td>
                <td className="p-4 text-right font-bold text-slate-700">৳ {expense.amount.toLocaleString()}</td>
                <td className="p-4 text-center">
                  <div className="flex justify-center gap-2">
                    <button onClick={() => handleEdit(expense)} className="p-2 text-slate-400 hover:text-blue-500"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDeleteExpense(expense.id)} className="p-2 text-slate-400 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="absolute bottom-[80px] md:bottom-0 left-0 right-0 p-4 bg-slate-800 text-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-20 flex flex-col md:flex-row justify-between items-center gap-4 rounded-t-lg md:rounded-none">
        <div className="flex flex-wrap gap-x-12 gap-y-2 w-full md:w-auto items-center">
          <div>
            <p className="text-xs text-slate-400 uppercase">সর্বমোট খরচ</p>
            <p className="text-lg font-bold text-emerald-400">৳ {filteredTotal.toLocaleString()}</p>
          </div>
          <div className="flex gap-8 border-l border-slate-600 pl-8">
            <div>
              <p className="text-[10px] text-slate-400 uppercase">ঋণ থেকে</p>
              <p className="font-bold text-rose-300">৳ {filteredLoanTotal.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase">নিজস্ব</p>
              <p className="font-bold text-blue-300">৳ {filteredOwnTotal.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <button onClick={() => handleAddClick('loan')} className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-full font-bold shadow-md transition-all flex justify-center items-center gap-2">
          <Plus className="w-5 h-5" /> নতুন খরচ
        </button>
      </div>
    </div>
  );
};
