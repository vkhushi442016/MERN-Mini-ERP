
const express = require("express");

const router = express.Router();

const {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} = require("../controllers/customerController");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  customerSchema,
  updateCustomerSchema,
} = require("../validators/customerValidator");

router.use(protect);

router.post(
  "/",
  authorize("admin", "sales"),
  validate(customerSchema),
  createCustomer
);

router.get(
  "/",
  authorize("admin", "sales"),
  getCustomers
);

router.get(
  "/:id",
  authorize("admin", "sales"),
  getCustomerById
);

router.put(
  "/:id",
  authorize("admin", "sales"),
  validate(updateCustomerSchema),
  updateCustomer
);

router.delete(
  "/:id",
  authorize("admin"),
  deleteCustomer
);

module.exports = router;
