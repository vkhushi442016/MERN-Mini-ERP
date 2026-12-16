const invoiceService = require("../services/invoiceService");


const generateInvoice = async (req, res) => {
  try {
    const invoice = await invoiceService.generateInvoice(
      req.params.orderId
    );

    return res.status(200).json({
      success: true,
      message: "Invoice generated successfully",
      data: invoice,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to generate invoice",
    });
  }
};

const getInvoice = async (req, res) => {
  try {
    const invoice = await invoiceService.getInvoiceByOrderId(
      req.params.orderId
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch invoice",
    });
  }
};


const getAllInvoices = async (req, res) => {
  try {
    const result = await invoiceService.getAllInvoices(
      req.query.page,
      req.query.limit
    );

    return res.status(200).json({
      success: true,
      data: result.invoices,
      pagination: result.pagination,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Failed to fetch invoices",
    });
  }
};

module.exports = { 
  generateInvoice,
  getInvoice,
  getAllInvoices
 };