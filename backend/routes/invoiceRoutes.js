const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const { generateInvoice } = require("../controllers/invoiceController");

router.post(
  "/:orderId/generate",
  protect,
  authorize("admin", "sales"),
  generateInvoice
);

module.exports = router;