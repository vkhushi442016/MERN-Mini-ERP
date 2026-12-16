import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function InvoicePage() {
  const { orderId } = useParams();

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          `http://localhost:5000/api/invoices/${orderId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setInvoice(response.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load invoice"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [orderId]);

  if (loading) return <p>Loading invoice...</p>;
  if (error) return <p>{error}</p>;
  if (!invoice) return <p>Invoice not found</p>;

  const money = (value) =>
    `₹${Number(value || 0).toFixed(2)}`;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-4xl bg-white p-8 shadow">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">SHREE TRADERS</h1>
            <p>Wholesale Business</p>
            <p>Madhya Pradesh, India</p>
            <p>GSTIN: YOUR_SELLER_GSTIN</p>
          </div>

          <div className="text-right">
            <h2 className="text-2xl font-bold">TAX INVOICE</h2>
            <p>Invoice: {invoice.invoiceNumber}</p>
            <p>
              Date:{" "}
              {new Date(invoice.invoiceDate).toLocaleDateString("en-IN")}
            </p>
            <p>Order: {invoice.orderNumber}</p>
          </div>
        </div>

        <hr className="mb-6" />

        <div className="mb-8">
          <h3 className="font-bold">Bill To</h3>
          <p>{invoice.customerSnapshot?.name}</p>
          <p>{invoice.customerSnapshot?.billingAddress}</p>
          <p>{invoice.customerSnapshot?.phone}</p>
          <p>State: {invoice.customerSnapshot?.state}</p>
          <p>GSTIN: {invoice.customerSnapshot?.GSTIN || "N/A"}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2">Product</th>
                <th className="border p-2">Qty</th>
                <th className="border p-2">Price</th>
                <th className="border p-2">Taxable</th>
                <th className="border p-2">GST %</th>
                <th className="border p-2">CGST</th>
                <th className="border p-2">SGST</th>
                <th className="border p-2">IGST</th>
                <th className="border p-2">Total</th>
              </tr>
            </thead>

            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={index}>
                  <td className="border p-2">
                    {item.name}
                    <div className="text-xs text-gray-500">
                      {item.sku}
                    </div>
                  </td>
                  <td className="border p-2">{item.quantity} {item.unit}</td>
                  <td className="border p-2">{money(item.sellingPrice)}</td>
                  <td className="border p-2">{money(item.taxableAmount)}</td>
                  <td className="border p-2">{item.gstRate}%</td>
                  <td className="border p-2">{money(item.cgst)}</td>
                  <td className="border p-2">{money(item.sgst)}</td>
                  <td className="border p-2">{money(item.igst)}</td>
                  <td className="border p-2">{money(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 ml-auto max-w-sm space-y-2">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{money(invoice.subtotal)}</span>
          </div>

          <div className="flex justify-between">
            <span>CGST</span>
            <span>{money(invoice.cgstTotal)}</span>
          </div>

          <div className="flex justify-between">
            <span>SGST</span>
            <span>{money(invoice.sgstTotal)}</span>
          </div>

          <div className="flex justify-between">
            <span>IGST</span>
            <span>{money(invoice.igstTotal)}</span>
          </div>

          <div className="flex justify-between">
            <span>Total Tax</span>
            <span>{money(invoice.totalTax)}</span>
          </div>

          <hr />

          <div className="flex justify-between text-lg font-bold">
            <span>Grand Total</span>
            <span>{money(invoice.grandTotal)}</span>
          </div>
        </div>

        <div className="mt-12 text-right">
          <p>For SHREE TRADERS</p>
          <p className="mt-12 font-semibold">Authorized Signature</p>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          Thank you for your business!
        </div>

        <div className="mt-8 text-center print:hidden">
          <button
            onClick={() => window.print()}
            className="rounded bg-blue-600 px-6 py-2 text-white"
          >
            Print Invoice
          </button>
        </div>
      </div>
    </div>
  );
}