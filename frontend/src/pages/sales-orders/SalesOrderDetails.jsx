
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CheckCircle,
    XCircle,
    FileText,
    Loader2,
} from "lucide-react";

import {
    getSalesOrderById,
    confirmSalesOrder,
    cancelSalesOrder,
} from "../../api/salesOrderApi";
import { generateInvoice } from "../../api/invoiceApi";

import { useAuth } from "../../context/AuthContext";

const formatCurrency = (amount = 0) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
    }).format(amount);

export default function SalesOrderDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");

    const isAdmin = user?.role === "admin";

    const fetchOrder = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getSalesOrderById(id);
            const data = response.data ?? response;

            setOrder(data.order ?? data);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load sales order."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrder();
    }, [id]);

    const handleConfirm = async () => {
        if (!window.confirm("Are you sure you want to confirm this order?")) {
            return;
        }

        try {
            setActionLoading(true);
            await confirmSalesOrder(id);
            await fetchOrder();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to confirm order.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancel = async () => {
        if (!window.confirm("Are you sure you want to cancel this order?")) {
            return;
        }

        try {
            setActionLoading(true);
            await cancelSalesOrder(id);
            await fetchOrder();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to cancel order.");
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                <p className="text-red-600">{error || "Sales order not found."}</p>
                <button
                    onClick={() => navigate("/sales-orders")}
                    className="mt-4 text-sm font-semibold text-blue-600"
                >
                    Back to Sales Orders
                </button>
            </div>
        );
    }

    const customer = order.customerSnapshot || order.customer || {};
    const items = order.items || [];

    const canConfirm = order.status === "Draft";
    const canCancel = isAdmin && order.status === "Confirmed";
    const canGenerateInvoice = order.status === "Confirmed";

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <button
                        onClick={() => navigate("/sales-orders")}
                        className="mb-3 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
                    >
                        <ArrowLeft size={16} />
                        Back to Sales Orders
                    </button>

                    <h1 className="text-2xl font-bold text-gray-800">
                        {order.orderNumber}
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Created on{" "}
                        {order.createdAt
                            ? new Date(order.createdAt).toLocaleString("en-IN")
                            : "-"}
                    </p>
                </div>

                <span
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${order.status === "Confirmed"
                            ? "bg-green-100 text-green-700"
                            : order.status === "Cancelled"
                                ? "bg-red-100 text-red-700"
                                : order.status === "Invoiced"
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-yellow-100 text-yellow-700"
                        }`}
                >
                    {order.status}
                </span>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
                {canConfirm && (
                    <button
                        onClick={handleConfirm}
                        disabled={actionLoading}
                        className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                    >
                        <CheckCircle size={17} />
                        Confirm Order
                    </button>
                )}

                {canCancel && (
                    <button
                        onClick={handleCancel}
                        disabled={actionLoading}
                        className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        <XCircle size={17} />
                        Cancel Order
                    </button>
                )}

                {canGenerateInvoice && (
                    <button
                        onClick={async () => {
                            try {
                                setActionLoading(true);
                                await generateInvoice(id);
                                navigate(`/invoices/${id}`);
                            } catch (err) {
                                alert(
                                    err.response?.data?.message || "Failed to generate invoice."
                                );
                            } finally {
                                setActionLoading(false);
                            }
                        }}
                        disabled={actionLoading}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        <FileText size={17} />
                        {actionLoading ? "Generating..." : "Generate Invoice"}
                    </button>
                )}
            </div>

            {/* Customer Details */}
            <div className="rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="mb-4 text-lg font-semibold text-gray-800">
                    Customer Details
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Detail label="Customer Name" value={customer.name} />
                    <Detail label="Phone" value={customer.phone} />
                    <Detail label="Email" value={customer.email} />
                    <Detail label="State" value={customer.state} />
                    <Detail label="GSTIN" value={customer.GSTIN || customer.gstin} />
                    <Detail
                        label="Billing Address"
                        value={customer.billingAddress}
                    />
                </div>
            </div>

            {/* Order Items */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                <div className="border-b border-gray-200 p-6">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Order Items
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <th className="px-5 py-4">Product</th>
                                <th className="px-5 py-4">SKU</th>
                                <th className="px-5 py-4">Qty</th>
                                <th className="px-5 py-4">Price</th>
                                <th className="px-5 py-4">Taxable</th>
                                <th className="px-5 py-4">CGST</th>
                                <th className="px-5 py-4">SGST</th>
                                <th className="px-5 py-4">IGST</th>
                                <th className="px-5 py-4">Total</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {items.map((item, index) => (
                                <tr key={item._id || index}>
                                    <td className="px-5 py-4 font-medium text-gray-800">
                                        {item.productName || item.name || item.product?.name || "-"}
                                    </td>
                                    <td className="px-5 py-4 text-gray-600">
                                        {item.sku || item.product?.sku || "-"}
                                    </td>
                                    <td className="px-5 py-4">
                                        {item.quantity} {item.unit}
                                    </td>
                                    <td className="px-5 py-4">
                                        {formatCurrency(item.sellingPrice)}
                                    </td>
                                    <td className="px-5 py-4">
                                        {formatCurrency(item.taxableAmount)}
                                    </td>
                                    <td className="px-5 py-4">
                                        {formatCurrency(item.cgst)}
                                    </td>
                                    <td className="px-5 py-4">
                                        {formatCurrency(item.sgst)}
                                    </td>
                                    <td className="px-5 py-4">
                                        {formatCurrency(item.igst)}
                                    </td>
                                    <td className="px-5 py-4 font-semibold">
                                        {formatCurrency(item.lineTotal)}
                                    </td>
                                </tr>
                            ))}

                            {items.length === 0 && (
                                <tr>
                                    <td colSpan="9" className="p-6 text-center text-gray-500">
                                        No items found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Totals */}
            <div className="flex justify-end">
                <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6">
                    <h2 className="mb-4 text-lg font-semibold text-gray-800">
                        Order Summary
                    </h2>

                    <SummaryRow label="Subtotal" value={order.subtotal} />
                    <SummaryRow label="CGST" value={order.totalCGST} />
                    <SummaryRow label="SGST" value={order.totalSGST} />
                    <SummaryRow label="IGST" value={order.totalIGST} />

                    <div className="my-4 border-t border-gray-200" />

                    <div className="flex justify-between text-lg font-bold text-gray-900">
                        <span>Grand Total</span>
                        <span>{formatCurrency(order.grandTotal)}</span>
                    </div>
                </div>
            </div>

            {order.invoiceNumber && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                    <p className="text-sm text-blue-800">
                        Invoice Number: <strong>{order.invoiceNumber}</strong>
                    </p>
                </div>
            )}
        </div>
    );
}

function Detail({ label, value }) {
    return (
        <div>
            <p className="text-xs font-medium uppercase text-gray-400">{label}</p>
            <p className="mt-1 break-words text-sm font-medium text-gray-800">
                {value || "-"}
            </p>
        </div>
    );
}

function SummaryRow({ label, value }) {
    return (
        <div className="mb-3 flex justify-between text-sm text-gray-600">
            <span>{label}</span>
            <span>{formatCurrency(value)}</span>
        </div>
    );
}
