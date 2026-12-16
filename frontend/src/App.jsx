import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";

import Login from "./pages/auth/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import Customers from "./pages/customers/Customers";
import Products from "./pages/products/Products";
import ProductLedger from "./pages/products/ProductLedger";
import SalesOrders from "./pages/sales-orders/SalesOrders";
import SalesOrderForm from "./pages/sales-orders/SalesOrderForm";
import SalesOrderDetails from "./pages/sales-orders/SalesOrderDetails";
import InvoicePage from "./pages/invoices/InvoicePage";
import Invoices from "./pages/invoices/Invoices";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute allowedRoles={["admin", "sales"]} />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/products" element={<Products />} />
            <Route
              path="/products/:productId/ledger"
              element={<ProductLedger />}
            />
            <Route path="/sales-orders" element={<SalesOrders />} />
            <Route
              path="/sales-orders/new"
              element={<SalesOrderForm />}
            />
            <Route
              path="/sales-orders/:id"
              element={<SalesOrderDetails />}
            />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/invoices/:id" element={<InvoicePage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
}