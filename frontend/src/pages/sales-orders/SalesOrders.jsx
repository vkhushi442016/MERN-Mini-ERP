import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Eye,
  CheckCircle,
  XCircle,
  ShoppingCart,
} from "lucide-react";

import { getSalesOrders, confirmSalesOrder, cancelSalesOrder } from "../../api/salesOrderApi";
import { useAuth } from "../../context/AuthContext";

const statusStyles = {
  Draft: "bg-slate-100 text-slate-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Invoiced: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function SalesOrders() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "admin";

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getSalesOrders({
        page,
        limit: 10,
        search,
        status,
      });

      const data = response?.data ?? response;

      setOrders(
        Array.isArray(data)
          ? data
          : data?.orders || data?.items || []
      );

      const pagination = data?.pagination || response?.pagination;
      setTotalPages(pagination?.totalPages || 1);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load sales orders."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleConfirm = async (order) => {
    if (!window.confirm(`Confirm order ${order.orderNumber}? Stock will be deducted.`)) {
      return;
    }

    try {
      await confirmSalesOrder(order._id);
      await fetchOrders();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to confirm order."
      );
    }
  };

  const handleCancel = async (order) => {
    if (!window.confirm(`Cancel ${order.orderNumber}? Stock will be restored.`)) {
      return;
    }

    try {
      await cancelSalesOrder(order._id);
      await fetchOrders();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to cancel order."
      );
    }
  };

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN")
      : "—";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Sales Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create and manage customer sales orders.
          </p>
        </div>

        <button
          onClick={() => navigate("/sales-orders/new")}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Sales Order
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search order number..."
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="Draft">Draft</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Invoiced">Invoiced</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {error && (
          <div className="m-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading sales orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingCart size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">
              No sales orders found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Create your first sales order to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Order Number</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Items</th>
                  <th className="px-5 py-4">Grand Total</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-blue-700">
                      {order.orderNumber}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {order.customer?.name ||
                        order.customerSnapshot?.name ||
                        "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {order.items?.length || 0}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      ₹{Number(order.grandTotal || 0).toFixed(2)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyles[order.status] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          title="View order"
                          onClick={() =>
                            navigate(`/sales-orders/${order._id}`)
                          }
                          className="text-slate-600 hover:text-blue-700"
                        >
                          <Eye size={17} />
                        </button>

                        {order.status === "Draft" && (
                          <button
                            title="Confirm order"
                            onClick={() => handleConfirm(order)}
                            className="text-green-600 hover:text-green-800"
                          >
                            <CheckCircle size={17} />
                          </button>
                        )}

                        {isAdmin && order.status === "Confirmed" && (
                          <button
                            title="Cancel order"
                            onClick={() => handleCancel(order)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <XCircle size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && orders.length > 0 && (
          <div className="flex items-center justify-between border-t px-5 py-4">
            <p className="text-sm text-slate-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border px-3 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}