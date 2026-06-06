import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Plus,
  Trash2,
  Search,
  ChevronDown,
  Package,
  AlertTriangle,
} from "lucide-react";
import api from "../utils/api";
import toast from "react-hot-toast";
import {
  formatCurrency,
  formatDateInput,
  INDIAN_STATES,
  GST_RATES,
  UNITS,
} from "../utils/helpers";

const TYPE_CONFIG = {
  invoice: {
    title: "Invoice",
    endpoint: "invoices",
    hasClient: true,
    hasVendor: false,
  },
  quotation: {
    title: "Quotation",
    endpoint: "quotations",
    hasClient: true,
    hasVendor: false,
  },
  proforma: {
    title: "Proforma Invoice",
    endpoint: "proformas",
    hasClient: true,
    hasVendor: false,
  },
  purchase_order: {
    title: "Purchase Order",
    endpoint: "purchase-orders",
    hasClient: false,
    hasVendor: true,
  },
  purchase_bill: {
    title: "Purchase Bill",
    endpoint: "purchase-bills",
    hasClient: false,
    hasVendor: true,
  },
  delivery_challan: {
    title: "Delivery Challan",
    endpoint: "delivery-challans",
    hasClient: true,
    hasVendor: false,
  },
  credit_note: {
    title: "Credit Note",
    endpoint: "credit-notes",
    hasClient: true,
    hasVendor: false,
  },
  debit_note: {
    title: "Debit Note",
    endpoint: "debit-notes",
    hasClient: false,
    hasVendor: true,
  },
};

const emptyLine = () => ({
  _tempId: Math.random().toString(36).slice(2),
  item: "",
  name: "",
  description: "",
  hsnCode: "",
  quantity: 1,
  unit: "Nos",
  rate: "",
  discount: 0,
  discountType: "percent",
  taxRate: 18,
  taxType: "GST",
  cessRate: 0,
  amount: 0,
  cgst: 0,
  sgst: 0,
  igst: 0,
  cess: 0,
  totalAmount: 0,
});

const calcLine = (line, isInterstate) => {
  const qty = parseFloat(line.quantity) || 0;
  const rate = parseFloat(line.rate) || 0;
  const base = qty * rate;
  const disc =
    line.discountType === "percent"
      ? (base * (line.discount || 0)) / 100
      : line.discount || 0;
  const amount = base - disc;
  const taxAmt =
    line.taxType !== "None" ? (amount * (line.taxRate || 0)) / 100 : 0;
  const cessAmt = (amount * (line.cessRate || 0)) / 100;
  let cgst = 0,
    sgst = 0,
    igst = 0;
  if (line.taxType === "GST") {
    isInterstate ? (igst = taxAmt) : ((cgst = taxAmt / 2), (sgst = taxAmt / 2));
  } else if (line.taxType === "IGST") igst = taxAmt;
  return {
    ...line,
    amount,
    cgst,
    sgst,
    igst,
    cess: cessAmt,
    totalAmount: amount + taxAmt + cessAmt,
  };
};

