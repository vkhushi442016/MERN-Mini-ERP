
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { getAllInvoices } from "../../api/invoiceApi";

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

export default function Invoices() {
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalInvoices: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInvoices = async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllInvoices(page, 10);

      setInvoices(response.data || []);
      setPagination(response.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalInvoices: 0,
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch invoices."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices(1);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Invoices
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage all generated invoices.
          </p>
        </div>

        <button
          onClick={() => fetchInvoices(pagination.currentPage)}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <FileText size={25} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total Generated Invoices
            </p>
            <h2 className="text-2xl font-bold text-slate-800">
              {pagination.totalInvoices}
            </h2>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={() => fetchInvoices(pagination.currentPage)}
            className="mt-2 text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800">
            Generated Invoices
          </h2>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500">
            Loading invoices...
          </div>
        ) : error ? null : invoices.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="mx-auto mb-3 text-slate-300" size={40} />
            <p className="font-medium text-slate-700">
              No invoices found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Generated invoices will appear here.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Invoice Number</th>
                    <th className="px-5 py-4">Order Number</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Invoice Date</th>
                    <th className="px-5 py-4">Grand Total</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-center">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {invoices.map((invoice) => (
                    <tr
                      key={invoice._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-semibold text-blue-700">
                        {invoice.invoiceNumber}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {invoice.orderNumber}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-700">
                        {invoice.customerSnapshot?.name ||
                          invoice.customer?.name ||
                          "-"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {invoice.invoiceDate
                          ? new Date(invoice.invoiceDate).toLocaleDateString("en-IN")
                          : "-"}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {formatCurrency(invoice.grandTotal)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                          {invoice.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() =>
                            navigate(`/invoices/${invoice._id}`)
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
              <p className="text-sm text-slate-500">
                Page {pagination.currentPage} of {pagination.totalPages}
                {" "}({pagination.totalInvoices} invoices)
              </p>

              <div className="flex gap-2">
                <button
                  disabled={pagination.currentPage <= 1}
                  onClick={() =>
                    fetchInvoices(pagination.currentPage - 1)
                  }
                  className="rounded-lg border border-slate-300 p-2 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  disabled={pagination.currentPage >= pagination.totalPages}
                  onClick={() =>
                    fetchInvoices(pagination.currentPage + 1)
                  }
                  className="rounded-lg border border-slate-300 p-2 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
