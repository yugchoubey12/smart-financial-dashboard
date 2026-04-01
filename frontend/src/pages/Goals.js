import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { getGoals, createGoal, updateGoal, deleteGoal } from '../services/goalService';

const Modal = ({ open, onClose, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#111116] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">{children}</div>
    </div>
  );
};

const GoalForm = ({ initial, onSubmit, onClose, loading }) => {
  const [form, setForm] = useState(initial || { title: '', target_amount: '', current_amount: '', deadline: '' });
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = (e) => { e.preventDefault(); onSubmit(form); };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-white font-semibold text-lg mb-2">{initial ? 'Edit Goal' : 'New Goal'}</h2>
      <div>
        <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1.5">Goal Title</label>
        <input name="title" value={form.title} onChange={handleChange} required placeholder="e.g. Emergency Fund"
          className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-all" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1.5">Target (₹)</label>
          <input name="target_amount" type="number" min="0" value={form.target_amount} onChange={handleChange} required placeholder="100000"
            className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-all" />
        </div>
        <div>
          <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1.5">Saved so far (₹)</label>
          <input name="current_amount" type="number" min="0" value={form.current_amount} onChange={handleChange} placeholder="0"
            className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-violet-500/50 transition-all" />
        </div>
      </div>
      <div>
        <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1.5">Deadline (optional)</label>
        <input name="deadline" type="date" value={form.deadline} onChange={handleChange}
          className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500/50 transition-all" />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose}
          className="flex-1 py-2.5 text-sm text-zinc-400 border border-white/10 rounded-xl hover:border-white/20 transition-all">Cancel</button>
        <button type="submit" disabled={loading}
          className="flex-1 py-2.5 text-sm text-white bg-violet-600 hover:bg-violet-500 rounded-xl transition-all shadow-lg shadow-violet-500/20 disabled:opacity-50">
          {loading ? 'Saving...' : 'Save Goal'}
        </button>
      </div>
    </form>
  );
};

const GoalCard = ({ goal, onEdit, onDelete, onUpdateAmount }) => {
  const pct = Math.min((goal.current_amount / goal.target_amount) * 100, 100);
  const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  const daysLeft = goal.deadline ? Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 hover:border-violet-500/20 transition-all duration-300 group">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-white font-semibold">{goal.title}</h3>
          {daysLeft !== null && (
            <p className={`text-xs mt-0.5 ${daysLeft < 30 ? 'text-red-400' : 'text-zinc-500'}`}>
              {daysLeft > 0 ? `${daysLeft} days left` : 'Deadline passed'}
            </p>
          )}
        </div>
        <span className={`text-xs px-2 py-1 rounded-lg font-medium ${
          goal.status === 'completed' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-violet-500/15 text-violet-400'
        }`}>
          {goal.status}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-zinc-500">{fmt(goal.current_amount)} saved</span>
          <span className="text-zinc-400 font-medium">{pct.toFixed(0)}%</span>
        </div>
        <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-zinc-600 text-xs mt-1.5">of {fmt(goal.target_amount)} target</p>
      </div>

      {/* Actions */}
      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity pt-2 border-t border-white/[0.04]">
        <button onClick={() => onUpdateAmount(goal)}
          className="flex-1 py-1.5 text-xs text-zinc-400 hover:text-violet-400 hover:bg-violet-500/10 rounded-lg transition-all">
          Update amount
        </button>
        <button onClick={() => onEdit(goal)}
          className="flex-1 py-1.5 text-xs text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-all">
          Edit
        </button>
        <button onClick={() => onDelete(goal.id)}
          className="flex-1 py-1.5 text-xs text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
          Delete
        </button>
      </div>
    </div>
  );
};

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [updatingGoal, setUpdatingGoal] = useState(null);
  const [newAmount, setNewAmount] = useState('');

  const load = async () => {
    try {
      const data = await getGoals();
      setGoals(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (form) => {
    setFormLoading(true);
    try {
      await createGoal({ ...form, target_amount: parseFloat(form.target_amount), current_amount: parseFloat(form.current_amount || 0) });
      setModalOpen(false);
      load();
    } catch (err) { console.error(err); }
    finally { setFormLoading(false); }
  };

  const handleUpdate = async (form) => {
    setFormLoading(true);
    try {
      await updateGoal(editing.id, { ...form, target_amount: parseFloat(form.target_amount), current_amount: parseFloat(form.current_amount || 0) });
      setEditing(null);
      load();
    } catch (err) { console.error(err); }
    finally { setFormLoading(false); }
  };

  const handleAmountUpdate = async () => {
    try {
      await updateGoal(updatingGoal.id, { current_amount: parseFloat(newAmount) });
      setUpdatingGoal(null);
      setNewAmount('');
      load();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    try { await deleteGoal(id); load(); } catch (err) { console.error(err); }
  };

  const active = goals.filter(g => g.status === 'active');
  const completed = goals.filter(g => g.status === 'completed');

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Financial Goals</h1>
            <p className="text-zinc-500 text-sm mt-0.5">{active.length} active · {completed.length} completed</p>
          </div>
          <button onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-violet-500/20">
            <span className="text-lg leading-none">+</span> New Goal
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : goals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <p className="text-5xl">🎯</p>
            <p className="text-zinc-500 text-sm">No goals yet — set your first financial goal</p>
            <button onClick={() => setModalOpen(true)} className="text-violet-400 text-sm hover:text-violet-300 transition-colors">Create a goal →</button>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <div className="mb-8">
                <p className="text-zinc-500 text-xs uppercase tracking-widest mb-4">Active</p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {active.map(g => <GoalCard key={g.id} goal={g} onEdit={setEditing} onDelete={handleDelete} onUpdateAmount={(g) => { setUpdatingGoal(g); setNewAmount(g.current_amount); }} />)}
                </div>
              </div>
            )}
            {completed.length > 0 && (
              <div>
                <p className="text-zinc-500 text-xs uppercase tracking-widest mb-4">Completed</p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 opacity-60">
                  {completed.map(g => <GoalCard key={g.id} goal={g} onEdit={setEditing} onDelete={handleDelete} onUpdateAmount={(g) => { setUpdatingGoal(g); setNewAmount(g.current_amount); }} />)}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <GoalForm onSubmit={handleCreate} onClose={() => setModalOpen(false)} loading={formLoading} />
      </Modal>
      <Modal open={!!editing} onClose={() => setEditing(null)}>
        <GoalForm initial={editing} onSubmit={handleUpdate} onClose={() => setEditing(null)} loading={formLoading} />
      </Modal>
      <Modal open={!!updatingGoal} onClose={() => setUpdatingGoal(null)}>
        <div className="space-y-4">
          <h2 className="text-white font-semibold text-lg">Update Progress</h2>
          <p className="text-zinc-400 text-sm">{updatingGoal?.title}</p>
          <div>
            <label className="text-xs text-zinc-400 uppercase tracking-wider block mb-1.5">Current amount saved (₹)</label>
            <input type="number" value={newAmount} onChange={e => setNewAmount(e.target.value)}
              className="w-full bg-white/[0.05] border border-white/[0.08] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500/50 transition-all" />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setUpdatingGoal(null)}
              className="flex-1 py-2.5 text-sm text-zinc-400 border border-white/10 rounded-xl hover:border-white/20 transition-all">Cancel</button>
            <button onClick={handleAmountUpdate}
              className="flex-1 py-2.5 text-sm text-white bg-violet-600 hover:bg-violet-500 rounded-xl transition-all">Update</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Goals;