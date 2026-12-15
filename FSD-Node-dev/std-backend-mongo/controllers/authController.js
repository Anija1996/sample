const bcrypt = require("bcrypt");
const crypto = require("node:crypto");
const userModel = require("../models/userModel");
const PasswordResetToken = require("../models/passwordResetTokenModel");
const AppError = require("../utils/AppError");
const createAuthToken = require("../utils/createAuthToken");
const verifyGoogleIdToken = require("../utils/googleAuthClient");
const { sendPasswordResetEmail } = require("../utils/mailer");

const isValidEmail = (email) =>
  typeof email === "string" &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

const googleSignIn = async (req, res, next) => {
  let googleUser;
  try {
    const { idToken } = req.body || {};
    if (typeof idToken !== "string" || !idToken.trim()) {
      return res.status(400).json({
        success: false,
        message: "Google ID token is required",
      });
    }

    googleUser = await verifyGoogleIdToken(idToken.trim());
    const email = googleUser.email.trim().toLowerCase();
    const name =
      typeof googleUser.name === "string" && googleUser.name.trim()
        ? googleUser.name.trim()
        : email.split("@")[0];

    let user = await userModel.findOne({ googleId: googleUser.sub });
    if (!user) {
      user = await userModel.findOne({ email }).select("+googleId");
      if (user?.googleId && user.googleId !== googleUser.sub) {
        return res.status(409).json({
          success: false,
          message: "This email is already linked to another Google account",
        });
      }

      if (user) {
        user.googleId = googleUser.sub;
        await user.save();
      } else {
        user = await userModel.create({
          name,
          email,
          googleId: googleUser.sub,
          role: "student",
        });
      }
    }

    const token = createAuthToken(user);
    return res.status(200).json({
      success: true,
      message: "Google sign-in successful",
      token,
      data: publicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      if (googleUser) {
        const user = await userModel.findOne({ googleId: googleUser.sub });
        if (user) {
          return res.status(200).json({
            success: true,
            message: "Google sign-in successful",
            token: createAuthToken(user),
            data: publicUser(user),
          });
        }
      }
      return res.status(409).json({
        success: false,
        message: "An account with this Google identity already exists",
      });
    }
    next(error);
  }
};

const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      !isValidEmail(email) ||
      typeof password !== "string" ||
      !password.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const existingUser = await userModel.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const passRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const encryptedPass = await bcrypt.hash(password, passRounds);

    const user = await userModel.create({
      name: name.trim(),
      email: email.trim(),
      password: encryptedPass,
    });

    return res.status(201).json({
      success: true,
      message: "Signup successfull",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await userModel
      .findOne({
        email: email.trim().toLowerCase(),
      })
      .select("+password");

    if (!user?.password || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    const token = createAuthToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successfull",
      token,
      data: publicUser(user),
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
    if (user) {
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
      { new: true },
    );

    if (!resetToken) {
      return res.status(400).json({
        success: false,
        message: "Reset token is invalid or expired",
      });
    }

    const passwordHash = await bcrypt.hash(
      password,
      Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
    );
    const updatedUser = await userModel.findByIdAndUpdate(resetToken.user, {
      $set: { password: passwordHash },
    });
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
  signup,
  login,
  googleSignIn,
  forgotPassword,
  resetPassword,
};
