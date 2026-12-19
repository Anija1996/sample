
const mongoose = require("mongoose");
const taskModel = require("../models/taskModel");
const projectModel = require("../models/projectModel");
const projectMemberModel = require("../models/projectMemberModel");
const userModel = require("../models/userModel");
const activityLogModel = require("../models/activityLogModel");

const TASK_STATUSES = ["To Do", "In Progress", "Completed"];

const checkProjectAccess = async (projectId, user, session = null) => {
  let projectQuery = projectModel.findById(projectId);

  if (session) {
    projectQuery = projectQuery.session(session);
  }

  const project = await projectQuery;

  if (!project) {
    return { allowed: false, project: null };
  }

  if (user.role === "Admin") {
    return { allowed: true, project };
  }

  if (!project.isActive) {
    return { allowed: false, project };
  }

  if (project.projectManager.toString() === user.id) {
    return { allowed: true, project };
  }

  let membershipQuery = projectMemberModel.findOne({
    projectId,
    userId: user.id,
    isActive: true,
  });

  if (session) {
    membershipQuery = membershipQuery.session(session);
  }

  const membership = await membershipQuery;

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
      status,
      originalDeadline,
      currentDeadline,
    } = req.body;

    if (!projectId || !title || !assignedTo || !originalDeadline) {
      return res.status(400).json({
        success: false,
        message: "Project, title, assigned member and deadline are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(projectId) ||
      !mongoose.Types.ObjectId.isValid(assignedTo)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID or assigned member ID",
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      (description !== undefined && typeof description !== "string") ||
      isNaN(new Date(originalDeadline).getTime()) ||
      (currentDeadline !== undefined &&
        isNaN(new Date(currentDeadline).getTime())) ||
      (priority !== undefined &&
        !["Low", "Medium", "High"].includes(priority)) ||
      (status !== undefined && !TASK_STATUSES.includes(status))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid task details, status and dates",
      });
    }

    const finalDeadline = currentDeadline || originalDeadline;

    if (new Date(finalDeadline) < new Date(originalDeadline)) {
      return res.status(400).json({
        success: false,
        message:
          "Current deadline cannot be earlier than the original deadline",
      });
    }

    const project = await projectModel.findOne({
      _id: projectId,
      isActive: true,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Active project not found",
      });
    }

    if (
      req.user.role !== "Project Manager" ||
      project.projectManager.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have permission to create tasks in this project",
      });
    }

    const member = await userModel.findOne({
      _id: assignedTo,
      role: "Team Member",
      isActive: true,
    });

    if (!member) {
      return res.status(400).json({
        success: false,
        message: "Assigned user must be an active Team Member",
      });
    }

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

    const initialStatus = status || "To Do";

    const task = await taskModel.create({
      projectId,
      title: title.trim(),
      description,
      assignedTo,
      createdBy: req.user.id,
      priority,
      status: initialStatus,
      originalDeadline,
      currentDeadline: finalDeadline,
      completedAt:
        initialStatus === "Completed" ? new Date() : null,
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
    const { search, status, priority } = req.query;

    let filter = { isActive: true };

    if (search !== undefined) {
      if (typeof search !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid search value",
        });
      }

      const searchValue = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      if (searchValue) {
        filter.title = {
          $regex: searchValue,
          $options: "i",
        };
      }
    }

    if (status !== undefined) {
      if (
        typeof status !== "string" ||
        !TASK_STATUSES.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid task status",
        });
      }

      filter.status = status;
    }

    if (priority !== undefined) {
      if (
        typeof priority !== "string" ||
        !["Low", "Medium", "High"].includes(priority)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid task priority",
        });
      }

      filter.priority = priority;
    }

    const activeProjects = await projectModel
      .find({ isActive: true })
      .select("_id projectManager");

    if (req.user.role === "Admin") {
      filter.projectId = {
        $in: activeProjects.map((project) => project._id),
      };
    } else if (req.user.role === "Project Manager") {
      filter.projectId = {
        $in: activeProjects
          .filter(
            (project) =>
              project.projectManager.toString() === req.user.id
          )
          .map((project) => project._id),
      };
    } else if (req.user.role === "Team Member") {
      const memberships = await projectMemberModel
        .find({
          userId: req.user.id,
          isActive: true,
        })
        .select("projectId");

      const memberProjectIds = memberships.map(
        (membership) => membership.projectId.toString()
      );

      filter.assignedTo = req.user.id;
      filter.projectId = {
        $in: activeProjects
          .filter((project) =>
            memberProjectIds.includes(project._id.toString())
          )
          .map((project) => project._id),
      };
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
      .findOne({
        _id: req.params.id,
        isActive: true,
      })
      .populate("assignedTo", "-password")
      .populate("createdBy", "-password")
      .populate("projectId");

    if (!task || !task.projectId) {
      return res.status(404).json({
        success: false,
        message: "Task or its project not found",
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
  const session = await mongoose.startSession();

  try {
    let updatedTask;

    await session.withTransaction(async () => {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        const error = new Error("Invalid task ID");
        error.statusCode = 400;
        throw error;
      }

      const task = await taskModel.findOne({
        _id: req.params.id,
        isActive: true,
      }).session(session);

      if (!task) {
        const error = new Error("Task not found");
        error.statusCode = 404;
        throw error;
      }

      if (req.user.role === "Admin") {
        const error = new Error("Admin cannot update tasks");
        error.statusCode = 403;
        throw error;
      }

      const { allowed, project } = await checkProjectAccess(
        task.projectId,
        req.user,
        session
      );

      if (!allowed || !project.isActive) {
        const error = new Error(
          "You do not have permission to update this task"
        );
        error.statusCode = 403;
        throw error;
      }

      const isAssignedMember =
        req.user.role === "Team Member" &&
        task.assignedTo?.toString() === req.user.id;

      if (
        req.user.role === "Team Member" &&
        !isAssignedMember
      ) {
        const error = new Error(
          "You do not have permission to update this task"
        );
        error.statusCode = 403;
        throw error;
      }

      const {
        title,
        description,
        assignedTo,
        priority,
        status,
        currentDeadline,
      } = req.body;

      if (req.user.role === "Team Member") {
        const invalidFields = Object.keys(req.body).filter(
          (field) => field !== "status"
        );

        if (invalidFields.length > 0) {
          const error = new Error(
            "Team Members can only update task status"
          );
          error.statusCode = 403;
          throw error;
        }
      }

      const updates = {};

      if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
          const error = new Error("Please provide a valid task title");
          error.statusCode = 400;
          throw error;
        }

        updates.title = title.trim();
      }

      if (description !== undefined) {
        if (typeof description !== "string") {
          const error = new Error(
            "Please provide a valid task description"
          );
          error.statusCode = 400;
          throw error;
        }

        updates.description = description;
      }

      if (priority !== undefined) {
        if (!["Low", "Medium", "High"].includes(priority)) {
          const error = new Error("Please provide a valid task priority");
          error.statusCode = 400;
          throw error;
        }

        updates.priority = priority;
      }

      if (status !== undefined) {
        if (!TASK_STATUSES.includes(status)) {
          const error = new Error("Please provide a valid task status");
          error.statusCode = 400;
          throw error;
        }

        updates.status = status;
      }

      if (currentDeadline !== undefined) {
        if (isNaN(new Date(currentDeadline).getTime())) {
          const error = new Error(
            "Please provide a valid task deadline"
          );
          error.statusCode = 400;
          throw error;
        }

        if (new Date(currentDeadline) < new Date(task.originalDeadline)) {
          const error = new Error(
            "Current deadline cannot be earlier than the original deadline"
          );
          error.statusCode = 400;
          throw error;
        }

        updates.currentDeadline = currentDeadline;
      }

      if (assignedTo !== undefined) {
        if (
          !assignedTo ||
          !mongoose.Types.ObjectId.isValid(assignedTo)
        ) {
          const error = new Error("A valid assigned member is required");
          error.statusCode = 400;
          throw error;
        }

        const member = await userModel.findOne({
          _id: assignedTo,
          role: "Team Member",
          isActive: true,
        }).session(session);

        if (!member) {
          const error = new Error(
            "Assigned user must be an active Team Member"
          );
          error.statusCode = 400;
          throw error;
        }

        const membership = await projectMemberModel.findOne({
          projectId: task.projectId,
          userId: assignedTo,
          isActive: true,
        }).session(session);

        if (!membership) {
          const error = new Error(
            "Assigned user must be an active project member"
          );
          error.statusCode = 400;
          throw error;
        }

        updates.assignedTo = assignedTo;
      }

      if (Object.keys(updates).length === 0) {
        const error = new Error(
          "At least one task field must be provided"
        );
        error.statusCode = 400;
        throw error;
      }

      const oldAssignedTo = task.assignedTo?.toString();
      const oldStatus = task.status;
      const oldDeadline = task.currentDeadline;

      if (status !== undefined && oldStatus !== status) {
        updates.completedAt =
          status === "Completed" ? new Date() : null;
      }

      Object.assign(task, updates);
      await task.save({ session });

      const logs = [];

      if (status !== undefined && oldStatus !== status) {
        logs.push({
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
        logs.push({
          projectId: task.projectId,
          taskId: task._id,
          performedBy: req.user.id,
          activityType: "Task Reassigned",
          description: `Task "${task.title}" was reassigned`,
          oldValue: oldAssignedTo || null,
          newValue: task.assignedTo || null,
        });
      }

      if (
        currentDeadline !== undefined &&
        new Date(oldDeadline).getTime() !==
          new Date(task.currentDeadline).getTime()
      ) {
        logs.push({
          projectId: task.projectId,
          taskId: task._id,
          performedBy: req.user.id,
          activityType: "Task Deadline Updated",
          description: `Task "${task.title}" deadline was changed`,
          oldValue: oldDeadline,
          newValue: task.currentDeadline,
        });
      }

      if (logs.length > 0) {
        await activityLogModel.create(logs, { session });
      }

      updatedTask = await taskModel
        .findById(task._id)
        .session(session)
        .populate("assignedTo", "-password")
        .populate("createdBy", "-password")
        .populate("projectId");
    });

    res.status(200).json({
      success: true,
      data: updatedTask,
      message: "Task updated successfully",
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

const deleteTask = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        const error = new Error("Invalid task ID");
        error.statusCode = 400;
        throw error;
      }

      const task = await taskModel.findOne({
        _id: req.params.id,
        isActive: true,
      }).session(session);

      if (!task) {
        const error = new Error("Task not found");
        error.statusCode = 404;
        throw error;
      }

      if (req.user.role !== "Project Manager") {
        const error = new Error(
          "Only Project Managers can delete tasks"
        );
        error.statusCode = 403;
        throw error;
      }

      const { allowed, project } = await checkProjectAccess(
        task.projectId,
        req.user,
        session
      );

      if (!allowed || !project.isActive) {
        const error = new Error(
          "You do not have permission to delete this task"
        );
        error.statusCode = 403;
        throw error;
      }

      task.isActive = false;
      await task.save({ session });

      await activityLogModel.create(
        [
          {
            projectId: task.projectId,
            taskId: task._id,
            performedBy: req.user.id,
            activityType: "Task Deleted",
            description: `Task "${task.title}" was deleted`,
          },
        ],
        { session }
      );
    });

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
