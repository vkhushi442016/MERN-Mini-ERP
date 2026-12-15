
const { z } = require("zod");

const gstinRegex =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

const customerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),

  phone: z.string().trim().regex(/^[0-9]{10}$/, "Enter a valid 10-digit phone number"),

  email: z.union([
    z.string().trim().email("Invalid email address"),
    z.literal(""),
  ]).optional(),

  billingAddress: z.string().trim().min(5, "Billing address is required"),

  state: z.string().trim().min(2, "State is required"),

  GSTIN: z.union([
    z.string().trim().toUpperCase().regex(gstinRegex, "Invalid GSTIN"),
    z.literal(""),
  ]).optional(),
});

const updateCustomerSchema = customerSchema.partial();

module.exports = {
  customerSchema,
  updateCustomerSchema,
};
