import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/layout/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Vendors from "./pages/Vendors";
import Items from "./pages/Items";
import Invoices from "./pages/Invoices";
import InvoiceForm from "./pages/InvoiceForm";
import InvoiceView from "./pages/InvoiceView";
import Quotations from "./pages/Quotations";
import Proformas from "./pages/Proformas";
import PurchaseOrders from "./pages/PurchaseOrders";
import PurchaseBills from "./pages/PurchaseBills";
import DeliveryChallans from "./pages/DeliveryChallans";
import CreditNotes from "./pages/CreditNotes";
import DebitNotes from "./pages/DebitNotes";
import Expenses from "./pages/Expenses";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import "./styles/global.css";

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    );
  return user ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    );
  return !user ? children : <Navigate to="/" />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1e2130",
              color: "#e8eaf0",
              border: "1px solid #2a2d3e",
            },
          }}
        />
        <Routes>
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="clients" element={<Clients />} />
            <Route path="vendors" element={<Vendors />} />
            <Route path="items" element={<Items />} />
            <Route path="invoices" element={<Invoices />} />
            <Route
              path="invoices/new"
              element={<InvoiceForm type="invoice" />}
            />
            <Route
              path="invoices/:id/edit"
              element={<InvoiceForm type="invoice" />}
            />
            <Route
              path="invoices/:id"
              element={<InvoiceView type="invoice" />}
            />
            <Route path="quotations" element={<Quotations />} />
            <Route
              path="quotations/new"
              element={<InvoiceForm type="quotation" />}
            />
            <Route
              path="quotations/:id/edit"
              element={<InvoiceForm type="quotation" />}
            />
            <Route
              path="quotations/:id"
              element={<InvoiceView type="quotation" />}
            />
            <Route path="proformas" element={<Proformas />} />
            <Route
              path="proformas/new"
              element={<InvoiceForm type="proforma" />}
            />
            <Route
              path="proformas/:id/edit"
              element={<InvoiceForm type="proforma" />}
            />
            <Route
              path="proformas/:id"
              element={<InvoiceView type="proforma" />}
            />
            <Route path="purchase-orders" element={<PurchaseOrders />} />
            <Route
              path="purchase-orders/new"
              element={<InvoiceForm type="purchase_order" />}
            />
            <Route
              path="purchase-orders/:id/edit"
              element={<InvoiceForm type="purchase_order" />}
            />
            <Route
              path="purchase-orders/:id"
              element={<InvoiceView type="purchase_order" />}
            />
            <Route path="purchase-bills" element={<PurchaseBills />} />
            <Route
              path="purchase-bills/new"
              element={<InvoiceForm type="purchase_bill" />}
            />
            <Route
              path="purchase-bills/:id/edit"
              element={<InvoiceForm type="purchase_bill" />}
            />
            <Route
              path="purchase-bills/:id"
              element={<InvoiceView type="purchase_bill" />}
            />
            <Route path="delivery-challans" element={<DeliveryChallans />} />
            <Route
              path="delivery-challans/new"
              element={<InvoiceForm type="delivery_challan" />}
            />
            <Route
              path="delivery-challans/:id"
              element={<InvoiceView type="delivery_challan" />}
            />
            <Route path="credit-notes" element={<CreditNotes />} />
            <Route
              path="credit-notes/new"
              element={<InvoiceForm type="credit_note" />}
            />
            <Route
              path="credit-notes/:id"
              element={<InvoiceView type="credit_note" />}
            />
            <Route path="debit-notes" element={<DebitNotes />} />
            <Route
              path="debit-notes/new"
              element={<InvoiceForm type="debit_note" />}
            />
            <Route
              path="debit-notes/:id"
              element={<InvoiceView type="debit_note" />}
            />
            <Route path="expenses" element={<Expenses />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
