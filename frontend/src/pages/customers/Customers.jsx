import { useEffect, useState } from "react";
import {
    Search,
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    Users,
} from "lucide-react";

import { getCustomers, deleteCustomer } from "../../api/customerApi";
import { useAuth } from "../../context/AuthContext";
import CustomerForm from "./CustomerForm";

export default function Customers() {
    const { user } = useAuth();

    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        totalPages: 1,
        totalCustomers: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);

    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const limit = 10;

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getCustomers({
                page,
                limit,
                search,
            });

            // Supports the common response shapes from our API
            const data = response.data;

            setCustomers(
                Array.isArray(data) ? data : data?.customers || []
            );

            setPagination({
                totalPages: data?.pagination?.totalPages || response.pagination?.totalPages || 1,
                totalCustomers: data?.pagination?.totalCustomers || response.pagination?.totalCustomers || 0,
            });
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to fetch customers."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, [page, search]);

    const handleDelete = async (customer) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${customer.name}?`
        );

        if (!confirmed) return;

        try {
            await deleteCustomer(customer._id);
            fetchCustomers();
        } catch (err) {
            alert(
                err.response?.data?.message || "Failed to delete customer."
            );
        }
    };

    return (
        <div className="space-y-6">
            {/* Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Customers
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage your business customers and their details.
                    </p>
                </div>

                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                    <Plus size={18} />
                    Add Customer
                </button>
                {showForm && (
                    <CustomerForm
                        onClose={() => setShowForm(false)}
                        onSuccess={fetchCustomers}
                    />
                )}

                {selectedCustomer && (
                    <CustomerForm
                        customer={selectedCustomer}
                        onClose={() => setSelectedCustomer(null)}
                        onSuccess={fetchCustomers}
                    />
                )}
            </div>

            {/* Search and count */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
                <div className="relative w-full max-w-md">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Search by customer name or phone..."
                        className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                    />
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Users size={18} />
                    Total customers: {pagination.totalCustomers}
                </div>
            </div>

            {/* Customer table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 p-5">
                    <h2 className="font-semibold text-slate-800">
                        Customer List
                    </h2>

                    <button
                        onClick={fetchCustomers}
                        className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-50"
                        title="Refresh"
                    >
                        <RefreshCw size={17} />
                    </button>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-slate-500">
                        Loading customers...
                    </div>
                ) : error ? (
                    <div className="p-8 text-center text-red-600">
                        {error}
                    </div>
                ) : customers.length === 0 ? (
                    <div className="p-12 text-center">
                        <Users size={35} className="mx-auto text-slate-300" />
                        <p className="mt-3 font-medium text-slate-700">
                            No customers found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Try another search or add a customer.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-5 py-4">Customer</th>
                                    <th className="px-5 py-4">Phone</th>
                                    <th className="px-5 py-4">State</th>
                                    <th className="px-5 py-4">GSTIN</th>
                                    <th className="px-5 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {customers.map((customer) => (
                                    <tr
                                        key={customer._id}
                                        className="border-t border-slate-100 hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-medium text-slate-800">
                                                {customer.name}
                                            </p>
                                            <p className="text-xs text-slate-400">
                                                {customer.email || "No email"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {customer.phone}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {customer.state}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {customer.GSTIN}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    title="Edit customer"
                                                    onClick={() => setSelectedCustomer(customer)}
                                                    className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                {user?.role === "admin" && (
                                                    <button
                                                        title="Delete customer"
                                                        onClick={() => handleDelete(customer)}
                                                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                                                    >
                                                        <Trash2 size={17} />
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
                <div className="flex items-center justify-between border-t border-slate-200 px-5 py-4">
                    <p className="text-sm text-slate-500">
                        Page {page} of {pagination.totalPages}
                    </p>

                    <div className="flex gap-2">
                        <button
                            disabled={page <= 1 || loading}
                            onClick={() => setPage((current) => current - 1)}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <button
                            disabled={page >= pagination.totalPages || loading}
                            onClick={() => setPage((current) => current + 1)}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}