
const mongoose = require("mongoose");
const activityLogModel = require("../models/activityLogModel");
const projectModel = require("../models/projectModel");
const taskModel = require("../models/taskModel");
const projectMemberModel = require("../models/projectMemberModel");

const getAllActivityLogs = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role === "Admin") {
      // Admin can view all activity logs.
    } else if (req.user.role === "Project Manager") {
      const projects = await projectModel
        .find({ projectManager: req.user.id })
        .select("_id");

      const projectIds = projects.map((project) => project._id);

      filter.projectId = { $in: projectIds };
    } else if (req.user.role === "Team Member") {
      const memberships = await projectMemberModel
        .find({
          userId: req.user.id,
          isActive: true,
        })
        .select("projectId");

      const projectIds = memberships.map(
        (membership) => membership.projectId
      );

      const tasks = await taskModel
        .find({
          projectId: { $in: projectIds },
          assignedTo: req.user.id,
        })
        .select("_id");

      const taskIds = tasks.map((task) => task._id);

      filter.taskId = { $in: taskIds };
    } else {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view activity logs",
      });
    }

    const activityLogs = await activityLogModel
      .find(filter)
      .populate("performedBy", "name email role profileImage")
      .populate("projectId")
      .populate("taskId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: activityLogs,
      count: activityLogs.length,
    });
  } catch (error) {
    next(error);
  }
};

const getActivityLog = async (req, res, next) => {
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

    let filter = { projectId };

    if (req.user.role === "Admin") {
      // Admin can view all project activity logs.
    } else if (
      req.user.role === "Project Manager" &&
      project.projectManager.toString() === req.user.id
    ) {
      // Project Manager can view logs for their own projects.
    } else if (req.user.role === "Team Member") {
      const membership = await projectMemberModel.findOne({
        projectId,
        userId: req.user.id,
        isActive: true,
      });

      if (!membership) {
        return res.status(403).json({
          success: false,
          message: "You are not an active member of this project",
        });
      }

      const tasks = await taskModel
        .find({
          projectId,
          assignedTo: req.user.id,
        })
        .select("_id");

      const taskIds = tasks.map((task) => task._id);

      filter.taskId = { $in: taskIds };
    } else {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this project's activity",
      });
    }

    const activityLogs = await activityLogModel
      .find(filter)
      .populate("performedBy", "name email role profileImage")
      .populate("projectId")
      .populate("taskId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: activityLogs,
      count: activityLogs.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllActivityLogs,
  getActivityLog,
};
