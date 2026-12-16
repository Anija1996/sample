const mongoose = require("mongoose");
const activityLogModel = require("../models/activityLogModel");
const projectModel = require("../models/projectModel");
const projectMemberModel = require("../models/projectMemberModel");

const checkProjectAccess = async (projectId, user) => {
  const project = await projectModel.findById(projectId);

  if (!project) {
    return { allowed: false, project: null };
  }

  if (
    user.role === "Admin" ||
    project.projectManager.toString() === user.id
  ) {
    return { allowed: true, project };
  }

  const membership = await projectMemberModel.findOne({
    projectId,
    userId: user.id,
    isActive: true,
  });

  return {
    allowed: !!membership,
    project,
  };
};

const createActivityLog = async (req, res, next) => {
  try {
    const {
      projectId,
      taskId,
      activityType,
      description,
      oldValue,
      newValue,
    } = req.body;

    if (
      !projectId ||
      !activityType ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide projectId, activityType and description",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const { allowed } = await checkProjectAccess(projectId, req.user);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to create activity logs for this project",
      });
    }

    const activityLog = await activityLogModel.create({
      projectId,
      taskId: taskId || null,
      performedBy: req.user.id,
      activityType,
      description: description.trim(),
      oldValue,
      newValue,
    });

    res.status(201).json({
      success: true,
      data: activityLog,
      message: "Activity log created successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getAllActivityLogs = async (req, res, next) => {
  try {
    let projectIds;

    if (req.user.role === "Admin") {
      projectIds = await projectModel.find().select("_id");
    } else if (req.user.role === "Project Manager") {
      projectIds = await projectModel
        .find({ projectManager: req.user.id })
        .select("_id");
    } else {
      const memberships = await projectMemberModel
        .find({ userId: req.user.id, isActive: true })
        .select("projectId");

      projectIds = memberships.map((item) => item.projectId);
    }

    const ids = projectIds.map((item) => item._id || item);

    const activityLogs = await activityLogModel
      .find({ projectId: { $in: ids } })
      .populate("performedBy", "-password")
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

    const { allowed } = await checkProjectAccess(projectId, req.user);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this project's activity",
      });
    }

    const activityLogs = await activityLogModel
      .find({ projectId })
      .populate("performedBy", "-password")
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
  createActivityLog,
  getAllActivityLogs,
  getActivityLog,
};
