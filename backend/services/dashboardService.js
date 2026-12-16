const SalesOrder = require("../models/SalesOrder");
const Product = require("../models/Product");

const getDashboardSummary = async () => {
  const now = new Date();

  const monthStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  );

  const nextMonthStart = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    1
  );

  // 1. Current month sales from invoiced orders
  const salesResult = await SalesOrder.aggregate([
    {
      $match: {
        status: "Invoiced",
        invoiceDate: {
          $gte: monthStart,
          $lt: nextMonthStart,
        },
      },
    },
    {
      $group: {
        _id: null,
        totalSales: { $sum: "$grandTotal" },
        totalInvoices: { $sum: 1 },
      },
    },
  ]);

  // 2. Order counts by status
  const orderCounts = await SalesOrder.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const ordersByStatus = {
    Draft: 0,
    Confirmed: 0,
    Invoiced: 0,
    Cancelled: 0,
  };

  orderCounts.forEach((item) => {
    ordersByStatus[item._id] = item.count;
  });

  // 3. Top 5 products by quantity sold
  const topProducts = await SalesOrder.aggregate([
    {
      $match: {
        status: { $in: ["Confirmed", "Invoiced"] },
      },
    },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        name: { $first: "$items.name" },
        sku: { $first: "$items.sku" },
        unit: { $first: "$items.unit" },
        totalQuantitySold: { $sum: "$items.quantity" },
      },
    },
    { $sort: { totalQuantitySold: -1 } },
    { $limit: 5 },
  ]);

  // 4. Low-stock products
  const lowStockProducts = await Product.find({
    $expr: {
      $lte: ["$currentStock", "$reorderLevel"],
    },
  })
    .select("sku name unit currentStock reorderLevel")
    .sort({ currentStock: 1 })
    .limit(10)
    .lean();

  return {
    currentMonthSales: salesResult[0]?.totalSales || 0,
    totalInvoices: salesResult[0]?.totalInvoices || 0,
    ordersByStatus,
    topProducts,
    lowStockProducts,
  };
};

module.exports = { getDashboardSummary };