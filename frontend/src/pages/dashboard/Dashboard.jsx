import { useEffect, useState } from "react";
import {
  IndianRupee,
  FileText,
  ShoppingCart,
  Package,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

import { getDashboardSummary } from "../../api/dashboardApi";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);

const statusColors = {
  Draft: "bg-slate-100 text-slate-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Invoiced: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDashboardSummary();
      setSummary(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="py-20 text-center text-slate-500">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="text-red-700">{error}</p>
        <button
          onClick={fetchDashboard}
          className="mt-4 flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-white"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  const statusEntries = Object.entries(summary?.ordersByStatus || {});

  const statistics = [
    {
      title: "Current Month Sales",
      value: formatCurrency(summary?.currentMonthSales),
      icon: IndianRupee,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Invoices",
      value: summary?.totalInvoices || 0,
      icon: FileText,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Total Orders",
      value: statusEntries.reduce((total, [, count]) => total + count, 0),
      icon: ShoppingCart,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Low Stock Products",
      value: summary?.lowStockProducts?.length || 0,
      icon: AlertTriangle,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your business performance.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{item.title}</p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-800">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Order statuses */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-slate-800">
          Orders Overview
        </h2>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statusEntries.map(([status, count]) => (
            <div key={status} className="rounded-lg bg-slate-50 p-4">
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  statusColors[status] || "bg-slate-100 text-slate-700"
                }`}
              >
                {status}
              </span>

              <p className="mt-3 text-2xl font-bold text-slate-800">
                {count}
              </p>
              <p className="text-xs text-slate-500">Orders</p>
            </div>
          ))}
        </div>
      </section>

      {/* Product tables */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="font-semibold text-slate-800">
              Top Selling Products
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Ranked by quantity sold
            </p>
          </div>

          {summary?.topProducts?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">SKU</th>
                    <th className="px-5 py-3">Quantity Sold</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.topProducts.map((product, index) => (
                    <tr key={product._id} className="border-t border-slate-100">
                      <td className="px-5 py-4 font-medium text-slate-700">
                        {index + 1}. {product.name}
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {product.sku}
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-700">
                        {product.totalQuantitySold} {product.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-6 text-sm text-slate-500">
              No sales data available yet.
            </p>
          )}
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="font-semibold text-slate-800">
              Low Stock Products
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Products at or below reorder level
            </p>
          </div>

          {summary?.lowStockProducts?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Current Stock</th>
                    <th className="px-5 py-3">Reorder Level</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.lowStockProducts.map((product) => (
                    <tr key={product._id} className="border-t border-slate-100">
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-700">
                          {product.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {product.sku}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-semibold text-orange-600">
                        {product.currentStock} {product.unit}
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {product.reorderLevel} {product.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-6 text-sm text-slate-500">
              No low-stock products. Everything looks good!
            </p>
          )}
        </section>
      </div>
    </div>
  );
}