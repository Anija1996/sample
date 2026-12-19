
const mongoose = require("mongoose");
const projectMemberModel = require("../models/projectMemberModel");
const projectModel = require("../models/projectModel");
const userModel = require("../models/userModel");
const taskModel = require("../models/taskModel");
const activityLogModel = require("../models/activityLogModel");

const addProjectMember = async (req, res, next) => {
  try {
    const { projectId, userId } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(projectId) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID or user ID",
      });
    }

    const project = await projectModel.findById(projectId);

    if (!project || !project.isActive) {
      return res.status(404).json({
        success: false,
        message: "Active project not found",
      });
    }

    if (project.projectManager.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to add members to this project",
      });
    }

    const user = await userModel.findOne({
      _id: userId,
      role: "Team Member",
      isActive: true,
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "The selected Team Member is not valid",
      });
    }

    const existingMember = await projectMemberModel.findOne({
      projectId,
      userId,
      isActive: true,
    });

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: "This user is already a project member",
      });
    }

    const membership = await projectMemberModel.create({
      projectId,
      userId,
      assignedAt: new Date(),
      isActive: true,
    });

    await activityLogModel.create({
      projectId,
      performedBy: req.user.id,
      activityType: "Project Member Added",
      description: `${user.name} was added to project "${project.projectName}"`,
      newValue: userId,
    });

    res.status(201).json({
      success: true,
      data: membership,
      message: "Project member added successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getProjectMembers = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await projectModel.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (
      req.user.role !== "Admin" &&
      project.projectManager.toString() !== req.user.id
    ) {
      const membership = await projectMemberModel.findOne({
        projectId,
        userId: req.user.id,
        isActive: true,
      });

      if (!membership) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to view project members",
        });
      }
    }

    const members = await projectMemberModel
      .find({ projectId, isActive: true })
      .populate("userId", "-password");

    res.status(200).json({
      success: true,
      data: members,
      count: members.length,
    });
  } catch (error) {
    next(error);
  }
};

const getProjectMemberById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project member ID",
      });
    }

    const membership = await projectMemberModel
      .findById(req.params.id)
      .populate("userId", "-password");

    if (!membership || !membership.isActive) {
      return res.status(404).json({
        success: false,
        message: "Project member not found",
      });
    }

    const project = await projectModel.findById(membership.projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (
      req.user.role !== "Admin" &&
      project.projectManager.toString() !== req.user.id &&
      membership.userId?._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this project member",
      });
    }

    res.status(200).json({
      success: true,
      data: membership,
    });
  } catch (error) {
    next(error);
  }
};

