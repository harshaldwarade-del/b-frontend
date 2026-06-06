import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate, EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../utils/helpers';

function ExpenseModal({ expense, onSave, onClose }) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0], category: '', description: '',
    amount: 0, taxAmount: 0, totalAmount: 0, vendorName: '',
    paymentMethod: 'Cash', reference: '', notes: '', ...expense
  });
  const [saving, setSaving] = useState(false);
  const f = (k) => ({ value: form[k] || '', onChange: e => setForm(prev => ({ ...prev, [k]: e.target.value })) });
  const n = (k) => ({ value: form[k] ?? 0, onChange: e => { const v = +e.target.value; setForm(prev => ({ ...prev, [k]: v, totalAmount: k === 'amount' ? v + (prev.taxAmount || 0) : (prev.amount || 0) + (k === 'taxAmount' ? v : prev.taxAmount) })); } });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.totalAmount) setForm(prev => ({ ...prev, totalAmount: prev.amount }));
    setSaving(true);
    try {
      const payload = { ...form, totalAmount: form.totalAmount || form.amount };
      const res = form._id ? await api.put(`/expenses/${form._id}`, payload) : await api.post('/expenses', payload);
      onSave(res.data);
      toast.success(form._id ? 'Updated!' : 'Expense recorded!');
    } catch { toast.error('Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-md">
        <div className="modal-header"><span className="modal-title">{form._id ? 'Edit Expense' : 'Add Expense'}</span><button className="btn-icon" onClick={onClose}><X size={18} /></button></div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row cols-2">
              <div className="form-group"><label className="form-label">Date</label><input className="form-control" type="date" {...f('date')} /></div>
              <div className="form-group"><label className="form-label">Category *</label>
                <select className="form-control" {...f('category')} required>
                  <option value="">Select Category</option>
                  {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" rows={2} {...f('description')} /></div>
            <div className="form-group"><label className="form-label">Vendor / Paid To</label><input className="form-control" {...f('vendorName')} /></div>
            <div className="form-row cols-3">
              <div className="form-group"><label className="form-label">Amount (₹) *</label><input className="form-control" type="number" step="0.01" {...n('amount')} required /></div>
              <div className="form-group"><label className="form-label">Tax Amount (₹)</label><input className="form-control" type="number" step="0.01" {...n('taxAmount')} /></div>
              <div className="form-group"><label className="form-label">Total Amount (₹)</label><input className="form-control" type="number" step="0.01" value={form.totalAmount || form.amount} onChange={e => setForm(prev => ({ ...prev, totalAmount: +e.target.value }))} /></div>
            </div>
            <div className="form-row cols-2">
              <div className="form-group"><label className="form-label">Payment Method</label>
                <select className="form-control" {...f('paymentMethod')}>{PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}</select>
              </div>
              <div className="form-group"><label className="form-label">Reference No.</label><input className="form-control" {...f('reference')} /></div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Expense'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [category, setCategory] = useState('');

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    if (category) params.set('category', category);
    try {
      const res = await api.get(`/expenses?${params}`);
      setExpenses(res.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [from, to, category]);

  const total = expenses.reduce((s, e) => s + (e.totalAmount || 0), 0);

  const handleSave = (saved) => {
    if (modal === 'new') setExpenses(prev => [saved, ...prev]);
    else setExpenses(prev => prev.map(e => e._id === saved._id ? saved : e));
    setModal(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.delete(`/expenses/${id}`);
      setExpenses(prev => prev.filter(e => e._id !== id));
      toast.success('Deleted');
    } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Expenses</h1><p className="text-muted text-sm">Total: <strong>{formatCurrency(total)}</strong></p></div>
        <button className="btn btn-primary" onClick={() => setModal('new')}><Plus size={16} />Add Expense</button>
      </div>

      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select className="form-control" style={{ width: 160 }} value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <input className="form-control" type="date" value={from} onChange={e => setFrom(e.target.value)} style={{ width: 140 }} />
            <input className="form-control" type="date" value={to} onChange={e => setTo(e.target.value)} style={{ width: 140 }} />
            {(from || to || category) && <button className="btn btn-sm btn-secondary" onClick={() => { setFrom(''); setTo(''); setCategory(''); }}>Clear</button>}
          </div>
        </div>
        <div className="table-wrapper">
          {loading ? <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>
            : expenses.length === 0 ? <div className="empty-state"><h3>No expenses found</h3><p>Track your business expenses here</p></div>
            : (
              <table>
                <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Vendor</th><th>Method</th><th>Amount</th><th>Actions</th></tr></thead>
                <tbody>
                  {expenses.map(e => (
                    <tr key={e._id}>
                      <td>{formatDate(e.date)}</td>
                      <td><span className="badge badge-blue">{e.category}</span></td>
                      <td className="text-muted">{e.description || '-'}</td>
                      <td>{e.vendorName || e.vendor?.companyName || '-'}</td>
                      <td>{e.paymentMethod}</td>
                      <td className="font-mono fw-700">{formatCurrency(e.totalAmount)}</td>
                      <td>
                        <div className="flex gap-8">
                          <button className="btn-icon" onClick={() => setModal(e)}><Edit2 size={14} /></button>
                          <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(e._id)}><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
      </div>

      {modal && <ExpenseModal expense={modal === 'new' ? {} : modal} onSave={handleSave} onClose={() => setModal(null)} />}
    </div>
  );
}
