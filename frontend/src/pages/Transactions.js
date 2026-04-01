import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { getTransactions, createTransaction, updateTransaction, deleteTransaction } from '../services/transactionService';

const CATEGORIES = ['Food', 'Transport', 'Housing', 'Entertainment', 'Healthcare', 'Education', 'Shopping', 'Investment', 'Salary', 'Freelance', 'Other'];

const Modal = ({ open, onClose, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#111116] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        {children}
      </div>
    </div>
  );
};

const TransactionForm = ({ initial, onSubmit, onClose, loading }) => {
  const [form, setForm] = useState(initial || { title: '', amount: '', category: 'Food', type: 'expense', notes: '' });
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = (e) => { e.preventDefault(); onSubmit(form); };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-white font-semibold text-lg mb-2">{initial ? 'Edit Transaction' : 'New Transaction'}</h2>
      <div>
        <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1.5">Title</label>
        <input name="title" value={form.title} onChange={handleChange} required placeholder="e.g. Grocery run"
          className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-all" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1.5">Amount (₹)</label>
          <input name="amount" type="number" min="0" step="0.01" value={form.amount} onChange={handleChange} required placeholder="0.00"
            className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-all" />
        </div>
        <div>
          <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1.5">Type</label>
          <select name="type" value={form.type} onChange={handleChange}
            className="w-full bg-[#111116] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500/50 transition-all">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
      </div>
      <div>
        <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1.5">Category</label>
        <select name="category" value={form.category} onChange={handleChange}
          className="w-full bg-[#111116] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500/50 transition-all">
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1.5">Notes (optional)</label>
        <input name="notes" value={form.notes} onChange={handleChange} placeholder="Any notes..."
          className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-all" />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose}
          className="flex-1 py-2.5 text-sm text-zinc-400 border border-white/10 rounded-xl hover:border-white/20 transition-all">Cancel</button>
        <button type="submit" disabled={loading}
          className="flex-1 py-2.5 text-sm text-white bg-violet-600 hover:bg-violet-500 rounded-xl transition-all shadow-lg shadow-violet-500/20 disabled:opacity-50">
          {loading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (form) => {
    setFormLoading(true);
    try {
      await createTransaction({ ...form, amount: parseFloat(form.amount) });
      setModalOpen(false);
      load();
    } catch (err) { console.error(err); }
    finally { setFormLoading(false); }
  };

  const handleUpdate = async (form) => {
    setFormLoading(true);
    try {
      await updateTransaction(editing.id, { ...form, amount: parseFloat(form.amount) });
      setEditing(null);
      load();
    } catch (err) { console.error(err); }
    finally { setFormLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteTransaction(id);
      load();
    } catch (err) { console.error(err); }
  };

  const filtered = transactions
    .filter(t => filter === 'all' || t.type === filter)
    .filter(t => t.title?.toLowerCase().includes(search.toLowerCase()) || t.category?.toLowerCase().includes(search.toLowerCase()));

  const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Transactions</h1>
            <p className="text-zinc-500 text-sm mt-0.5">{transactions.length} total records</p>
          </div>
          <button onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-violet-500/20">
            <span className="text-lg leading-none">+</span> Add Transaction
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transactions..."
            className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-all" />
          <div className="flex bg-white/[0.03] border border-white/[0.08] rounded-xl p-1">
            {['all', 'income', 'expense'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${filter === f ? 'bg-violet-600 text-white' : 'text-zinc-400 hover:text-white'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <p className="text-4xl">💳</p>
              <p className="text-zinc-500 text-sm">No transactions found</p>
              <button onClick={() => setModalOpen(true)} className="text-violet-400 text-sm hover:text-violet-300 transition-colors">Add your first one →</button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {filtered.map((t, i) => (
                <div key={t.id} className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm ${t.type === 'income' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                      {t.type === 'income' ? '↑' : '↓'}
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{t.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-zinc-600 text-xs">{t.category}</span>
                        <span className="text-zinc-700 text-xs">·</span>
                        <span className="text-zinc-600 text-xs">{new Date(t.date).toLocaleDateString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                    </span>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setEditing(t)}
                        className="text-xs text-zinc-500 hover:text-violet-400 px-2 py-1 rounded-lg hover:bg-violet-500/10 transition-all">Edit</button>
                      <button onClick={() => handleDelete(t.id)}
                        className="text-xs text-zinc-500 hover:text-red-400 px-2 py-1 rounded-lg hover:bg-red-500/10 transition-all">Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <TransactionForm onSubmit={handleCreate} onClose={() => setModalOpen(false)} loading={formLoading} />
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)}>
        <TransactionForm initial={editing} onSubmit={handleUpdate} onClose={() => setEditing(null)} loading={formLoading} />
      </Modal>
    </div>
  );
};

export default Transactions;