const Product = require("../models/Product");
const stockMovementService = require("./stockMovementService");
const StockMovement = require("../models/StockMovement");

const createProduct = async (data, userId) => {
  const existingProduct = await Product.findOne({
    sku: data.sku,
  });

  if (existingProduct) {
    const error = new Error("Product SKU already exists");
    error.statusCode = 409;
    throw error;
  }

  let product;

  try {
    product = await Product.create({
      ...data,
      currentStock: data.openingStock,
    });

    await stockMovementService.createOpeningMovement(
      product,
      userId
    );

    return product;
  } catch (error) {
    if (product) {
      await Product.findByIdAndDelete(product._id);
    }

    throw error;
  }
};

const getProducts = async (query) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(Number.parseInt(query.limit, 10) || 10, 1),
    100
  );

  const filter = {};

  if (query.search?.trim()) {
    const search = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { sku: { $regex: search, $options: "i" } },
    ];
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getProductById = async (id) => {
  return await Product.findById(id);
};


const updateProduct = async (id, data) => {
  const product = await Product.findById(id);

  if (!product) return null;

  const allowedFields = [
    "sku",
    "name",
    "unit",
    "sellingPrice",
    "gstRate",
    "reorderLevel",
  ];

  if (data.sku && data.sku !== product.sku) {
    const existingProduct = await Product.findOne({
      sku: data.sku,
      _id: { $ne: id },
    });

    if (existingProduct) {
      const error = new Error("Product SKU already exists");
      error.statusCode = 409;
      throw error;
    }
  }

  allowedFields.forEach((field) => {
    if (data[field] !== undefined) {
      product[field] = data[field];
    }
  });

  return await product.save();
};


const deleteProduct = async (id) => {
  const product = await Product.findById(id);

  if (!product) {
    return null;
  }

  const hasLedgerHistory = await StockMovement.exists({
    product: id,
  });

  if (hasLedgerHistory) {
    const error = new Error(
      "Cannot delete a product with stock ledger history"
    );
    error.statusCode = 409;
    throw error;
  }

  return await Product.findByIdAndDelete(id);
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};