
import { useState } from "react";
import { z } from "zod";
import { X } from "lucide-react";
import { createProduct, updateProduct } from "../../api/productApi";

const productSchema = z.object({
    sku: z.string().trim().min(2, "SKU is required").transform((v) => v.toUpperCase()),
    name: z.string().trim().min(2, "Product name must contain at least 2 characters"),
    unit: z.enum(["Pcs", "Kg", "Box"]),
    sellingPrice: z.coerce.number().positive("Selling price must be greater than 0"),
    gstRate: z.coerce.number().refine(
        (value) => [0, 5, 12, 18, 28].includes(value),
        "Select a valid GST rate"
    ),
    openingStock: z.coerce.number().min(0, "Opening stock cannot be negative"),
    reorderLevel: z.coerce.number().min(0, "Reorder level cannot be negative"),
});

const initialForm = {
    sku: "",
    name: "",
    unit: "Pcs",
    sellingPrice: "",
    gstRate: "18",
    openingStock: "",
    reorderLevel: "",
};

export default function ProductForm({ product, onClose, onSuccess }) {
    const isEditing = Boolean(product?._id);

    const [formData, setFormData] = useState(
        product
            ? {
                sku: product.sku || "",
                name: product.name || "",
                unit: product.unit || "Pcs",
                sellingPrice: String(product.sellingPrice ?? ""),
                gstRate: String(product.gstRate ?? "18"),
                openingStock: String(product.openingStock ?? ""),
                reorderLevel: String(product.reorderLevel ?? ""),
            }
            : initialForm
    );
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));

        setErrors((current) => ({
            ...current,
            [name]: "",
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setErrors({});
        setServerError("");

        const result = productSchema.safeParse(formData);

        if (!result.success) {
            const fieldErrors = {};

            result.error.issues.forEach((issue) => {
                fieldErrors[issue.path[0]] = issue.message;
            });

            setErrors(fieldErrors);
            return;
        }

        try {
            setLoading(true);

            if (isEditing) {
                await updateProduct(product._id, result.data);
            } else {
                await createProduct(result.data);
            }

            await onSuccess();
            onClose();
        } catch (error) {
            setServerError(
                error.response?.data?.message || "Unable to create product."
            );
        } finally {
            setLoading(false);
        }
    };

    const fields = [
        {
            name: "sku",
            label: "SKU",
            placeholder: "PRD-003",
            type: "text",
        },
        {
            name: "name",
            label: "Product Name",
            placeholder: "Rice",
            type: "text",
        },
        {
            name: "sellingPrice",
            label: "Selling Price (₹)",
            placeholder: "60",
            type: "number",
        },
        {
            name: "openingStock",
            label: "Opening Stock",
            placeholder: "100",
            type: "number",
        },
        {
            name: "reorderLevel",
            label: "Reorder Level",
            placeholder: "20",
            type: "number",
        },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b p-5">
                    <div>
                        <h2 className="text-xl font-semibold text-slate-800">
                            {isEditing ? "Edit Product" : "Add Product"}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Enter product and inventory details.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                    {serverError && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {serverError}
                        </p>
                    )}

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {fields.map((field) => (
                            <div key={field.name}>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    {field.label}
                                </label>

                                <input
                                    type={field.type}
                                    name={field.name}
                                    value={formData[field.name]}
                                    onChange={handleChange}
                                    placeholder={field.placeholder}
                                    min={field.type === "number" ? "0" : undefined}
                                    step={field.name === "sellingPrice" ? "0.01" : "1"}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                                />

                                {errors[field.name] && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors[field.name]}
                                    </p>
                                )}
                            </div>
                        ))}

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Unit
                            </label>

                            <select
                                name="unit"
                                value={formData.unit}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                            >
                                <option value="Pcs">Pieces (Pcs)</option>
                                <option value="Kg">Kilogram (Kg)</option>
                                <option value="Box">Box</option>
                            </select>

                            {errors.unit && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.unit}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                GST Rate
                            </label>

                            <select
                                name="gstRate"
                                value={formData.gstRate}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                            >
                                {[0, 5, 12, 18, 28].map((rate) => (
                                    <option key={rate} value={rate}>
                                        {rate}%
                                    </option>
                                ))}
                            </select>

                            {errors.gstRate && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.gstRate}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                        Current stock will automatically be initialized from opening stock.
                        You cannot edit current stock directly.
                    </div>

                    <div className="flex justify-end gap-3 border-t pt-5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {loading
                                ? "Saving..."
                                : isEditing
                                    ? "Update Product"
                                    : "Save Product"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
