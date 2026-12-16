
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, Printer, Loader2 } from "lucide-react";

import { generateInvoice, getInvoice } from "../../api/invoiceApi";
import { numberToWords } from "../../utils/numberToWords";

const formatCurrency = (amount = 0) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
    }).format(Number(amount) || 0);

function unwrapResponse(response) {
    let data = response;

    while (data?.data) {
        data = data.data;
    }

    return data?.invoice || data?.order || data;
}

export default function InvoicePage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState("");

    const fetchInvoice = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getInvoice(id);
            setInvoice(unwrapResponse(response));
        } catch (err) {
            setInvoice(null);
            setError(
                err.response?.data?.message ||
                "Invoice has not been generated yet."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoice();
    }, [id]);

    const handleGenerate = async () => {
        try {
            setGenerating(true);
            setError("");

            const response = await generateInvoice(id);
            const data = unwrapResponse(response);

            if (data?.invoiceNumber) {
                setInvoice(data);
            } else {
                await fetchInvoice();
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to generate invoice."
            );
        } finally {
            setGenerating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <Loader2
                    className="animate-spin text-blue-600"
                    size={32}
                />
            </div>
        );
    }

    if (!invoice) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
                <FileText
                    className="mx-auto mb-4 text-blue-600"
                    size={40}
                />

                <h2 className="text-xl font-bold text-gray-800">
                    Generate Invoice
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    {error || "No invoice is available for this order yet."}
                </p>

                <div className="mt-6 flex justify-center gap-3">
                    <button
                        onClick={() => navigate(`/sales-orders/${id}`)}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
                    >
                        Back to Order
                    </button>

                    <button
                        onClick={handleGenerate}
                        disabled={generating}
                        className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {generating ? "Generating..." : "Generate Invoice"}
                    </button>
                </div>
            </div>
        );
    }

    const customer = invoice.customerSnapshot || invoice.customer || {};
    const items = invoice.items || [];

    return (
        <div className="invoice-page space-y-5 print:space-y-0">

            {/* Print Styles */}
           <style>{`
  @page {
    size: A4 portrait;
    margin: 10mm;
  }

  @media print {
    html, body {
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      background: white !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* Hide all elements that do NOT contain the invoice and are NOT inside it */
    body *:not(:has(.invoice-document)):not(.invoice-document):not(.invoice-document *) {
      display: none !important;
    }

    /* Strip layout spacing, heights, and flex/grid constraints from parent wrappers */
    body *:has(.invoice-document) {
      display: block !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      border: none !important;
      box-shadow: none !important;
      overflow: visible !important;
    }

    .invoice-document {
      position: static !important;
      width: 100% !important;
      max-width: none !important;
      margin: 0 !important;
      padding: 0 !important;
      border: none !important;
      border-radius: 0 !important;
      box-shadow: none !important;
      font-size: 10px !important;
    }

    .invoice-document h1 {
      font-size: 22px !important;
      line-height: 1.2 !important;
    }

    .invoice-document h2 {
      font-size: 18px !important;
    }

    .invoice-document .invoice-header {
      padding-bottom: 12px !important;
      gap: 12px !important;
    }

    .invoice-document .invoice-parties {
      padding-top: 12px !important;
      padding-bottom: 12px !important;
      gap: 12px !important;
    }

    .invoice-document .invoice-items {
      padding-top: 12px !important;
      padding-bottom: 12px !important;
      overflow: visible !important;
    }

    .invoice-document table {
      width: 100% !important;
      min-width: 0 !important;
      table-layout: fixed !important;
      border-collapse: collapse !important;
      font-size: 9px !important;
    }

    .invoice-document th,
    .invoice-document td {
      padding: 6px 3px !important;
      overflow-wrap: anywhere !important;
      word-break: normal !important;
    }

    .invoice-document th:nth-child(1),
    .invoice-document td:nth-child(1) { width: 4%; }
    .invoice-document th:nth-child(2),
    .invoice-document td:nth-child(2) { width: 19%; }
    .invoice-document th:nth-child(3),
    .invoice-document td:nth-child(3) { width: 12%; }
    .invoice-document th:nth-child(4),
    .invoice-document td:nth-child(4) { width: 12%; }
    .invoice-document th:nth-child(5),
    .invoice-document td:nth-child(5) { width: 13%; }
    .invoice-document th:nth-child(6),
    .invoice-document td:nth-child(6) { width: 14%; }
    .invoice-document th:nth-child(7),
    .invoice-document td:nth-child(7) { width: 12%; }
    .invoice-document th:nth-child(8),
    .invoice-document td:nth-child(8) { width: 14%; }

    .invoice-document .invoice-totals {
      padding-top: 12px !important;
    }

    .invoice-document .invoice-footer {
      margin-top: 18px !important;
      padding-top: 12px !important;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .invoice-document .invoice-signature {
      margin-top: 20px !important;
    }

    .invoice-document tr,
    .invoice-document .invoice-totals,
    .invoice-document .invoice-signature {
      break-inside: avoid;
      page-break-inside: avoid;
    }
  }
`}</style>


            {/* Page Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                <button
                    onClick={() => navigate(`/sales-orders/${id}`)}
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
                >
                    <ArrowLeft size={17} />
                    Back to Order
                </button>

                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                    <Printer size={17} />
                    Print Invoice
                </button>
            </div>

            {/* Invoice Document */}
            <div className="invoice-document mx-auto w-full max-w-5xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">

                {/* Seller and Invoice Details */}
                <div className="invoice-header flex flex-wrap justify-between gap-6 border-b border-gray-200 pb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            SHREE TRADERS
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Madhya Pradesh, India
                        </p>

                        <p className="text-sm text-gray-500">
                            GSTIN: __________________
                        </p>
                    </div>

                    <div className="text-left sm:text-right">
                        <h2 className="text-2xl font-bold text-blue-700">
                            TAX INVOICE
                        </h2>

                        <p className="mt-2 text-sm text-gray-600">
                            Invoice No:{" "}
                            <strong>{invoice.invoiceNumber || "-"}</strong>
                        </p>

                        <p className="text-sm text-gray-600">
                            Invoice Date:{" "}
                            <strong>
                                {invoice.invoiceDate
                                    ? new Date(invoice.invoiceDate).toLocaleDateString("en-IN")
                                    : "-"}
                            </strong>
                        </p>

                        <p className="text-sm text-gray-600">
                            Order No:{" "}
                            <strong>{invoice.orderNumber || "-"}</strong>
                        </p>
                    </div>
                </div>

                {/* Buyer Details */}
                <div className="invoice-parties grid gap-6 border-b border-gray-200 py-6 sm:grid-cols-2">
                    <div>
                        <h3 className="mb-3 text-sm font-bold uppercase text-gray-500">
                            Bill To
                        </h3>

                        <p className="font-semibold text-gray-900">
                            {customer.name || "-"}
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                            {customer.billingAddress || "-"}
                        </p>

                        <p className="text-sm text-gray-600">
                            {customer.state || "-"}
                        </p>

                        <p className="text-sm text-gray-600">
                            Phone: {customer.phone || "-"}
                        </p>

                        <p className="text-sm text-gray-600">
                            GSTIN: {customer.GSTIN || customer.gstin || "-"}
                        </p>
                    </div>

                    <div>
                        <h3 className="mb-3 text-sm font-bold uppercase text-gray-500">
                            Invoice Details
                        </h3>

                        <p className="text-sm text-gray-600">
                            Place of Supply: {customer.state || "-"}
                        </p>

                        <p className="text-sm text-gray-600">
                            Payment Status:{" "}
                            <span className="font-semibold text-green-700">
                                Invoiced
                            </span>
                        </p>
                    </div>
                </div>

                {/* Items Table */}
                <div className="invoice-items py-4">
                    <table className="w-full table-fixed text-left text-xs sm:text-sm">
                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <th className="px-2 py-3">#</th>
                                <th className="px-2 py-3">Description</th>
                                <th className="px-2 py-3">SKU</th>
                                <th className="px-2 py-3 text-right">Qty</th>
                                <th className="px-2 py-3 text-right">Rate</th>
                                <th className="px-2 py-3 text-right">Taxable</th>
                                <th className="px-2 py-3 text-right">GST</th>
                                <th className="px-2 py-3 text-right">Total</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {items.map((item, index) => (
                                <tr key={item._id || index}>
                                    <td className="px-2 py-4">{index + 1}</td>

                                    <td className="px-2 py-4 font-medium">
                                        {item.productName ||
                                            item.name ||
                                            item.product?.name ||
                                            "-"}
                                    </td>

                                    <td className="px-2 py-4">
                                        {item.sku || item.product?.sku || "-"}
                                    </td>

                                    <td className="px-2 py-4 text-right">
                                        {item.quantity} {item.unit}
                                    </td>

                                    <td className="px-2 py-4 text-right">
                                        {formatCurrency(item.sellingPrice)}
                                    </td>

                                    <td className="px-2 py-4 text-right">
                                        {formatCurrency(item.taxableAmount)}
                                    </td>

                                    <td className="px-2 py-4 text-right">
                                        {formatCurrency(item.totalTax)}
                                    </td>

                                    <td className="px-2 py-4 text-right font-semibold">
                                        {formatCurrency(item.lineTotal)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Invoice Totals */}
                <div className="invoice-totals flex justify-end border-t border-gray-200 pt-4">
                    <div className="w-full max-w-sm space-y-3">
                        <TotalRow
                            label="Subtotal"
                            value={invoice.subtotal}
                        />

                        <TotalRow
                            label="CGST"
                            value={invoice.cgstTotal ?? invoice.totalCGST}
                        />

                        <TotalRow
                            label="SGST"
                            value={invoice.sgstTotal ?? invoice.totalSGST}
                        />

                        <TotalRow
                            label="IGST"
                            value={invoice.igstTotal ?? invoice.totalIGST}
                        />

                        <div className="border-t border-gray-300 pt-3">
                            <TotalRow
                                label="Grand Total"
                                value={invoice.grandTotal}
                                bold
                            />
                        </div>
                    </div>
                </div>

                {/* Amount in Words and Signature */}
                <div className="invoice-footer mt-6 border-t border-gray-200 pt-4">
                    <p className="text-sm font-semibold text-gray-800">
                        Amount in Words
                    </p>

                    <p className="mt-2 text-sm text-gray-600">
                        {numberToWords(invoice.grandTotal)}
                    </p>

                    <div className="invoice-signature mt-6 flex justify-end">
                        <div className="text-center">
                            <div className="mb-2 h-12 w-48 border-b border-gray-400" />

                            <p className="text-sm font-semibold text-gray-700">
                                Authorized Signatory
                            </p>

                            <p className="text-xs text-gray-500">
                                Shree Traders
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

function TotalRow({ label, value, bold = false }) {
    return (
        <div
            className={`flex justify-between ${bold
                    ? "text-lg font-bold text-gray-900"
                    : "text-sm text-gray-600"
                }`}
        >
            <span>{label}</span>
            <span>{formatCurrency(value)}</span>
        </div>
    );
}
