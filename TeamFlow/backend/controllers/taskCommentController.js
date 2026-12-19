
const mongoose = require("mongoose");
const taskCommentModel = require("../models/taskCommentModel");
const taskModel = require("../models/taskModel");
const projectModel = require("../models/projectModel");
const projectMemberModel = require("../models/projectMemberModel");

const checkTaskAccess = async (task, user, allowInactiveRead = false) => {
  const project = await projectModel.findById(task.projectId);

  if (!project) {
    return false;
  }

  if (user.role === "Admin") {
    return allowInactiveRead || project.isActive;
  }

  if (!project.isActive && !allowInactiveRead) {
    return false;
  }

  if (
    user.role === "Project Manager" &&
    project.projectManager.toString() === user.id
  ) {
    return true;
  }

  if (user.role === "Team Member") {
    const membership = await projectMemberModel.findOne({
      projectId: task.projectId,
      userId: user.id,
      isActive: true,
    });

    return (
      !!membership &&
      task.assignedTo?.toString() === user.id
    );
  }

  return false;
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

    if (req.user.role === "Admin") {
      return res.status(403).json({
        success: false,
        message: "Admin can only view comments",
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

    const allowed = await checkTaskAccess(
      task,
      req.user,
      true
    );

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

    if (req.user.role === "Admin") {
      return res.status(403).json({
        success: false,
        message: "Admin cannot edit comments",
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

    const task = await taskModel.findOne({
      _id: taskComment.taskId,
      isActive: true,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Active task not found",
      });
    }

    const allowed = await checkTaskAccess(task, req.user);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this task",
      });
    }

    if (taskComment.userId.toString() !== req.user.id) {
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

    if (req.user.role === "Admin") {
      return res.status(403).json({
        success: false,
        message: "Admin cannot delete comments",
      });
    }

    const taskComment = await taskCommentModel.findById(req.params.id);

    if (!taskComment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    const task = await taskModel.findOne({
      _id: taskComment.taskId,
      isActive: true,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Active task not found",
      });
    }

    const allowed = await checkTaskAccess(task, req.user);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this task",
      });
    }

    if (taskComment.userId.toString() !== req.user.id) {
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
  updateTaskComment,
  deleteTaskComment,
};
