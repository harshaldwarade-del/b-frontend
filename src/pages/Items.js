import React, { useState } from 'react';
import EntityList from '../components/common/EntityList';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { GST_RATES, UNITS, formatCurrency } from '../utils/helpers';

function ItemForm({ initial, endpoint, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: '', description: '', type: 'product', hsnCode: '', sacCode: '',
    unit: 'Nos', saleRate: 0, purchaseRate: 0, taxRate: 18, taxType: 'GST',
    cessRate: 0, openingStock: 0, minStock: 0, ...initial
  });
  const [saving, setSaving] = useState(false);
  const f = (k) => ({ value: form[k] ?? '', onChange: e => setForm({ ...form, [k]: e.target.value }) });
  const n = (k) => ({ value: form[k] ?? 0, onChange: e => setForm({ ...form, [k]: +e.target.value }) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = form._id ? await api.put(`/${endpoint}/${form._id}`, form) : await api.post(`/${endpoint}`, form);
      onSave(res.data);
      toast.success(form._id ? 'Updated!' : 'Created!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="modal-body">
        <div className="form-row cols-2">
          <div className="form-group"><label className="form-label">Item Name *</label><input className="form-control" {...f('name')} required /></div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-control" {...f('type')}>
              <option value="product">Product / Goods</option>
              <option value="service">Service</option>
            </select>
          </div>
        </div>
        <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" rows={2} {...f('description')} /></div>
        <div className="form-row cols-3">
          <div className="form-group">
            <label className="form-label">{form.type === 'service' ? 'SAC Code' : 'HSN Code'}</label>
            <input className="form-control" {...f(form.type === 'service' ? 'sacCode' : 'hsnCode')} />
          </div>
          <div className="form-group">
            <label className="form-label">Unit</label>
            <select className="form-control" {...f('unit')}>{UNITS.map(u => <option key={u} value={u}>{u}</option>)}</select>
          </div>
          <div className="form-group">
            <label className="form-label">Tax Type</label>
            <select className="form-control" {...f('taxType')}>
              <option value="GST">GST (CGST+SGST)</option>
              <option value="IGST">IGST</option>
              <option value="VAT">VAT</option>
              <option value="None">No Tax</option>
            </select>
          </div>
        </div>
        <div className="form-row cols-3">
          <div className="form-group"><label className="form-label">Sale Rate (₹)</label><input className="form-control" type="number" step="0.01" {...n('saleRate')} required /></div>
          <div className="form-group"><label className="form-label">Purchase Rate (₹)</label><input className="form-control" type="number" step="0.01" {...n('purchaseRate')} /></div>
          <div className="form-group">
            <label className="form-label">Tax Rate (%)</label>
            <select className="form-control" value={form.taxRate} onChange={e => setForm({ ...form, taxRate: +e.target.value })}>
              {GST_RATES.map(r => <option key={r} value={r}>{r}%</option>)}
            </select>
          </div>
        </div>
        {form.type === 'product' && (
          <div className="form-row cols-3">
            <div className="form-group"><label className="form-label">Opening Stock</label><input className="form-control" type="number" {...n('openingStock')} /></div>
            <div className="form-group"><label className="form-label">Min Stock Alert</label><input className="form-control" type="number" {...n('minStock')} /></div>
            <div className="form-group"><label className="form-label">CESS Rate (%)</label><input className="form-control" type="number" step="0.01" {...n('cessRate')} /></div>
          </div>
        )}
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Item'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'type', label: 'Type', render: v => <span className={`badge ${v === 'service' ? 'badge-blue' : 'badge-green'}`}>{v}</span> },
  { key: 'hsnCode', label: 'HSN/SAC', render: (v, row) => v || row.sacCode || '-' },
  { key: 'unit', label: 'Unit' },
  { key: 'saleRate', label: 'Sale Rate', render: v => formatCurrency(v) },
  { key: 'taxRate', label: 'Tax', render: v => `${v}%` },
  { key: 'currentStock', label: 'Stock', render: (v, row) => row.type === 'product' ? `${v} ${row.unit}` : '-' },
];

export default function Items() {
  return (
    <EntityList title="Items" endpoint="items" columns={columns} FormComponent={ItemForm} emptyMessage="Add products and services to use in invoices" />
  );
}
