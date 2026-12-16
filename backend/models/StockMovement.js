const mongoose = require("mongoose");

const stockMovementSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },

    movementType: {
      type: String,
      enum: ["opening", "sale", "reversal"],
      required: true,
    },

    quantityIn: {
      type: Number,
      default: 0,
      min: 0,
    },

    quantityOut: {
      type: Number,
      default: 0,
      min: 0,
    },

    balanceAfter: {
      type: Number,
      required: true,
      min: 0,
    },

    referenceOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SalesOrder",
      default: null,
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

stockMovementSchema.pre("validate", function () {
  const hasIn = this.quantityIn > 0;
  const hasOut = this.quantityOut > 0;

  if (hasIn === hasOut) {
    this.invalidate(
      "quantityIn",
      "Exactly one of quantityIn or quantityOut must be greater than zero"
    );
  }
});

module.exports = mongoose.model("StockMovement", stockMovementSchema);