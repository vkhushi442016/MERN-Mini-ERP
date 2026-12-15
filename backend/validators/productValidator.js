const { z } = require("zod");

const productSchema = z.object({
  sku: z.string().trim().min(2, "SKU is required").max(30)
    .transform((value) => value.toUpperCase()),

  name: z.string().trim().min(2, "Product name is required"),

  unit: z.enum(["Pcs", "Kg", "Box"]),

  sellingPrice: z.number().min(0, "Price cannot be negative"),

  gstRate: z.union([
    z.literal(0),
    z.literal(5),
    z.literal(12),
    z.literal(18),
    z.literal(28),
  ]),

  openingStock: z.number().min(0, "Opening stock cannot be negative"),

  reorderLevel: z.number().min(0, "Reorder level cannot be negative"),
});

const updateProductSchema = productSchema
  .omit({ openingStock: true })
  .partial();

module.exports = {
  productSchema,
  updateProductSchema,
};