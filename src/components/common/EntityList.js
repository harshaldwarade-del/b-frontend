import React, { useState, useEffect } from "react";
import { Plus, Search, Edit2, Trash2, X } from "lucide-react";
import api from "../../utils/api";
import toast from "react-hot-toast";

export default function EntityList({
  title,
  endpoint,
  columns,
  FormComponent,
  emptyMessage,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | 'new' | {item}
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    try {
      const res = await api.get(
        `/${endpoint}${search ? `?search=${search}` : ""}`,
      );
      setItems(res.data);
    } catch {
      toast.error("Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [search]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this?")) return;
    try {
      await api.delete(`/${endpoint}/${id}`);
      setItems((prev) => prev.filter((i) => i._id !== id));
      toast.success("Deleted successfully");
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleSave = (saved) => {
    if (modal === "new") {
      setItems((prev) => [saved, ...prev]);
    } else {
      setItems((prev) => prev.map((i) => (i._id === saved._id ? saved : i)));
    }
    setModal(null);
  };

  const filtered = items.filter((item) =>
    columns.some((col) =>
      String(item[col.key] || "")
        .toLowerCase()
        .includes(search.toLowerCase()),
    ),
  );

  return (
    <div>
      <div className="page-header">
        <h1>{title}</h1>
        <button className="btn btn-primary" onClick={() => setModal("new")}>
          <Plus size={16} />
          Add {title.slice(0, -1)}
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-bar" style={{ flex: 1, maxWidth: 320 }}>
            <Search size={14} />
            <input
              className="form-control"
              placeholder={`Search ${title.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="text-muted text-sm">
            {filtered.length} {title.toLowerCase()}
          </span>
        </div>
        <div className="table-wrapper">
          {loading ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <div className="spinner" style={{ margin: "0 auto" }}></div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <h3>No {title.toLowerCase()} found</h3>
              <p>{emptyMessage}</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col.key}>{col.label}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item._id}>
                    {columns.map((col) => (
                      <td key={col.key}>
                        {col.render
                          ? col.render(item[col.key], item)
                          : item[col.key] || "-"}
                      </td>
                    ))}
                    <td>
                      <div className="flex gap-8">
                        <button
                          className="btn-icon"
                          onClick={() => setModal(item)}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="btn-icon"
                          style={{ color: "var(--danger)" }}
                          onClick={() => handleDelete(item._id)}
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
      </div>

      {modal && (
        <div
          className="modal-overlay"
          onClick={(e) => e.target === e.currentTarget && setModal(null)}
        >
          <div className="modal modal-md">
            <div className="modal-header">
              <span className="modal-title">
                {modal === "new"
                  ? `Add ${title.slice(0, -1)}`
                  : `Edit ${title.slice(0, -1)}`}
              </span>
              <button className="btn-icon" onClick={() => setModal(null)}>
                <X size={18} />
              </button>
            </div>
            <FormComponent
              initial={modal === "new" ? {} : modal}
              endpoint={endpoint}
              onSave={handleSave}
              onCancel={() => setModal(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
