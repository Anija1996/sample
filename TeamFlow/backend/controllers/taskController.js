
const mongoose = require("mongoose");
const taskModel = require("../models/taskModel");
const projectModel = require("../models/projectModel");
const projectMemberModel = require("../models/projectMemberModel");
const userModel = require("../models/userModel");
const activityLogModel = require("../models/activityLogModel");

const TASK_STATUSES = [
  "Not Started",
  "To Do",
  "In Progress",
  "Completed",
];

const checkProjectAccess = async (projectId, user, session = null) => {
  let query = projectModel.findById(projectId);

  if (session) query = query.session(session);

  const project = await query;

  if (!project) return { allowed: false, project: null };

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

  if (session) membershipQuery = membershipQuery.session(session);

  const membership = await membershipQuery;

  return { allowed: !!membership, project };
};

// Recalculate project status using active tasks only
const syncProjectStatus = async (projectId, session = null) => {
  let tasksQuery = taskModel.find({
    projectId,
    isActive: true,
  }).select("status");

  if (session) tasksQuery = tasksQuery.session(session);

  const tasks = await tasksQuery;

  let newStatus = "Not Started";

  if (
    tasks.some((task) =>
      ["To Do", "In Progress", "Completed"].includes(task.status)
    )
  ) {
    newStatus = "In Progress";
  }

  if (
    tasks.length > 0 &&
    tasks.every((task) => task.status === "Completed")
  ) {
    newStatus = "Completed";
  }

  let projectQuery = projectModel.findById(projectId);

  if (session) projectQuery = projectQuery.session(session);

  const project = await projectQuery;

  if (!project) return;

  if (project.status !== newStatus) {
    project.status = newStatus;
    project.completedAt =
      newStatus === "Completed" ? new Date() : null;

    await project.save(session ? { session } : {});
  }
};

