const salesOrderService = require("../services/salesOrderService");

const createSalesOrder = async (req, res) => {
  try {
    const order = await salesOrderService.createSalesOrder(
      req.body,
      req.user.id
    );

    return res.status(201).json({
      success: true,
      message: "Sales order created successfully",
      data: order,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to create sales order",
    });
  }
};

const getSalesOrders = async (req, res) => {
  try {
    const result = await salesOrderService.getSalesOrders(req.query);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch sales orders",
    });
  }
};

const getSalesOrderById = async (req, res) => {
  try {
    const order = await salesOrderService.getSalesOrderById(
      req.params.id
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Sales order not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch sales order",
    });
  }
};

const confirmSalesOrder = async (req, res) => {
  try {
    const order = await salesOrderService.confirmSalesOrder(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Sales order confirmed successfully",
      data: order,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to confirm sales order",
    });
  }
};

const cancelSalesOrder = async (req, res) => {
  try {
    const order = await salesOrderService.cancelSalesOrder(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Sales order cancelled successfully",
      data: order,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to cancel sales order",
    });
  }
};

module.exports = {
  createSalesOrder,
  getSalesOrders,
  getSalesOrderById,
  confirmSalesOrder,
  cancelSalesOrder
};