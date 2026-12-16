const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const { generateInvoice, getInvoice } = require("../controllers/invoiceController");

router.post(
  "/:orderId/generate",
  protect,
  authorize("admin", "sales"),
  generateInvoice
);

router.get(
  "/:orderId",
  protect,
  authorize("admin", "sales"),
  getInvoice
);

module.exports = router;