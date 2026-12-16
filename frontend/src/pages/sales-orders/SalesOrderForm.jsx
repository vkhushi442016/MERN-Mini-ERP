
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { z } from "zod";

import { getCustomers } from "../../api/customerApi";
import { getProducts } from "../../api/productApi";
import { createSalesOrder } from "../../api/salesOrderApi";

const orderSchema = z.object({
  customerId: z.string().min(1, "Please select a customer"),
  items: z.array(
    z.object({
      productId: z.string().min(1, "Select a product"),
      quantity: z.coerce.number().positive("Quantity must be greater than zero"),
    })
  ).min(1, "Add at least one product"),
});

const emptyItem = {
  productId: "",
  quantity: 1,
};

const getList = (response, key) => {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;

  return data?.[key] || data?.items || [];
};

export default function SalesOrderForm() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([{ ...emptyItem }]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        const [customerResponse, productResponse] = await Promise.all([
          getCustomers({ page: 1, limit: 100 }),
          getProducts({ page: 1, limit: 100 }),
        ]);

        setCustomers(getList(customerResponse, "customers"));
        setProducts(getList(productResponse, "products"));
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load customers and products."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const selectedCustomer = customers.find(
    (customer) => customer._id === customerId
  );

  const calculations = useMemo(() => {
    const isSameState =
      selectedCustomer?.state?.trim().toLowerCase() ===
      "madhya pradesh".toLowerCase();

    let subtotal = 0;
    let cgstTotal = 0;
    let sgstTotal = 0;
    let igstTotal = 0;

    const calculatedItems = items.map((item) => {
      const product = products.find(
        (product) => product._id === item.productId
      );

      const quantity = Number(item.quantity) || 0;
      const sellingPrice = Number(product?.sellingPrice) || 0;
      const gstRate = Number(product?.gstRate) || 0;

      const taxableAmount = sellingPrice * quantity;
      const totalTax = taxableAmount * gstRate / 100;

      const cgst = isSameState ? totalTax / 2 : 0;
      const sgst = isSameState ? totalTax / 2 : 0;
      const igst = isSameState ? 0 : totalTax;

      const lineTotal = taxableAmount + totalTax;

      subtotal += taxableAmount;
      cgstTotal += cgst;
      sgstTotal += sgst;
      igstTotal += igst;

      return {
        ...item,
        product,
        quantity,
        sellingPrice,
        gstRate,
        taxableAmount,
        cgst,
        sgst,
        igst,
        totalTax,
        lineTotal,
      };
    });

    return {
      calculatedItems,
      subtotal,
      cgstTotal,
      sgstTotal,
      igstTotal,
      totalTax: cgstTotal + sgstTotal + igstTotal,
      grandTotal: subtotal + cgstTotal + sgstTotal + igstTotal,
      isSameState,
    };
  }, [items, products, selectedCustomer]);

  const addItem = () => {
    setItems((current) => [...current, { ...emptyItem }]);
  };

  const removeItem = (index) => {
    setItems((current) => current.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    setItems((current) =>
      current.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const result = orderSchema.safeParse({
      customerId,
      items,
    });

    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    const productIds = result.data.items.map((item) => item.productId);

    if (new Set(productIds).size !== productIds.length) {
      setError("Please select each product only once. Update its quantity instead.");
      return;
    }

    try {
      setSaving(true);

      const response = await createSalesOrder({
        customerId: result.data.customerId,
        items: result.data.items,
      });

      const data = response?.data ?? response;
      const order = data?.order ?? data;

      navigate(`/sales-orders/${order._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create sales order."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-500">
        Loading customers and products...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/sales-orders")}
          className="rounded-lg border p-2 hover:bg-slate-100"
        >
          <ArrowLeft size={19} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Create Sales Order
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Select a customer and add products to the order.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer */}
        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-4 font-semibold text-slate-800">
            Customer Details
          </h2>

          <label className="mb-2 block text-sm font-medium text-slate-700">
            Select Customer
          </label>

          <select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">Choose a customer</option>

            {customers.map((customer) => (
              <option key={customer._id} value={customer._id}>
                {customer.name} — {customer.state}
              </option>
            ))}
          </select>

          {selectedCustomer && (
            <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm">
              <p className="font-semibold text-slate-800">
                {selectedCustomer.name}
              </p>
              <p className="mt-1 text-slate-600">
                {selectedCustomer.billingAddress}
              </p>
              <p className="mt-1 text-slate-600">
                GSTIN: {selectedCustomer.GSTIN || "—"}
              </p>
              <p className="mt-1 text-slate-600">
                State: {selectedCustomer.state}
              </p>
            </div>
          )}
        </div>

        {/* Products */}
        <div className="rounded-xl border bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-800">
                Order Items
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Add products and quantities.
              </p>
            </div>

            <button
              type="button"
              onClick={addItem}
              className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
            >
              <Plus size={17} />
              Add Item
            </button>
          </div>

          <div className="space-y-4">
            {items.map((item, index) => {
              const calculated = calculations.calculatedItems[index];

              return (
                <div
                  key={index}
                  className="rounded-lg border border-slate-200 p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <p className="font-medium text-slate-700">
                      Item {index + 1}
                    </p>

                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm text-slate-600">
                        Product
                      </label>

                      <select
                        value={item.productId}
                        onChange={(e) =>
                          updateItem(index, "productId", e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      >
                        <option value="">Select product</option>

                        {products.map((product) => (
                          <option
                            key={product._id}
                            value={product._id}
                          >
                            {product.name} ({product.sku}) — Stock: {product.currentStock}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-slate-600">
                        Quantity
                      </label>

                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(index, "quantity", e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  {calculated.product && (
                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-4">
                      <div>
                        <p className="text-slate-500">Price</p>
                        <p className="mt-1 font-medium">
                          ₹{calculated.sellingPrice.toFixed(2)}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">GST Rate</p>
                        <p className="mt-1 font-medium">
                          {calculated.gstRate}%
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">Tax</p>
                        <p className="mt-1 font-medium">
                          ₹{calculated.totalTax.toFixed(2)}
                        </p>
                      </div>

                      <div>
                        <p className="text-slate-500">Line Total</p>
                        <p className="mt-1 font-semibold text-slate-800">
                          ₹{calculated.lineTotal.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Summary */}
        <div className="flex justify-end">
          <div className="w-full rounded-xl border bg-white p-5 sm:max-w-md">
            <h2 className="mb-4 font-semibold text-slate-800">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <span>₹{calculations.subtotal.toFixed(2)}</span>
              </div>

              {calculations.isSameState ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-slate-500">CGST</span>
                    <span>₹{calculations.cgstTotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">SGST</span>
                    <span>₹{calculations.sgstTotal.toFixed(2)}</span>
                  </div>
                </>
              ) : selectedCustomer ? (
                <div className="flex justify-between">
                  <span className="text-slate-500">IGST</span>
                  <span>₹{calculations.igstTotal.toFixed(2)}</span>
                </div>
              ) : null}

              <div className="flex justify-between">
                <span className="text-slate-500">Total Tax</span>
                <span>₹{calculations.totalTax.toFixed(2)}</span>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Grand Total</span>
                  <span className="text-blue-700">
                    ₹{calculations.grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || customers.length === 0 || products.length === 0}
              className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Creating Order..." : "Save as Draft"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
