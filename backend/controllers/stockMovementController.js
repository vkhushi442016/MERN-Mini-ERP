const stockMovementService = require("../services/stockMovementService");

const getProductLedger = async (req, res) => {
  try {
    const result = await stockMovementService.getProductLedger(
      req.params.productId
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: result,
    });
    } catch (error) {
  console.error("GET PRODUCT LEDGER ERROR:", error);

  return res.status(500).json({
    success: false,
    message: error.message,
  });
}
};

module.exports = { getProductLedger };