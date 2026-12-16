
const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");

const createUser = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      profileImage,
      role,
      designation,
    } = req.body;

    const existingUser = await userModel.findOne({
      email: email.trim().toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
        success: false,
      });
    }

    const encryptedPass = await bcrypt.hash(
      password,
      Number(process.env.BCRYPT_SALT_ROUNDS) || 12
    );

    const user = await userModel.create({
      name,
      email: email.trim().toLowerCase(),
      password: encryptedPass,
      phone,
      profileImage,
      role,
      designation,
    });

    const userData = user.toObject();
    delete userData.password;

    res.status(201).json({
      success: true,
      data: userData,
      message: "User created successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const users = await userModel.find().select("-password");

    res.status(200).json({
      success: true,
      data: users,
      count: users.length,
    });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await userModel
      .findById(req.params.id)
      .select("-password");

    if (!user) {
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

const updateUser = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      profileImage,
      role,
      designation,
      isActive,
    } = req.body;

    const updates = {};

    if (name !== undefined) updates.name = name;
    if (email !== undefined) {
      updates.email = email.trim().toLowerCase();
    }
    if (phone !== undefined) updates.phone = phone;
    if (profileImage !== undefined) updates.profileImage = profileImage;
    if (role !== undefined) updates.role = role;
    if (designation !== undefined) updates.designation = designation;
    if (isActive !== undefined) updates.isActive = isActive;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "At least one user field must be provided",
        success: false,
      });
    }

    const user = await userModel.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    res.status(200).json({
      success: true,
      data: user,
      message: "User updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await userModel.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    res.status(200).json({
      success: true,
      data: user,
      message: "User deactivated successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};