const updateProjectMember = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project member ID",
      });
    }

    const { userId } = req.body;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid user ID is required",
      });
    }

    let newMembership;
    let reassignedTaskCount = 0;

    await session.withTransaction(async () => {
      const membership = await projectMemberModel
        .findById(req.params.id)
        .session(session);

      if (!membership || !membership.isActive) {
        const error = new Error("Project member not found");
        error.statusCode = 404;
        throw error;
      }

      const project = await projectModel
        .findById(membership.projectId)
        .session(session);

      if (!project || !project.isActive) {
        const error = new Error("Active project not found");
        error.statusCode = 404;
        throw error;
      }

      if (project.projectManager.toString() !== req.user.id) {
        const error = new Error(
          "You do not have permission to replace project members"
        );
        error.statusCode = 403;
        throw error;
      }

      if (membership.userId.toString() === userId) {
        const error = new Error(
          "The selected user is already a project member"
        );
        error.statusCode = 400;
        throw error;
      }

      const newUser = await userModel.findOne({
        _id: userId,
        role: "Team Member",
        isActive: true,
      }).session(session);

      if (!newUser) {
        const error = new Error(
          "The selected Team Member is not valid"
        );
        error.statusCode = 400;
        throw error;
      }

      const existingMember = await projectMemberModel.findOne({
        projectId: membership.projectId,
        userId,
        isActive: true,
      }).session(session);

      if (existingMember) {
        const error = new Error(
          "The selected user is already a project member"
        );
        error.statusCode = 400;
        throw error;
      }

      const oldUser = await userModel
        .findById(membership.userId)
        .session(session);

      if (!oldUser) {
        const error = new Error("Previous Team Member not found");
        error.statusCode = 404;
        throw error;
      }

      const oldUserId = membership.userId;

      membership.isActive = false;
      membership.removedAt = new Date();
      await membership.save({ session });

      const createdMembership = await projectMemberModel.create(
        [
          {
            projectId: membership.projectId,
            userId,
            assignedAt: new Date(),
            isActive: true,
          },
        ],
        { session }
      );

      newMembership = createdMembership[0];

      const outstandingTasks = await taskModel.find({
        projectId: membership.projectId,
        assignedTo: oldUserId,
        isActive: true,
        status: { $ne: "Completed" },
      }).session(session);

      for (const task of outstandingTasks) {
        const previousAssignee = task.assignedTo;

        task.assignedTo = userId;
        await task.save({ session });

        await activityLogModel.create(
          [
            {
              projectId: membership.projectId,
              taskId: task._id,
              performedBy: req.user.id,
              activityType: "Task Reassigned",
              description: `Task "${task.title}" was reassigned from ${oldUser.name} to ${newUser.name}`,
              oldValue: previousAssignee,
              newValue: userId,
            },
          ],
          { session }
        );
      }

      reassignedTaskCount = outstandingTasks.length;

      await activityLogModel.create(
        [
          {
            projectId: membership.projectId,
            performedBy: req.user.id,
            activityType: "Project Member Replaced",
            description: `${oldUser.name} was replaced by ${newUser.name} in project "${project.projectName}"`,
            oldValue: oldUserId,
            newValue: userId,
          },
        ],
        { session }
      );
    });

    res.status(200).json({
      success: true,
      data: newMembership,
      message: "Project member replaced successfully",
      reassignedTaskCount,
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

const removeProjectMember = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project member ID",
      });
    }

    let unassignedTaskCount = 0;

    await session.withTransaction(async () => {
      const membership = await projectMemberModel
        .findById(req.params.id)
        .session(session);

      if (!membership || !membership.isActive) {
        const error = new Error("Project member not found");
        error.statusCode = 404;
        throw error;
      }

      const project = await projectModel
        .findById(membership.projectId)
        .session(session);

      if (!project || !project.isActive) {
        const error = new Error("Active project not found");
        error.statusCode = 404;
        throw error;
      }

      if (project.projectManager.toString() !== req.user.id) {
        const error = new Error(
          "You do not have permission to remove project members"
        );
        error.statusCode = 403;
        throw error;
      }

      const user = await userModel
        .findById(membership.userId)
        .session(session);

      membership.isActive = false;
      membership.removedAt = new Date();
      await membership.save({ session });

      const outstandingTasks = await taskModel.find({
        projectId: project._id,
        assignedTo: membership.userId,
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
              projectId: project._id,
              taskId: task._id,
              performedBy: req.user.id,
              activityType: "Task Unassigned",
              description: `Task "${task.title}" was unassigned because ${
                user ? user.name : "the team member"
              } was removed from the project`,
              oldValue: previousAssignee,
              newValue: null,
            },
          ],
          { session }
        );
      }

      unassignedTaskCount = outstandingTasks.length;

      await activityLogModel.create(
        [
          {
            projectId: project._id,
            performedBy: req.user.id,
            activityType: "Project Member Removed",
            description: `${
              user ? user.name : "A team member"
            } was removed from project "${project.projectName}"`,
            oldValue: membership.userId,
          },
        ],
        { session }
      );
    });

    res.status(200).json({
      success: true,
      message: "Project member removed successfully",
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
  addProjectMember,
  getProjectMembers,
  getProjectMemberById,
  updateProjectMember,
  removeProjectMember,
};
