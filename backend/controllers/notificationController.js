const notificationModel = require("../models/notificationModel");

const createNotification = async (req, res, next) => {
  try {
    const {
      userId,
      type,
      title,
      message,
      projectId,
      taskId,
    } = req.body;

    if (!userId || !type || !title || !message) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    const notification = await notificationModel.create({
      userId,
      type,
      title,
      message,
      projectId,
      taskId,
    });

    res.status(201).json({
      success: true,
      data: notification,
      message: "Notification created successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getAllNotifications = async (req, res, next) => {
  try {
    const notifications = await notificationModel
      .find()
      .populate("userId", "-password")
      .populate("projectId")
      .populate("taskId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: notifications,
      count: notifications.length,
    });
  } catch (error) {
    next(error);
  }
};

const getNotificationsByUser = async (req, res, next) => {
  try {
    const notifications = await notificationModel
      .find({ userId: req.params.userId })
      .populate("userId", "-password")
      .populate("projectId")
      .populate("taskId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: notifications,
      count: notifications.length,
    });
  } catch (error) {
    next(error);
  }
};

const updateNotification = async (req, res, next) => {
  try {
    const { type, title, message, isRead } = req.body;

    const updates = {};

    if (type !== undefined) updates.type = type;
    if (title !== undefined) updates.title = title;
    if (message !== undefined) updates.message = message;
    if (isRead !== undefined) updates.isRead = isRead;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one notification field must be provided",
      });
    }

    const notification = await notificationModel.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      data: notification,
      message: "Notification updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const markNotificationAsRead = async (req, res, next) => {
  try {
    const notification = await notificationModel.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true, runValidators: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      data: notification,
      message: "Notification marked as read",
    });
  } catch (error) {
    next(error);
  }
};

const deleteNotification = async (req, res, next) => {
  try {
    const notification = await notificationModel.findByIdAndDelete(
      req.params.id
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      data: notification,
      message: "Notification deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createNotification,
  getAllNotifications,
  getNotificationsByUser,
  updateNotification,
  markNotificationAsRead,
  deleteNotification,
};
