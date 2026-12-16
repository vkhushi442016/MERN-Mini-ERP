
const Customer = require("../models/Customer");
const errorMiddleware = require("../middleware/errorMiddleware");

// Escape special characters in search input
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// CREATE CUSTOMER
const createCustomer = async (customerData) => {
  return await Customer.create(customerData);
};

// GET ALL CUSTOMERS WITH SEARCH AND PAGINATION
const getCustomers = async (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));

  const search = query.search?.trim();
  const filter = {};

  if (search) {
    const safeSearch = escapeRegex(search);

    filter.$or = [
      { name: { $regex: safeSearch, $options: "i" } },
      { phone: { $regex: safeSearch, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [customers, total] = await Promise.all([
    Customer.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Customer.countDocuments(filter),
  ]);

  return {
    customers,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// GET CUSTOMER BY ID
const getCustomerById = async (customerId) => {
  return await Customer.findById(customerId);
};

// UPDATE CUSTOMER
const updateCustomer = async (customerId, customerData) => {
  return await Customer.findByIdAndUpdate(
    customerId,
    { $set: customerData },
    {
      new: true,
      runValidators: true,
    }
  );
};

// DELETE CUSTOMER
const deleteCustomer = async (customerId) => {
  return await Customer.findByIdAndDelete(customerId);
};

module.exports = {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
};