// Dropdown that stays open when clicking inside
function ItemDropdown({
  lineIdx,
  value,
  items,
  onSelect,
  onChange,
  onCreateNew,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef(null);

  const filtered = items
    .filter((it) =>
      it.name.toLowerCase().includes((query || value || "").toLowerCase()),
    )
    .slice(0, 10);

  const exactMatch = items.find(
    (it) => it.name.toLowerCase() === (query || value || "").toLowerCase(),
  );

  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (item) => {
    onSelect(item);
    setQuery("");
    setOpen(false);
  };

  const handleCreateAndSelect = () => {
    const name = query || value;
    if (!name) return;
    onCreateNew(name, lineIdx);
    setQuery("");
    setOpen(false);
  };

  return (
    <div ref={wrapRef} style={{ position: "relative", flex: 1 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          background: "var(--bg)",
          border: "1px solid var(--border2)",
          borderRadius: 8,
          overflow: "hidden",
        }}
      >
        <input
          value={open ? query : value}
          onChange={(e) => {
            setQuery(e.target.value);
            onChange(e.target.value);
          }}
          onFocus={() => {
            setQuery("");
            setOpen(true);
          }}
          placeholder="Search or type item name..."
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            padding: "9px 12px",
            color: "var(--text)",
            fontSize: 13,
            fontFamily: "var(--font)",
          }}
        />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          style={{
            background: "none",
            border: "none",
            padding: "0 10px",
            cursor: "pointer",
            color: "var(--text3)",
          }}
        >
          <ChevronDown size={14} />
        </button>
      </div>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            zIndex: 999,
            background: "var(--bg2)",
            border: "1px solid var(--border2)",
            borderRadius: 10,
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            maxHeight: 300,
            overflowY: "auto",
          }}
        >
          {/* Create new option — shown when typed text doesn't exactly match any item */}
          {query && !exactMatch && (
            <div
              onClick={handleCreateAndSelect}
              style={{
                padding: "10px 16px",
                cursor: "pointer",
                borderBottom: "1px solid var(--border)",
                background: "rgba(99,102,241,0.08)",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(99,102,241,0.18)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "rgba(99,102,241,0.08)")
              }
            >
              <Plus size={14} color="var(--primary)" />
              <div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--primary)",
                  }}
                >
                  Create "{query}"
                </div>
                <div style={{ fontSize: 11, color: "var(--text3)" }}>
                  Add as new item — you can edit details later in Items
                </div>
              </div>
            </div>
          )}

          {filtered.length === 0 && !query ? (
            <div
              style={{
                padding: "14px 16px",
                color: "var(--text3)",
                fontSize: 13,
              }}
            >
              No items yet. Start typing to create one.
            </div>
          ) : (
            filtered.map((it) => (
              <div
                key={it._id}
                onClick={() => handleSelect(it)}
                style={{
                  padding: "10px 16px",
                  cursor: "pointer",
                  borderBottom: "1px solid var(--border)",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--bg3)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: 13,
                        color: "var(--text)",
                      }}
                    >
                      {it.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "var(--text3)",
                        marginTop: 2,
                      }}
                    >
                      {it.hsnCode
                        ? `HSN: ${it.hsnCode}`
                        : it.sacCode
                          ? `SAC: ${it.sacCode}`
                          : ""}{" "}
                      • {it.unit} • {it.taxRate}% GST
                    </div>
                  </div>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: 13,
                      color: "var(--accent)",
                      fontFamily: "var(--mono)",
                    }}
                  >
                    {formatCurrency(it.saleRate || it.purchaseRate || 0)}
                  </div>
                </div>
                {it.currentStock !== undefined && it.currentStock > 0 && (
                  <div
                    style={{
                      fontSize: 11,
                      color:
                        it.currentStock <= (it.minStock || 0)
                          ? "#ef4444"
                          : "var(--text3)",
                      marginTop: 2,
                    }}
                  >
                    Stock: {it.currentStock} {it.unit}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function InvoiceForm({ type }) {
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.invoice;
  const { id } = useParams();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [clients, setClients] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [items, setItems] = useState([]);
  const [clientSearch, setClientSearch] = useState("");
  const [showClientDrop, setShowClientDrop] = useState(false);
  const [showAddressPrompt, setShowAddressPrompt] = useState(false);
  const [pendingAddress, setPendingAddress] = useState({
    street: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [showItemPrompt, setShowItemPrompt] = useState(false);
  const [pendingItem, setPendingItem] = useState(null);
  const [pendingItemIdx, setPendingItemIdx] = useState(null);

  const [showBusinessPrompt, setShowBusinessPrompt] = useState(false);
  const [businessDetails, setBusinessDetails] = useState({
    gstin: "",
    pan: "",
    phone: "",
    address: "",
  });

  const clientDropRef = useRef(null);

  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    number: "",
    date: today,
    dueDate: "",
    validTill: "",
    client: "",
    vendor: "",
    clientName: "",
    clientAddress: "",
    clientGstin: "",
    clientState: "",
    placeOfSupply: "",
    isInterstate: false,
    reverseCharge: false,
    lineItems: [emptyLine()],
    shippingCharges: 0,
    otherCharges: 0,
    notes: "",
    termsConditions: "",
    status: "draft",
    template: "classic",
    eWayBillNo: "",
    vehicleNo: "",
    transporterName: "",
  });

  // Close client dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (clientDropRef.current && !clientDropRef.current.contains(e.target))
        setShowClientDrop(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const loadAll = async () => {
      const [cRes, vRes, iRes] = await Promise.all([
        api.get("/clients?limit=200").catch(() => ({ data: { docs: [] } })),
        api.get("/vendors?limit=200").catch(() => ({ data: { docs: [] } })),
        api.get("/items?limit=500").catch(() => ({ data: { docs: [] } })),
      ]);
      setClients(Array.isArray(cRes.data) ? cRes.data : cRes.data.docs || []);
      setVendors(Array.isArray(vRes.data) ? vRes.data : vRes.data.docs || []);
      setItems(Array.isArray(iRes.data) ? iRes.data : iRes.data.docs || []);
    };
    loadAll();
    if (id) {
      api.get(`/${config.endpoint}/${id}`).then((res) => {
        const d = res.data;
        const lineItemsWithTemp = (d.lineItems || []).map((li) => ({
          ...li,
          _tempId: Math.random().toString(36).slice(2),
        }));
        setForm({
          ...d,
          date: formatDateInput(d.date),
          dueDate: formatDateInput(d.dueDate),
          validTill: formatDateInput(d.validTill),
          client: d.client?._id || d.client || "",
          vendor: d.vendor?._id || d.vendor || "",
          lineItems: lineItemsWithTemp.length
            ? lineItemsWithTemp
            : [emptyLine()],
        });
        setClientSearch(d.client?.companyName || d.clientName || "");
      });
    }
  }, [id]);

  const updateLine = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      lineItems: prev.lineItems.map((l, i) => {
        if (i !== idx) return l;
        return calcLine({ ...l, [field]: value }, prev.isInterstate);
      }),
    }));
  };

  const selectItem = (lineIdx, item) => {
    setForm((prev) => ({
      ...prev,
      lineItems: prev.lineItems.map((l, i) => {
        if (i !== lineIdx) return l;
        return calcLine(
          {
            ...l,
            item: item._id,
            name: item.name,
            description: item.description || "",
            hsnCode: item.hsnCode || item.sacCode || "",
            unit: item.unit || "Nos",
            rate: item.saleRate || item.purchaseRate || 0,
            taxRate: item.taxRate || 18,
            taxType: item.taxType || "GST",
          },
          prev.isInterstate,
        );
      }),
    }));
  };

  const addLine = () =>
    setForm((prev) => ({
      ...prev,
      lineItems: [...prev.lineItems, emptyLine()],
    }));
  const removeLine = (idx) =>
    setForm((prev) => ({
      ...prev,
      lineItems: prev.lineItems.filter((_, i) => i !== idx),
    }));

  const totals = (() => {
    const lines = form.lineItems;
    const subtotal = lines.reduce((s, l) => s + (l.amount || 0), 0);
    const totalDiscount = lines.reduce(
      (s, l) =>
        s +
        ((parseFloat(l.quantity) || 0) * (parseFloat(l.rate) || 0) -
          (l.amount || 0)),
      0,
    );
    const totalCgst = lines.reduce((s, l) => s + (l.cgst || 0), 0);
    const totalSgst = lines.reduce((s, l) => s + (l.sgst || 0), 0);
    const totalIgst = lines.reduce((s, l) => s + (l.igst || 0), 0);
    const totalCess = lines.reduce((s, l) => s + (l.cess || 0), 0);
    const totalTax = totalCgst + totalSgst + totalIgst + totalCess;
    const grand =
      subtotal +
      totalTax +
      (parseFloat(form.shippingCharges) || 0) +
      (parseFloat(form.otherCharges) || 0);
    const roundOff = Math.round(grand) - grand;
    return {
      subtotal,
      totalDiscount,
      totalCgst,
      totalSgst,
      totalIgst,
      totalCess,
      totalTax,
      roundOff,
      totalAmount: grand + roundOff,
    };
  })();

  const selectClient = (c) => {
    setForm((prev) => ({
      ...prev,
      client: c._id,
      clientName: c.companyName,
      clientAddress: [c.address, c.city, c.state, c.pincode]
        .filter(Boolean)
        .join(", "),
      clientGstin: c.gstin || "",
      clientState: c.state || "",
      placeOfSupply: c.state || "",
    }));
    setClientSearch(c.companyName);
    setShowClientDrop(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check for missing business details first
    const missingFields = [];
    if (!user?.gstin) missingFields.push("GSTIN");
    if (!user?.pan) missingFields.push("PAN");
    if (!user?.phone) missingFields.push("Phone");
    if (!user?.address) missingFields.push("Business Address");

    if (missingFields.length > 0) {
      // Load current values as defaults
      setBusinessDetails({
        gstin: user?.gstin || "",
        pan: user?.pan || "",
        phone: user?.phone || "",
        address: user?.address || "",
      });
      setShowBusinessPrompt(true);
      return;
    }

    // If client was just created (no address yet), prompt before saving
    if (form.client && !form.clientAddress) {
      setShowAddressPrompt(true);
      return;
    }

    await doSave();
  };

  const handleBusinessPromptContinue = async (skip = false) => {
    if (!skip) {
      // Save filled details to user settings
      try {
        await api.put("/settings", {
          gstin: businessDetails.gstin,
          pan: businessDetails.pan,
          phone: businessDetails.phone,
          address: businessDetails.address,
        });
        toast.success("Business details saved!");
      } catch (err) {
        toast.error("Could not save business details");
      }
    }

    setShowBusinessPrompt(false);

    // Continue to client address check if needed
    if (form.client && !form.clientAddress) {
      setShowAddressPrompt(true);
      return;
    }

    await doSave();
  };

  const doSave = async () => {
    setSaving(true);
    try {
      const cleanedForm = { ...form };
      if (!cleanedForm.client) delete cleanedForm.client;
      if (!cleanedForm.vendor) delete cleanedForm.vendor;
      const payload = {
        ...cleanedForm,
        ...totals,
        balanceDue: totals.totalAmount,
      };
      if (id) {
        await api.put(`/${config.endpoint}/${id}`, payload);
        toast.success("Saved successfully!");
        navigate(`/${config.endpoint}`);
      } else {
        const res = await api.post(`/${config.endpoint}`, payload);
        toast.success(`${config.title} created!`);
        navigate(`/${config.endpoint}/${res.data._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleAddressSubmit = async () => {
    const addressStr = [
      pendingAddress.street,
      pendingAddress.city,
      pendingAddress.state,
      pendingAddress.pincode,
    ]
      .filter(Boolean)
      .join(", ");

    // Save address to client record in DB
    if (form.client) {
      try {
        await api.put(`/clients/${form.client}`, {
          address: pendingAddress.street,
          city: pendingAddress.city,
          state: pendingAddress.state,
          pincode: pendingAddress.pincode,
        });
      } catch (err) {
        console.error("Could not update client address", err);
      }
    }

    setShowAddressPrompt(false);

    // Build the updated form directly and save — don't rely on setForm + doSave
    // because React state updates are async and doSave would read stale form
    setSaving(true);
    try {
      const updatedForm = {
        ...form,
        clientAddress: addressStr,
        clientState: pendingAddress.state || form.clientState,
        placeOfSupply: pendingAddress.state || form.placeOfSupply,
      };
      if (!updatedForm.client) delete updatedForm.client;
      if (!updatedForm.vendor) delete updatedForm.vendor;

      const payload = {
        ...updatedForm,
        ...totals,
        balanceDue: totals.totalAmount,
      };

      if (id) {
        await api.put(`/${config.endpoint}/${id}`, payload);
        toast.success("Saved successfully!");
        navigate(`/${config.endpoint}`);
      } else {
        const res = await api.post(`/${config.endpoint}`, payload);
        toast.success(`${config.title} created!`);
        navigate(`/${config.endpoint}/${res.data._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const entityList = config.hasClient ? clients : vendors;
  const entityLabel = config.hasClient ? "Client" : "Vendor";
  const filteredEntities = entityList.filter((c) =>
    c.companyName.toLowerCase().includes(clientSearch.toLowerCase()),
  );

  const inputStyle = {
    width: "100%",
    background: "var(--bg)",
    border: "1px solid var(--border2)",
    borderRadius: 8,
    padding: "9px 12px",
    color: "var(--text)",
    fontSize: 13,
    fontFamily: "var(--font)",
    outline: "none",
  };
  const labelStyle = {
    display: "block",
    fontSize: 11,
    fontWeight: 700,
    color: "var(--text3)",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: "0.4px",
  };

  return (
    <div className="page-container">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {id ? `Edit ${config.title}` : `New ${config.title}`}
          </h1>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? "Saving..." : `Save ${config.title}`}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* ── Doc meta ── */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ padding: 24 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 16,
                marginBottom: 20,
              }}
            >
              <div>
                <label style={labelStyle}>{config.title} Number</label>
                <input
                  style={inputStyle}
                  placeholder="Auto-generated"
                  value={form.number}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, number: e.target.value }))
                  }
                />
              </div>
              <div>
                <label style={labelStyle}>Date *</label>
                <input
                  style={inputStyle}
                  type="date"
                  value={form.date}
                  required
                  onChange={(e) =>
                    setForm((p) => ({ ...p, date: e.target.value }))
                  }
                />
              </div>
              {type === "invoice" && (
                <div>
                  <label style={labelStyle}>Due Date</label>
                  <input
                    style={inputStyle}
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, dueDate: e.target.value }))
                    }
                  />
                </div>
              )}
              {(type === "quotation" || type === "proforma") && (
                <div>
                  <label style={labelStyle}>Valid Till</label>
                  <input
                    style={inputStyle}
                    type="date"
                    value={form.validTill}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, validTill: e.target.value }))
                    }
                  />
                </div>
              )}
            </div>

            {/* Client / Vendor selector */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginBottom: 16,
              }}
            >
              <div>
                <label style={labelStyle}>{entityLabel} *</label>
                <div ref={clientDropRef} style={{ position: "relative" }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      background: "var(--bg)",
                      border: `1px solid ${form.client ? "var(--primary)" : "var(--border2)"}`,
                      borderRadius: 8,
                      overflow: "hidden",
                    }}
                  >
                    <Search
                      size={14}
                      style={{
                        marginLeft: 12,
                        color: "var(--text3)",
                        flexShrink: 0,
                      }}
                    />
                    <input
                      value={clientSearch}
                      onChange={(e) => {
                        setClientSearch(e.target.value);
                        setShowClientDrop(true);
                      }}
                      onFocus={() => setShowClientDrop(true)}
                      placeholder={`Search ${entityLabel.toLowerCase()}...`}
                      style={{
                        flex: 1,
                        background: "transparent",
                        border: "none",
                        outline: "none",
                        padding: "10px 12px",
                        color: "var(--text)",
                        fontSize: 13,
                        fontFamily: "var(--font)",
                      }}
                    />
                    {form.client && (
                      <span
                        style={{
                          marginRight: 12,
                          fontSize: 11,
                          color: "var(--accent)",
                          fontWeight: 700,
                        }}
                      >
                        ✓
                      </span>
                    )}
                  </div>
                  {showClientDrop && (
                    <div
                      style={{
                        position: "absolute",
                        top: "calc(100% + 4px)",
                        left: 0,
                        right: 0,
                        zIndex: 999,
                        background: "var(--bg2)",
                        border: "1px solid var(--border2)",
                        borderRadius: 10,
                        boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
                        maxHeight: 260,
                        overflowY: "auto",
                      }}
                    >
                      {/* Create new client option */}
                      {clientSearch &&
                        !entityList.find(
                          (c) =>
                            c.companyName.toLowerCase() ===
                            clientSearch.toLowerCase(),
                        ) && (
                          <div
                            onClick={async () => {
                              try {
                                const endpoint = config.hasClient
                                  ? "/clients"
                                  : "/vendors";
                                const res = await api.post(endpoint, {
                                  companyName: clientSearch,
                                });
                                const created = res.data;
                                config.hasClient
                                  ? setClients((p) => [...p, created])
                                  : setVendors((p) => [...p, created]);
                                selectClient(created);
                                toast.success(
                                  `"${clientSearch}" added to ${entityLabel.toLowerCase()}s`,
                                );
                              } catch (err) {
                                toast.error(
                                  `Could not create ${entityLabel.toLowerCase()}`,
                                );
                              }
                            }}
                            style={{
                              padding: "10px 16px",
                              cursor: "pointer",
                              borderBottom: "1px solid var(--border)",
                              background: "rgba(99,102,241,0.08)",
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.background =
                                "rgba(99,102,241,0.18)")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.background =
                                "rgba(99,102,241,0.08)")
                            }
                          >
                            <Plus size={14} color="var(--primary)" />
                            <div>
                              <div
                                style={{
                                  fontSize: 13,
                                  fontWeight: 600,
                                  color: "var(--primary)",
                                }}
                              >
                                Create "{clientSearch}"
                              </div>
                              <div
                                style={{ fontSize: 11, color: "var(--text3)" }}
                              >
                                Add as new {entityLabel.toLowerCase()} — edit
                                full details later
                              </div>
                            </div>
                          </div>
                        )}

                      {filteredEntities.length === 0 && !clientSearch ? (
                        <div
                          style={{
                            padding: "14px 16px",
                            color: "var(--text3)",
                            fontSize: 13,
                          }}
                        >
                          No {entityLabel.toLowerCase()}s yet. Start typing to
                          create one.
                        </div>
                      ) : (
                        filteredEntities.map((c) => (
                          <div
                            key={c._id}
                            onClick={() => selectClient(c)}
                            style={{
                              padding: "10px 16px",
                              cursor: "pointer",
                              borderBottom: "1px solid var(--border)",
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.background = "var(--bg3)")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.background = "transparent")
                            }
                          >
                            <div style={{ fontWeight: 600, fontSize: 13 }}>
                              {c.companyName}
                            </div>
                            <div
                              style={{ fontSize: 11, color: "var(--text3)" }}
                            >
                              {c.gstin || c.city || "Click to select"}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label style={labelStyle}>Place of Supply</label>
                <select
                  style={inputStyle}
                  value={form.placeOfSupply}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, placeOfSupply: e.target.value }))
                  }
                >
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Selected client info */}
            {form.clientName && (
              <div
                style={{
                  background: "var(--bg3)",
                  borderRadius: 8,
                  padding: "10px 16px",
                  fontSize: 13,
                  marginBottom: 16,
                }}
              >
                <strong style={{ color: "var(--text)" }}>
                  {form.clientName}
                </strong>
                {form.clientAddress && (
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--text3)",
                      marginTop: 2,
                    }}
                  >
                    {form.clientAddress}
                  </div>
                )}
                {form.clientGstin && (
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--text2)",
                      marginTop: 2,
                    }}
                  >
                    GSTIN: <strong>{form.clientGstin}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Checkboxes */}
            <div style={{ display: "flex", gap: 24 }}>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  cursor: "pointer",
                  fontSize: 13,
                  color: "var(--text2)",
                }}
              >
                <input
                  type="checkbox"
                  checked={form.isInterstate}
                  onChange={(e) => {
                    const val = e.target.checked;
                    setForm((prev) => ({
                      ...prev,
                      isInterstate: val,
                      lineItems: prev.lineItems.map((l) => calcLine(l, val)),
                    }));
                  }}
                />
                Inter-state Supply (IGST)
              </label>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  cursor: "pointer",
                  fontSize: 13,
                  color: "var(--text2)",
                }}
              >
                <input
                  type="checkbox"
                  checked={form.reverseCharge}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, reverseCharge: e.target.checked }))
                  }
                />
                Reverse Charge
              </label>
            </div>
          </div>
        </div>

        {/* ── Line Items ── */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div
            style={{
              padding: "20px 24px 8px",
              borderBottom: "1px solid var(--border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontWeight: 700, fontSize: 15 }}>Line Items</span>
            <span style={{ fontSize: 12, color: "var(--text3)" }}>
              {form.lineItems.length} item
              {form.lineItems.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Column headers */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 90px 80px 90px 100px 80px 100px 36px",
              gap: 8,
              padding: "10px 24px",
              background: "var(--bg3)",
              borderBottom: "1px solid var(--border)",
              fontSize: 11,
              fontWeight: 700,
              color: "var(--text3)",
              textTransform: "uppercase",
              letterSpacing: "0.4px",
            }}
          >
            <div>Item / Description</div>
            <div>HSN/SAC</div>
            <div>Qty</div>
            <div>Unit</div>
            <div>Rate (₹)</div>
            <div>Disc %</div>
            <div>Tax %</div>
            <div></div>
          </div>

          {/* Line item rows */}
          <div style={{ padding: "0 24px" }}>
            {form.lineItems.map((line, idx) => (
              <div
                key={line._tempId}
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "2fr 90px 80px 90px 100px 80px 100px 36px",
                  gap: 8,
                  padding: "12px 0",
                  borderBottom:
                    idx < form.lineItems.length - 1
                      ? "1px solid var(--border)"
                      : "none",
                  alignItems: "start",
                }}
              >
                {/* Item name with dropdown */}
                <div>
                  <ItemDropdown
                    lineIdx={idx}
                    value={line.name}
                    items={items}
                    onSelect={(item) => selectItem(idx, item)}
                    onChange={(val) => updateLine(idx, "name", val)}
                    onCreateNew={(name, lineIdx) => {
                      setPendingItem({
                        name,
                        type: "service",
                        unit: "Nos",
                        saleRate: "",
                        taxRate: 18,
                        hsnCode: "",
                        description: "",
                      });
                      setPendingItemIdx(lineIdx);
                      setShowItemPrompt(true);
                    }}
                  />
                  {line.description !== undefined && (
                    <input
                      value={line.description}
                      onChange={(e) =>
                        updateLine(idx, "description", e.target.value)
                      }
                      placeholder="Description (optional)"
                      style={{
                        ...inputStyle,
                        marginTop: 6,
                        fontSize: 12,
                        color: "var(--text3)",
                      }}
                    />
                  )}
                </div>

                {/* HSN/SAC */}
                <input
                  value={line.hsnCode || ""}
                  onChange={(e) => updateLine(idx, "hsnCode", e.target.value)}
                  placeholder="HSN"
                  style={inputStyle}
                />

                {/* Qty */}
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={line.quantity}
                  onChange={(e) => updateLine(idx, "quantity", e.target.value)}
                  style={inputStyle}
                />

                {/* Unit */}
                <select
                  value={line.unit}
                  onChange={(e) => updateLine(idx, "unit", e.target.value)}
                  style={inputStyle}
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>

                {/* Rate */}
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={line.rate}
                  onChange={(e) => updateLine(idx, "rate", e.target.value)}
                  placeholder="0.00"
                  style={inputStyle}
                />

                {/* Discount */}
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={line.discount}
                  onChange={(e) => updateLine(idx, "discount", e.target.value)}
                  style={inputStyle}
                />

                {/* Tax */}
                <select
                  value={line.taxRate}
                  onChange={(e) => updateLine(idx, "taxRate", +e.target.value)}
                  style={inputStyle}
                >
                  {GST_RATES.map((r) => (
                    <option key={r} value={r}>
                      {r}%
                    </option>
                  ))}
                </select>

                {/* Delete */}
                <button
                  type="button"
                  onClick={() => removeLine(idx)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--danger)",
                    cursor: "pointer",
                    padding: "9px 4px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Trash2 size={15} />
                </button>

                {/* Amount — shown below the row spanning full width */}
                <div
                  style={{
                    gridColumn: "1 / -1",
                    display: "flex",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    gap: 8,
                    paddingTop: 4,
                  }}
                >
                  {line.cgst > 0 && (
                    <span style={{ fontSize: 11, color: "var(--text3)" }}>
                      CGST: {formatCurrency(line.cgst)}
                    </span>
                  )}
                  {line.sgst > 0 && (
                    <span style={{ fontSize: 11, color: "var(--text3)" }}>
                      SGST: {formatCurrency(line.sgst)}
                    </span>
                  )}
                  {line.igst > 0 && (
                    <span style={{ fontSize: 11, color: "var(--text3)" }}>
                      IGST: {formatCurrency(line.igst)}
                    </span>
                  )}
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: "var(--text)",
                      fontFamily: "var(--mono)",
                    }}
                  >
                    = {formatCurrency(line.totalAmount)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ padding: "12px 24px 20px" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={addLine}
            >
              <Plus size={14} /> Add Line Item
            </button>
          </div>
        </div>

        {/* ── Notes + Totals ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 360px",
            gap: 16,
            marginBottom: 16,
            alignItems: "start",
          }}
        >
          <div>
            <div
              className="card"
              style={{ marginBottom: type === "delivery_challan" ? 16 : 0 }}
            >
              {/* <div style={{ padding: 24 }}>
                <div style={{ marginBottom: 16 }}>
                  <label style={labelStyle}>Notes</label>
                  <textarea
                    style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
                    rows={3}
                    placeholder="Notes to customer..."
                    value={form.notes}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, notes: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label style={labelStyle}>Terms & Conditions</label>
                  <textarea
                    style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
                    rows={3}
                    placeholder="Payment terms, delivery conditions..."
                    value={form.termsConditions}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        termsConditions: e.target.value,
                      }))
                    }
                  />
                </div>
              </div> */}
            </div>

            {type === "delivery_challan" && (
              <div className="card">
                <div style={{ padding: 24 }}>
                  <div style={{ marginBottom: 12 }}>
                    <label style={labelStyle}>Transporter Name</label>
                    <input
                      style={inputStyle}
                      value={form.transporterName}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          transporterName: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 16,
                    }}
                  >
                    <div>
                      <label style={labelStyle}>Vehicle No.</label>
                      <input
                        style={inputStyle}
                        value={form.vehicleNo}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, vehicleNo: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>E-Way Bill No.</label>
                      <input
                        style={inputStyle}
                        value={form.eWayBillNo}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, eWayBillNo: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Totals box */}
          <div className="card">
            <div style={{ padding: 24 }}>
              {[
                { label: "Subtotal", value: totals.subtotal },
                totals.totalDiscount > 0 && {
                  label: "Discount",
                  value: -totals.totalDiscount,
                  color: "var(--accent)",
                },
                totals.totalCgst > 0 && {
                  label: "CGST",
                  value: totals.totalCgst,
                  muted: true,
                },
                totals.totalSgst > 0 && {
                  label: "SGST",
                  value: totals.totalSgst,
                  muted: true,
                },
                totals.totalIgst > 0 && {
                  label: "IGST",
                  value: totals.totalIgst,
                  muted: true,
                },
                totals.totalCess > 0 && {
                  label: "CESS",
                  value: totals.totalCess,
                  muted: true,
                },
              ]
                .filter(Boolean)
                .map((row) => (
                  <div
                    key={row.label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "6px 0",
                      fontSize: 13,
                    }}
                  >
                    <span
                      style={{
                        color: row.muted ? "var(--text3)" : "var(--text2)",
                      }}
                    >
                      {row.label}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--mono)",
                        fontWeight: 600,
                        color:
                          row.color ||
                          (row.muted ? "var(--text3)" : "var(--text)"),
                      }}
                    >
                      {row.value < 0
                        ? `- ${formatCurrency(Math.abs(row.value))}`
                        : formatCurrency(row.value)}
                    </span>
                  </div>
                ))}

              <div
                style={{
                  borderTop: "1px solid var(--border)",
                  marginTop: 8,
                  paddingTop: 8,
                }}
              >
                {[
                  { label: "Shipping Charges", key: "shippingCharges" },
                  { label: "Other Charges", key: "otherCharges" },
                ].map(({ label, key }) => (
                  <div
                    key={key}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "6px 0",
                      fontSize: 13,
                    }}
                  >
                    <span style={{ color: "var(--text3)" }}>{label}</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form[key]}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, [key]: e.target.value }))
                      }
                      style={{
                        width: 100,
                        textAlign: "right",
                        background: "var(--bg3)",
                        border: "1px solid var(--border2)",
                        borderRadius: 6,
                        padding: "4px 10px",
                        color: "var(--text)",
                        fontSize: 13,
                        fontFamily: "var(--mono)",
                        outline: "none",
                      }}
                    />
                  </div>
                ))}
              </div>

              {Math.abs(totals.roundOff) > 0.001 && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "6px 0",
                    fontSize: 13,
                  }}
                >
                  <span style={{ color: "var(--text3)" }}>Round Off</span>
                  <span
                    style={{ fontFamily: "var(--mono)", color: "var(--text3)" }}
                  >
                    {formatCurrency(totals.roundOff)}
                  </span>
                </div>
              )}

              <div
                style={{
                  borderTop: "2px solid var(--border)",
                  marginTop: 8,
                  paddingTop: 12,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontWeight: 800, fontSize: 15 }}>
                  Total Amount
                </span>
                <span
                  style={{
                    fontWeight: 800,
                    fontSize: 20,
                    fontFamily: "var(--mono)",
                    color: "var(--primary)",
                  }}
                >
                  {formatCurrency(totals.totalAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div
          style={{
            display: "flex",
            gap: 10,
            justifyContent: "flex-end",
            paddingBottom: 40,
          }}
        >
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : `Save ${config.title}`}
          </button>
        </div>

        {/* Address Prompt Modal */}
        {showAddressPrompt && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
            }}
          >
            <div
              style={{
                background: "var(--bg2)",
                borderRadius: 16,
                padding: 32,
                width: 480,
                boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
              }}
            >
              <h3 style={{ color: "var(--text)", marginBottom: 6 }}>
                Add Client Address
              </h3>
              <p
                style={{
                  color: "var(--text3)",
                  fontSize: 13,
                  marginBottom: 24,
                }}
              >
                <strong style={{ color: "var(--primary)" }}>
                  {form.clientName}
                </strong>{" "}
                was just created without an address. Add it now so it appears on
                the invoice — or skip to save without it.
              </p>

              <div style={{ marginBottom: 12 }}>
                <label
                  style={{
                    display: "block",
                    fontSize: 11,
                    fontWeight: 700,
                    color: "var(--text3)",
                    marginBottom: 6,
                    textTransform: "uppercase",
                  }}
                >
                  Street / Area
                </label>
                <input
                  autoFocus
                  style={{
                    width: "100%",
                    background: "var(--bg)",
                    border: "1px solid var(--border2)",
                    borderRadius: 8,
                    padding: "9px 12px",
                    color: "var(--text)",
                    fontSize: 13,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                  placeholder="Building, Street, Area"
                  value={pendingAddress.street}
                  onChange={(e) =>
                    setPendingAddress((p) => ({ ...p, street: e.target.value }))
                  }
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 12,
                  marginBottom: 24,
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "var(--text3)",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    City
                  </label>
                  <input
                    style={{
                      width: "100%",
                      background: "var(--bg)",
                      border: "1px solid var(--border2)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                    placeholder="City"
                    value={pendingAddress.city}
                    onChange={(e) =>
                      setPendingAddress((p) => ({ ...p, city: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "var(--text3)",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    State
                  </label>
                  <select
                    style={{
                      width: "100%",
                      background: "var(--bg)",
                      border: "1px solid var(--border2)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                    value={pendingAddress.state}
                    onChange={(e) =>
                      setPendingAddress((p) => ({
                        ...p,
                        state: e.target.value,
                      }))
                    }
                  >
                    <option value="">State</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "var(--text3)",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    Pincode
                  </label>
                  <input
                    style={{
                      width: "100%",
                      background: "var(--bg)",
                      border: "1px solid var(--border2)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                    placeholder="400001"
                    maxLength={6}
                    value={pendingAddress.pincode}
                    onChange={(e) =>
                      setPendingAddress((p) => ({
                        ...p,
                        pincode: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div
                style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowAddressPrompt(false);
                    doSave();
                  }}
                  style={{
                    padding: "9px 20px",
                    borderRadius: 8,
                    border: "1px solid var(--border2)",
                    background: "transparent",
                    color: "var(--text2)",
                    cursor: "pointer",
                    fontSize: 13,
                  }}
                >
                  Skip, save anyway
                </button>
                <button
                  type="button"
                  onClick={handleAddressSubmit}
                  style={{
                    padding: "9px 20px",
                    borderRadius: 8,
                    border: "none",
                    background: "var(--primary)",
                    color: "#fff",
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  Save Address & Continue
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Item Prompt Modal */}
        {showItemPrompt && pendingItem && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
            }}
          >
            <div
              style={{
                background: "var(--bg2)",
                borderRadius: 16,
                padding: 32,
                width: 520,
                boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
              }}
            >
              <h3 style={{ color: "var(--text)", marginBottom: 6 }}>
                Add Item Details
              </h3>
              <p
                style={{
                  color: "var(--text3)",
                  fontSize: 13,
                  marginBottom: 24,
                }}
              >
                <strong style={{ color: "var(--primary)" }}>
                  {pendingItem.name}
                </strong>{" "}
                is a new item. Fill in the key details so it gets saved
                correctly — or skip to add it as-is.
              </p>

              {/* Name */}
              <div style={{ marginBottom: 12 }}>
                <label
                  style={{
                    display: "block",
                    fontSize: 11,
                    fontWeight: 700,
                    color: "var(--text3)",
                    marginBottom: 6,
                    textTransform: "uppercase",
                  }}
                >
                  Item Name
                </label>
                <input
                  autoFocus
                  style={{
                    width: "100%",
                    background: "var(--bg)",
                    border: "1px solid var(--border2)",
                    borderRadius: 8,
                    padding: "9px 12px",
                    color: "var(--text)",
                    fontSize: 13,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                  value={pendingItem.name}
                  onChange={(e) =>
                    setPendingItem((p) => ({ ...p, name: e.target.value }))
                  }
                />
              </div>

              {/* Type + Unit */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginBottom: 12,
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "var(--text3)",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    Type
                  </label>
                  <select
                    style={{
                      width: "100%",
                      background: "var(--bg)",
                      border: "1px solid var(--border2)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                    value={pendingItem.type}
                    onChange={(e) =>
                      setPendingItem((p) => ({ ...p, type: e.target.value }))
                    }
                  >
                    <option value="service">Service</option>
                    <option value="product">Product</option>
                  </select>
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "var(--text3)",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    Unit
                  </label>
                  <select
                    style={{
                      width: "100%",
                      background: "var(--bg)",
                      border: "1px solid var(--border2)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                    value={pendingItem.unit}
                    onChange={(e) =>
                      setPendingItem((p) => ({ ...p, unit: e.target.value }))
                    }
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Rate + Tax */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginBottom: 12,
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "var(--text3)",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    Sale Rate (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    style={{
                      width: "100%",
                      background: "var(--bg)",
                      border: "1px solid var(--border2)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                    placeholder="0.00"
                    value={pendingItem.saleRate}
                    onChange={(e) =>
                      setPendingItem((p) => ({
                        ...p,
                        saleRate: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "var(--text3)",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    GST %
                  </label>
                  <select
                    style={{
                      width: "100%",
                      background: "var(--bg)",
                      border: "1px solid var(--border2)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                    value={pendingItem.taxRate}
                    onChange={(e) =>
                      setPendingItem((p) => ({
                        ...p,
                        taxRate: +e.target.value,
                      }))
                    }
                  >
                    {GST_RATES.map((r) => (
                      <option key={r} value={r}>
                        {r}%
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* HSN/SAC + Description */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 2fr",
                  gap: 12,
                  marginBottom: 24,
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "var(--text3)",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    HSN / SAC Code
                  </label>
                  <input
                    style={{
                      width: "100%",
                      background: "var(--bg)",
                      border: "1px solid var(--border2)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                    placeholder="e.g. 998314"
                    value={pendingItem.hsnCode}
                    onChange={(e) =>
                      setPendingItem((p) => ({ ...p, hsnCode: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "var(--text3)",
                      marginBottom: 6,
                      textTransform: "uppercase",
                    }}
                  >
                    Description
                  </label>
                  <input
                    style={{
                      width: "100%",
                      background: "var(--bg)",
                      border: "1px solid var(--border2)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      color: "var(--text)",
                      fontSize: 13,
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                    placeholder="Short description (optional)"
                    value={pendingItem.description}
                    onChange={(e) =>
                      setPendingItem((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div
                style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}
              >
                {/* Skip — just add name to line item without saving to DB */}
                <button
                  type="button"
                  onClick={() => {
                    updateLine(pendingItemIdx, "name", pendingItem.name);
                    setShowItemPrompt(false);
                    setPendingItem(null);
                    setPendingItemIdx(null);
                  }}
                  style={{
                    padding: "9px 20px",
                    borderRadius: 8,
                    border: "1px solid var(--border2)",
                    background: "transparent",
                    color: "var(--text2)",
                    cursor: "pointer",
                    fontSize: 13,
                  }}
                >
                  Skip, just use name
                </button>

                {/* Save to DB and select on line */}
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await api.post("/items", {
                        name: pendingItem.name,
                        type: pendingItem.type,
                        unit: pendingItem.unit,
                        saleRate: parseFloat(pendingItem.saleRate) || 0,
                        taxRate: pendingItem.taxRate,
                        hsnCode: pendingItem.hsnCode,
                        sacCode: pendingItem.hsnCode,
                        description: pendingItem.description,
                        currentStock: 0,
                      });
                      setItems((prev) => [...prev, res.data]);
                      selectItem(pendingItemIdx, res.data);
                      toast.success(`"${pendingItem.name}" saved to items`);
                    } catch (err) {
                      toast.error("Could not save item");
                    } finally {
                      setShowItemPrompt(false);
                      setPendingItem(null);
                      setPendingItemIdx(null);
                    }
                  }}
                  style={{
                    padding: "9px 20px",
                    borderRadius: 8,
                    border: "none",
                    background: "var(--primary)",
                    color: "#fff",
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  Save Item & Add to Invoice
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Missing Business Details Prompt */}
        {showBusinessPrompt && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
            }}
          >
            <div
              style={{
                background: "var(--bg2)",
                borderRadius: 16,
                padding: 32,
                width: 500,
                boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    background: "rgba(245,158,11,0.15)",
                    borderRadius: 10,
                    padding: 10,
                  }}
                >
                  <AlertTriangle size={20} color="#f59e0b" />
                </div>
                <h3 style={{ color: "var(--text)", margin: 0 }}>
                  Complete Your Business Profile
                </h3>
              </div>
              <p
                style={{
                  color: "var(--text3)",
                  fontSize: 13,
                  marginBottom: 24,
                  lineHeight: 1.6,
                }}
              >
                Some important details are missing from your profile. These
                appear on every invoice — fill them now or skip and add later
                from Settings.
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginBottom: 12,
                }}
              >
                {!user?.gstin && (
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 11,
                        fontWeight: 700,
                        color: "var(--text3)",
                        marginBottom: 6,
                        textTransform: "uppercase",
                      }}
                    >
                      GSTIN <span style={{ color: "#f59e0b" }}>*</span>
                    </label>
                    <input
                      style={{
                        width: "100%",
                        background: "var(--bg)",
                        border: "1px solid var(--border2)",
                        borderRadius: 8,
                        padding: "9px 12px",
                        color: "var(--text)",
                        fontSize: 13,
                        outline: "none",
                        boxSizing: "border-box",
                        fontFamily: "monospace",
                      }}
                      placeholder="22AAAAA0000A1Z5"
                      maxLength={15}
                      value={businessDetails.gstin}
                      onChange={(e) =>
                        setBusinessDetails((p) => ({
                          ...p,
                          gstin: e.target.value.toUpperCase(),
                        }))
                      }
                    />
                  </div>
                )}
                {!user?.pan && (
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 11,
                        fontWeight: 700,
                        color: "var(--text3)",
                        marginBottom: 6,
                        textTransform: "uppercase",
                      }}
                    >
                      PAN <span style={{ color: "#f59e0b" }}>*</span>
                    </label>
                    <input
                      style={{
                        width: "100%",
                        background: "var(--bg)",
                        border: "1px solid var(--border2)",
                        borderRadius: 8,
                        padding: "9px 12px",
                        color: "var(--text)",
                        fontSize: 13,
                        outline: "none",
                        boxSizing: "border-box",
                        fontFamily: "monospace",
                      }}
                      placeholder="AAAAA0000A"
                      maxLength={10}
                      value={businessDetails.pan}
                      onChange={(e) =>
                        setBusinessDetails((p) => ({
                          ...p,
                          pan: e.target.value.toUpperCase(),
                        }))
                      }
                    />
                  </div>
                )}
                {!user?.phone && (
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 11,
                        fontWeight: 700,
                        color: "var(--text3)",
                        marginBottom: 6,
                        textTransform: "uppercase",
                      }}
                    >
                      Phone
                    </label>
                    <input
                      style={{
                        width: "100%",
                        background: "var(--bg)",
                        border: "1px solid var(--border2)",
                        borderRadius: 8,
                        padding: "9px 12px",
                        color: "var(--text)",
                        fontSize: 13,
                        outline: "none",
                        boxSizing: "border-box",
                      }}
                      placeholder="+91 98765 43210"
                      value={businessDetails.phone}
                      onChange={(e) =>
                        setBusinessDetails((p) => ({
                          ...p,
                          phone: e.target.value,
                        }))
                      }
                    />
                  </div>
                )}
                {!user?.address && (
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label
                      style={{
                        display: "block",
                        fontSize: 11,
                        fontWeight: 700,
                        color: "var(--text3)",
                        marginBottom: 6,
                        textTransform: "uppercase",
                      }}
                    >
                      Business Address
                    </label>
                    <input
                      style={{
                        width: "100%",
                        background: "var(--bg)",
                        border: "1px solid var(--border2)",
                        borderRadius: 8,
                        padding: "9px 12px",
                        color: "var(--text)",
                        fontSize: 13,
                        outline: "none",
                        boxSizing: "border-box",
                      }}
                      placeholder="Building, Street, City, State, Pincode"
                      value={businessDetails.address}
                      onChange={(e) =>
                        setBusinessDetails((p) => ({
                          ...p,
                          address: e.target.value,
                        }))
                      }
                    />
                  </div>
                )}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 12,
                  justifyContent: "flex-end",
                  marginTop: 24,
                }}
              >
                <button
                  type="button"
                  onClick={() => handleBusinessPromptContinue(true)}
                  style={{
                    padding: "9px 20px",
                    borderRadius: 8,
                    border: "1px solid var(--border2)",
                    background: "transparent",
                    color: "var(--text2)",
                    cursor: "pointer",
                    fontSize: 13,
                  }}
                >
                  Skip for now
                </button>
                <button
                  type="button"
                  onClick={() => handleBusinessPromptContinue(false)}
                  style={{
                    padding: "9px 20px",
                    borderRadius: 8,
                    border: "none",
                    background: "var(--primary)",
                    color: "#fff",
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  Save & Continue
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
