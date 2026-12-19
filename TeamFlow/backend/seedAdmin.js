require("dotenv").config();

const connectDB = require("./db");
const bcrypt = require("bcrypt");
const userModel = require("./models/userModel");

const createAdmin = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Admin environment variables are missing");
    }

    if (ADMIN_PASSWORD.length < 8) {
      throw new Error("Admin password must contain at least 8 characters");
    }

    await connectDB();

    const existingAdmin = await userModel.findOne({ role: "Admin" });

    if (existingAdmin) {
      console.log("Admin account already exists");
      process.exit(0);
    }

    const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();

    const existingUser = await userModel.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      throw new Error("Admin email already belongs to another user");
    }

    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;

    const hashedPassword = await bcrypt.hash(
      ADMIN_PASSWORD,
      saltRounds
    );

    await userModel.create({
      name: ADMIN_NAME.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "Admin",
    });

    console.log("Admin account created successfully");
    process.exit(0);
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exit(1);
  }
};

createAdmin();