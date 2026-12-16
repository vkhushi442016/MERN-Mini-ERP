const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  productSchema,
  updateProductSchema,
} = require("../validators/productValidator");

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const {
  getProductLedger,
} = require("../controllers/stockMovementController");

router.use(protect);

router.get("/", authorize("admin", "sales"), getProducts);
router.get("/:id", authorize("admin", "sales"), getProductById);

router.post(
  "/",
  authorize("admin"),
  validate(productSchema),
  createProduct
);

router.patch(
  "/:id",
  authorize("admin"),
  validate(updateProductSchema),
  updateProduct
);

router.delete("/:id", authorize("admin"), deleteProduct);

router.get(
  "/:productId/ledger",
  authorize("admin", "sales"),
  getProductLedger
);

module.exports = router;