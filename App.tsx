import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, Trash2, PieChart, TrendingUp, CreditCard, Save, X, DollarSign, 
  ListFilter, ArrowDownLeft, ArrowUpRight, Banknote, Edit,
  Download, UploadCloud, RefreshCw 
} from 'lucide-react';
import { Expense, Transaction, TrashItem, ViewType, SummaryData } from './types';
import { INITIAL_EXPENSES, INITIAL_TRANSACTIONS, INITIAL_CATEGORIES } from './constants';
import { DashboardView } from './components/DashboardView';
import { FundsView } from './components/FundsView';
import { ExpenseListView } from './components/ExpenseListView';
import { TrashView } from './components/TrashView';

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('mazara_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const savedTrans = localStorage.getItem('mazara_transactions');
    return savedTrans ? JSON.parse(savedTrans) : INITIAL_TRANSACTIONS;
  });

  const [categories, setCategories] = useState<string[]>(() => {
    const savedCats = localStorage.getItem('mazara_categories');
    return savedCats ? JSON.parse(savedCats) : INITIAL_CATEGORIES;
  });

  const [trash, setTrash] = useState<TrashItem[]>(() => {
    const savedTrash = localStorage.getItem('mazara_trash');
    return savedTrash ? JSON.parse(savedTrash) : [];
  });
  
  const [view, setView] = useState<ViewType>('dashboard');
  const [restoreStatus, setRestoreStatus] = useState('');
  
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  
  const [newExpense, setNewExpense] = useState({
    date: new Date().toISOString().split('T')[0],
    details: '',
    amount: '',
    category: '',
    source: '',
    type: 'loan' as 'loan' | 'investment'
  });

  const [isEditingTransaction, setIsEditingTransaction] = useState(false);
  const [editTransactionId, setEditTransactionId] = useState<number | null>(null);

  const [newTransaction, setNewTransaction] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'in' as 'in' | 'out',
    source: '',
    amount: '',
    note: ''
  });

  useEffect(() => {
    localStorage.setItem('mazara_expenses', JSON.stringify(expenses));
    localStorage.setItem('mazara_transactions', JSON.stringify(transactions));
    localStorage.setItem('mazara_categories', JSON.stringify(categories));
    localStorage.setItem('mazara_trash', JSON.stringify(trash));
  }, [expenses, transactions, categories, trash]);

  const summary: SummaryData = useMemo(() => {
    const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
    
    const expenseBySource = expenses.reduce((acc, item) => {
      acc[item.source] = (acc[item.source] || 0) + item.amount;
      return acc;
    }, {} as Record<string, number>);

    const fundReceivedBySource: Record<string, number> = {};
    const fundRepaidBySource: Record<string, number> = {};
    let totalFundIn = 0;

    transactions.forEach(t => {
      const amt = t.amount;
      if (t.type === 'in') {
        fundReceivedBySource[t.source] = (fundReceivedBySource[t.source] || 0) + amt;
        totalFundIn += amt;
      } else if (t.type === 'out') {
        fundRepaidBySource[t.source] = (fundRepaidBySource[t.source] || 0) + amt;
      }
    });

    const allPeople = new Set([...Object.keys(expenseBySource), ...Object.keys(fundReceivedBySource)]);
    const personLedger = Array.from(allPeople).map(person => {
      const received = fundReceivedBySource[person] || 0;
      const spent = expenseBySource[person] || 0;
      const repaid = fundRepaidBySource[person] || 0;
      const cashInHand = received - spent - repaid;
      const due = received - repaid;
        
      const investmentTx = transactions.find(t => t.source === person && t.note?.includes('মূলধন'));
      const expenseInfo = expenses.find(e => e.source === person);
      const type = (expenseInfo?.type === 'investment' || investmentTx) ? 'investment' : 'loan';

      return { person, type, received, spent, cashInHand, repaid, due };
    });

    const totalLoanReceived = personLedger.filter(p => p.type === 'loan').reduce((sum, p) => sum + p.received, 0);
    const totalInvestmentReceived = personLedger.filter(p => p.type === 'investment').reduce((sum, p) => sum + p.received, 0);
    
    const byCategory = expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {} as Record<string, number>);
    const categoryData = Object.keys(byCategory).map(key => ({ name: key, value: byCategory[key] }));
    const sourceData = personLedger.map(p => ({ name: p.person, value: p.spent }));


    return { 
        totalExpense, totalFundIn,
        personLedger,
        totalLoanReceived, totalInvestmentReceived,
        categoryData, sourceData 
    };
  }, [expenses, transactions]);

  const totalReceived = transactions.filter(t => t.type === 'in').reduce((s, t) => s + t.amount, 0);
  const totalRepaid = transactions.filter(t => t.type === 'out').reduce((s, t) => s + t.amount, 0);
  const currentCash = totalReceived - summary.totalExpense - totalRepaid;

  const handleExport = () => {
    const dataStr = JSON.stringify({ expenses, transactions, categories, trash }, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mazara_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRestoreStatus('যাচাই করা হচ্ছে...');
    const file = event.target.files?.[0];
    if (!file) {
      setRestoreStatus('');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (Array.isArray(data.expenses) && Array.isArray(data.transactions)) {
          if(window.confirm('আপনি কি নিশ্চিত যে বর্তমান ডেটা মুছে ফেলে এই ফাইল থেকে রিস্টোর করবেন?')) {
            setExpenses(data.expenses);
            setTransactions(data.transactions);
            setCategories(data.categories || INITIAL_CATEGORIES);
            setTrash(data.trash || []);
            setRestoreStatus('✅ সফলভাবে রিস্টোর হয়েছে!');
            setTimeout(() => setRestoreStatus(''), 5000);
          } else {
            setRestoreStatus('❌ বাতিল করা হয়েছে');
            setTimeout(() => setRestoreStatus(''), 3000);
          }
        } else {
          setRestoreStatus('❌ ভুল ফাইল ফরম্যাট!');
        }
      } catch (error) {
        setRestoreStatus('❌ ফাইল রিড করতে সমস্যা হয়েছে!');
      }
    };
    reader.readAsText(file);
    if(event.target) event.target.value = '';
  };

  const handleClearAllData = () => {
    if(window.confirm('সতর্কতা: আপনি কি নিশ্চিত যে সমস্ত ডেটা মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।')) {
      setExpenses([]);
      setTransactions([]);
      setCategories(INITIAL_CATEGORIES);
      setTrash([]);
      alert('সমস্ত ডেটা সফলভাবে মুছে ফেলা হয়েছে।');
      setView('dashboard');
    }
  };

  const resetForm = () => {
    setNewExpense({
      date: new Date().toISOString().split('T')[0],
      details: '', amount: '', category: '', source: '', type: 'loan'
    });
    setIsEditing(false);
    setEditId(null);
  };

  const resetTransactionForm = () => {
    setNewTransaction({
      date: new Date().toISOString().split('T')[0],
      type: 'in', source: '', amount: '', note: ''
    });
    setIsEditingTransaction(false);
    setEditTransactionId(null);
  }

  const handleEdit = (item: Expense) => {
    setNewExpense({ ...item, amount: String(item.amount) });
    setEditId(item.id);
    setIsEditing(true);
    setView('add');
  };

  const handleAddClick = (type: 'loan' | 'investment') => {
    resetForm();
    setNewExpense(prev => ({ ...prev, type }));
    setIsEditing(false);
    setView('add');
  }

  const handleSaveExpense = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newExpense.details || !newExpense.amount || !newExpense.source || !newExpense.category) {
      alert("দয়া করে সব তথ্য পূরণ করুন");
      return;
    }
    if (!categories.includes(newExpense.category)) setCategories([...categories, newExpense.category]);
    const expenseData = { ...newExpense, amount: parseFloat(newExpense.amount) };

    if (isEditing) {
      setExpenses(expenses.map(item => item.id === editId ? { ...expenseData, id: editId } : item));
    } else {
      setExpenses([{ ...expenseData, id: Date.now() }, ...expenses]);
    }
    setView('list');
    resetForm();
  };

  const handleEditTransaction = (item: Transaction) => {
    setNewTransaction({ ...item, amount: String(item.amount) });
    setEditTransactionId(item.id);
    setIsEditingTransaction(true);
    setView('add_fund');
  };

  const handleSaveTransaction = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if(!newTransaction.source || !newTransaction.amount) {
      alert("উৎস এবং টাকার পরিমাণ আবশ্যক");
      return;
    }
    const transData = { ...newTransaction, amount: parseFloat(newTransaction.amount) };
      
    if (isEditingTransaction) {
      setTransactions(transactions.map(t => t.id === editTransactionId ? { ...transData, id: editTransactionId } : t));
    } else {
      setTransactions([{ ...transData, id: Date.now() }, ...transactions]);
    }
    setView('funds');
    resetTransactionForm();
  };

  const handleDeleteExpense = (id: number) => {
    if(window.confirm('আপনি কি এই খরচটি ট্র্যাশে পাঠাতে চান?')) {
      const itemToDelete = expenses.find(e => e.id === id);
      if (itemToDelete) {
        setTrash([{ ...itemToDelete, deletedType: 'expense', deletedAt: new Date().toISOString() }, ...trash]);
        setExpenses(expenses.filter(e => e.id !== id));
      }
    }
  };
  
  const handleDeleteTransaction = (id: number) => {
    if(window.confirm('আপনি কি এই লেনদেনটি ট্র্যাশে পাঠাতে চান?')) {
      const itemToDelete = transactions.find(t => t.id === id);
      if (itemToDelete) {
         setTrash([{ ...itemToDelete, deletedType: 'transaction', deletedAt: new Date().toISOString() }, ...trash]);
         setTransactions(transactions.filter(t => t.id !== id));
      }
    }
  };

  const handleRestore = (id: number) => {
    const itemToRestore = trash.find(t => t.id === id);
    if (!itemToRestore) return;
    const { deletedType, deletedAt, ...rest } = itemToRestore;
    if (deletedType === 'expense') {
      setExpenses([rest as Expense, ...expenses]);
    } else {
      setTransactions([rest as Transaction, ...transactions]);
    }
    setTrash(trash.filter(t => t.id !== id));
  };
  
  const handlePermanentDelete = (id: number) => {
    if(window.confirm('আপনি কি নিশ্চিত যে এটি চিরতরে মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা যাবে না।')) {
      setTrash(trash.filter(t => t.id !== id));
    }
  };

  const renderContent = () => {
    switch(view) {
      case 'dashboard':
        return <div className="h-full overflow-y-auto pb-20"><DashboardView summary={summary} currentCash={currentCash} /></div>;
      case 'funds':
        return <FundsView summary={summary} transactions={transactions} currentCash={currentCash} totalReceived={totalReceived} handleEditTransaction={handleEditTransaction} handleDeleteTransaction={handleDeleteTransaction} setView={setView} resetTransactionForm={resetTransactionForm} />;
      case 'list':
        return <ExpenseListView expenses={expenses} handleEdit={handleEdit} handleDeleteExpense={handleDeleteExpense} handleAddClick={handleAddClick} />;
      case 'trash':
        return <TrashView trash={trash} handleRestore={handleRestore} handlePermanentDelete={handlePermanentDelete} />;
      case 'add':
      case 'add_fund':
        return renderFormView();
      default:
        return <div className="h-full overflow-y-auto pb-20"><DashboardView summary={summary} currentCash={currentCash} /></div>;
    }
  };
  
  const renderFormView = () => (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-slate-100 p-6 md:p-8 animate-fade-in h-full overflow-y-auto">
      {view === 'add' ? (
        <>
          <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              {isEditing ? <Edit className="w-5 h-5 text-blue-600" /> : <Plus className="w-5 h-5 text-emerald-600" />} 
              {isEditing ? 'খরচ এডিট করুন' : 'নতুন খরচ যুক্ত করুন'}
          </h2>
          <div className="mb-6 bg-slate-100 p-1 rounded-lg flex">
              <button type="button" onClick={() => setNewExpense({...newExpense, type: 'loan'})} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-all flex items-center justify-center gap-2 ${newExpense.type === 'loan' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>
                  <CreditCard className="w-4 h-4" /> ঋণ খরচ
              </button>
              <button type="button" onClick={() => setNewExpense({...newExpense, type: 'investment'})} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-all flex items-center justify-center gap-2 ${newExpense.type === 'investment' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}>
                  <TrendingUp className="w-4 h-4" /> নিজস্ব খরচ
              </button>
          </div>
          <form onSubmit={handleSaveExpense} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">টাকা কার থেকে খরচ? ({newExpense.type === 'investment' ? 'বিনিয়োগকারী' : 'ঋণদাতা'})</label>
                      <input list="people-list" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" value={newExpense.source} onChange={e => setNewExpense({...newExpense, source: e.target.value})} required placeholder="নাম লিখুন" />
                      <datalist id="people-list">{summary.personLedger.map(p => <option key={p.person} value={p.person} />)}</datalist>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">তারিখ</label>
                      <input type="date" required className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" value={newExpense.date} onChange={e => setNewExpense({...newExpense, date: e.target.value})}/>
                  </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">টাকার পরিমাণ</label>
                       <input type="number" required placeholder="0.00" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: e.target.value})}/>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">খরচের খাত (Category)</label>
                      <input list="category-options" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="সিলেক্ট করুন" value={newExpense.category} onChange={e => setNewExpense({...newExpense, category: e.target.value})} required />
                      <datalist id="category-options">{categories.map((cat, idx) => <option key={idx} value={cat} />)}</datalist>
                  </div>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">বিবরণ</label>
                  <input type="text" required placeholder="খরচের বিস্তারিত..." className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" value={newExpense.details} onChange={e => setNewExpense({...newExpense, details: e.target.value})}/>
              </div>
              <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => {setView('list'); resetForm();}} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-lg transition-colors">বাতিল</button>
                  <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg transition-colors flex justify-center items-center gap-2"><Save className="w-5 h-5" /> সংরক্ষণ করুন</button>
              </div>
          </form>
        </>
      ) : (
        <>
          <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Banknote className="w-5 h-5 text-indigo-600" /> 
              {isEditingTransaction ? 'লেনদেন এডিট করুন' : 'ফান্ড / লেনদেন যুক্ত করুন'}
          </h2>
          <div className="mb-6 bg-slate-100 p-1 rounded-lg flex">
              <button type="button" onClick={() => setNewTransaction({...newTransaction, type: 'in'})} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-all flex items-center justify-center gap-2 ${newTransaction.type === 'in' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>
                  <ArrowDownLeft className="w-4 h-4" /> টাকা গ্রহণ (Received)
              </button>
              <button type="button" onClick={() => setNewTransaction({...newTransaction, type: 'out'})} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-all flex items-center justify-center gap-2 ${newTransaction.type === 'out' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>
                  <ArrowUpRight className="w-4 h-4" /> টাকা পরিশোধ (Repayment)
              </button>
          </div>
          <form onSubmit={handleSaveTransaction} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">নাম (কার সাথে লেনদেন?)</label>
                      <input list="people-list" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" value={newTransaction.source} onChange={e => setNewTransaction({...newTransaction, source: e.target.value})} required placeholder="নাম লিখুন বা সিলেক্ট করুন" />
                      <datalist id="people-list">{summary.personLedger.map(p => <option key={p.person} value={p.person} />)}</datalist>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">তারিখ</label>
                      <input type="date" required className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" value={newTransaction.date} onChange={e => setNewTransaction({...newTransaction, date: e.target.value})}/>
                  </div>
              </div>
              <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">টাকার পরিমাণ</label>
                   <input type="number" required placeholder="0.00" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" value={newTransaction.amount} onChange={e => setNewTransaction({...newTransaction, amount: e.target.value})}/>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">নোট / মন্তব্য</label>
                  <input type="text" placeholder="যেমন: প্রাথমিক মূলধন, আংশিক পরিশোধ..." className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" value={newTransaction.note} onChange={e => setNewTransaction({...newTransaction, note: e.target.value})}/>
              </div>
              <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => {setView('funds'); resetTransactionForm();}} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-lg transition-colors">বাতিল</button>
                  <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-colors flex justify-center items-center gap-2"><Save className="w-5 h-5" /> সেভ করুন</button>
              </div>
          </form>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20 md:pb-0 relative overflow-hidden">
      <div className="fixed bottom-0 w-full md:top-0 md:left-0 md:w-64 md:h-screen bg-white md:border-r border-slate-200 z-50 flex md:flex-col justify-around md:justify-start p-2 md:p-6 shadow-top md:shadow-none">
        <div className="hidden md:block mb-8 px-2">
            <h1 className="text-2xl font-extrabold text-emerald-600 flex items-center gap-2">Mazara <span className="text-slate-700">CHT</span></h1>
            <p className="text-xs text-slate-400 mt-1">হিসাব ব্যবস্থাপনা v5.6</p>
        </div>
        
        <button onClick={() => {setView('dashboard'); resetForm();}} className={`flex flex-col md:flex-row items-center md:gap-3 p-2 md:px-4 md:py-3 rounded-lg transition-all ${view === 'dashboard' ? 'bg-emerald-50 text-emerald-600 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}><PieChart className="w-6 h-6 md:w-5 md:h-5" /><span className="text-xs md:text-sm mt-1 md:mt-0">ড্যাশবোর্ড</span></button>
        <button onClick={() => {setView('funds'); resetForm();}} className={`flex flex-col md:flex-row items-center md:gap-3 p-2 md:px-4 md:py-3 rounded-lg transition-all ${view === 'funds' || view === 'add_fund' ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}><Banknote className="w-6 h-6 md:w-5 md:h-5" /><span className="text-xs md:text-sm mt-1 md:mt-0">তহবিল ও ঋণ</span></button>
        <button onClick={() => {setView('list'); resetForm();}} className={`flex flex-col md:flex-row items-center md:gap-3 p-2 md:px-4 md:py-3 rounded-lg transition-all ${view === 'list' ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}><ListFilter className="w-6 h-6 md:w-5 md:h-5" /><span className="text-xs md:text-sm mt-1 md:mt-0">খরচের তালিকা</span></button>
        
        <div className="hidden md:block border-t border-slate-100 my-4 pt-4"></div>
        
        <div className="flex flex-col gap-2 px-2 md:px-0">
            <button onClick={handleExport} className="flex flex-col md:flex-row items-center md:gap-3 p-2 md:px-4 md:py-2 rounded-lg transition-all text-slate-500 hover:bg-slate-50 text-xs md:text-sm">
                <Download className="w-5 h-5" /> <span>ব্যাকআপ (Download)</span>
            </button>
            <label className="flex flex-col md:flex-row items-center md:gap-3 p-2 md:px-4 md:py-2 rounded-lg transition-all text-slate-500 hover:bg-slate-50 text-xs md:text-sm cursor-pointer">
                <UploadCloud className="w-5 h-5" /> <span>রিস্টোর (Restore)</span>
                <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
            {restoreStatus && (
                <div className={`text-xs px-4 py-1 rounded text-center animate-pulse ${restoreStatus.includes('❌') ? 'text-rose-600 bg-rose-50' : 'text-emerald-600 bg-emerald-50'}`}>
                    {restoreStatus}
                </div>
            )}
        </div>

        <button onClick={() => {setView('trash'); resetForm();}} className={`flex flex-col md:flex-row items-center md:gap-3 p-2 md:px-4 md:py-3 rounded-lg transition-all ${view === 'trash' ? 'bg-rose-50 text-rose-600 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}><Trash2 className="w-6 h-6 md:w-5 md:h-5" /><span className="text-xs md:text-sm mt-1 md:mt-0">ট্র্যাশ / বিন</span></button>

        <button onClick={handleClearAllData} className="flex flex-col md:flex-row items-center md:gap-3 p-2 md:px-4 md:py-2 rounded-lg transition-all text-rose-500 hover:bg-rose-50 text-xs md:text-sm mt-2">
            <RefreshCw className="w-5 h-5" /> <span>রিসেট / সব মুছুন</span>
        </button>

        <button onClick={() => handleAddClick('loan')} className={`md:mt-auto flex flex-col md:flex-row items-center md:justify-center md:gap-2 p-2 md:px-4 md:py-3 rounded-lg transition-all bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-lg`}><Plus className="w-6 h-6 md:w-5 md:h-5" /><span className="text-xs md:text-sm mt-1 md:mt-0">খরচ এন্ট্রি</span></button>
      </div>

      <main className="md:ml-64 p-4 md:p-8 max-w-7xl mx-auto h-screen overflow-hidden">
        <div className="md:hidden mb-6 flex justify-between items-center">
             <h1 className="text-xl font-bold text-slate-800">Mazara CHT</h1>
             <div className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full font-bold">Total Exp: {summary.totalExpense.toLocaleString()}</div>
        </div>
        {renderContent()}
      </main>
    </div>
  );
}
