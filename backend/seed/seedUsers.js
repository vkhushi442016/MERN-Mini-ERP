
const dotenv = require("dotenv");
dotenv.config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");

const User = require("../models/User");
const Customer = require("../models/Customer");
const Product = require("../models/Product");

const seedUsers = async () => {
  try {
    await connectDB();

    // 1. Seed users
    const users = [
      {
        name: process.env.SEED_ADMIN_NAME,
        email: process.env.SEED_ADMIN_EMAIL,
        password: process.env.SEED_ADMIN_PASSWORD,
        role: "admin",
      },
      {
        name: process.env.SEED_SALES_NAME,
        email: process.env.SEED_SALES_EMAIL,
        password: process.env.SEED_SALES_PASSWORD,
        role: "sales",
      },
    ];

    for (const userData of users) {
      const { name, email, password, role } = userData;

      if (!name || !email || !password) {
        throw new Error(`Missing seed configuration for ${role}`);
      }

      const normalizedEmail = email.toLowerCase().trim();

      const existingUser = await User.findOne({
        email: normalizedEmail,
      });

      if (existingUser) {
        console.log(`${role} already exists: ${normalizedEmail}`);
        continue;
      }

      await User.create({
        name,
        email: normalizedEmail,
        password,
        role,
      });

      console.log(`${role} created successfully`);
    }

    // 2. Seed customers
    const customers = [
      {
        name: "Aarav Enterprises",
        phone: "9876500001",
        email: "aarav@example.com",
        billingAddress: "MP Nagar, Bhopal, Madhya Pradesh",
        state: "Madhya Pradesh",
        GSTIN: "23ABCDE1234F1Z5",
      },
      {
        name: "Sharma Traders",
        phone: "9876500002",
        email: "sharma@example.com",
        billingAddress: "Vijay Nagar, Indore, Madhya Pradesh",
        state: "Madhya Pradesh",
        GSTIN: "23BCDEF2345G1Z6",
      },
      {
        name: "Delhi Supplies",
        phone: "9876500003",
        email: "delhi@example.com",
        billingAddress: "Connaught Place, New Delhi",
        state: "Delhi",
        GSTIN: "07CDEFG3456H1Z7",
      },
      {
        name: "Gujarat Distributors",
        phone: "9876500004",
        email: "gujarat@example.com",
        billingAddress: "Navrangpura, Ahmedabad, Gujarat",
        state: "Gujarat",
        GSTIN: "24DEFGH4567J1Z8",
      },
      {
        name: "Rajasthan Agencies",
        phone: "9876500005",
        email: "rajasthan@example.com",
        billingAddress: "Vaishali Nagar, Jaipur, Rajasthan",
        state: "Rajasthan",
        GSTIN: "08EFGHI5678K1Z9",
      },
    ];

    for (const customerData of customers) {
      const existingCustomer = await Customer.findOne({
        phone: customerData.phone,
      });

      if (existingCustomer) {
        console.log(`Customer already exists: ${customerData.name}`);
        continue;
      }

      await Customer.create(customerData);
      console.log(`Customer created: ${customerData.name}`);
    }

    // 3. Seed products
    const products = [
      {
        sku: "ST-001",
        name: "Notebook",
        unit: "Pcs",
        sellingPrice: 50,
        gstRate: 12,
        openingStock: 100,
        reorderLevel: 20,
      },
      {
        sku: "ST-002",
        name: "Ball Pen",
        unit: "Pcs",
        sellingPrice: 10,
        gstRate: 18,
        openingStock: 200,
        reorderLevel: 30,
      },
      {
        sku: "ST-003",
        name: "Printer Paper",
        unit: "Box",
        sellingPrice: 350,
        gstRate: 18,
        openingStock: 50,
        reorderLevel: 10,
      },
      {
        sku: "ST-004",
        name: "Office File",
        unit: "Pcs",
        sellingPrice: 40,
        gstRate: 12,
        openingStock: 80,
        reorderLevel: 15,
      },
      {
        sku: "ST-005",
        name: "Stapler",
        unit: "Pcs",
        sellingPrice: 120,
        gstRate: 18,
        openingStock: 40,
        reorderLevel: 10,
      },
      {
        sku: "ST-006",
        name: "A4 Paper",
        unit: "Box",
        sellingPrice: 280,
        gstRate: 12,
        openingStock: 60,
        reorderLevel: 12,
      },
      {
        sku: "ST-007",
        name: "Whiteboard Marker",
        unit: "Pcs",
        sellingPrice: 25,
        gstRate: 18,
        openingStock: 150,
        reorderLevel: 25,
      },
      {
        sku: "ST-008",
        name: "Packing Material",
        unit: "Kg",
        sellingPrice: 90,
        gstRate: 5,
        openingStock: 100,
        reorderLevel: 20,
      },
      {
        sku: "ST-009",
        name: "Calculator",
        unit: "Pcs",
        sellingPrice: 450,
        gstRate: 18,
        openingStock: 25,
        reorderLevel: 5,
      },
      {
        sku: "ST-010",
        name: "Office Supplies Pack",
        unit: "Box",
        sellingPrice: 600,
        gstRate: 12,
        openingStock: 30,
        reorderLevel: 8,
      },
    ];

    for (const productData of products) {
      const existingProduct = await Product.findOne({
        sku: productData.sku,
      });

      if (existingProduct) {
        console.log(`Product already exists: ${productData.sku}`);
        continue;
      }

      await Product.create({
        ...productData,
        currentStock: productData.openingStock,
      });

      console.log(`Product created: ${productData.name}`);
    }

    console.log("\nSeeding completed successfully!");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedUsers();
