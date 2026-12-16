const mongoose = require("mongoose");

const SalesOrder = require("../models/SalesOrder");
const Customer = require("../models/Customer");
const Product = require("../models/Product");
const Counter = require("../models/Counter");

const {
  calculateGST,
  roundMoney,
} = require("../utils/gstCalculator");

const StockMovement = require("../models/StockMovement");

const generateOrderNumber = async () => {
  const year = new Date().getFullYear();
  const counterId = `salesOrder-${year}`;

  const counter = await Counter.findOneAndUpdate(
    { _id: counterId },
    { $inc: { sequence: 1 } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  return `SO-${year}-${String(counter.sequence).padStart(4, "0")}`;
};

const createSalesOrder = async (data, userId) => {
  const customer = await Customer.findById(data.customerId);

  if (!customer) {
    const error = new Error("Customer not found");
    error.statusCode = 404;
    throw error;
  }

  // Combine duplicate product IDs into one line item.
  const quantities = new Map();

  for (const item of data.items) {
    const currentQuantity = quantities.get(item.productId) || 0;
    quantities.set(
      item.productId,
      currentQuantity + item.quantity
    );
  }

  const productIds = [...quantities.keys()];

  const products = await Product.find({
    _id: { $in: productIds },
  });

  if (products.length !== productIds.length) {
    const error = new Error("One or more products were not found");
    error.statusCode = 404;
    throw error;
  }

  const productMap = new Map(
    products.map((product) => [
      product._id.toString(),
      product,
    ])
  );

  const items = [];
  let subtotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

  for (const [productId, quantity] of quantities) {
    const product = productMap.get(productId);

    const tax = calculateGST({
      sellingPrice: product.sellingPrice,
      quantity,
      gstRate: product.gstRate,
      customerState: customer.state,
    });

    items.push({
      product: product._id,
      sku: product.sku,
      name: product.name,
      unit: product.unit,
      quantity,
      sellingPrice: product.sellingPrice,
      gstRate: product.gstRate,
      taxableAmount: tax.taxableAmount,
      cgst: tax.cgst,
      sgst: tax.sgst,
      igst: tax.igst,
      totalTax: tax.totalTax,
      lineTotal: tax.lineTotal,
    });

    subtotal += tax.taxableAmount;
    cgstTotal += tax.cgst;
    sgstTotal += tax.sgst;
    igstTotal += tax.igst;
  }

  subtotal = roundMoney(subtotal);
  cgstTotal = roundMoney(cgstTotal);
  sgstTotal = roundMoney(sgstTotal);
  igstTotal = roundMoney(igstTotal);

  const totalTax = roundMoney(
    cgstTotal + sgstTotal + igstTotal
  );

  const grandTotal = roundMoney(subtotal + totalTax);

  const orderNumber = await generateOrderNumber();

  const order = await SalesOrder.create({
    orderNumber,
    customer: customer._id,

    customerSnapshot: {
      name: customer.name,
      phone: customer.phone,
      billingAddress: customer.billingAddress,
      state: customer.state,
      GSTIN: customer.GSTIN || "",
    },

    items,
    subtotal,
    cgstTotal,
    sgstTotal,
    igstTotal,
    totalTax,
    grandTotal,
    status: "Draft",
    createdBy: userId,
  });

  return order;
};

const getSalesOrders = async (query) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);

  const limit = Math.min(
    Math.max(Number.parseInt(query.limit, 10) || 10, 1),
    100
  );

  const filter = {};

  if (query.status) {
    filter.status = query.status;
  }

  const [orders, total] = await Promise.all([
    SalesOrder.find(filter)
      .populate("customer", "name phone")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    SalesOrder.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getSalesOrderById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  return SalesOrder.findById(id)
    .populate("customer", "name phone email")
    .populate("createdBy", "name email");
};

const confirmSalesOrder = async (orderId, userId) => {
  const session = await mongoose.startSession();

  try {
    let confirmedOrder;

    await session.withTransaction(async () => {
      const order = await SalesOrder.findById(orderId).session(session);

      if (!order) {
        const error = new Error("Sales order not found");
        error.statusCode = 404;
        throw error;
      }

      if (order.status !== "Draft") {
        const error = new Error(
          `Only Draft orders can be confirmed. Current status: ${order.status}`
        );
        error.statusCode = 409;
        throw error;
      }

      for (const item of order.items) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: item.product,
            currentStock: { $gte: item.quantity },
          },
          {
            $inc: { currentStock: -item.quantity },
          },
          {
            new: true,
            session,
          }
        );

        if (!updatedProduct) {
          const product = await Product.findById(item.product).session(session);

          if (!product) {
            const error = new Error(`Product not found: ${item.name}`);
            error.statusCode = 404;
            throw error;
          }

          const error = new Error(
            `Insufficient stock for ${product.name}. Available: ${product.currentStock}, Required: ${item.quantity}`
          );
          error.statusCode = 409;
          throw error;
        }

        await StockMovement.create(
          [
            {
              product: updatedProduct._id,
              movementType: "sale",
              quantityIn: 0,
              quantityOut: item.quantity,
              balanceAfter: updatedProduct.currentStock,
              referenceOrder: order._id,
              performedBy: userId,
            },
          ],
          { session }
        );
      }

      confirmedOrder = await SalesOrder.findOneAndUpdate(
        {
          _id: orderId,
          status: "Draft",
        },
        {
          $set: {
            status: "Confirmed",
            confirmedAt: new Date(),
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!confirmedOrder) {
        const error = new Error("Order status changed. Please try again.");
        error.statusCode = 409;
        throw error;
      }
    });

    return confirmedOrder;
  } finally {
    await session.endSession();
  }
};

const cancelSalesOrder = async (orderId, userId) => {
  const session = await mongoose.startSession();

  try {
    let cancelledOrder;

    await session.withTransaction(async () => {
      const order = await SalesOrder.findById(orderId).session(session);

      if (!order) {
        const error = new Error("Sales order not found");
        error.statusCode = 404;
        throw error;
      }

      if (order.status !== "Confirmed") {
        const error = new Error(
          `Only Confirmed orders can be cancelled. Current status: ${order.status}`
        );
        error.statusCode = 409;
        throw error;
      }

      for (const item of order.items) {
        const updatedProduct = await Product.findByIdAndUpdate(
          item.product,
          {
            $inc: { currentStock: item.quantity },
          },
          {
            new: true,
            session,
          }
        );

        if (!updatedProduct) {
          const error = new Error(`Product not found: ${item.name}`);
          error.statusCode = 404;
          throw error;
        }

        await StockMovement.create(
          [
            {
              product: updatedProduct._id,
              movementType: "reversal",
              quantityIn: item.quantity,
              quantityOut: 0,
              balanceAfter: updatedProduct.currentStock,
              referenceOrder: order._id,
              performedBy: userId,
            },
          ],
          { session }
        );
      }

      cancelledOrder = await SalesOrder.findOneAndUpdate(
        {
          _id: orderId,
          status: "Confirmed",
        },
        {
          $set: {
            status: "Cancelled",
            cancelledAt: new Date(),
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!cancelledOrder) {
        const error = new Error("Order status changed. Please try again.");
        error.statusCode = 409;
        throw error;
      }
    });

    return cancelledOrder;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createSalesOrder,
  getSalesOrders,
  getSalesOrderById,
  confirmSalesOrder,
  cancelSalesOrder
};

