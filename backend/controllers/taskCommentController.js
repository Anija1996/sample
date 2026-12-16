const taskCommentModel = require("../models/taskCommentModel");

const addTaskComment = async (req, res, next) => {
  try {
    const { taskId, userId, comment } = req.body;

    if (!taskId || !userId || !comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide taskId, userId and comment",
      });
    }

    const taskComment = await taskCommentModel.create({
      taskId,
      userId,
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
    const taskComments = await taskCommentModel
      .find()
      .populate("userId", "-password")
      .populate("taskId")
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

const getTaskComment = async (req, res, next) => {
  try {
    const taskComments = await taskCommentModel
      .find({ taskId: req.params.taskId })
      .populate("userId", "-password")
      .populate("taskId");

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
    const { comment } = req.body;

    if (comment === undefined || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid comment",
      });
    }

    const taskComment = await taskCommentModel.findByIdAndUpdate(
      req.params.id,
      { comment: comment.trim() },
      { new: true, runValidators: true }
    );

    if (!taskComment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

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
    const taskComment = await taskCommentModel.findByIdAndDelete(
      req.params.id
    );

    if (!taskComment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
      });
    }

    res.status(200).json({
      success: true,
      data: taskComment,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addTaskComment,
  getAllTaskComments,
  getTaskComment,
  updateTaskComment,
  deleteTaskComment,
};
