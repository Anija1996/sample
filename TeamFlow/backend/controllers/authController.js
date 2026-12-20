
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const userModel = require("../models/userModel");
const PasswordResetToken = require("../models/passwordResetTokenModel");
const createAuthToken = require("../utils/createAuthToken");
const { sendPasswordResetEmail } = require("../utils/mailer");

const isStrongPassword = (password) => {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
};

const passwordErrorMessage =
  "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character.";

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await userModel
      .findOne({ email: email.trim().toLowerCase() })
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

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        designation: user.designation,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await userModel.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      !isStrongPassword(newPassword)
    ) {
      return res.status(400).json({
        success: false,
        message: passwordErrorMessage,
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

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    await PasswordResetToken.deleteMany({ user: user._id });

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide your email address",
      });
    }

    const user = await userModel.findOne({
      email: email.trim().toLowerCase(),
      isActive: true,
    });

    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");

      const tokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

      await PasswordResetToken.deleteMany({ user: user._id });

      await PasswordResetToken.create({
        user: user._id,
        tokenHash,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      });

      const resetUrl = new URL(
        "/reset-password",
        process.env.CLIENT_URL
      );

      resetUrl.searchParams.set("token", rawToken);

      try {
        await sendPasswordResetEmail(user.email, resetUrl.toString());
      } catch (error) {
        await PasswordResetToken.deleteOne({ tokenHash });
        throw error;
      }
    }

    res.status(202).json({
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
    const { token, password } = req.body;

    if (
      typeof token !== "string" ||
      !token ||
      !isStrongPassword(password)
    ) {
      return res.status(400).json({
        success: false,
        message: passwordErrorMessage,
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const resetToken = await PasswordResetToken.findOne({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!resetToken) {
      return res.status(400).json({
        success: false,
        message: "Reset token is invalid or expired",
      });
    }

    const user = await userModel.findById(resetToken.user);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.password = await bcrypt.hash(password, 12);
    await user.save();

    await PasswordResetToken.deleteMany({ user: user._id });

    res.status(200).json({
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
