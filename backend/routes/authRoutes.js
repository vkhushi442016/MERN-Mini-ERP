
const express = require("express");

const router = express.Router();

const {
  loginUser,
  getProfile,
  createSalesUser,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.post("/login", loginUser);

router.get("/profile", protect, getProfile);

router.post(
  "/users",
  protect,
  authorize("admin"),
  createSalesUser
);

module.exports = router;
