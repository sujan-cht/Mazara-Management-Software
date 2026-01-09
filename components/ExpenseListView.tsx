import React, { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, CreditCard, TrendingUp, Search, Paperclip, Wallet } from 'lucide-react';
import { Expense } from '../types';

interface ExpenseListViewProps {
  expenses: Expense[];
  handleEdit: (item: Expense) => void;
  handleDeleteExpense: (id: number) => void;
  handleAddClick: () => void;
}

export const ExpenseListView: React.FC<ExpenseListViewProps> = ({ expenses, handleEdit, handleDeleteExpense, handleAddClick }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredExpenses = useMemo(() =>
    expenses.filter(expense => {
      const textMatch =
        expense.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.spentBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.category.toLowerCase().includes(searchTerm.toLowerCase());

      const dateMatch = 
        (!startDate || expense.date >= startDate) &&
        (!endDate || expense.date <= endDate);

      return textMatch && dateMatch;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [expenses, searchTerm, startDate, endDate]
  );

  const filteredTotal = useMemo(() => filteredExpenses.reduce((sum, item) => sum + item.amount, 0), [filteredExpenses]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden animate-fade-in flex flex-col h-full relative">
      <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <h3 className="font-bold text-slate-700 text-base self-start md:self-center shrink-0">সকল খরচ</h3>
        <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto justify-end">
            <div className="relative w-full sm:w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="বিবরণ/উৎস/খাত..." 
                    className="w-full pl-9 pr-4 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white text-slate-800 placeholder-slate-400" 
                    value={searchTerm} 
                    onChange={(e) => setSearchTerm(e.target.value)} 
                />
            </div>
            <div className="flex items-center gap-1 w-full sm:w-auto">
                <input 
                    type="date" 
                    title="শুরুর তারিখ" 
                    className="w-full text-sm border border-slate-200 rounded-lg p-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-white" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)} 
                />
                <span className="text-slate-500 font-medium px-1">থেকে</span>
                <input 
                    type="date" 
                    title="শেষ তারিখ" 
                    className="w-full text-sm border border-slate-200 rounded-lg p-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-white" 
                    value={endDate} 
                    onChange={(e) => setEndDate(e.target.value)} 
                />
            </div>
        </div>
      </div>
      
      <div className="overflow-y-auto flex-grow pb-40 p-2 space-y-1">
        {filteredExpenses.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <p className="font-semibold">কোনো খরচ পাওয়া যায়নি।</p>
            <p className="text-sm">আপনার সার্চ টার্ম পরিবর্তন করে চেষ্টা করুন।</p>
          </div>
        ) : (
          filteredExpenses.map((expense) => (
            <div key={expense.id} className="transition-colors duration-200 rounded-lg flex items-center gap-2 md:gap-3 hover:bg-slate-50 p-2">
              <div className="p-2.5 md:p-3 self-stretch flex items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Wallet className="w-4 h-4" />
              </div>
              <div className="flex-grow">
                <p className="font-bold text-slate-800 text-sm md:text-base">{expense.details}</p>
                <p className="text-xs text-slate-500">উৎস: {expense.source} | খরচকারী: {expense.spentBy}</p>
              </div>
              <div className="text-right shrink-0 ml-auto pl-2">
                <p className="font-bold text-sm md:text-base text-slate-700">৳{expense.amount.toLocaleString()}</p>
                <p className="text-xs text-slate-400">{expense.date}</p>
              </div>
              <div className="flex items-center gap-0 md:gap-1 pl-1 md:pl-2">
                {expense.document && (
                    <a href={expense.document} target="_blank" rel="noopener noreferrer" title="ডকুমেন্ট দেখুন" className="p-2 text-slate-500 hover:text-white hover:bg-emerald-500 rounded-full transition-colors">
                        <Paperclip className="w-4 h-4" />
                    </a>
                )}
                <button onClick={() => handleEdit(expense)} className="p-2 text-slate-500 hover:text-white hover:bg-blue-500 rounded-full transition-colors">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => handleDeleteExpense(expense.id)} className="p-2 text-slate-500 hover:text-white hover:bg-rose-500 rounded-full transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 md:left-64 p-4 bg-slate-800 text-white shadow-top z-20 flex flex-col md:flex-row justify-between items-center gap-4 rounded-t-lg md:rounded-none animate-slide-in-bottom">
        <div className="flex flex-wrap gap-x-8 gap-y-2 w-full md:w-auto items-center">
          <div>
            <p className="text-xs text-slate-400 uppercase">ফিল্টারকৃত মোট খরচ</p>
            <p className="text-lg font-bold text-emerald-400">৳ {filteredTotal.toLocaleString()}</p>
          </div>
        </div>
        <button onClick={handleAddClick} className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-full font-bold shadow-md transition-all flex justify-center items-center gap-2">
          <Plus className="w-5 h-5" /> নতুন খরচ
        </button>
      </div>
    </div>
  );
};