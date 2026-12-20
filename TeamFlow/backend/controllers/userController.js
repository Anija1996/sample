
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");
const projectMemberModel = require("../models/projectMemberModel");
const projectModel = require("../models/projectModel");
const taskModel = require("../models/taskModel");
const activityLogModel = require("../models/activityLogModel");

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
};

const createUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, designation } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !["Project Manager", "Team Member"].includes(role)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid user details and role",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (
      typeof phone !== "string" ||
      !/^\d{10}$/.test(phone.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 10 digits.",
      });
    }

    const normalizedPhone = phone.trim();

    const passwordChecks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    };

    if (Object.values(passwordChecks).some((check) => !check)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters, one capital letter, one small letter, one number and one special character.",
      });
    }

    if (
      designation !== undefined &&
      typeof designation !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid designation details",
      });
    }

    const existingUser = await userModel.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    const existingPhone = await userModel.findOne({
      phone: normalizedPhone,
    });

    if (existingPhone) {
      return res.status(400).json({
        success: false,
        message:
          "Phone number already exists. Please use a different phone number.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await userModel.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: normalizedPhone,
      role,
      designation,
    });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        designation: user.designation,
      },
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    if (error.code === 11000 && error.keyPattern?.phone) {
      return res.status(400).json({
        success: false,
        message:
          "Phone number already exists. Please use a different phone number.",
      });
    }

    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const filter =
      req.user.role === "Project Manager"
        ? {
            role: "Team Member",
            isActive: true,
          }
        : {
            role: {
              $in: ["Project Manager", "Team Member"],
            },
          };

    const users = await userModel
      .find(filter)
      .select("-password")
      .sort({ name: 1 });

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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await userModel
      .findOne({
        _id: req.params.id,
        role: {
          $in: ["Project Manager", "Team Member"],
        },
      })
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

const updateMyProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      "name",
      "email",
      "phone",
      "profileImage",
      "designation",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid profile details provided",
      });
    }

    if (updateData.name !== undefined) {
      if (
        typeof updateData.name !== "string" ||
        !updateData.name.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid name",
        });
      }

      updateData.name = updateData.name.trim();
    }

    if (updateData.email !== undefined) {
      if (
        typeof updateData.email !== "string" ||
        !updateData.email.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid email address.",
        });
      }

      updateData.email = updateData.email.trim().toLowerCase();

      if (!isValidEmail(updateData.email)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address.",
        });
      }

      const existingUser = await userModel.findOne({
        email: updateData.email,
        _id: { $ne: req.user.id },
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }
    }

    if (updateData.phone !== undefined) {
      if (
        typeof updateData.phone !== "string" ||
        !/^\d{10}$/.test(updateData.phone.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Phone number must contain exactly 10 digits.",
        });
      }

      updateData.phone = updateData.phone.trim();

      const existingPhone = await userModel.findOne({
        phone: updateData.phone,
        _id: { $ne: req.user.id },
      });

      if (existingPhone) {
        return res.status(400).json({
          success: false,
          message:
            "Phone number already exists. Please use a different phone number.",
        });
      }
    }

    if (
      (updateData.profileImage !== undefined &&
        typeof updateData.profileImage !== "string") ||
      (updateData.designation !== undefined &&
        typeof updateData.designation !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid profile details",
      });
    }

    const updatedUser = await userModel
      .findByIdAndUpdate(
        req.user.id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      )
      .select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    if (error.code === 11000 && error.keyPattern?.phone) {
      return res.status(400).json({
        success: false,
        message:
          "Phone number already exists. Please use a different phone number.",
      });
    }

    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (req.params.id === req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Admin cannot deactivate their own account",
      });
    }

    const { newProjectManagerId } = req.body || {};

    let transferredProjectCount = 0;

    await session.withTransaction(async () => {
      const user = await userModel
        .findOne({
          _id: req.params.id,
          role: {
            $in: ["Project Manager", "Team Member"],
          },
          isActive: true,
        })
        .session(session);

      if (!user) {
        const error = new Error("Active user not found");
        error.statusCode = 404;
        throw error;
      }

      if (user.role === "Project Manager") {
        const activeProjects = await projectModel
          .find({
            projectManager: user._id,
            isActive: true,
          })
          .session(session);

        if (activeProjects.length > 0) {
          if (
            !newProjectManagerId ||
            !mongoose.Types.ObjectId.isValid(newProjectManagerId)
          ) {
            const error = new Error(
              "Please select an active Project Manager to take ownership of this user's active projects"
            );

            error.statusCode = 400;
            throw error;
          }

          if (newProjectManagerId === user._id.toString()) {
            const error = new Error(
              "The replacement Project Manager must be a different user"
            );

            error.statusCode = 400;
            throw error;
          }

          const newProjectManager = await userModel
            .findOne({
              _id: newProjectManagerId,
              role: "Project Manager",
              isActive: true,
            })
            .session(session);

          if (!newProjectManager) {
            const error = new Error(
              "The selected Project Manager is not valid or is inactive"
            );

            error.statusCode = 400;
            throw error;
          }

          for (const project of activeProjects) {
            project.projectManager = newProjectManager._id;

            await project.save({ session });

            await activityLogModel.create(
              [
                {
                  projectId: project._id,
                  performedBy: req.user.id,
                  activityType: "Project Manager Transferred",
                  description: `${user.name} was replaced by ${newProjectManager.name} as Project Manager of "${project.projectName}"`,
                  oldValue: user._id,
                  newValue: newProjectManager._id,
                },
              ],
              { session }
            );
          }

          transferredProjectCount = activeProjects.length;
        }
      }

      if (user.role === "Team Member") {
        const activeProjects = await projectModel
          .find({ isActive: true })
          .select("_id")
          .session(session);

        const activeProjectIds = activeProjects.map(
          (project) => project._id
        );

        const activeMembershipCount =
          await projectMemberModel.countDocuments({
            userId: user._id,
            isActive: true,
            projectId: { $in: activeProjectIds },
          }).session(session);

        const unfinishedTaskCount =
          await taskModel.countDocuments({
            assignedTo: user._id,
            isActive: true,
            status: { $ne: "Completed" },
            projectId: { $in: activeProjectIds },
          }).session(session);

        if (
          activeMembershipCount > 0 ||
          unfinishedTaskCount > 0
        ) {
          const error = new Error(
            "This Team Member cannot be deactivated until all active project memberships and unfinished tasks in active projects have been resolved"
          );

          error.statusCode = 409;

          error.details = {
            activeMembershipCount,
            unfinishedTaskCount,
          };

          throw error;
        }
      }

      user.isActive = false;

      await user.save({ session });
    });

    res.status(200).json({
      success: true,
      message: "User deactivated successfully",
      transferredProjectCount,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        ...(error.details
          ? { details: error.details }
          : {}),
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
};

// Activate an inactive user
const activateUser = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await userModel.findOneAndUpdate(
      {
        _id: req.params.id,
        role: {
          $in: ["Project Manager", "Team Member"],
        },
        isActive: false,
      },
      {
        isActive: true,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Inactive user not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User activated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateMyProfile,
  deleteUser,
  activateUser,
};
