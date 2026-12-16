const mongoose = require("mongoose");
const taskCommentModel = require("../models/taskCommentModel");
const taskModel = require("../models/taskModel");
const projectModel = require("../models/projectModel");
const projectMemberModel = require("../models/projectMemberModel");

const checkTaskAccess = async (task, user) => {
  const project = await projectModel.findById(task.projectId);

  if (!project) {
    return false;
  }

  if (
    user.role === "Admin" ||
    project.projectManager.toString() === user.id
  ) {
    return true;
  }

  const membership = await projectMemberModel.findOne({
    projectId: task.projectId,
    userId: user.id,
    isActive: true,
  });

  if (!membership) {
    return false;
  }

  if (user.role === "Team Member") {
    return task.assignedTo?.toString() === user.id;
  }

  return true;
};

const addTaskComment = async (req, res, next) => {
  try {
    const { taskId, comment } = req.body;

    if (!taskId || typeof comment !== "string" || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide taskId and comment",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await taskModel.findOne({
      _id: taskId,
      isActive: true,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const allowed = await checkTaskAccess(task, req.user);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to comment on this task",
      });
    }

    const taskComment = await taskCommentModel.create({
      taskId,
      userId: req.user.id,
      comment: comment.trim(),
    });

    res.status(201).json({
      success: true,
      data: taskComment,
      message: "Comment added successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getAllTaskComments = async (req, res, next) => {
  try {
    return res.status(403).json({
      success: false,
      message: "Please retrieve comments using a task ID",
    });
  } catch (error) {
    next(error);
  }
};

const getTaskComment = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await taskModel.findOne({
      _id: req.params.taskId,
      isActive: true,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const allowed = await checkTaskAccess(task, req.user);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view these comments",
      });
    }

    const taskComments = await taskCommentModel
      .find({ taskId: req.params.taskId })
      .populate("userId", "-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: taskComments,
      count: taskComments.length,
    });
  } catch (error) {
    next(error);
  }
};

const updateTaskComment = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID",
      });
    }

    const { comment } = req.body;

    if (typeof comment !== "string" || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid comment",
      });
    }

    const taskComment = await taskCommentModel.findById(req.params.id);

    if (!taskComment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    if (
      taskComment.userId.toString() !== req.user.id &&
      req.user.role !== "Admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own comments",
      });
    }

    taskComment.comment = comment.trim();
    await taskComment.save();

    res.status(200).json({
      success: true,
      data: taskComment,
      message: "Comment updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteTaskComment = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID",
      });
    }

    const taskComment = await taskCommentModel.findById(req.params.id);

    if (!taskComment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    if (
      taskComment.userId.toString() !== req.user.id &&
      req.user.role !== "Admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own comments",
      });
    }

    await taskComment.deleteOne();

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addTaskComment,
  getTaskComment,
  getAllTaskComments,
  updateTaskComment,
  deleteTaskComment,
};
