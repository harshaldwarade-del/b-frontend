import React, { useState, useEffect, useRef } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { INDIAN_STATES } from "../utils/helpers";
import toast from "react-hot-toast";
import {
  Building2,
  CreditCard,
  FileText,
  Image,
  Save,
  Eye,
  AlertTriangle,
} from "lucide-react";

const tabs = [
  { id: "business", label: "Business Profile", icon: Building2 },
  { id: "bank", label: "Bank Details", icon: CreditCard },
  { id: "invoice", label: "Invoice Settings", icon: FileText },
  { id: "appearance", label: "Logo & Appearance", icon: Image },
  { id: "danger", label: "Danger Zone", icon: AlertTriangle },
];

export default function Settings() {
  const { user, updateUser, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("business");
  const [loading, setLoading] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [confirmText2, setConfirmText2] = useState("");
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    businessName: "",
    ownerName: "",
    email: "",
    phone: "",
    gstin: "",
    pan: "",
    address: { street: "", city: "", state: "", pincode: "", country: "India" },
    bank: {
      accountName: "",
      accountNumber: "",
      bankName: "",
      ifsc: "",
      branch: "",
      upiId: "",
    },
    invoicePrefix: "INV",
    quotationPrefix: "QUO",
    proformaPrefix: "PRO",
    purchaseOrderPrefix: "PO",
    purchaseBillPrefix: "PB",
    deliveryChallanPrefix: "DC",
    creditNotePrefix: "CN",
    debitNotePrefix: "DN",
    defaultTerms: "",
    defaultNotes: "",
    invoiceFooter: "",
    currency: "INR",
    dateFormat: "DD/MM/YYYY",
    logoUrl: "",
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get("/settings");
        const u = res.data;
        setForm({
          businessName: u.businessName || "",
          ownerName: u.ownerName || "",
          email: u.email || "",
          phone: u.phone || "",
          gstin: u.gstin || "",
          pan: u.pan || "",
          address: u.address || {
            street: "",
            city: "",
            state: "",
            pincode: "",
            country: "India",
          },
          bank: u.bank || {
            accountName: "",
            accountNumber: "",
            bankName: "",
            ifsc: "",
            branch: "",
            upiId: "",
          },
          invoicePrefix: u.invoicePrefix || "INV",
          quotationPrefix: u.quotationPrefix || "QUO",
          proformaPrefix: u.proformaPrefix || "PRO",
          purchaseOrderPrefix: u.purchaseOrderPrefix || "PO",
          purchaseBillPrefix: u.purchaseBillPrefix || "PB",
          deliveryChallanPrefix: u.deliveryChallanPrefix || "DC",
          creditNotePrefix: u.creditNotePrefix || "CN",
          debitNotePrefix: u.debitNotePrefix || "DN",
          defaultTerms: u.defaultTerms || "",
          defaultNotes: u.defaultNotes || "",
          invoiceFooter: u.invoiceFooter || "",
          currency: u.currency || "INR",
          dateFormat: u.dateFormat || "DD/MM/YYYY",
          logoUrl: u.logoUrl || "",
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchSettings();
  }, []);

  const set = (field, value) => setForm((p) => ({ ...p, [field]: value }));
  const setAddr = (field, value) =>
    setForm((p) => ({ ...p, address: { ...p.address, [field]: value } }));
  const setBank = (field, value) =>
    setForm((p) => ({ ...p, bank: { ...p.bank, [field]: value } }));

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await api.put("/settings", form);
      updateUser && updateUser(res.data);
      toast.success("Settings saved successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  const renderBusiness = () => (
    <div className="settings-section">
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Business Name *</label>
          <input
            className="form-input"
            value={form.businessName}
            onChange={(e) => set("businessName", e.target.value)}
            placeholder="Your Business Name"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Owner Name</label>
          <input
            className="form-input"
            value={form.ownerName}
            onChange={(e) => set("ownerName", e.target.value)}
            placeholder="Owner / Contact Person"
          />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Email</label>
          <input
            className="form-input"
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="business@email.com"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Phone</label>
          <input
            className="form-input"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="+91 XXXXX XXXXX"
          />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">GSTIN</label>
          <input
            className="form-input"
            value={form.gstin}
            onChange={(e) => set("gstin", e.target.value.toUpperCase())}
            placeholder="22AAAAA0000A1Z5"
            maxLength={15}
          />
        </div>
        <div className="form-group">
          <label className="form-label">PAN</label>
          <input
            className="form-input"
            value={form.pan}
            onChange={(e) => set("pan", e.target.value.toUpperCase())}
            placeholder="AAAAA0000A"
            maxLength={10}
          />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Street Address</label>
        <input
          className="form-input"
          value={form.address.street}
          onChange={(e) => setAddr("street", e.target.value)}
          placeholder="Building, Street"
        />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">City</label>
          <input
            className="form-input"
            value={form.address.city}
            onChange={(e) => setAddr("city", e.target.value)}
            placeholder="City"
          />
        </div>
        <div className="form-group">
          <label className="form-label">State</label>
          <select
            className="form-input"
            value={form.address.state}
            onChange={(e) => setAddr("state", e.target.value)}
          >
            <option value="">Select State</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Pincode</label>
          <input
            className="form-input"
            value={form.address.pincode}
            onChange={(e) => setAddr("pincode", e.target.value)}
            placeholder="400001"
            maxLength={6}
          />
        </div>
      </div>
    </div>
  );

  const renderBank = () => (
    <div className="settings-section">
      <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 24 }}>
        Bank details will appear on invoices for payment reference.
      </p>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Account Holder Name</label>
          <input
            className="form-input"
            value={form.bank.accountName}
            onChange={(e) => setBank("accountName", e.target.value)}
            placeholder="Name as per bank"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Account Number</label>
          <input
            className="form-input"
            value={form.bank.accountNumber}
            onChange={(e) => setBank("accountNumber", e.target.value)}
            placeholder="Account Number"
          />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Bank Name</label>
          <input
            className="form-input"
            value={form.bank.bankName}
            onChange={(e) => setBank("bankName", e.target.value)}
            placeholder="State Bank of India"
          />
        </div>
        <div className="form-group">
          <label className="form-label">IFSC Code</label>
          <input
            className="form-input"
            value={form.bank.ifsc}
            onChange={(e) => setBank("ifsc", e.target.value.toUpperCase())}
            placeholder="SBIN0001234"
          />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Branch</label>
          <input
            className="form-input"
            value={form.bank.branch}
            onChange={(e) => setBank("branch", e.target.value)}
            placeholder="Branch Name"
          />
        </div>
        <div className="form-group">
          <label className="form-label">UPI ID</label>
          <input
            className="form-input"
            value={form.bank.upiId}
            onChange={(e) => setBank("upiId", e.target.value)}
            placeholder="yourname@upi"
          />
        </div>
      </div>
    </div>
  );

  const renderInvoice = () => (
    <div className="settings-section">
      <h3 style={{ color: "var(--text-primary)", marginBottom: 8 }}>
        Document Number Prefixes
      </h3>
      <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 20 }}>
        Set the prefix for auto-generated document numbers (e.g. INV-0001,
        QUO-0001)
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 16,
          marginBottom: 32,
        }}
      >
        {[
          ["invoicePrefix", "Sales Invoice"],
          ["quotationPrefix", "Quotation"],
          ["proformaPrefix", "Proforma Invoice"],
          ["purchaseOrderPrefix", "Purchase Order"],
          ["purchaseBillPrefix", "Purchase Bill"],
          ["deliveryChallanPrefix", "Delivery Challan"],
          ["creditNotePrefix", "Credit Note"],
          ["debitNotePrefix", "Debit Note"],
        ].map(([key, label]) => (
          <div key={key} className="form-group" style={{ margin: 0 }}>
            <label className="form-label">{label}</label>
            <input
              className="form-input"
              value={form[key]}
              onChange={(e) => set(key, e.target.value.toUpperCase())}
              placeholder={key.replace("Prefix", "").toUpperCase()}
              maxLength={6}
            />
          </div>
        ))}
      </div>

      <h3 style={{ color: "var(--text-primary)", marginBottom: 16 }}>
        Default Content
      </h3>
      <div className="form-group">
        <label className="form-label">Default Terms & Conditions</label>
        <textarea
          className="form-input"
          rows={4}
          value={form.defaultTerms}
          onChange={(e) => set("defaultTerms", e.target.value)}
          placeholder="e.g. Payment due within 30 days. Goods once sold cannot be returned..."
        />
      </div>
      <div className="form-group">
        <label className="form-label">Default Notes</label>
        <textarea
          className="form-input"
          rows={3}
          value={form.defaultNotes}
          onChange={(e) => set("defaultNotes", e.target.value)}
          placeholder="e.g. Thank you for your business!"
        />
      </div>
      <div className="form-group">
        <label className="form-label">Invoice Footer</label>
        <input
          className="form-input"
          value={form.invoiceFooter}
          onChange={(e) => set("invoiceFooter", e.target.value)}
          placeholder="e.g. This is a computer generated invoice"
        />
      </div>
    </div>
  );

  const renderAppearance = () => (
    <div className="settings-section">
      <div className="form-group">
        <label className="form-label">Logo URL</label>
        <input
          className="form-input"
          value={form.logoUrl}
          onChange={(e) => set("logoUrl", e.target.value)}
          placeholder="https://your-logo-url.com/logo.png"
        />
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 6 }}>
          Paste a URL to your business logo. It will appear on all printed
          documents.
        </p>
      </div>
      {form.logoUrl && (
        <div className="card" style={{ display: "inline-block", padding: 16 }}>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: 12,
              marginBottom: 8,
            }}
          >
            Preview
          </p>
          <img
            src={form.logoUrl}
            alt="Logo"
            style={{ maxHeight: 80, maxWidth: 200, objectFit: "contain" }}
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        </div>
      )}

      <h3 style={{ color: "var(--text-primary)", margin: "24px 0 16px" }}>
        Preferences
      </h3>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Currency</label>
          <select
            className="form-input"
            value={form.currency}
            onChange={(e) => set("currency", e.target.value)}
          >
            <option value="INR">INR (₹) — Indian Rupee</option>
            <option value="USD">USD ($) — US Dollar</option>
            <option value="EUR">EUR (€) — Euro</option>
            <option value="GBP">GBP (£) — British Pound</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Date Format</label>
          <select
            className="form-input"
            value={form.dateFormat}
            onChange={(e) => set("dateFormat", e.target.value)}
          >
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </div>
      </div>
    </div>
  );

  const renderDanger = () => (
    <div className="settings-section">
      {/* Delete All Data */}
      <div
        style={{
          border: "1px solid #f87171",
          borderRadius: 12,
          padding: 24,
          marginBottom: 24,
        }}
      >
        <h3 style={{ color: "#ef4444", marginBottom: 8 }}>Delete All Data</h3>
        <p
          style={{
            color: "var(--text3)",
            fontSize: 13,
            marginBottom: 20,
            lineHeight: 1.6,
          }}
        >
          This will permanently delete all your{" "}
          <strong style={{ color: "var(--text2)" }}>
            invoices, clients, vendors, items and expenses
          </strong>
          . Your account will remain active. This action{" "}
          <strong style={{ color: "#ef4444" }}>cannot be undone</strong>.
        </p>
        <div style={{ marginBottom: 12 }}>
          <label
            style={{
              display: "block",
              fontSize: 12,
              color: "var(--text3)",
              marginBottom: 8,
            }}
          >
            Type{" "}
            <strong style={{ color: "var(--text)", fontFamily: "monospace" }}>
              DELETE MY DATA
            </strong>{" "}
            to confirm
          </label>
          <input
            className="form-input"
            placeholder="DELETE MY DATA"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            style={{ maxWidth: 300, fontFamily: "monospace" }}
          />
        </div>
        <button
          disabled={confirmText !== "DELETE MY DATA" || deleting}
          onClick={async () => {
            setDeleting(true);
            try {
              await api.post("/danger-zone/all-data", { confirmText });
              toast.success("All data deleted successfully.");
              setConfirmText("");
            } catch (err) {
              toast.error(
                err.response?.data?.message || "Failed to delete data",
              );
            } finally {
              setDeleting(false);
            }
          }}
          style={{
            padding: "10px 24px",
            borderRadius: 8,
            border: "none",
            cursor:
              confirmText !== "DELETE MY DATA" ? "not-allowed" : "pointer",
            background:
              confirmText !== "DELETE MY DATA" ? "var(--bg3)" : "#ef4444",
            color: confirmText !== "DELETE MY DATA" ? "var(--text3)" : "#fff",
            fontWeight: 600,
            fontSize: 13,
            transition: "all 0.2s",
          }}
        >
          {deleting ? "Deleting..." : "Delete All Data"}
        </button>
      </div>

      {/* Delete Account */}
      <div
        style={{
          border: "1px solid #7f1d1d",
          borderRadius: 12,
          padding: 24,
          background: "rgba(127,29,29,0.05)",
        }}
      >
        <h3 style={{ color: "#dc2626", marginBottom: 8 }}>Delete Account</h3>
        <p
          style={{
            color: "var(--text3)",
            fontSize: 13,
            marginBottom: 20,
            lineHeight: 1.6,
          }}
        >
          This will permanently delete your{" "}
          <strong style={{ color: "#dc2626" }}>
            account and all associated data
          </strong>
          . You will be logged out immediately and{" "}
          <strong style={{ color: "#dc2626" }}>this cannot be reversed</strong>.
        </p>
        <div style={{ marginBottom: 12 }}>
          <label
            style={{
              display: "block",
              fontSize: 12,
              color: "var(--text3)",
              marginBottom: 8,
            }}
          >
            Type{" "}
            <strong style={{ color: "var(--text)", fontFamily: "monospace" }}>
              DELETE MY ACCOUNT
            </strong>{" "}
            to confirm
          </label>
          <input
            className="form-input"
            placeholder="DELETE MY ACCOUNT"
            value={confirmText2}
            onChange={(e) => setConfirmText2(e.target.value)}
            style={{ maxWidth: 300, fontFamily: "monospace" }}
          />
        </div>
        <button
          disabled={confirmText2 !== "DELETE MY ACCOUNT" || deleting}
          onClick={async () => {
            setDeleting(true);
            try {
              await api.post("/danger-zone/account", {
                confirmText: confirmText2,
              });
              toast.success("Account deleted.");
              logout();
            } catch (err) {
              toast.error(
                err.response?.data?.message || "Failed to delete account",
              );
              setDeleting(false);
            }
          }}
          style={{
            padding: "10px 24px",
            borderRadius: 8,
            border: "none",
            cursor:
              confirmText2 !== "DELETE MY ACCOUNT" ? "not-allowed" : "pointer",
            background:
              confirmText2 !== "DELETE MY ACCOUNT" ? "var(--bg3)" : "#dc2626",
            color:
              confirmText2 !== "DELETE MY ACCOUNT" ? "var(--text3)" : "#fff",
            fontWeight: 600,
            fontSize: 13,
            transition: "all 0.2s",
          }}
        >
          {deleting ? "Deleting..." : "Delete My Account"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage your business profile and preferences
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={handleSave}
          disabled={loading}
          style={{ display: "flex", alignItems: "center", gap: 8 }}
        >
          <Save size={16} />
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <div style={{ display: "flex", gap: 24 }}>
        {/* Sidebar tabs */}
        <div style={{ width: 220, flexShrink: 0 }}>
          <div className="card" style={{ padding: 8 }}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 14px",
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    fontSize: 13,
                    fontWeight: 500,
                    background:
                      activeTab === tab.id ? "var(--primary)" : "transparent",
                    color:
                      activeTab === tab.id ? "#fff" : "var(--text-secondary)",
                    marginBottom: 2,
                    transition: "all 0.15s",
                  }}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1 }}>
          <div className="card">
            <h2
              style={{
                color: "var(--text-primary)",
                marginBottom: 24,
                paddingBottom: 16,
                borderBottom: "1px solid var(--border)",
              }}
            >
              {tabs.find((t) => t.id === activeTab)?.label}
            </h2>
            {activeTab === "business" && renderBusiness()}
            {activeTab === "bank" && renderBank()}
            {activeTab === "invoice" && renderInvoice()}
            {activeTab === "appearance" && renderAppearance()}
            {activeTab === "danger" && renderDanger()}
          </div>
        </div>
      </div>
    </div>
  );
}
