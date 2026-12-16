const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  salesOrderSchema,
} = require("../validators/salesOrderValidator");

const {
  createSalesOrder,
  getSalesOrders,
  getSalesOrderById,
  confirmSalesOrder,
  cancelSalesOrder
} = require("../controllers/salesOrderController");

router.use(protect);

router.get("/", authorize("admin", "sales"), getSalesOrders);

router.get("/:id", authorize("admin", "sales"), getSalesOrderById);

router.post(
  "/",
  authorize("admin", "sales"),
  validate(salesOrderSchema),
  createSalesOrder
);

router.patch("/:id/confirm", authorize("admin", "sales"), confirmSalesOrder);

router.patch("/:id/cancel", authorize("admin"), cancelSalesOrder);

module.exports = router;