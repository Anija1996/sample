
const mongoose = require("mongoose");
const taskModel = require("../models/taskModel");
const projectModel = require("../models/projectModel");
const userModel = require("../models/userModel");
const notificationModel = require("../models/notificationModel");
const activityLogModel = require("../models/activityLogModel");

const createTask = async (req, res, next) => {
  try {
    const {
      projectId,
      title,
      description,
      assignedTo,
      priority,
      status,
      originalDeadline,
      currentDeadline,
    } = req.body;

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

    if (assignedTo) {
      const teamMember = await userModel.findOne({
        _id: assignedTo,
        role: "Team Member",
        isActive: true,
      });

      if (!teamMember) {
        return res.status(400).json({
          success: false,
          message: "Please assign the task to an active team member",
        });
      }
    }

    const task = await taskModel.create({
      projectId,
      title,
      description,
      assignedTo,
      createdBy: req.user.id,
      priority,
      status,
      originalDeadline,
      currentDeadline,
    });

    if (task.assignedTo) {
      await notificationModel.create({
        userId: task.assignedTo,
        type: "Task Assigned",
        title: "New Task Assigned",
        message: `A new task "${task.title}" has been assigned to you`,
        projectId: task.projectId,
        taskId: task._id,
      });
    }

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
    let tasks;

    if (req.user.role === "Team Member") {
      const userId = new mongoose.Types.ObjectId(req.user.id);

      const currentTasks = await taskModel
        .find({
          isActive: true,
          assignedTo: userId,
        })
        .populate("assignedTo", "-password")
        .populate("createdBy", "-password")
        .populate("projectId");

      const previousAssignments = await activityLogModel
        .find({
          activityType: "Task Reassigned",
          oldValue: userId,
          taskSnapshot: { $ne: null },
        })
        .sort({ createdAt: -1 });

      const previousTasks = [];

      for (const assignment of previousAssignments) {
        if (!assignment.taskId) continue;

        const alreadyIncluded = currentTasks.some(
          (task) => task._id.toString() === assignment.taskId.toString(),
        );

        if (alreadyIncluded) continue;

        const alreadyAdded = previousTasks.some(
          (task) => task._id.toString() === assignment.taskId.toString(),
        );

        if (alreadyAdded) continue;

        previousTasks.push({
          ...assignment.taskSnapshot,
          historical: true,
          assignmentEndedAt: assignment.createdAt,
        });
      }

      tasks = [...currentTasks, ...previousTasks];
    } else if (req.user.role === "Project Manager") {
      const projects = await projectModel.find({
        projectManager: req.user.id,
      }).select("_id");

      const projectIds = projects.map((project) => project._id);

      tasks = await taskModel
        .find({
          isActive: true,
          projectId: { $in: projectIds },
        })
        .populate("assignedTo", "-password")
        .populate("createdBy", "-password")
        .populate("projectId");
    } else {
      tasks = await taskModel
        .find({ isActive: true })
        .populate("assignedTo", "-password")
        .populate("createdBy", "-password")
        .populate("projectId");
    }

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

    if (req.user.role === "Project Manager") {
      if (task.projectId.projectManager.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to view this task",
        });
      }
    }

    if (req.user.role === "Team Member") {
      const userId = new mongoose.Types.ObjectId(req.user.id);

      const isCurrentAssignee =
        task.assignedTo?._id.toString() === req.user.id;

      if (isCurrentAssignee) {
        return res.status(200).json({
          success: true,
          data: task,
          historical: false,
        });
      }

      const previousAssignment = await activityLogModel.findOne({
        taskId: task._id,
        activityType: "Task Reassigned",
        oldValue: userId,
        taskSnapshot: { $ne: null },
      }).sort({ createdAt: -1 });

      if (!previousAssignment) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to view this task",
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          ...previousAssignment.taskSnapshot,
          historical: true,
          assignmentEndedAt: previousAssignment.createdAt,
        },
        historical: true,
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
    if (req.user.role === "Admin") {
      return res.status(403).json({
        success: false,
        message: "Admin cannot update tasks",
      });
    }

    const existingTask = await taskModel.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (req.user.role === "Project Manager") {
      const project = await projectModel.findOne({
        _id: existingTask.projectId,
        projectManager: req.user.id,
      });

      if (!project) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to manage this task",
        });
      }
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

    const updates = {};

    if (req.user.role === "Team Member") {
      const isCurrentAssignee =
        existingTask.assignedTo?.toString() === req.user.id;

      if (!isCurrentAssignee) {
        return res.status(403).json({
          success: false,
          message: "Only the current assignee can update this task",
        });
      }

      if (
        Object.keys(req.body).some((field) => field !== "status") ||
        status === undefined
      ) {
        return res.status(403).json({
          success: false,
          message: "You can only update the status of your assigned task",
        });
      }

      updates.status = status;
    } else if (req.user.role === "Project Manager") {
      if (title !== undefined) updates.title = title;
      if (description !== undefined) updates.description = description;
      if (assignedTo !== undefined) updates.assignedTo = assignedTo;
      if (priority !== undefined) updates.priority = priority;
      if (status !== undefined) updates.status = status;
      if (originalDeadline !== undefined) updates.originalDeadline = originalDeadline;
      if (currentDeadline !== undefined) updates.currentDeadline = currentDeadline;

      if (
        assignedTo !== undefined &&
        assignedTo !== null &&
        assignedTo.toString() !== existingTask.assignedTo?.toString()
      ) {
        const teamMember = await userModel.findOne({
          _id: assignedTo,
          role: "Team Member",
          isActive: true,
        });

        if (!teamMember) {
          return res.status(400).json({
            success: false,
            message: "Please assign the task to an active team member",
          });
        }
      }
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

    const isReassignment =
      req.user.role === "Project Manager" &&
      assignedTo !== undefined &&
      assignedTo?.toString() !== existingTask.assignedTo?.toString();

    const oldStatus = existingTask.status;

    const taskSnapshot = existingTask.toObject();

    const task = await taskModel.findOneAndUpdate(
      { _id: req.params.id, isActive: true },
      updates,
      { new: true, runValidators: true },
    );

    if (isReassignment) {
      await activityLogModel.create({
        projectId: task.projectId,
        taskId: task._id,
        performedBy: req.user.id,
        activityType: "Task Reassigned",
        description: `Task "${task.title}" was reassigned`,
        oldValue: existingTask.assignedTo,
        newValue: task.assignedTo,
        taskSnapshot,
      });

      if (existingTask.assignedTo) {
        await notificationModel.create({
          userId: existingTask.assignedTo,
          type: "Task Reassigned",
          title: "Task Reassigned",
          message: `The task "${task.title}" has been reassigned to another team member`,
          projectId: task.projectId,
          taskId: task._id,
        });
      }

      if (task.assignedTo) {
        await notificationModel.create({
          userId: task.assignedTo,
          type: "Task Assigned",
          title: "Task Assigned to You",
          message: `The task "${task.title}" has been assigned to you`,
          projectId: task.projectId,
          taskId: task._id,
        });
      }
    }

    if (status !== undefined && status !== oldStatus) {
      await activityLogModel.create({
        projectId: task.projectId,
        taskId: task._id,
        performedBy: req.user.id,
        activityType: "Task Status Updated",
        description: `Task status changed from "${oldStatus}" to "${status}"`,
        oldValue: oldStatus,
        newValue: status,
      });
    }

    res.status(200).json({
      success: true,
      data: task,
      message: "Task updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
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

    const project = await projectModel.findOne({
      _id: task.projectId,
      projectManager: req.user.id,
    });

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this task",
      });
    }

    task.isActive = false;
    await task.save();

    res.status(200).json({
      success: true,
      data: task,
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
