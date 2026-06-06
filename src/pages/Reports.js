import React, { useState, useEffect } from "react";
import api from "../utils/api";
import { formatCurrency, formatDate } from "../utils/helpers";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  TrendingUp,
  ShoppingCart,
  Package,
  DollarSign,
  FileText,
  Download,
  Calendar,
  Filter,
  ChevronDown,
} from "lucide-react";

const COLORS = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
];

const tabs = [
  { id: "sales", label: "Sales Summary", icon: TrendingUp },
  { id: "gst", label: "GST Report", icon: FileText },
  { id: "stock", label: "Stock Report", icon: Package },
  { id: "expenses", label: "Expense Summary", icon: ShoppingCart },
  { id: "pl", label: "Profit & Loss", icon: DollarSign },
];

const getCurrentMonthRange = () => {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split("T")[0];
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    .toISOString()
    .split("T")[0];
  return { from, to };
};

export default function Reports() {
  const [activeTab, setActiveTab] = useState("sales");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState(getCurrentMonthRange());

  const fetchReport = async () => {
    setLoading(true);
    setData(null);
    try {
      const params = new URLSearchParams({
        from: dateRange.from,
        to: dateRange.to,
      });
      let endpoint = "";
      if (activeTab === "sales") endpoint = "sales-summary";
      else if (activeTab === "gst") endpoint = "gst";
      else if (activeTab === "stock") endpoint = "stock";
      else if (activeTab === "expenses") endpoint = "expense-summary";
      else if (activeTab === "pl") endpoint = "profit-loss";

      const res = await api.get(`/reports/${endpoint}?${params}`);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [activeTab, dateRange]);

  const renderSales = () => {
    if (!data) return null;
    const {
      totalSales,
      totalInvoices,
      totalCollected,
      outstanding,
      byMonth,
      topClients,
    } = data;
    return (
      <div className="reports-content">
        <div
          className="stats-grid"
          style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 24 }}
        >
          {[
            {
              label: "Total Sales",
              value: formatCurrency(totalSales || 0),
              color: "var(--primary)",
            },
            {
              label: "Invoices Raised",
              value: totalInvoices || 0,
              color: "var(--accent)",
            },
            {
              label: "Amount Collected",
              value: formatCurrency(totalCollected || 0),
              color: "#10b981",
            },
            {
              label: "Outstanding",
              value: formatCurrency(outstanding || 0),
              color: "#ef4444",
            },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <div className="stat-value" style={{ color: s.color }}>
                {s.value}
              </div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {byMonth && byMonth.length > 0 && (
          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ marginBottom: 16, color: "var(--text-primary)" }}>
              Sales by Month
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={byMonth}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="_id" stroke="var(--text-muted)" />
                <YAxis
                  stroke="var(--text-muted)"
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(v) => formatCurrency(v)}
                  contentStyle={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                  }}
                />
                <Bar
                  dataKey="total"
                  fill="var(--primary)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {topClients && topClients.length > 0 && (
          <div className="card">
            <h3 style={{ marginBottom: 16, color: "var(--text-primary)" }}>
              Top Clients
            </h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Invoices</th>
                  <th>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {topClients.map((c, i) => (
                  <tr key={i}>
                    <td>{c.clientName || c._id}</td>
                    <td>{c.count}</td>
                    <td>{formatCurrency(c.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const renderGST = () => {
    if (!data) return null;
    const { totalTaxable, totalCGST, totalSGST, totalIGST, totalTax, rows } =
      data;
    return (
      <div className="reports-content">
        <div
          className="stats-grid"
          style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 24 }}
        >
          {[
            {
              label: "Taxable Amount",
              value: formatCurrency(totalTaxable || 0),
            },
            { label: "Total CGST", value: formatCurrency(totalCGST || 0) },
            { label: "Total SGST", value: formatCurrency(totalSGST || 0) },
            { label: "Total IGST", value: formatCurrency(totalIGST || 0) },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <div className="stat-value" style={{ color: "var(--primary)" }}>
                {s.value}
              </div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <h3 style={{ color: "var(--text-primary)" }}>GST Breakup</h3>
            <div className="stat-card" style={{ padding: "8px 16px" }}>
              Total Tax:{" "}
              <strong style={{ color: "var(--accent)" }}>
                {formatCurrency(totalTax || 0)}
              </strong>
            </div>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Date</th>
                <th>Client</th>
                <th>Taxable</th>
                <th>CGST</th>
                <th>SGST</th>
                <th>IGST</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {(rows || []).map((r, i) => (
                <tr key={i}>
                  <td>{r.number}</td>
                  <td>{formatDate(r.date)}</td>
                  <td>{r.clientName}</td>
                  <td>{formatCurrency(r.taxableAmount)}</td>
                  <td>{formatCurrency(r.cgst)}</td>
                  <td>{formatCurrency(r.sgst)}</td>
                  <td>{formatCurrency(r.igst)}</td>
                  <td>{formatCurrency(r.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderStock = () => {
    if (!data) return null;
    const { items, lowStockCount, totalItems } = data;
    return (
      <div className="reports-content">
        <div
          className="stats-grid"
          style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 24 }}
        >
          {[
            { label: "Total Items", value: totalItems || 0 },
            {
              label: "Low Stock Items",
              value: lowStockCount || 0,
              color: "#ef4444",
            },
            {
              label: "Stock Value",
              value: formatCurrency(
                (items || []).reduce((s, i) => s + i.stock * i.salePrice, 0),
              ),
            },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <div
                className="stat-value"
                style={{ color: s.color || "var(--primary)" }}
              >
                {s.value}
              </div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 16, color: "var(--text-primary)" }}>
            Stock Levels
          </h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>HSN/SAC</th>
                <th>Unit</th>
                <th>Opening Stock</th>
                <th>Current Stock</th>
                <th>Min Stock</th>
                <th>Sale Price</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(items || []).map((item, i) => (
                <tr key={i}>
                  <td>{item.name}</td>
                  <td>{item.hsnSac || "—"}</td>
                  <td>{item.unit || "—"}</td>
                  <td>{item.openingStock || 0}</td>
                  <td>
                    <strong>{item.stock ?? 0}</strong>
                  </td>
                  <td>{item.minStock || 0}</td>
                  <td>{formatCurrency(item.salePrice)}</td>
                  <td>
                    <span
                      className={`badge ${item.stock <= (item.minStock || 0) ? "badge-danger" : "badge-success"}`}
                    >
                      {item.stock <= (item.minStock || 0) ? "Low" : "OK"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderExpenses = () => {
    if (!data) return null;
    const { total, byCategory, rows } = data;
    const chartData = Object.entries(byCategory || {}).map(([name, value]) => ({
      name,
      value,
    }));
    return (
      <div className="reports-content">
        <div
          className="stats-grid"
          style={{ gridTemplateColumns: "repeat(2,1fr)", marginBottom: 24 }}
        >
          <div className="stat-card">
            <div className="stat-value" style={{ color: "var(--primary)" }}>
              {formatCurrency(total || 0)}
            </div>
            <div className="stat-label">Total Expenses</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: "var(--accent)" }}>
              {(rows || []).length}
            </div>
            <div className="stat-label">Expense Entries</div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
            marginBottom: 24,
          }}
        >
          {chartData.length > 0 && (
            <div className="card">
              <h3 style={{ marginBottom: 16, color: "var(--text-primary)" }}>
                By Category
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => formatCurrency(v)}
                    contentStyle={{
                      background: "var(--bg-card)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="card">
            <h3 style={{ marginBottom: 12, color: "var(--text-primary)" }}>
              Category Totals
            </h3>
            {Object.entries(byCategory || {}).map(([cat, amt]) => (
              <div
                key={cat}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 0",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <span style={{ color: "var(--text-secondary)" }}>{cat}</span>
                <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                  {formatCurrency(amt)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 16, color: "var(--text-primary)" }}>
            Expense Details
          </h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Description</th>
                <th>Vendor</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {(rows || []).map((r, i) => (
                <tr key={i}>
                  <td>{formatDate(r.date)}</td>
                  <td>{r.category}</td>
                  <td>{r.description}</td>
                  <td>{r.vendor || "—"}</td>
                  <td>{formatCurrency(r.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderPL = () => {
    if (!data) return null;
    const { revenue, purchases, expenses, grossProfit, netProfit, byMonth } =
      data;
    return (
      <div className="reports-content">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
            marginBottom: 24,
          }}
        >
          <div className="card">
            <h3 style={{ marginBottom: 16, color: "var(--text-primary)" }}>
              Income
            </h3>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 0",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span style={{ color: "var(--text-secondary)" }}>
                Sales Revenue
              </span>
              <span style={{ color: "var(--accent)", fontWeight: 600 }}>
                {formatCurrency(revenue || 0)}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 0",
                fontWeight: 700,
              }}
            >
              <span style={{ color: "var(--text-primary)" }}>Total Income</span>
              <span style={{ color: "var(--accent)" }}>
                {formatCurrency(revenue || 0)}
              </span>
            </div>
          </div>
          <div className="card">
            <h3 style={{ marginBottom: 16, color: "var(--text-primary)" }}>
              Expenses
            </h3>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 0",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span style={{ color: "var(--text-secondary)" }}>Purchases</span>
              <span style={{ color: "#ef4444", fontWeight: 600 }}>
                {formatCurrency(purchases || 0)}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 0",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span style={{ color: "var(--text-secondary)" }}>
                Operating Expenses
              </span>
              <span style={{ color: "#ef4444", fontWeight: 600 }}>
                {formatCurrency(expenses || 0)}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 0",
                fontWeight: 700,
              }}
            >
              <span style={{ color: "var(--text-primary)" }}>
                Total Expenses
              </span>
              <span style={{ color: "#ef4444" }}>
                {formatCurrency((purchases || 0) + (expenses || 0))}
              </span>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 24 }}>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}
          >
            <div style={{ textAlign: "center", padding: 24 }}>
              <div
                style={{
                  fontSize: 13,
                  color: "var(--text-muted)",
                  marginBottom: 8,
                }}
              >
                Gross Profit
              </div>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  color: grossProfit >= 0 ? "var(--accent)" : "#ef4444",
                }}
              >
                {formatCurrency(grossProfit || 0)}
              </div>
            </div>
            <div style={{ textAlign: "center", padding: 24 }}>
              <div
                style={{
                  fontSize: 13,
                  color: "var(--text-muted)",
                  marginBottom: 8,
                }}
              >
                Net Profit
              </div>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  color: netProfit >= 0 ? "var(--accent)" : "#ef4444",
                }}
              >
                {formatCurrency(netProfit || 0)}
              </div>
            </div>
          </div>
        </div>

        {byMonth && byMonth.length > 0 && (
          <div className="card">
            <h3 style={{ marginBottom: 16, color: "var(--text-primary)" }}>
              Monthly Profit Trend
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={byMonth}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.08)"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#e2e8f0", fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.15)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#e2e8f0", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(v) => formatCurrency(v)}
                  contentStyle={{
                    background: "#1e2130",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 8,
                    color: "#f1f5f9",
                  }}
                  labelStyle={{ color: "#94a3b8", marginBottom: 4 }}
                  itemStyle={{ color: "#f1f5f9" }}
                />
                <Legend
                  wrapperStyle={{
                    color: "#e2e8f0",
                    fontSize: 13,
                    paddingTop: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  name="Revenue"
                />
                <Line
                  type="monotone"
                  dataKey="expenses"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={false}
                  name="Expenses"
                />
                <Line
                  type="monotone"
                  dataKey="profit"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={false}
                  name="Profit"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    );
  };

  const renderContent = () => {
    if (loading)
      return (
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <div className="spinner" />
        </div>
      );
    if (!data) return null;
    if (activeTab === "sales") return renderSales();
    if (activeTab === "gst") return renderGST();
    if (activeTab === "stock") return renderStock();
    if (activeTab === "expenses") return renderExpenses();
    if (activeTab === "pl") return renderPL();
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">
            Financial insights and business analytics
          </p>
        </div>
      </div>

      {/* Date filter */}
      <div
        className="card"
        style={{
          marginBottom: 24,
          display: "flex",
          gap: 16,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <Calendar size={18} color="var(--text-muted)" />
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">From</label>
          <input
            type="date"
            className="form-input"
            value={dateRange.from}
            onChange={(e) =>
              setDateRange((p) => ({ ...p, from: e.target.value }))
            }
          />
        </div>
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">To</label>
          <input
            type="date"
            className="form-input"
            value={dateRange.to}
            onChange={(e) =>
              setDateRange((p) => ({ ...p, to: e.target.value }))
            }
          />
        </div>
        {/* Quick ranges */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[
            {
              label: "This Month",
              fn: () => setDateRange(getCurrentMonthRange()),
            },
            {
              label: "Last Month",
              fn: () => {
                const now = new Date();
                const from = new Date(now.getFullYear(), now.getMonth() - 1, 1)
                  .toISOString()
                  .split("T")[0];
                const to = new Date(now.getFullYear(), now.getMonth(), 0)
                  .toISOString()
                  .split("T")[0];
                setDateRange({ from, to });
              },
            },
            {
              label: "This Quarter",
              fn: () => {
                const now = new Date();
                const q = Math.floor(now.getMonth() / 3);
                const from = new Date(now.getFullYear(), q * 3, 1)
                  .toISOString()
                  .split("T")[0];
                const to = new Date(now.getFullYear(), q * 3 + 3, 0)
                  .toISOString()
                  .split("T")[0];
                setDateRange({ from, to });
              },
            },
            {
              label: "This Year",
              fn: () => {
                const y = new Date().getFullYear();
                setDateRange({ from: `${y}-01-01`, to: `${y}-12-31` });
              },
            },
          ].map((r) => (
            <button
              key={r.label}
              className="btn btn-secondary"
              style={{ padding: "6px 12px", fontSize: 12 }}
              onClick={r.fn}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          gap: 4,
          marginBottom: 24,
          background: "var(--bg-card)",
          padding: 6,
          borderRadius: 12,
          border: "1px solid var(--border)",
          width: "fit-content",
          flexWrap: "wrap",
        }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 16px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 500,
                background:
                  activeTab === tab.id ? "var(--primary)" : "transparent",
                color: activeTab === tab.id ? "#fff" : "var(--text-secondary)",
                transition: "all 0.15s",
              }}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {renderContent()}
    </div>
  );
}
