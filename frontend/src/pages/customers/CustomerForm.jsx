
import { useState } from "react";
import { z } from "zod";
import { X } from "lucide-react";
import {
  createCustomer,
  updateCustomer,
} from "../../api/customerApi";

const customerSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters"),
  phone: z.string().regex(/^[0-9]{10}$/, "Enter a valid 10-digit phone number"),
  email: z.string().email("Enter a valid email address"),
  billingAddress: z.string().trim().min(5, "Enter a valid billing address"),
  state: z.string().trim().min(2, "State is required"),
  GSTIN: z.string()
    .trim()
    .toUpperCase()
    .regex(/^[0-9]{2}[A-Z0-9]{13}$/, "Enter a valid 15-character GSTIN"),
});

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  billingAddress: "",
  state: "",
  GSTIN: "",
};

export default function CustomerForm({
  customer,
  onClose,
  onSuccess,
}) {
  const isEditing = Boolean(customer?._id);

  const [formData, setFormData] = useState(
    customer
      ? {
          name: customer.name || "",
          phone: customer.phone || "",
          email: customer.email || "",
          billingAddress: customer.billingAddress || "",
          state: customer.state || "",
          GSTIN: customer.GSTIN || "",
        }
      : emptyForm
  );

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((current) => ({
      ...current,
      [name]: name === "GSTIN" ? value.toUpperCase() : value,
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

    const result = customerSchema.safeParse(formData);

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
        await updateCustomer(customer._id, result.data);
      } else {
        await createCustomer(result.data);
      }

      await onSuccess();
      onClose();
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Unable to save customer."
      );
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "name", label: "Customer Name", placeholder: "ABC Retailers" },
    { name: "phone", label: "Phone Number", placeholder: "9876543210" },
    { name: "email", label: "Email Address", placeholder: "customer@example.com" },
    { name: "state", label: "State", placeholder: "Madhya Pradesh" },
    { name: "GSTIN", label: "GSTIN", placeholder: "23ABCDE1234F1Z5" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              {isEditing ? "Edit Customer" : "Add Customer"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update the customer's business details."
                : "Enter the customer's business details."}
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
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />

                {errors[field.name] && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors[field.name]}
                  </p>
                )}
              </div>
            ))}

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Billing Address
              </label>

              <textarea
                name="billingAddress"
                value={formData.billingAddress}
                onChange={handleChange}
                rows={3}
                placeholder="Enter complete billing address"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              />

              {errors.billingAddress && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.billingAddress}
                </p>
              )}
            </div>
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
                  ? "Update Customer"
                  : "Save Customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
