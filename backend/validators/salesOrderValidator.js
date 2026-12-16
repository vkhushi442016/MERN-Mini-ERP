const { z } = require("zod");

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const salesOrderSchema = z.object({
    customerId: z.string().regex(
        objectIdRegex,
        "Invalid customer ID"
    ),

    items: z.array(
        z.object({
            productId: z.string().regex(
                objectIdRegex,
                "Invalid product ID"
            ),

            quantity: z.number().positive(
                "Quantity must be greater than zero"
            ),
        }).strict()
    ).min(1, "At least one product is required"),
}).strict();

const updateSalesOrderSchema = z.object({
    customerId: z.string().regex(objectIdRegex).optional(),
    items: z.array(
        z.object({
            productId: z.string().regex(objectIdRegex),
            quantity: z.number().positive(),
        }).strict()
    ).min(1).optional(),
}).strict();

module.exports = {
    salesOrderSchema,
    updateSalesOrderSchema
};