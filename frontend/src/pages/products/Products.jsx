import { useCallback, useEffect, useState } from "react";
import {
    Search,
    Package,
    Plus,
    Pencil,
    Trash2,
    AlertTriangle,
} from "lucide-react";
import { getProducts, deleteProduct } from "../../api/productApi";
import { useAuth } from "../../context/AuthContext";
import ProductForm from "./ProductForm";
import { useNavigate } from "react-router-dom";

export default function Products() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalProducts, setTotalProducts] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const isAdmin = user?.role === "admin";

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getProducts({
                page,
                limit: 10,
                search,
            });

            // Support common paginated API response shapes.
            const data = response?.data ?? response;

            const productList = Array.isArray(data)
                ? data
                : data?.products || data?.items || [];

            setProducts(productList);

            const pagination = data?.pagination || response?.pagination;

            setTotalPages(pagination?.totalPages || 1);
            setTotalProducts(
                pagination?.totalProducts ??
                pagination?.total ??
                productList.length
            );
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load products."
            );
        } finally {
            setLoading(false);
        }
    }, [page, search]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleDelete = async (product) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${product.name}?`
        );

        if (!confirmed) return;

        try {
            await deleteProduct(product._id);
            await fetchProducts();
        } catch (err) {
            alert(
                err.response?.data?.message || "Unable to delete product."
            );
        }
    };

    const getStockStatus = (product) => {
        if (product.currentStock <= 0) {
            return {
                label: "Out of Stock",
                className: "bg-red-100 text-red-700",
            };
        }

        if (product.currentStock <= product.reorderLevel) {
            return {
                label: "Low Stock",
                className: "bg-amber-100 text-amber-700",
            };
        }

        return {
            label: "In Stock",
            className: "bg-green-100 text-green-700",
        };
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Products
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage products, pricing, GST, and inventory.
                    </p>
                </div>

                {isAdmin && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        Add Product
                    </button>
                )}
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">Total Products</p>
                            <h2 className="mt-2 text-2xl font-bold text-slate-800">
                                {totalProducts}
                            </h2>
                        </div>
                        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                            <Package size={22} />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Low Stock Products</p>
                    <h2 className="mt-2 text-2xl font-bold text-amber-600">
                        {products.filter(
                            (product) =>
                                product.currentStock > 0 &&
                                product.currentStock <= product.reorderLevel
                        ).length}
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                        On this page
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">Out of Stock</p>
                    <h2 className="mt-2 text-2xl font-bold text-red-600">
                        {products.filter(
                            (product) => product.currentStock <= 0
                        ).length}
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                        On this page
                    </p>
                </div>
            </div>

            {/* Product Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex flex-col gap-3 border-t border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="font-semibold text-slate-800">
                        Product Inventory
                    </h2>

                    <div className="relative w-full sm:max-w-xs">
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
                            placeholder="Search by name or SKU..."
                            className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
                        />
                    </div>
                </div>

                {error && (
                    <div className="m-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                        Loading products...
                    </div>
                ) : products.length === 0 ? (
                    <div className="p-12 text-center">
                        <Package
                            size={36}
                            className="mx-auto text-slate-300"
                        />
                        <p className="mt-3 font-medium text-slate-700">
                            No products found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Add a product or try a different search.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-5 py-4">Product</th>
                                    <th className="px-5 py-4">SKU</th>
                                    <th className="px-5 py-4">Unit</th>
                                    <th className="px-5 py-4">Selling Price</th>
                                    <th className="px-5 py-4">GST</th>
                                    <th className="px-5 py-4">Current Stock</th>
                                    <th className="px-5 py-4">Status</th>
                                    {isAdmin && (
                                        <th className="px-5 py-4">Actions</th>
                                    )}
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {products.map((product) => {
                                    const stockStatus = getStockStatus(product);

                                    return (
                                        <tr
                                            key={product._id}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="px-5 py-4 font-medium text-slate-800">
                                                {product.name}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {product.sku}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {product.unit}
                                            </td>

                                            <td className="px-5 py-4 font-medium text-slate-800">
                                                ₹{Number(product.sellingPrice).toFixed(2)}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {product.gstRate}%
                                            </td>

                                            <td className="px-5 py-4 font-semibold text-slate-800">
                                                {product.currentStock} {product.unit}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-medium ${stockStatus.className}`}
                                                >
                                                    {stockStatus.label}
                                                </span>
                                            </td>

                                            {isAdmin && (
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            title="Edit product"
                                                            onClick={() => setSelectedProduct(product)}
                                                            className="text-blue-600 hover:text-blue-800"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>

                                                        <button
                                                            title="Delete product"
                                                            onClick={() => handleDelete(product)}
                                                            className="text-red-600 hover:text-red-800"
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>

                                                        <button
                                                            title="View inventory ledger"
                                                            onClick={() => navigate(`/products/${product._id}/ledger`)}
                                                            className="text-purple-600 hover:text-purple-800"
                                                        >
                                                            <Package size={17} />
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {showForm && (
                            <ProductForm
                                onClose={() => setShowForm(false)}
                                onSuccess={fetchProducts}
                            />
                        )}

                        {selectedProduct && (
                            <ProductForm
                                product={selectedProduct}
                                onClose={() => setSelectedProduct(null)}
                                onSuccess={fetchProducts}
                            />
                        )}
                    </div>
                )}

                {/* Pagination */}
                {!loading && products.length > 0 && (
                    <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
                        <p className="text-sm text-slate-500">
                            Page {page} of {totalPages}
                        </p>

                        <div className="flex gap-2">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage((current) => current - 1)}
                                className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage((current) => current + 1)}
                                className="rounded-lg border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
                <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                <p>
                    Current stock is managed automatically through inventory
                    transactions. It cannot be edited directly from this page.
                </p>
            </div>
        </div>
    );
}