import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { FileText, Users, Package, TrendingUp, TrendingDown, AlertTriangle, ArrowRight, Plus } from 'lucide-react';
import api from '../utils/api';
import { formatCurrency, formatDate, getStatusBadge } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then(res => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 60 }}><div className="spinner" style={{ margin: '0 auto' }}></div></div>;

  const { stats = {}, recentInvoices = [], overdueInvoices = [], salesByMonth = [], lowStockItems = [] } = data || {};

  const chartData = MONTHS.map((m, i) => {
    const found = salesByMonth.find(s => s._id?.month === i + 1);
    return { month: m, sales: found?.sales || 0 };
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="text-muted text-sm">Welcome back, {user?.businessName || user?.name}</p>
        </div>
        <Link to="/invoices/new" className="btn btn-primary"><Plus size={16} />New Invoice</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--primary-light)' }}><TrendingUp size={20} color="var(--primary)" /></div>
          <div className="stat-label">Monthly Revenue</div>
          <div className="stat-value" style={{ color: 'var(--primary)', fontSize: 22 }}>{formatCurrency(stats.monthlyRevenue)}</div>
          <div className="stat-sub">{stats.monthlyInvoiceCount} invoices this month</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--accent-light)' }}><FileText size={20} color="var(--accent)" /></div>
          <div className="stat-label">Total Invoices</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>{stats.totalInvoices || 0}</div>
          <div className="stat-sub">All time</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--info-light)' }}><Users size={20} color="var(--info)" /></div>
          <div className="stat-label">Clients</div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>{stats.totalClients || 0}</div>
          <div className="stat-sub"><Link to="/clients" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: 12 }}>View all →</Link></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--warning-light)' }}><Package size={20} color="var(--warning)" /></div>
          <div className="stat-label">Items</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{stats.totalItems || 0}</div>
          <div className="stat-sub"><Link to="/items" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: 12 }}>Manage →</Link></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--danger-light)' }}><AlertTriangle size={20} color="var(--danger)" /></div>
          <div className="stat-label">Overdue</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{stats.overdueCount || 0}</div>
          <div className="stat-sub">Pending collection</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.1)' }}><TrendingDown size={20} color="var(--text2)" /></div>
          <div className="stat-label">Monthly Expenses</div>
          <div className="stat-value" style={{ color: 'var(--text2)', fontSize: 20 }}>{formatCurrency(stats.monthlyExpenses)}</div>
          <div className="stat-sub"><Link to="/expenses" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: 12 }}>View →</Link></div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Sales This Year</span></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8 }} labelStyle={{ color: 'var(--text)' }} formatter={v => [formatCurrency(v), 'Sales']} />
                <Bar dataKey="sales" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Invoices</span>
            <Link to="/invoices" className="btn btn-sm btn-secondary">View all <ArrowRight size={12} /></Link>
          </div>
          <div style={{ overflow: 'hidden' }}>
            {recentInvoices.length === 0 ? (
              <div className="empty-state" style={{ padding: 40 }}><p>No invoices yet</p></div>
            ) : recentInvoices.map(inv => (
              <Link key={inv._id} to={`/invoices/${inv._id}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid var(--border)', textDecoration: 'none', color: 'inherit' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{inv.number}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>{inv.client?.companyName || inv.clientName}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--mono)' }}>{formatCurrency(inv.totalAmount)}</div>
                  <span className={`badge ${getStatusBadge(inv.status)}`}>{inv.status}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {(overdueInvoices.length > 0 || lowStockItems.length > 0) && (
        <div className="grid-2">
          {overdueInvoices.length > 0 && (
            <div className="card">
              <div className="card-header"><span className="card-title" style={{ color: 'var(--danger)' }}>⚠ Overdue Invoices</span></div>
              <div>
                {overdueInvoices.map(inv => (
                  <Link key={inv._id} to={`/invoices/${inv._id}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px', borderBottom: '1px solid var(--border)', textDecoration: 'none', color: 'inherit' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{inv.number}</div>
                      <div style={{ fontSize: 12, color: 'var(--text3)' }}>{inv.client?.companyName}</div>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--danger)', fontFamily: 'var(--mono)' }}>{formatCurrency(inv.balanceDue)}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {lowStockItems.length > 0 && (
            <div className="card">
              <div className="card-header"><span className="card-title" style={{ color: 'var(--warning)' }}>📦 Low Stock Alert</span></div>
              <div>
                {lowStockItems.map(item => (
                  <div key={item._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--warning)' }}>Stock: {item.currentStock} {item.unit}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
