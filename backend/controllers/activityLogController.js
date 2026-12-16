
const mongoose = require("mongoose");
const activityLogModel = require("../models/activityLogModel");
const projectModel = require("../models/projectModel");
const taskModel = require("../models/taskModel");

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

    if (!projectId || !activityType || !description) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const project = await projectModel.findOne({
      _id: projectId,
      projectManager: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not authorized",
      });
    }

    if (taskId) {
      const task = await taskModel.findOne({
        _id: taskId,
        projectId,
      });

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found in this project",
        });
      }
    }

    const activityLog = await activityLogModel.create({
      projectId,
      taskId,
      performedBy: req.user.id,
      activityType,
      description,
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
    const activityLogs = await activityLogModel
      .find()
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

    const project = await projectModel.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    let activityLogs = [];

    if (req.user.role === "Admin") {
      activityLogs = await activityLogModel.find({ projectId });
    } else if (req.user.role === "Project Manager") {
      if (project.projectManager.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to view this project's activity",
        });
      }

      activityLogs = await activityLogModel.find({ projectId });
    } else if (req.user.role === "Team Member") {
      const userId = new mongoose.Types.ObjectId(req.user.id);

      const currentTasks = await taskModel.find({
        projectId,
        assignedTo: userId,
      }).select("_id");

      const previousAssignments = await activityLogModel.find({
        projectId,
        activityType: "Task Reassigned",
        oldValue: userId,
      }).sort({ createdAt: -1 });

      const cutoffDates = {};

      for (const assignment of previousAssignments) {
        if (assignment.taskId && !cutoffDates[assignment.taskId.toString()]) {
          cutoffDates[assignment.taskId.toString()] = assignment.createdAt;
        }
      }

      const currentTaskIds = currentTasks.map((task) => task._id);

      const previousTaskIds = previousAssignments
        .filter((assignment) => assignment.taskId)
        .map((assignment) => assignment.taskId);

      const taskIds = [
        ...new Set([
          ...currentTaskIds.map((id) => id.toString()),
          ...previousTaskIds.map((id) => id.toString()),
        ]),
      ];

      if (taskIds.length > 0) {
        const logs = await activityLogModel
          .find({
            projectId,
            taskId: { $in: taskIds },
          })
          .populate("performedBy", "-password")
          .populate("projectId")
          .populate("taskId")
          .sort({ createdAt: -1 });

        activityLogs = logs.filter((log) => {
          const taskId = log.taskId?._id.toString();

          if (currentTaskIds.some((id) => id.toString() === taskId)) {
            return true;
          }

          if (cutoffDates[taskId]) {
            return log.createdAt <= cutoffDates[taskId];
          }

          return false;
        });
      }
    }

    activityLogs = await activityLogModel.populate(activityLogs, [
      { path: "performedBy", select: "-password" },
      { path: "projectId" },
      { path: "taskId" },
    ]);

    activityLogs.sort((a, b) => b.createdAt - a.createdAt);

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
