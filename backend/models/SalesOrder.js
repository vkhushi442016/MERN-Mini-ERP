const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },
        sku: { type: String, required: true },
        name: { type: String, required: true },
        unit: {
            type: String,
            enum: ["Pcs", "Kg", "Box"],
            required: true,
        },
        quantity: {
            type: Number,
            required: true,
            min: 0.001,
        },
        sellingPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        gstRate: {
            type: Number,
            enum: [0, 5, 12, 18, 28],
            required: true,
        },
        taxableAmount: { type: Number, required: true },
        cgst: { type: Number, default: 0 },
        sgst: { type: Number, default: 0 },
        igst: { type: Number, default: 0 },
        totalTax: { type: Number, required: true },
        lineTotal: { type: Number, required: true },
    },
    { _id: false }
);

const salesOrderSchema = new mongoose.Schema(
    {
        orderNumber: {
            type: String,
            required: true,
            unique: true,
        },

        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true,
        },

        customerSnapshot: {
            name: { type: String, required: true },
            phone: { type: String, required: true },
            billingAddress: { type: String, required: true },
            state: { type: String, required: true },
            GSTIN: { type: String, default: "" },
        },

        items: {
            type: [orderItemSchema],
            validate: {
                validator: (items) => items.length > 0,
                message: "An order must contain at least one product",
            },
        },

        subtotal: { type: Number, required: true, min: 0 },
        cgstTotal: { type: Number, default: 0 },
        sgstTotal: { type: Number, default: 0 },
        igstTotal: { type: Number, default: 0 },
        totalTax: { type: Number, required: true },
        grandTotal: { type: Number, required: true },

        status: {
            type: String,
            enum: ["Draft", "Confirmed", "Invoiced", "Cancelled"],
            default: "Draft",
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        invoiceNumber: {
            type: String,
            unique: true,
            sparse: true,
        },
        invoiceDate: {
            type: Date,
            default: null,
        },

        confirmedAt: { type: Date, default: null },
        cancelledAt: { type: Date, default: null },
        invoicedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

salesOrderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("SalesOrder", salesOrderSchema);