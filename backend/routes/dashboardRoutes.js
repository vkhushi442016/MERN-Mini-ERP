const express = require("express");
const router = express.Router();

const { getDashboardSummary } = require("../controllers/dashboardController");
const authMiddleware = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get(
  "/summary",
  authMiddleware,
  authorize("admin", "sales"),
  getDashboardSummary
);

module.exports = router;