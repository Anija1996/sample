const mongoose = require("mongoose");
const taskModel = require("../models/taskModel");
const projectModel = require("../models/projectModel");
const projectMemberModel = require("../models/projectMemberModel");
const activityLogModel = require("../models/activityLogModel");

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

const createTask = async (req, res, next) => {
  try {
    const {
      projectId,
      title,
      description,
      assignedTo,
      priority,
      originalDeadline,
      currentDeadline,
    } = req.body;

    if (!projectId || !title || !originalDeadline) {
      return res.status(400).json({
        success: false,
        message: "Project, title and deadline are required",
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
        message: "You do not have permission to create tasks in this project",
      });
    }

    if (assignedTo) {
      const membership = await projectMemberModel.findOne({
        projectId,
        userId: assignedTo,
        isActive: true,
      });

      if (!membership) {
        return res.status(400).json({
          success: false,
          message: "Assigned user must be an active project member",
        });
      }
    }

    const task = await taskModel.create({
      projectId,
      title,
      description,
      assignedTo: assignedTo || null,
      createdBy: req.user.id,
      priority,
      originalDeadline,
      currentDeadline: currentDeadline || originalDeadline,
    });

    await activityLogModel.create({
      projectId,
      taskId: task._id,
      performedBy: req.user.id,
      activityType: "Task Created",
      description: `Task "${task.title}" was created`,
    });

    res.status(201).json({
      success: true,
      data: task,
      message: "Task created successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    let filter = { isActive: true };

    if (req.user.role === "Team Member") {
      filter.assignedTo = req.user.id;
    } else if (req.user.role === "Project Manager") {
      const projects = await projectModel.find({
        projectManager: req.user.id,
      }).select("_id");

      filter.projectId = { $in: projects.map((project) => project._id) };
    }

    const tasks = await taskModel
      .find(filter)
      .populate("assignedTo", "-password")
      .populate("createdBy", "-password")
      .populate("projectId");

    res.status(200).json({
      success: true,
      data: tasks,
      count: tasks.length,
    });
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await taskModel
      .findOne({ _id: req.params.id, isActive: true })
      .populate("assignedTo", "-password")
      .populate("createdBy", "-password")
      .populate("projectId");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const { allowed } = await checkProjectAccess(
      task.projectId._id,
      req.user
    );

    if (
      !allowed ||
      (req.user.role === "Team Member" &&
        task.assignedTo?._id.toString() !== req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this task",
      });
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await taskModel.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const { allowed } = await checkProjectAccess(
      task.projectId,
      req.user
    );

    const isAssignedMember =
      req.user.role === "Team Member" &&
      task.assignedTo?.toString() === req.user.id;

    if (!allowed || (req.user.role === "Team Member" && !isAssignedMember)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to update this task",
      });
    }

    const {
      title,
      description,
      assignedTo,
      priority,
      status,
      originalDeadline,
      currentDeadline,
    } = req.body;

    if (req.user.role === "Team Member") {
      const permittedFields = ["status"];

      const invalidFields = Object.keys(req.body).filter(
        (field) => !permittedFields.includes(field)
      );

      if (invalidFields.length > 0) {
        return res.status(403).json({
          success: false,
          message: "Team Members can only update task status",
        });
      }
    }

    const updates = {};

    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (assignedTo !== undefined) updates.assignedTo = assignedTo;
    if (priority !== undefined) updates.priority = priority;
    if (status !== undefined) updates.status = status;
    if (originalDeadline !== undefined) {
      updates.originalDeadline = originalDeadline;
    }
    if (currentDeadline !== undefined) {
      updates.currentDeadline = currentDeadline;
    }

    if (status === "Completed") {
      updates.completedAt = new Date();
    } else if (status !== undefined) {
      updates.completedAt = null;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one task field must be provided",
      });
    }

    if (assignedTo !== undefined && assignedTo !== null) {
      const membership = await projectMemberModel.findOne({
        projectId: task.projectId,
        userId: assignedTo,
        isActive: true,
      });

      if (!membership) {
        return res.status(400).json({
          success: false,
          message: "Assigned user must be an active project member",
        });
      }
    }

    const oldAssignedTo = task.assignedTo?.toString();
    const oldStatus = task.status;

    Object.assign(task, updates);
    await task.save();

    if (status !== undefined && oldStatus !== status) {
      await activityLogModel.create({
        projectId: task.projectId,
        taskId: task._id,
        performedBy: req.user.id,
        activityType: "Task Status Updated",
        description: `Task "${task.title}" status changed from ${oldStatus} to ${status}`,
        oldValue: oldStatus,
        newValue: status,
      });
    }

    if (
      assignedTo !== undefined &&
      oldAssignedTo !== task.assignedTo?.toString()
    ) {
      await activityLogModel.create({
        projectId: task.projectId,
        taskId: task._id,
        performedBy: req.user.id,
        activityType: "Task Reassigned",
        description: `Task "${task.title}" was reassigned`,
        oldValue: oldAssignedTo || null,
        newValue: task.assignedTo || null,
      });
    }

    const updatedTask = await taskModel
      .findById(task._id)
      .populate("assignedTo", "-password")
      .populate("createdBy", "-password")
      .populate("projectId");

    res.status(200).json({
      success: true,
      data: updatedTask,
      message: "Task updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await taskModel.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const { allowed } = await checkProjectAccess(
      task.projectId,
      req.user
    );

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this task",
      });
    }

    task.isActive = false;
    await task.save();

    await activityLogModel.create({
      projectId: task.projectId,
      taskId: task._id,
      performedBy: req.user.id,
      activityType: "Task Deleted",
      description: `Task "${task.title}" was deleted`,
    });

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
