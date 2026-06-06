import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search, Eye, Edit2, Trash2, Filter } from "lucide-react";
import api from "../../utils/api";
import toast from "react-hot-toast";
import {
  formatCurrency,
  formatDate,
  getStatusBadge,
} from "../../utils/helpers";

export default function DocList({ title, endpoint, type, canCreate = true }) {
  const navigate = useNavigate();
  const [docs, setDocs] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page });
      if (status) params.set("status", status);
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await api.get(`/${endpoint}?${params}`);
      setDocs(res.data.docs || []);
      setTotal(res.data.total || 0);
      setPages(res.data.pages || 1);
    } catch {
      toast.error("Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, status, from, to]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this document?")) return;
    try {
      await api.delete(`/${endpoint}/${id}`);
      toast.success("Deleted");
      load();
    } catch {
      toast.error("Delete failed");
    }
  };

  const isSaleDoc = [
    "invoices",
    "quotations",
    "proformas",
    "delivery-challans",
    "credit-notes",
  ].includes(endpoint);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{title}</h1>
          <p className="text-muted text-sm">{total} total documents</p>
        </div>
        {canCreate && (
          <Link to={`/${endpoint}/new`} className="btn btn-primary">
            <Plus size={16} />
            New {title.slice(0, -1)}
          </Link>
        )}
      </div>

      <div className="card">
        <div className="card-header" style={{ flexWrap: "wrap", gap: 12 }}>
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <select
              className="form-control"
              style={{ width: 130 }}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Status</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="partial">Partial</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <input
              className="form-control"
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
              placeholder="From"
              style={{ width: 140 }}
            />
            <input
              className="form-control"
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
              placeholder="To"
              style={{ width: 140 }}
            />
            {(status || from || to) && (
              <button
                className="btn btn-sm btn-secondary"
                onClick={() => {
                  setStatus("");
                  setFrom("");
                  setTo("");
                  setPage(1);
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <div className="spinner" style={{ margin: "0 auto" }}></div>
            </div>
          ) : docs.length === 0 ? (
            <div className="empty-state">
              <h3>No {title.toLowerCase()} found</h3>
              <p>
                {canCreate
                  ? `Click "New ${title.slice(0, -1)}" to get started`
                  : "No documents match your filters"}
              </p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Number</th>
                  <th>{isSaleDoc ? "Client" : "Vendor"}</th>
                  <th>Date</th>
                  {endpoint === "invoices" && <th>Due Date</th>}
                  <th>Amount</th>
                  {["invoices", "purchase-bills"].includes(endpoint) && (
                    <th>Balance Due</th>
                  )}
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((doc) => (
                  <tr key={doc._id}>
                    <td>
                      <Link
                        to={`/${endpoint}/${doc._id}`}
                        style={{
                          color: "var(--primary)",
                          textDecoration: "none",
                          fontWeight: 600,
                        }}
                      >
                        {doc.number}
                      </Link>
                    </td>
                    <td>
                      {doc.client?.companyName ||
                        doc.vendor?.companyName ||
                        doc.clientName ||
                        "-"}
                    </td>
                    <td>{formatDate(doc.date)}</td>
                    {endpoint === "invoices" && (
                      <td
                        style={{
                          color:
                            doc.status === "overdue"
                              ? "var(--danger)"
                              : "inherit",
                        }}
                      >
                        {formatDate(doc.dueDate)}
                      </td>
                    )}
                    <td className="font-mono">
                      {formatCurrency(doc.totalAmount)}
                    </td>
                    {["invoices", "purchase-bills"].includes(endpoint) && (
                      <td
                        className="font-mono"
                        style={{
                          color:
                            doc.balanceDue > 0
                              ? "var(--danger)"
                              : "var(--accent)",
                        }}
                      >
                        {formatCurrency(doc.balanceDue)}
                      </td>
                    )}
                    <td>
                      <span className={`badge ${getStatusBadge(doc.status)}`}>
                        {doc.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-8">
                        <Link
                          to={`/${endpoint}/${doc._id}`}
                          className="btn-icon"
                          title="View"
                        >
                          <Eye size={14} />
                        </Link>
                        <Link
                          to={`/${endpoint}/${doc._id}/edit`}
                          className="btn-icon"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </Link>
                        <button
                          className="btn-icon"
                          style={{ color: "var(--danger)" }}
                          onClick={() => handleDelete(doc._id)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {pages > 1 && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              padding: 16,
              gap: 8,
            }}
          >
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                className={`btn btn-sm ${p === page ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
