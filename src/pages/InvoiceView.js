import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Edit2,
  Printer,
  ArrowLeft,
  CheckCircle,
  X,
  RotateCcw,
  FileText,
} from "lucide-react";
import api from "../utils/api";
import toast from "react-hot-toast";
import {
  formatCurrency,
  formatDate,
  getStatusBadge,
  numberToWords,
  PAYMENT_METHODS,
} from "../utils/helpers";

const TYPE_CONFIG = {
  invoice: {
    title: "Invoice",
    endpoint: "invoices",
    canPay: true,
    canConvert: false,
  },
  quotation: {
    title: "Quotation",
    endpoint: "quotations",
    canPay: false,
    canConvert: true,
  },
  proforma: {
    title: "Proforma Invoice",
    endpoint: "proformas",
    canPay: false,
    canConvert: true,
  },
  purchase_order: {
    title: "Purchase Order",
    endpoint: "purchase-orders",
    canPay: false,
    canConvert: false,
  },
  purchase_bill: {
    title: "Purchase Bill",
    endpoint: "purchase-bills",
    canPay: true,
    canConvert: false,
  },
  delivery_challan: {
    title: "Delivery Challan",
    endpoint: "delivery-challans",
    canPay: false,
    canConvert: false,
  },
  credit_note: {
    title: "Credit Note",
    endpoint: "credit-notes",
    canPay: false,
    canConvert: false,
  },
  debit_note: {
    title: "Debit Note",
    endpoint: "debit-notes",
    canPay: false,
    canConvert: false,
  },
};