const createTask = async (req, res, next) => {
  try {
    const {
      projectId,
      title,
      description,
      assignedTo,
      priority,
    } = req.body;

    if (!projectId || !title || !assignedTo) {
      return res.status(400).json({
        success: false,
        message: "Project, title and assigned member are required",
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
      (priority !== undefined &&
        !["Low", "Medium", "High"].includes(priority))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid task details",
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

    if (!project.currentDeadline) {
      return res.status(400).json({
        success: false,
        message: "The project must have an end date",
      });
    }

    if (
      req.user.role !== "Project Manager" ||
      project.projectManager.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to create tasks in this project",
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

    const task = await taskModel.create({
      projectId,
      title: title.trim(),
      description,
      assignedTo,
      createdBy: req.user.id,
      priority,
      status: "Not Started",
      originalDeadline: project.currentDeadline,
      currentDeadline: project.currentDeadline,
      completedAt: null,
    });

    await syncProjectStatus(projectId);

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
    const { search, status, priority, isActive } = req.query;

    // Only Project Managers can view deactivated tasks
    let activeFilter = true;

    if (req.user.role === "Project Manager" && isActive !== undefined) {
      if (!["true", "false"].includes(isActive)) {
        return res.status(400).json({
          success: false,
          message: "Invalid active filter",
        });
      }

      activeFilter = isActive === "true";
    }

    const filter = { isActive: activeFilter };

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
  .populate({
    path: "projectId",
    populate: {
      path: "projectManager",
      select: "-password",
    },
  });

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

      if (req.user.role !== "Project Manager") {
        const error = new Error(
          "Only Project Managers can edit task details"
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
          "You do not have permission to update this task"
        );
        error.statusCode = 403;
        throw error;
      }

      const restrictedFields = [
        "status",
        "currentDeadline",
        "originalDeadline",
        "isActive",
      ];

      if (
        restrictedFields.some((field) =>
          Object.prototype.hasOwnProperty.call(req.body, field)
        )
      ) {
        const error = new Error(
          "Task status, activation and deadline fields cannot be edited here"
        );
        error.statusCode = 400;
        throw error;
      }

      const { title, description, assignedTo, priority } = req.body;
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
          const error = new Error("Please provide a valid task description");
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

      if (assignedTo !== undefined) {
        if (!assignedTo || !mongoose.Types.ObjectId.isValid(assignedTo)) {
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
        const error = new Error("No editable task details were provided");
        error.statusCode = 400;
        throw error;
      }

      const oldAssignedTo = task.assignedTo?.toString();

      Object.assign(task, updates);
      await task.save({ session });

      if (
        assignedTo !== undefined &&
        oldAssignedTo !== task.assignedTo?.toString()
      ) {
        await activityLogModel.create(
          [{
            projectId: task.projectId,
            taskId: task._id,
            performedBy: req.user.id,
            activityType: "Task Reassigned",
            description: `Task "${task.title}" was reassigned`,
            oldValue: oldAssignedTo || null,
            newValue: task.assignedTo || null,
          }],
          { session }
        );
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

// Team Member updates the status of their own task
const updateTaskStatus = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    let updatedTask;

    await session.withTransaction(async () => {
      if (req.user.role !== "Team Member") {
        const error = new Error(
          "Only Team Members can use this status update action"
        );
        error.statusCode = 403;
        throw error;
      }

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        const error = new Error("Invalid task ID");
        error.statusCode = 400;
        throw error;
      }

      const bodyFields = Object.keys(req.body || {});

      if (bodyFields.length !== 1 || bodyFields[0] !== "status") {
        const error = new Error("You can update only the task status");
        error.statusCode = 400;
        throw error;
      }

      const { status } = req.body;

      if (typeof status !== "string" || !TASK_STATUSES.includes(status)) {
        const error = new Error("Please provide a valid task status");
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

      if (task.assignedTo?.toString() !== req.user.id) {
        const error = new Error(
          "You can update only tasks assigned to you"
        );
        error.statusCode = 403;
        throw error;
      }

      const { allowed, project } = await checkProjectAccess(
        task.projectId,
        req.user,
        session
      );

      if (!allowed || !project?.isActive) {
        const error = new Error(
          "You no longer have access to this project"
        );
        error.statusCode = 403;
        throw error;
      }

      const previousStatus = task.status;

      if (previousStatus !== status) {
        task.status = status;
        task.completedAt =
          status === "Completed" ? new Date() : null;

        await task.save({ session });

        await activityLogModel.create(
          [{
            projectId: task.projectId,
            taskId: task._id,
            performedBy: req.user.id,
            activityType: "Task Status Updated",
            description: `Task "${task.title}" status changed from "${previousStatus}" to "${status}"`,
            oldValue: previousStatus,
            newValue: status,
          }],
          { session }
        );
      }

      await syncProjectStatus(task.projectId, session);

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
      message: "Task status updated successfully",
    });
  } catch (error) {
    next(error);
  } finally {
    await session.endSession();
  }
};

// Shared activation/deactivation handler
const setTaskActive = async (req, res, next, shouldActivate) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      if (req.user.role !== "Project Manager") {
        const error = new Error(
          "Only Project Managers can activate or deactivate tasks"
        );
        error.statusCode = 403;
        throw error;
      }

      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        const error = new Error("Invalid task ID");
        error.statusCode = 400;
        throw error;
      }

      const task = await taskModel.findById(req.params.id).session(session);

      if (!task) {
        const error = new Error("Task not found");
        error.statusCode = 404;
        throw error;
      }

      if (task.isActive === shouldActivate) {
        const error = new Error(
          shouldActivate
            ? "This task is already active"
            : "This task is already deactivated"
        );
        error.statusCode = 409;
        throw error;
      }

      // Completed tasks must never be deactivated.
      if (!shouldActivate && task.status === "Completed") {
        const error = new Error(
          "Completed tasks cannot be deactivated"
        );
        error.statusCode = 400;
        throw error;
      }

      const { allowed, project } = await checkProjectAccess(
        task.projectId,
        req.user,
        session
      );

      if (!allowed || !project?.isActive) {
        const error = new Error(
          "You do not have permission to manage this task"
        );
        error.statusCode = 403;
        throw error;
      }

      if (shouldActivate) {
        if (!task.assignedTo) {
          const error = new Error(
            "Assign this task to a Team Member before activating it"
          );
          error.statusCode = 400;
          throw error;
        }

        const member = await userModel.findOne({
          _id: task.assignedTo,
          role: "Team Member",
          isActive: true,
        }).session(session);

        const membership = await projectMemberModel.findOne({
          projectId: task.projectId,
          userId: task.assignedTo,
          isActive: true,
        }).session(session);

        if (!member || !membership) {
          const error = new Error(
            "The assigned Team Member must be active and belong to this project before the task can be activated"
          );
          error.statusCode = 409;
          throw error;
        }
      }

      task.isActive = shouldActivate;
      await task.save({ session });

      await activityLogModel.create(
        [{
          projectId: task.projectId,
          taskId: task._id,
          performedBy: req.user.id,
          activityType: shouldActivate
            ? "Task Activated"
            : "Task Deactivated",
          description: shouldActivate
            ? `Task "${task.title}" was activated`
            : `Task "${task.title}" was deactivated`,
        }],
        { session }
      );

      await syncProjectStatus(task.projectId, session);
    });

    res.status(200).json({
      success: true,
      message: shouldActivate
        ? "Task activated successfully"
        : "Task deactivated successfully",
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  } finally {
    await session.endSession();
  }
};

const deleteTask = async (req, res, next) => {
  return setTaskActive(req, res, next, false);
};

const activateTask = async (req, res, next) => {
  return setTaskActive(req, res, next, true);
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
  activateTask,
};
