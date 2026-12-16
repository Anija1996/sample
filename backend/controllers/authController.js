
const bcrypt = require("bcrypt");
const crypto = require("node:crypto");
const userModel = require("../models/userModel");
const PasswordResetToken = require("../models/passwordResetTokenModel");
const AppError = require("../utils/AppError");
const createAuthToken = require("../utils/createAuthToken");
const { sendPasswordResetEmail } = require("../utils/mailer");

const isValidEmail = (email) =>
  typeof email === "string" &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  profileImage: user.profileImage,
  role: user.role,
  designation: user.designation,
});

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (
      !isValidEmail(email) ||
      typeof password !== "string" ||
      !password.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email and password are required",
      });
    }

    const user = await userModel
      .findOne({
        email: email.trim().toLowerCase(),
      })
      .select("+password");

    if (
      !user ||
      !user.isActive ||
      !(await bcrypt.compare(password, user.password))
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = createAuthToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      data: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await userModel
      .findById(req.user.id)
      .select("-password");

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: publicUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (
      typeof currentPassword !== "string" ||
      !currentPassword.trim() ||
      typeof newPassword !== "string" ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Current password and a new password of at least 8 characters are required",
      });
    }

    const user = await userModel
      .findById(req.user.id)
      .select("+password");

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    const encryptedPass = await bcrypt.hash(
      newPassword,
      Number(process.env.BCRYPT_SALT_ROUNDS) || 12
    );

    user.password = encryptedPass;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body || {};

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "A valid email is required",
      });
    }

    const user = await userModel.findOne({
      email: email.trim().toLowerCase(),
    });

    if (user && user.isActive) {
      const rawToken = crypto.randomBytes(32).toString("hex");

      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      await PasswordResetToken.deleteMany({ user: user._id });

      await PasswordResetToken.create({
        user: user._id,
        tokenHash,
        expiresAt,
      });

      const clientUrl = process.env.CLIENT_URL;

      if (!clientUrl) {
        throw new AppError("CLIENT_URL is not configured", 503);
      }

      const resetUrl = new URL("/reset-password", clientUrl);

      if (!["http:", "https:"].includes(resetUrl.protocol)) {
        throw new AppError("CLIENT_URL must use HTTP or HTTPS", 503);
      }

      resetUrl.searchParams.set("token", rawToken);

      try {
        await sendPasswordResetEmail(user.email, resetUrl.toString());
      } catch (error) {
        await PasswordResetToken.deleteOne({ tokenHash });
        throw error;
      }
    }

    return res.status(202).json({
      success: true,
      message:
        "If an account exists for this email, password reset instructions have been sent",
    });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body || {};

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid reset token and password of at least 8 characters are required",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const resetToken = await PasswordResetToken.findOneAndUpdate(
      {
        tokenHash,
        usedAt: null,
        expiresAt: { $gt: new Date() },
      },
      { $set: { usedAt: new Date() } },
      { new: true }
    );

    if (!resetToken) {
      return res.status(400).json({
        success: false,
        message: "Reset token is invalid or expired",
      });
    }

    const passwordHash = await bcrypt.hash(
      password,
      Number(process.env.BCRYPT_SALT_ROUNDS) || 12
    );

    const updatedUser = await userModel.findByIdAndUpdate(
      resetToken.user,
      { $set: { password: passwordHash } }
    );

    if (!updatedUser) {
      throw new AppError("Account for reset token no longer exists", 400);
    }

    await PasswordResetToken.deleteMany({ user: resetToken.user });

    return res.status(200).json({
      success: true,
      message: "Password reset successful",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword,
};