function PaymentModal({ doc, onClose, onSave }) {
  const [form, setForm] = useState({
    amount: doc.balanceDue || 0,
    method: "Cash",
    date: new Date().toISOString().split("T")[0],
    reference: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post(
        `/${TYPE_CONFIG[doc.type]?.endpoint || "invoices"}/${doc._id}/payment`,
        form,
      );
      onSave(res.data);
      toast.success("Payment recorded!");
      onClose();
    } catch {
      toast.error("Failed");
    } finally {
      setSaving(false);
    }
  };
  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal modal-sm">
        <div className="modal-header">
          <span className="modal-title">Record Payment</span>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row cols-2">
              <div className="form-group">
                <label className="form-label">Amount (₹)</label>
                <input
                  className="form-control"
                  type="number"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) =>
                    setForm({ ...form, amount: +e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  className="form-control"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select
                className="form-control"
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Reference No.</label>
              <input
                className="form-control"
                value={form.reference}
                onChange={(e) =>
                  setForm({ ...form, reference: e.target.value })
                }
                placeholder="UTR/Cheque no."
              />
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea
                className="form-control"
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-success" disabled={saving}>
              <CheckCircle size={14} />
              {saving ? "Saving..." : "Record Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function InvoiceView({ type }) {
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.invoice;
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    api
      .get(`/${config.endpoint}/${id}`)
      .then((res) => setDoc(res.data))
      .catch(() => toast.error("Failed to load"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleConvert = async () => {
    if (!window.confirm("Convert to Invoice?")) return;
    try {
      const res = await api.post(`/${config.endpoint}/${id}/convert`);
      toast.success("Converted to invoice!");
      navigate(`/invoices/${res.data._id}`);
    } catch {
      toast.error("Conversion failed");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this document?")) return;
    try {
      await api.delete(`/${config.endpoint}/${id}`);
      toast.success("Deleted");
      navigate(`/${config.endpoint}`);
    } catch {
      toast.error("Delete failed");
    }
  };

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: 60 }}>
        <div className="spinner" style={{ margin: "0 auto" }}></div>
      </div>
    );
  if (!doc)
    return (
      <div className="empty-state">
        <h3>Document not found</h3>
      </div>
    );

  const isInterstate = doc.isInterstate;
  const entityName =
    doc.client?.companyName || doc.vendor?.companyName || doc.clientName || "-";

  return (
    <div>
      <div className="page-header no-print">
        <div className="flex-center gap-12">
          <button className="btn-icon" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1>
              {config.title} #{doc.number}
            </h1>
            <div className="flex-center gap-8" style={{ marginTop: 4 }}>
              <span className={`badge ${getStatusBadge(doc.status)}`}>
                {doc.status}
              </span>
              <span className="text-muted text-sm">{formatDate(doc.date)}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-8 no-print">
          {config.canConvert && doc.status !== "converted" && (
            <button className="btn btn-success" onClick={handleConvert}>
              <FileText size={14} />
              Convert to Invoice
            </button>
          )}
          {config.canPay &&
            doc.status !== "paid" &&
            doc.status !== "cancelled" && (
              <button
                className="btn btn-success"
                onClick={() => setShowPayment(true)}
              >
                <CheckCircle size={14} />
                Record Payment
              </button>
            )}
          <Link
            to={`/${config.endpoint}/${id}/edit`}
            className="btn btn-secondary"
          >
            <Edit2 size={14} />
            Edit
          </Link>
          <button className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={14} />
            Print
          </button>
          <button className="btn btn-danger" onClick={handleDelete}>
            <X size={14} />
            Delete
          </button>
        </div>
      </div>

      {/* Invoice Preview */}
      <div
        className="card invoice-preview-wrapper"
        style={{ background: "var(--bg2)", border: "1px solid var(--border)" }}
      >
        <div
          className="invoice-preview"
          style={{
            background: "white",
            color: "#1a1a1a",
            padding: 40,
            maxWidth: 800,
            margin: "0 auto",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 32,
              borderBottom: "3px solid #6366f1",
              paddingBottom: 24,
            }}
          >
            <div>
              {doc.user?.businessName && (
                <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>
                  {doc.user.businessName}
                </div>
              )}
              {doc.user?.gstin && (
                <div style={{ fontSize: 12, color: "#666" }}>
                  GSTIN: <strong>{doc.user.gstin}</strong>
                </div>
              )}
              {doc.user?.phone && (
                <div style={{ fontSize: 12, color: "#666" }}>
                  📞 {doc.user.phone}
                </div>
              )}
              {doc.user?.address && (
                <div style={{ fontSize: 12, color: "#666", maxWidth: 250 }}>
                  {doc.user.address}
                </div>
              )}
            </div>
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  color: "#6366f1",
                  letterSpacing: -1,
                }}
              >
                {config.title.toUpperCase()}
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>
                #{doc.number}
              </div>
              <div style={{ fontSize: 12, color: "#666", marginTop: 8 }}>
                Date: <strong>{formatDate(doc.date)}</strong>
              </div>
              {doc.dueDate && (
                <div
                  style={{
                    fontSize: 12,
                    color: doc.status === "overdue" ? "#ef4444" : "#666",
                  }}
                >
                  Due: <strong>{formatDate(doc.dueDate)}</strong>
                </div>
              )}
              {doc.validTill && (
                <div style={{ fontSize: 12, color: "#666" }}>
                  Valid Till: <strong>{formatDate(doc.validTill)}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Bill To/From */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 24,
              marginBottom: 24,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "#888",
                  marginBottom: 6,
                }}
              >
                {doc.vendor ? "Bill From" : "Bill To"}
              </div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{entityName}</div>
              {doc.clientAddress && (
                <div style={{ fontSize: 12, color: "#555", marginTop: 2 }}>
                  {doc.clientAddress}
                </div>
              )}
              {doc.clientGstin && (
                <div style={{ fontSize: 12, marginTop: 2 }}>
                  GSTIN: <strong>{doc.clientGstin}</strong>
                </div>
              )}
            </div>
            <div style={{ textAlign: "right" }}>
              {doc.placeOfSupply && (
                <div style={{ fontSize: 12 }}>
                  Place of Supply: <strong>{doc.placeOfSupply}</strong>
                </div>
              )}
              {doc.reverseCharge && (
                <div style={{ fontSize: 12, color: "#f59e0b" }}>
                  ⚠ Reverse Charge Applicable
                </div>
              )}
              {doc.eWayBillNo && (
                <div style={{ fontSize: 12 }}>
                  E-Way Bill: <strong>{doc.eWayBillNo}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Line Items Table */}
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: 20,
            }}
          >
            <thead>
              <tr style={{ background: "#6366f1", color: "white" }}>
                <th
                  style={{
                    padding: "10px 12px",
                    textAlign: "left",
                    fontSize: 11,
                    fontWeight: 700,
                    background: "#efefef",
                  }}
                >
                  #
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    textAlign: "left",
                    fontSize: 11,
                    fontWeight: 700,
                    background: "#efefef",
                  }}
                >
                  Item / Description
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 700,
                    background: "#efefef",
                  }}
                >
                  HSN/SAC
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 700,
                    background: "#efefef",
                  }}
                >
                  Qty
                </th>
                <th
                  style={{
                    padding: "10px 12px",
                    textAlign: "right",
                    fontSize: 11,
                    fontWeight: 700,
                    background: "#efefef",
                  }}
                >
                  Rate
                </th>
                {!isInterstate ? (
                  <>
                    <th
                      style={{
                        padding: "10px 12px",
                        textAlign: "right",
                        fontSize: 11,
                        fontWeight: 700,
                        background: "#efefef",
                      }}
                    >
                      CGST
                    </th>
                    <th
                      style={{
                        padding: "10px 12px",
                        textAlign: "right",
                        fontSize: 11,
                        fontWeight: 700,
                        background: "#efefef",
                      }}
                    >
                      SGST
                    </th>
                  </>
                ) : (
                  <th
                    style={{
                      padding: "10px 12px",
                      textAlign: "right",
                      fontSize: 11,
                      fontWeight: 700,
                      background: "#efefef",
                    }}
                  >
                    IGST
                  </th>
                )}
                <th
                  style={{
                    padding: "10px 12px",
                    textAlign: "right",
                    fontSize: 11,
                    fontWeight: 700,
                    background: "#efefef",
                  }}
                >
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {doc.lineItems?.map((line, i) => (
                <tr
                  key={i}
                  style={{
                    borderBottom: "1px solid #eee",
                    background: i % 2 === 0 ? "#ffffff" : "#f9f9ff",
                  }}
                >
                  <td
                    style={{ padding: "9px 12px", fontSize: 12, color: "#888" }}
                  >
                    {i + 1}
                  </td>
                  <td style={{ padding: "9px 12px" }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>
                      {line.name}
                    </div>
                    {line.description && (
                      <div style={{ fontSize: 11, color: "#888" }}>
                        {line.description}
                      </div>
                    )}
                  </td>
                  <td
                    style={{
                      padding: "9px 12px",
                      textAlign: "center",
                      fontSize: 12,
                    }}
                  >
                    {line.hsnCode || "-"}
                  </td>
                  <td
                    style={{
                      padding: "9px 12px",
                      textAlign: "center",
                      fontSize: 12,
                    }}
                  >
                    {line.quantity} {line.unit}
                  </td>
                  <td
                    style={{
                      padding: "9px 12px",
                      textAlign: "right",
                      fontSize: 12,
                      fontFamily: "monospace",
                    }}
                  >
                    {formatCurrency(line.rate)}
                  </td>
                  {!isInterstate ? (
                    <>
                      <td
                        style={{
                          padding: "9px 12px",
                          textAlign: "right",
                          fontSize: 12,
                          fontFamily: "monospace",
                        }}
                      >
                        {formatCurrency(line.cgst)}
                        <br />
                        <span style={{ fontSize: 10, color: "#888" }}>
                          {line.taxRate / 2}%
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "9px 12px",
                          textAlign: "right",
                          fontSize: 12,
                          fontFamily: "monospace",
                        }}
                      >
                        {formatCurrency(line.sgst)}
                        <br />
                        <span style={{ fontSize: 10, color: "#888" }}>
                          {line.taxRate / 2}%
                        </span>
                      </td>
                    </>
                  ) : (
                    <td
                      style={{
                        padding: "9px 12px",
                        textAlign: "right",
                        fontSize: 12,
                        fontFamily: "monospace",
                      }}
                    >
                      {formatCurrency(line.igst)}
                      <br />
                      <span style={{ fontSize: 10, color: "#888" }}>
                        {line.taxRate}%
                      </span>
                    </td>
                  )}
                  <td
                    style={{
                      padding: "9px 12px",
                      textAlign: "right",
                      fontWeight: 700,
                      fontSize: 13,
                      fontFamily: "monospace",
                    }}
                  >
                    {formatCurrency(line.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: 20,
            }}
          >
            <div style={{ minWidth: 280 }}>
              {[
                ["Subtotal", doc.subtotal],
                doc.totalDiscount > 0 ? ["Discount", -doc.totalDiscount] : null,
                doc.totalCgst > 0 ? ["CGST", doc.totalCgst] : null,
                doc.totalSgst > 0 ? ["SGST", doc.totalSgst] : null,
                doc.totalIgst > 0 ? ["IGST", doc.totalIgst] : null,
                doc.shippingCharges > 0
                  ? ["Shipping", doc.shippingCharges]
                  : null,
                doc.otherCharges > 0
                  ? ["Other Charges", doc.otherCharges]
                  : null,
                Math.abs(doc.roundOff) > 0.001
                  ? ["Round Off", doc.roundOff]
                  : null,
              ]
                .filter(Boolean)
                .map(([label, val]) => (
                  <div
                    key={label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "4px 0",
                      fontSize: 13,
                      color: "#555",
                    }}
                  >
                    <span>{label}</span>
                    <span style={{ fontFamily: "monospace" }}>
                      {formatCurrency(val)}
                    </span>
                  </div>
                ))}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderTop: "2px solid #6366f1",
                  marginTop: 8,
                  paddingTop: 8,
                  fontSize: 16,
                  fontWeight: 800,
                }}
              >
                <span>Total</span>
                <span style={{ fontFamily: "monospace", color: "#6366f1" }}>
                  {formatCurrency(doc.totalAmount)}
                </span>
              </div>
              {doc.amountPaid > 0 && (
                <>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "4px 0",
                      fontSize: 13,
                      color: "#10b981",
                    }}
                  >
                    <span>Paid</span>
                    <span style={{ fontFamily: "monospace" }}>
                      - {formatCurrency(doc.amountPaid)}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "4px 0",
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#ef4444",
                    }}
                  >
                    <span>Balance Due</span>
                    <span style={{ fontFamily: "monospace" }}>
                      {formatCurrency(doc.balanceDue)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Amount in words */}
          <div
            style={{
              background: "#f8f9ff",
              borderRadius: 8,
              padding: "10px 14px",
              marginBottom: 20,
              fontSize: 12,
              color: "#555",
            }}
          >
            <strong>Amount in Words: </strong>
            {numberToWords(doc.totalAmount)}
          </div>

          {/* Authorized Signatory + Notes */}
          <div
            style={{
              marginTop: 32,
              borderTop: "1px solid #e0e0e0",
              paddingTop: 20,
            }}
          >
            {/* Authorized Signatory */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: 32,
              }}
            >
              <div style={{ textAlign: "center", minWidth: 200 }}>
                <div
                  style={{
                    height: 70,
                    borderBottom: "1px solid #333",
                    marginBottom: 8,
                  }}
                ></div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#333" }}>
                  Authorized Signatory
                </div>
              </div>
            </div>

            {/* GST Declaration Note */}
            <div
              style={{
                borderTop: "1px dashed #ccc",
                paddingTop: 16,
                marginTop: 8,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#333",
                  marginBottom: 8,
                  letterSpacing: "0.3px",
                }}
              >
                Note:
              </div>
              <p
                style={{
                  fontSize: 10.5,
                  color: "#444",
                  lineHeight: 1.7,
                  marginBottom: 16,
                }}
              >
                I/We hereby certify that my/our registration Certificate under
                GOODS AND SERVICE TAX ACT 2017, is in force on the date on which
                the sale of the goods specified in this tax invoice is made by
                me/us and the transaction of sale covered by this tax invoice
                has been effected by me/us and it shall be accounted for in the
                turnover of sale filling of return and the due tax if any
                payable on the sale has been paid or shall be paid.
              </p>

              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#333",
                  marginBottom: 8,
                  letterSpacing: "0.3px",
                }}
              >
                TERMS AND CONDITIONS:
              </div>
              <ol
                style={{
                  fontSize: 10.5,
                  color: "#444",
                  lineHeight: 1.9,
                  paddingLeft: 16,
                  margin: 0,
                }}
              >
                <li>
                  Goods once sold will not be accepted without prior approval.
                </li>
                <li>Rate will be inclusive of loading only.</li>
                <li>Our responsibility ceases when goods leave our godown.</li>
                <li>
                  24% interest will be charged in case if payment not made
                  within allowed credit period.
                </li>
                <li>Transport will be extra at actual.</li>
              </ol>
            </div>
          </div>

          {/* Bank details */}
          {doc.user?.bankAccountNo && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 20,
                marginBottom: 20,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#888",
                    marginBottom: 6,
                  }}
                >
                  Bank Details
                </div>
                <div style={{ fontSize: 12 }}>
                  Bank: <strong>{doc.user.bankName}</strong>
                </div>
                <div style={{ fontSize: 12 }}>
                  A/C: <strong>{doc.user.bankAccountNo}</strong>
                </div>
                <div style={{ fontSize: 12 }}>
                  IFSC: <strong>{doc.user.bankIfsc}</strong>
                </div>
              </div>
              {doc.user?.upiId && (
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      color: "#888",
                      marginBottom: 6,
                    }}
                  >
                    UPI Payment
                  </div>
                  <div style={{ fontSize: 12 }}>
                    UPI ID: <strong>{doc.user.upiId}</strong>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Notes & Terms */}
          {doc.notes && (
            <div style={{ marginBottom: 12 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "#888",
                  marginBottom: 4,
                }}
              >
                Notes
              </div>
              <div style={{ fontSize: 12, color: "#555" }}>{doc.notes}</div>
            </div>
          )}
          {doc.termsConditions && (
            <div style={{ borderTop: "1px solid #eee", paddingTop: 12 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "#888",
                  marginBottom: 4,
                }}
              >
                Terms & Conditions
              </div>
              <div style={{ fontSize: 12, color: "#555" }}>
                {doc.termsConditions}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Payments section */}
      {doc.payments?.length > 0 && (
        <div className="card no-print" style={{ marginTop: 16 }}>
          <div className="card-header">
            <span className="card-title">Payment History</span>
          </div>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Reference</th>
              </tr>
            </thead>
            <tbody>
              {doc.payments.map((p, i) => (
                <tr key={i}>
                  <td>{formatDate(p.date)}</td>
                  <td className="font-mono">{formatCurrency(p.amount)}</td>
                  <td>{p.method}</td>
                  <td className="text-muted">{p.reference || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showPayment && (
        <PaymentModal
          doc={doc}
          onClose={() => setShowPayment(false)}
          onSave={(updated) => {
            setDoc(updated);
            setShowPayment(false);
          }}
        />
      )}
    </div>
  );
}
