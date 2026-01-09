import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, Trash2, PieChart, TrendingUp, CreditCard, Save, X, DollarSign, 
  ListFilter, ArrowDownLeft, ArrowUpRight, Banknote, Edit,
  Download, UploadCloud, RefreshCw, Menu, Search, Paperclip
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
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  
  const [newExpense, setNewExpense] = useState({
    date: new Date().toISOString().split('T')[0],
    details: '',
    amount: '',
    category: '',
    source: '',
    spentBy: '',
    document: ''
  });

  const [isEditingTransaction, setIsEditingTransaction] = useState(false);
  const [editTransactionId, setEditTransactionId] = useState<number | null>(null);

  const [newTransaction, setNewTransaction] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'in' as 'in' | 'out',
    source: '',
    amount: '',
    note: '',
    document: ''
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
      const type = investmentTx ? 'investment' : 'loan';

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
      details: '', amount: '', category: '', source: '', spentBy: '', document: ''
    });
    setIsEditing(false);
    setEditId(null);
  };

  const resetTransactionForm = () => {
    setNewTransaction({
      date: new Date().toISOString().split('T')[0],
      type: 'in', source: '', amount: '', note: '', document: ''
    });
    setIsEditingTransaction(false);
    setEditTransactionId(null);
  }
  
  const handleNavClick = (targetView: ViewType) => {
    setView(targetView);
    resetForm();
    setIsDrawerOpen(false);
  }

  const handleEdit = (item: Expense) => {
    setNewExpense({ ...item, amount: String(item.amount), document: item.document || '' });
    setEditId(item.id);
    setIsEditing(true);
    setView('add');
    setIsDrawerOpen(false);
  };

  const handleAddClick = () => {
    resetForm();
    setIsEditing(false);
    setView('add');
    setIsDrawerOpen(false);
  }

  const handleSaveExpense = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newExpense.details || !newExpense.amount || !newExpense.source || !newExpense.category || !newExpense.spentBy) {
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
    setNewTransaction({ ...item, amount: String(item.amount), document: item.document || '' });
    setEditTransactionId(item.id);
    setIsEditingTransaction(true);
    setView('add_fund');
    setIsDrawerOpen(false);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, formType: 'expense' | 'transaction') => {
    const file = e.target.files?.[0];
    const fileInput = e.target;
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        alert("ফাইলের আকার 2MB এর বেশি হতে পারবে না।");
        fileInput.value = ''; // Clear the file input
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (formType === 'expense') {
          setNewExpense(prev => ({ ...prev, document: base64String }));
        } else {
          setNewTransaction(prev => ({ ...prev, document: base64String }));
        }
      };
      reader.readAsDataURL(file);
    } else {
      if (formType === 'expense') {
        setNewExpense(prev => ({ ...prev, document: '' }));
      } else {
        setNewTransaction(prev => ({ ...prev, document: '' }));
      }
    }
  };

  const renderContent = () => {
    switch(view) {
      case 'dashboard':
        return <DashboardView summary={summary} currentCash={currentCash} />;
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
        return <DashboardView summary={summary} currentCash={currentCash} />;
    }
  };
  
  const renderFormView = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 animate-fade-in h-full flex flex-col overflow-hidden">
      <div className="p-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-700">{view === 'add' ? (isEditing ? 'খরচ এডিট করুন' : 'নতুন খরচ যুক্ত করুন') : (isEditingTransaction ? 'লেনদেন এডিট করুন' : 'নতুন লেনদেন')}</h3>
          <p className="text-xs text-slate-500">{view === 'add' ? 'আপনার ব্যবসার নতুন খরচ যোগ করুন' : 'টাকা গ্রহণ বা পরিশোধ যোগ করুন'}</p>
      </div>
      {view === 'add' ? (
        <form onSubmit={handleSaveExpense} className="flex flex-col flex-grow min-h-0">
          <div className="flex-grow overflow-y-auto p-6 md:p-8 space-y-5 bg-slate-50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">টাকা কোন উৎস থেকে খরচ হচ্ছে?</label>
                      <input list="people-list" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-slate-800 placeholder-slate-400" value={newExpense.source} onChange={e => setNewExpense({...newExpense, source: e.target.value})} required placeholder="নাম লিখুন" />
                      <datalist id="people-list">{summary.personLedger.map(p => <option key={p.person} value={p.person} />)}</datalist>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">খরচ কে করছে?</label>
                      <input type="text" required placeholder="খরচকারীর নাম" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-slate-800 placeholder-slate-400" value={newExpense.spentBy} onChange={e => setNewExpense({...newExpense, spentBy: e.target.value})}/>
                  </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                   <div>
                       <label className="block text-sm font-medium text-slate-700 mb-1">টাকার পরিমাণ</label>
                       <input type="number" required placeholder="0.00" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-slate-800 placeholder-slate-400" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: e.target.value})}/>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">তারিখ</label>
                      <input type="date" required className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-slate-800" value={newExpense.date} onChange={e => setNewExpense({...newExpense, date: e.target.value})}/>
                  </div>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">খরচের খাত (Category)</label>
                  <input list="category-options" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-slate-800 placeholder-slate-400" placeholder="সিলেক্ট করুন" value={newExpense.category} onChange={e => setNewExpense({...newExpense, category: e.target.value})} required />
                  <datalist id="category-options">{categories.map((cat, idx) => <option key={idx} value={cat} />)}</datalist>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">বিবরণ</label>
                  <input type="text" required placeholder="খরচের বিস্তারিত..." className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-slate-800 placeholder-slate-400" value={newExpense.details} onChange={e => setNewExpense({...newExpense, details: e.target.value})}/>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">ডকুমেন্ট / স্লিপ</label>
                  <input type="file" id="expense-doc" onChange={(e) => handleFileChange(e, 'expense')} className="hidden" accept="image/*,application/pdf" />
                  <label htmlFor="expense-doc" className="w-full p-3 border border-dashed border-slate-300 rounded-lg cursor-pointer flex items-center justify-center text-slate-500 hover:bg-slate-100">
                      <UploadCloud className="w-5 h-5 mr-2" />
                      <span>{newExpense.document ? 'ফাইল সিলেক্ট করা হয়েছে' : 'ফাইল আপলোড করুন (Max 2MB)'}</span>
                  </label>
                  {newExpense.document && (
                      <div className="mt-2 text-xs flex items-center justify-between">
                          <a href={newExpense.document} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline flex items-center gap-1"><Paperclip className="w-3 h-3" /> ভিউ ডকুমেন্ট</a>
                          <button type="button" onClick={() => setNewExpense(prev => ({...prev, document: ''}))} className="text-rose-500 hover:underline">মুছে ফেলুন</button>
                      </div>
                  )}
              </div>
          </div>
          <div className="p-6 bg-white border-t border-slate-200 flex gap-3">
              <button type="button" onClick={() => {setView('list'); resetForm();}} className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 rounded-lg transition-colors">বাতিল</button>
              <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg transition-colors flex justify-center items-center gap-2"><Save className="w-5 h-5" /> সংরক্ষণ করুন</button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSaveTransaction} className="flex flex-col flex-grow min-h-0">
            <div className="flex-grow overflow-y-auto p-6 md:p-8 space-y-5 bg-slate-50">
              <div className="mb-6 bg-white p-1 rounded-lg flex border border-slate-200">
                  <button type="button" onClick={() => setNewTransaction({...newTransaction, type: 'in'})} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-all flex items-center justify-center gap-2 ${newTransaction.type === 'in' ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-slate-500'}`}>
                      <ArrowDownLeft className="w-4 h-4" /> টাকা গ্রহণ (Received)
                  </button>
                  <button type="button" onClick={() => setNewTransaction({...newTransaction, type: 'out'})} className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-all flex items-center justify-center gap-2 ${newTransaction.type === 'out' ? 'bg-rose-50 text-rose-600 shadow-sm' : 'text-slate-500'}`}>
                      <ArrowUpRight className="w-4 h-4" /> টাকা পরিশোধ (Repayment)
                  </button>
              </div>
          
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">নাম (কার সাথে লেনদেন?)</label>
                      <input list="people-list" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-slate-800 placeholder-slate-400" value={newTransaction.source} onChange={e => setNewTransaction({...newTransaction, source: e.target.value})} required placeholder="নাম লিখুন বা সিলেক্ট করুন" />
                      <datalist id="people-list">{summary.personLedger.map(p => <option key={p.person} value={p.person} />)}</datalist>
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">তারিখ</label>
                      <input type="date" required className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-slate-800" value={newTransaction.date} onChange={e => setNewTransaction({...newTransaction, date: e.target.value})}/>
                  </div>
              </div>
              <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">টাকার পরিমাণ</label>
                   <input type="number" required placeholder="0.00" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-slate-800 placeholder-slate-400" value={newTransaction.amount} onChange={e => setNewTransaction({...newTransaction, amount: e.target.value})}/>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">নোট / মন্তব্য</label>
                  <input type="text" placeholder="যেমন: প্রাথমিক মূলধন, আংশিক পরিশোধ..." className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-slate-800 placeholder-slate-400" value={newTransaction.note} onChange={e => setNewTransaction({...newTransaction, note: e.target.value})}/>
              </div>
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">ডকুমেন্ট / স্লিপ</label>
                  <input type="file" id="transaction-doc" onChange={(e) => handleFileChange(e, 'transaction')} className="hidden" accept="image/*,application/pdf" />
                  <label htmlFor="transaction-doc" className="w-full p-3 border border-dashed border-slate-300 rounded-lg cursor-pointer flex items-center justify-center text-slate-500 hover:bg-slate-100">
                      <UploadCloud className="w-5 h-5 mr-2" />
                      <span>{newTransaction.document ? 'ফাইল সিলেক্ট করা হয়েছে' : 'ফাইল আপলোড করুন (Max 2MB)'}</span>
                  </label>
                  {newTransaction.document && (
                      <div className="mt-2 text-xs flex items-center justify-between">
                         <a href={newTransaction.document} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline flex items-center gap-1"><Paperclip className="w-3 h-3" /> ভিউ ডকুমেন্ট</a>
                         <button type="button" onClick={() => setNewTransaction(prev => ({...prev, document: ''}))} className="text-rose-500 hover:underline">মুছে ফেলুন</button>
                      </div>
                  )}
              </div>
            </div>
            <div className="p-6 bg-white border-t border-slate-200 flex gap-3">
              <button type="button" onClick={() => {setView('funds'); resetTransactionForm();}} className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 rounded-lg transition-colors">বাতিল</button>
              <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-colors flex justify-center items-center gap-2"><Save className="w-5 h-5" /> সেভ করুন</button>
            </div>
          </form>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans relative">
      {isDrawerOpen && <div className="md:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setIsDrawerOpen(false)}></div>}
      
      <div className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-200 z-50 flex flex-col p-6 shadow-lg md:shadow-none ${isDrawerOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:w-64`}>
        <div className="mb-8 px-2">
            <h1 className="text-2xl font-extrabold text-emerald-600 flex items-center gap-2">Mazara <span className="text-slate-700">CHT</span></h1>
            <p className="text-xs text-slate-400 mt-1">হিসাব ব্যবস্থাপনা v5.6</p>
        </div>
        
        <button onClick={() => handleNavClick('dashboard')} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${view === 'dashboard' ? 'bg-emerald-50 text-emerald-600 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}><PieChart className="w-5 h-5" /><span className="text-sm">ড্যাশবোর্ড</span></button>
        <button onClick={() => handleNavClick('funds')} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${view === 'funds' || view === 'add_fund' ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}><Banknote className="w-5 h-5" /><span className="text-sm">তহবিল</span></button>
        <button onClick={() => handleNavClick('list')} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${view === 'list' || view === 'add' ? 'bg-blue-50 text-blue-600 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}><ListFilter className="w-5 h-5" /><span className="text-sm">সকল খরচ</span></button>
        
        <div className="border-t border-slate-100 my-4 pt-4"></div>
        
        <div className="flex flex-col gap-2 px-0">
            <button onClick={handleExport} className="flex items-center gap-3 px-4 py-2 rounded-lg transition-all text-slate-500 hover:bg-slate-50 text-sm">
                <Download className="w-5 h-5" /> <span>ব্যাকআপ (Download)</span>
            </button>
            <label className="flex items-center gap-3 px-4 py-2 rounded-lg transition-all text-slate-500 hover:bg-slate-50 text-sm cursor-pointer">
                <UploadCloud className="w-5 h-5" /> <span>রিস্টোর (Restore)</span>
                <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
            {restoreStatus && (
                <div className={`text-xs px-4 py-1 rounded text-center animate-pulse ${restoreStatus.includes('❌') ? 'text-rose-600 bg-rose-50' : 'text-emerald-600 bg-emerald-50'}`}>
                    {restoreStatus}
                </div>
            )}
        </div>

        <button onClick={() => handleNavClick('trash')} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all mt-2 ${view === 'trash' ? 'bg-rose-50 text-rose-600 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}><Trash2 className="w-5 h-5" /><span className="text-sm">ট্র্যাশ</span></button>

        <button onClick={handleClearAllData} className="flex items-center gap-3 px-4 py-2 rounded-lg transition-all text-rose-500 hover:bg-rose-50 text-sm mt-2">
            <RefreshCw className="w-5 h-5" /> <span>রিসেট / সব মুছুন</span>
        </button>

        <button onClick={handleAddClick} className={`mt-auto flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-all bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-lg`}><Plus className="w-5 h-5" /><span className="text-sm">নতুন খরচ</span></button>
      </div>

      <header className="md:hidden fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-sm shadow-sm p-4 z-30 flex justify-between items-center">
        <button onClick={() => setIsDrawerOpen(true)} className="p-2 -ml-2 text-slate-600">
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold text-slate-800">Mazara CHT</h1>
        <div className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full font-bold">
          Exp: {summary.totalExpense.toLocaleString()}
        </div>
      </header>
      
      <main className="md:ml-64 p-4 md:p-8 max-w-7xl mx-auto pt-24 md:pt-8">
        {renderContent()}
      </main>

    </div>
  );
}
