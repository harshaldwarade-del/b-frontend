import React, { useState } from 'react';
import EntityList from '../components/common/EntityList';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { INDIAN_STATES } from '../utils/helpers';

function ClientForm({ initial, endpoint, onSave, onCancel }) {
  const [form, setForm] = useState({
    companyName: '', contactPerson: '', email: '', phone: '',
    gstin: '', pan: '', address: '', city: '', state: '', pincode: '',
    openingBalance: 0, notes: '', ...initial
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = form._id
        ? await api.put(`/${endpoint}/${form._id}`, form)
        : await api.post(`/${endpoint}`, form);
      onSave(res.data);
      toast.success(form._id ? 'Updated!' : 'Created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setSaving(false); }
  };

  const f = (k) => ({ value: form[k] || '', onChange: e => setForm({ ...form, [k]: e.target.value }) });

  return (
    <form onSubmit={handleSubmit}>
      <div className="modal-body">
        <div className="form-row cols-2">
          <div className="form-group">
            <label className="form-label">Company Name *</label>
            <input className="form-control" {...f('companyName')} required />
          </div>
          <div className="form-group">
            <label className="form-label">Contact Person</label>
            <input className="form-control" {...f('contactPerson')} />
          </div>
        </div>
        <div className="form-row cols-2">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-control" type="email" {...f('email')} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-control" {...f('phone')} />
          </div>
        </div>
        <div className="form-row cols-2">
          <div className="form-group">
            <label className="form-label">GSTIN</label>
            <input className="form-control" {...f('gstin')} placeholder="22AAAAA0000A1Z5" />
          </div>
          <div className="form-group">
            <label className="form-label">PAN</label>
            <input className="form-control" {...f('pan')} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Address</label>
          <textarea className="form-control" rows={2} {...f('address')} />
        </div>
        <div className="form-row cols-3">
          <div className="form-group">
            <label className="form-label">City</label>
            <input className="form-control" {...f('city')} />
          </div>
          <div className="form-group">
            <label className="form-label">State</label>
            <select className="form-control" {...f('state')}>
              <option value="">Select State</option>
              {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Pincode</label>
            <input className="form-control" {...f('pincode')} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Opening Balance (₹)</label>
          <input className="form-control" type="number" value={form.openingBalance} onChange={e => setForm({ ...form, openingBalance: +e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Notes</label>
          <textarea className="form-control" rows={2} {...f('notes')} />
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Client'}</button>
      </div>
    </form>
  );
}

const columns = [
  { key: 'companyName', label: 'Company Name' },
  { key: 'contactPerson', label: 'Contact Person' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'gstin', label: 'GSTIN' },
  { key: 'city', label: 'City' },
  { key: 'state', label: 'State' },
];

export default function Clients() {
  return (
    <EntityList
      title="Clients"
      endpoint="clients"
      columns={columns}
      FormComponent={ClientForm}
      emptyMessage="Add your first client to start creating invoices"
    />
  );
}
