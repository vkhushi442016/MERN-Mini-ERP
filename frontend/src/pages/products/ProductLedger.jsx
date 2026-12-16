
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Package, TrendingDown, TrendingUp } from "lucide-react";
import { getProductById } from "../../api/productApi";
import { getProductLedger } from "../../api/stockApi";

export default function ProductLedger() {
  const { productId } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLedger = async () => {
      try {
        setLoading(true);
        setError("");

        const [productResponse, ledgerResponse] = await Promise.all([
          getProductById(productId),
          getProductLedger(productId),
        ]);

        setProduct(
          productResponse?.data?.product ??
          productResponse?.data ??
          productResponse?.product ??
          null
        );

        const ledgerData = ledgerResponse?.data ?? ledgerResponse;

        setMovements(
          Array.isArray(ledgerData)
            ? ledgerData
            : ledgerData?.movements || ledgerData?.ledger || []
        );
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load inventory ledger."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchLedger();
  }, [productId]);

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-500">
        Loading inventory ledger...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-red-700">
        {error}
      </div>
    );
  }

  if (!product) {
    return (
      <div className="rounded-xl bg-white p-8 text-center">
        Product not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/products")}
          className="rounded-lg border border-slate-200 p-2 hover:bg-slate-100"
        >
          <ArrowLeft size={19} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Inventory Ledger
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Stock movement history for {product.name}
          </p>
        </div>
      </div>

      {/* Product Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <Package className="text-blue-600" />
            <p className="text-sm text-slate-500">Product</p>
          </div>
          <h2 className="mt-3 font-semibold text-slate-800">
            {product.name}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            SKU: {product.sku}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Current Stock</p>
          <h2 className="mt-3 text-2xl font-bold text-blue-700">
            {product.currentStock} {product.unit}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-slate-500">Reorder Level</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-800">
            {product.reorderLevel} {product.unit}
          </h2>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b p-5">
          <h2 className="font-semibold text-slate-800">
            Stock Movement History
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Every inventory change is recorded here.
          </p>
        </div>

        {movements.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            No stock movements found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Movement</th>
                  <th className="px-5 py-4">Quantity In</th>
                  <th className="px-5 py-4">Quantity Out</th>
                  <th className="px-5 py-4">Balance</th>
                  <th className="px-5 py-4">Reference Order</th>
                  <th className="px-5 py-4">Performed By</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {movements.map((movement) => (
                  <tr key={movement._id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {formatDate(movement.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 font-medium capitalize text-slate-700">
                        {movement.movementType === "sale" ? (
                          <TrendingDown size={16} className="text-red-500" />
                        ) : (
                          <TrendingUp size={16} className="text-green-600" />
                        )}
                        {movement.movementType}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-medium text-green-700">
                      {movement.quantityIn || 0}
                    </td>

                    <td className="px-5 py-4 font-medium text-red-600">
                      {movement.quantityOut || 0}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {movement.balanceAfter} {product.unit}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {movement.referenceOrder?.orderNumber || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {movement.performedBy?.name || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
