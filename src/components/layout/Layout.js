import React, { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Users,
  Building2,
  Package,
  FileText,
  FileCheck,
  FileSpreadsheet,
  ShoppingCart,
  Receipt,
  Truck,
  FileMinus,
  FilePlus,
  TrendingDown,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Bell,
} from "lucide-react";

const NavGroup = ({ title, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="nav-section">
      <div
        className="nav-section-title flex-center gap-8"
        style={{ cursor: "pointer", justifyContent: "space-between" }}
        onClick={() => setOpen(!open)}
      >
        <span>{title}</span>
        {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      </div>
      {open && children}
    </div>
  );
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItem = (to, Icon, label) => (
    <NavLink
      to={to}
      className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
      onClick={() => setMobileOpen(false)}
    >
      <Icon size={16} />
      {label}
    </NavLink>
  );

  return (
    <div className="app-layout">
      {mobileOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            zIndex: 99,
          }}
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">IP</div>
          <div>
            <div className="logo-text">AllInOne</div>
            <div className="logo-sub">Billing Software</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section">
            {navItem("/", LayoutDashboard, "Dashboard")}
          </div>

          <NavGroup title="Masters" defaultOpen={true}>
            {navItem("/clients", Users, "Clients")}
            {navItem("/vendors", Building2, "Vendors")}
            {navItem("/items", Package, "Items / Products")}
          </NavGroup>

          <NavGroup title="Sales" defaultOpen={true}>
            {navItem("/invoices", FileText, "Invoices")}
            {navItem("/quotations", FileCheck, "Quotations")}
            {navItem("/proformas", FileSpreadsheet, "Proforma Invoices")}
            {navItem("/delivery-challans", Truck, "Delivery Challans")}
            {navItem("/credit-notes", FileMinus, "Credit Notes")}
          </NavGroup>

          <NavGroup title="Purchases" defaultOpen={false}>
            {navItem("/purchase-orders", ShoppingCart, "Purchase Orders")}
            {navItem("/purchase-bills", Receipt, "Purchase Bills")}
            {navItem("/debit-notes", FilePlus, "Debit Notes")}
          </NavGroup>

          <NavGroup title="Accounting" defaultOpen={false}>
            {navItem("/expenses", TrendingDown, "Expenses")}
            {navItem("/reports", BarChart3, "Reports")}
          </NavGroup>

          <div className="nav-section">
            {navItem("/settings", Settings, "Settings")}
          </div>
        </nav>

        <div
          style={{ padding: "12px 8px", borderTop: "1px solid var(--border)" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 10px",
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 700,
                color: "white",
                flexShrink: 0,
              }}
            >
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ flex: 1, overflow: "hidden" }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {user?.businessName || user?.name}
              </div>
              <div style={{ fontSize: 11, color: "var(--text3)" }}>
                Free Plan
              </div>
            </div>
            <button className="btn-icon" onClick={logout} title="Logout">
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="btn-icon"
              style={{ display: "none" }}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
          <div className="topbar-right">
            <button className="btn-icon">
              <Bell size={16} />
            </button>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "var(--primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 700,
                color: "white",
                cursor: "pointer",
              }}
              onClick={() => navigate("/settings")}
            >
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
