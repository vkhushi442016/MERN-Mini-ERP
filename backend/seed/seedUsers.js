
const dotenv = require("dotenv");
dotenv.config();

const connectDB = require("../config/db");
const User = require("../models/User");

const seedUsers = async () => {
  try {
    await connectDB();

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
      const {
        name,
        email,
        password,
        role,
      } = userData;

      if (!name || !email || !password) {
        throw new Error(
          `Missing seed configuration for ${role}`
        );
      }

      const existingUser = await User.findOne({
        email: email.toLowerCase().trim(),
      });

      if (existingUser) {
        console.log(`${role} already exists: ${email}`);
        continue;
      }

      await User.create({
        name,
        email,
        password,
        role,
      });

      console.log(`${role} created successfully: ${email}`);
    }

    console.log("User seeding completed successfully");

  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;

  } finally {
    await require("mongoose").disconnect();
  }
};

seedUsers();
