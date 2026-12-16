const mongoose = require("mongoose");
const SalesOrder = require("../models/SalesOrder");
const Counter = require("../models/Counter");

const generateInvoiceNumber = async (session) => {
  const year = new Date().getFullYear();
  const counterId = `invoice-${year}`;

  const counter = await Counter.findOneAndUpdate(
    { _id: counterId },
    { $inc: { sequence: 1 } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
      session,
    }
  );

  return `INV-${year}-${String(counter.sequence).padStart(4, "0")}`;
};

const generateInvoice = async (orderId) => {
  const session = await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(async () => {
      const order = await SalesOrder.findById(orderId).session(session);

      if (!order) {
        const error = new Error("Sales order not found");
        error.statusCode = 404;
        throw error;
      }

      if (order.status !== "Confirmed") {
        const error = new Error(
          `Only Confirmed orders can be invoiced. Current status: ${order.status}`
        );
        error.statusCode = 409;
        throw error;
      }

      const invoiceNumber = await generateInvoiceNumber(session);

      result = await SalesOrder.findOneAndUpdate(
        {
          _id: orderId,
          status: "Confirmed",
        },
        {
          $set: {
            status: "Invoiced",
            invoiceNumber,
            invoiceDate: new Date(),
            invoicedAt: new Date(),
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!result) {
        const error = new Error("Order status changed. Please try again.");
        error.statusCode = 409;
        throw error;
      }
    });

    return result;
  } finally {
    await session.endSession();
  }
};

const getInvoiceByOrderId = async (orderId) => {
  if (!mongoose.isValidObjectId(orderId)) {
    return null;
  }

  const order = await SalesOrder.findOne({
    _id: orderId,
    status: "Invoiced",
  })
    .populate("customer", "name phone email billingAddress state GSTIN")
    .populate("createdBy", "name email");

  return order;
};


const getAllInvoices = async (page = 1, limit = 10) => {
  const currentPage = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (currentPage - 1) * pageSize;

  const filter = { status: "Invoiced" };

  const [invoices, totalInvoices] = await Promise.all([
    SalesOrder.find(filter)
      .populate("customer", "name phone email billingAddress state GSTIN")
      .populate("createdBy", "name email")
      .sort({ invoiceDate: -1 })
      .skip(skip)
      .limit(pageSize)
      .lean(),

    SalesOrder.countDocuments(filter),
  ]);

  return {
    invoices,
    pagination: {
      totalInvoices,
      currentPage,
      totalPages: Math.ceil(totalInvoices / pageSize),
      pageSize,
    },
  };
};


module.exports = { 
  generateInvoice,
  getInvoiceByOrderId,
  getAllInvoices
  };