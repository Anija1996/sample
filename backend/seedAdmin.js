
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const connectDB = require("./config/db");
const User = require("./models/userModel");

const seedAdmin = async () => {
    try {
        await connectDB();

        const existingAdmin = await User.findOne({ role: "Admin" });

        if (existingAdmin) {
            console.log("An Admin account already exists.");
            return;
        }

        const name = process.env.ADMIN_NAME?.trim();
        const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            console.log("Please provide all Admin details in the .env file.");
            return;
        }

        if (password.length < 8) {
            console.log("Admin password must contain at least 8 characters.");
            return;
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log("This email is already registered.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name,
            email,
            password: hashedPassword,
            role: "Admin"
        });

        console.log("Admin account created successfully.");
    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

seedAdmin();
