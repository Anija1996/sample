
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const userModel = require("../models/userModel");
const projectMemberModel = require("../models/projectMemberModel");
const projectModel = require("../models/projectModel");
const taskModel = require("../models/taskModel");
const activityLogModel = require("../models/activityLogModel");

const createUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, designation } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      password.length < 8 ||
      !["Project Manager", "Team Member"].includes(role)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid user details and role",
      });
    }

    if (
      (phone !== undefined && typeof phone !== "string") ||
      (designation !== undefined && typeof designation !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid phone and designation details",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await userModel.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await userModel.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone,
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
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const users = await userModel
      .find({
        role: { $in: ["Project Manager", "Team Member"] },
      })
      .select("-password");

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
        role: { $in: ["Project Manager", "Team Member"] },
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
          message: "Please provide a valid email",
        });
      }

      updateData.email = updateData.email.trim().toLowerCase();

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

    if (
      (updateData.phone !== undefined &&
        typeof updateData.phone !== "string") ||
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
        { new: true, runValidators: true }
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

    const { newProjectManagerId } = req.body;

    let transferredProjectCount = 0;
    let unassignedTaskCount = 0;

    await session.withTransaction(async () => {
      const user = await userModel.findOne({
        _id: req.params.id,
        role: { $in: ["Project Manager", "Team Member"] },
        isActive: true,
      }).session(session);

      if (!user) {
        const error = new Error("Active user not found");
        error.statusCode = 404;
        throw error;
      }

      if (user.role === "Project Manager") {
        const projects = await projectModel.find({
          projectManager: user._id,
        }).session(session);

        if (projects.length > 0) {
          if (
            !newProjectManagerId ||
            !mongoose.Types.ObjectId.isValid(newProjectManagerId)
          ) {
            const error = new Error(
              "Please provide an active Project Manager to take ownership of the projects"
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

          const newProjectManager = await userModel.findOne({
            _id: newProjectManagerId,
            role: "Project Manager",
            isActive: true,
          }).session(session);

          if (!newProjectManager) {
            const error = new Error(
              "The selected Project Manager is not valid"
            );
            error.statusCode = 400;
            throw error;
          }

          for (const project of projects) {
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

          transferredProjectCount = projects.length;
        }
      }

      if (user.role === "Team Member") {
        const memberships = await projectMemberModel.find({
          userId: user._id,
          isActive: true,
        }).session(session);

        for (const membership of memberships) {
          membership.isActive = false;
          membership.removedAt = new Date();
          await membership.save({ session });

          const outstandingTasks = await taskModel.find({
            projectId: membership.projectId,
            assignedTo: user._id,
            isActive: true,
            status: { $ne: "Completed" },
          }).session(session);

          for (const task of outstandingTasks) {
            const previousAssignee = task.assignedTo;

            task.assignedTo = null;
            await task.save({ session });

            await activityLogModel.create(
              [
                {
                  projectId: membership.projectId,
                  taskId: task._id,
                  performedBy: req.user.id,
                  activityType: "Task Unassigned",
                  description: `Task "${task.title}" was unassigned because ${user.name}'s account was deactivated`,
                  oldValue: previousAssignee,
                  newValue: null,
                },
              ],
              { session }
            );
          }

          unassignedTaskCount += outstandingTasks.length;

          await activityLogModel.create(
            [
              {
                projectId: membership.projectId,
                performedBy: req.user.id,
                activityType: "Project Member Removed",
                description: `${user.name} was removed from project membership because their account was deactivated`,
                oldValue: user._id,
              },
            ],
            { session }
          );
        }
      }

      user.isActive = false;
      await user.save({ session });
    });

    res.status(200).json({
      success: true,
      message: "User deactivated successfully",
      transferredProjectCount,
      unassignedTaskCount,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateMyProfile,
  deleteUser,
};
