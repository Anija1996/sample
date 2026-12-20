
const mongoose = require("mongoose");
const projectModel = require("../models/projectModel");
const taskModel = require("../models/taskModel");
const userModel = require("../models/userModel");
const projectMemberModel = require("../models/projectMemberModel");
const activityLogModel = require("../models/activityLogModel");

const validateProjectManager = async (managerId) => {
  if (!mongoose.Types.ObjectId.isValid(managerId)) return null;

  return userModel.findOne({
    _id: managerId,
    role: "Project Manager",
    isActive: true,
  });
};

const getDateOnly = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().slice(0, 10);
};

const getTodayDateOnly = () => {
  const today = new Date();

  return `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

const createProject = async (req, res, next) => {
  try {
    const {
      projectName,
      description,
      startDate,
      originalDeadline,
      currentDeadline,
      projectManager,
    } = req.body;

    if (!projectName || !startDate || !originalDeadline) {
      return res.status(400).json({
        success: false,
        message: "Project name, start date and deadline are required",
      });
    }

    if (
      typeof projectName !== "string" ||
      !projectName.trim() ||
      isNaN(new Date(startDate).getTime()) ||
      isNaN(new Date(originalDeadline).getTime()) ||
      (currentDeadline && isNaN(new Date(currentDeadline).getTime()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid project details and dates",
      });
    }

    if (getDateOnly(startDate) < getTodayDateOnly()) {
      return res.status(400).json({
        success: false,
        message: "Project start date cannot be in the past",
      });
    }

    const finalDeadline = currentDeadline || originalDeadline;

    if (
      new Date(originalDeadline) < new Date(startDate) ||
      new Date(finalDeadline) < new Date(startDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Project deadlines cannot be earlier than the start date",
      });
    }

    let managerId = req.user.id;

    if (req.user.role === "Admin") {
      if (!projectManager) {
        return res.status(400).json({
          success: false,
          message: "Please select a Project Manager",
        });
      }

      const manager = await validateProjectManager(projectManager);

      if (!manager) {
        return res.status(400).json({
          success: false,
          message: "The selected Project Manager is not valid or active",
        });
      }

      managerId = manager._id;
    } else {
      const manager = await validateProjectManager(req.user.id);

      if (!manager) {
        return res.status(403).json({
          success: false,
          message: "Only active Project Managers can create projects",
        });
      }
    }

    const project = await projectModel.create({
      projectName: projectName.trim(),
      description,
      projectManager: managerId,
      startDate,
      originalDeadline,
      currentDeadline: finalDeadline,
    });

    await activityLogModel.create({
      projectId: project._id,
      performedBy: req.user.id,
      activityType: "Project Created",
      description: `Project "${project.projectName}" was created`,
    });

    res.status(201).json({
      success: true,
      data: project,
      message: "Project created successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getProjects = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role !== "Project Manager") {
      filter.isActive = true;
    }

    if (req.user.role === "Project Manager") {
      filter.projectManager = req.user.id;
    } else if (req.user.role === "Team Member") {
      const memberships = await projectMemberModel
        .find({ userId: req.user.id, isActive: true })
        .select("projectId");

      filter._id = {
        $in: memberships.map((membership) => membership.projectId),
      };
    }

    const projects = await projectModel
      .find(filter)
      .populate("projectManager", "-password");

    res.status(200).json({
      success: true,
      data: projects,
      count: projects.length,
    });
  } catch (error) {
    next(error);
  }
};

const getProjectById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await projectModel
      .findById(req.params.id)
      .populate("projectManager", "-password");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    let allowed = req.user.role === "Admin";

    if (
      req.user.role === "Project Manager" &&
      project.projectManager?._id.toString() === req.user.id
    ) {
      allowed = true;
    }

    if (req.user.role === "Team Member") {
      const membership = await projectMemberModel.findOne({
        projectId: project._id,
        userId: req.user.id,
        isActive: true,
      });

      allowed = !!membership && project.isActive !== false;
    }

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this project",
      });
    }

    const taskFilter = {
      projectId: project._id,
    };

    if (req.user.role === "Team Member") {
      taskFilter.isActive = true;
      taskFilter.assignedTo = req.user.id;
    }

    const projectTasks = await taskModel
      .find(taskFilter)
      .populate("assignedTo", "-password")
      .populate("createdBy", "-password")
      .populate({
        path: "projectId",
        populate: {
          path: "projectManager",
          select: "-password",
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        ...project.toObject(),
        tasks: projectTasks,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await projectModel.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Active project not found",
      });
    }

    const isAdmin = req.user.role === "Admin";
    const isOwner =
      req.user.role === "Project Manager" &&
      project.projectManager.toString() === req.user.id;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to update this project",
      });
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "status")) {
      return res.status(400).json({
        success: false,
        message: "Project status cannot be changed",
      });
    }

    const {
      projectName,
      description,
      startDate,
      currentDeadline,
      projectManager,
    } = req.body;

    const updates = {};

    if (projectName !== undefined) {
      if (
        typeof projectName !== "string" ||
        !projectName.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid project name",
        });
      }

      updates.projectName = projectName.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid project description",
        });
      }

      updates.description = description;
    }

    if (startDate !== undefined) {
      if (isNaN(new Date(startDate).getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid start date",
        });
      }

      const requestedStartDate = getDateOnly(startDate);
      const existingStartDate = getDateOnly(project.startDate);
      const today = getTodayDateOnly();

      if (
        requestedStartDate < today &&
        requestedStartDate !== existingStartDate
      ) {
        return res.status(400).json({
          success: false,
          message: "Project start date cannot be changed to a past date",
        });
      }

      updates.startDate = startDate;
    }

    if (currentDeadline !== undefined) {
      if (isNaN(new Date(currentDeadline).getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid deadline",
        });
      }

      updates.currentDeadline = currentDeadline;
    }

    if (isAdmin && projectManager !== undefined) {
      const manager = await validateProjectManager(projectManager);

      if (!manager) {
        return res.status(400).json({
          success: false,
          message: "The selected Project Manager is not valid or active",
        });
      }

      updates.projectManager = manager._id;
    }

    const finalStartDate = updates.startDate || project.startDate;
    const finalDeadline =
      updates.currentDeadline || project.currentDeadline;

    if (
      new Date(project.originalDeadline) < new Date(finalStartDate) ||
      new Date(finalDeadline) < new Date(finalStartDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Project deadlines cannot be earlier than the start date",
      });
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one project field must be provided",
      });
    }

    const oldValues = {
      projectName: project.projectName,
      description: project.description || "",
      startDate: project.startDate,
      currentDeadline: project.currentDeadline,
      projectManager: project.projectManager.toString(),
    };

    Object.assign(project, updates);
    await project.save();

    const activityEntries = [];

    if (oldValues.projectName !== project.projectName) {
      activityEntries.push({
        activityType: "Project Name Updated",
        description: `Project name changed from "${oldValues.projectName}" to "${project.projectName}"`,
        oldValue: oldValues.projectName,
        newValue: project.projectName,
      });
    }

    if (oldValues.description !== (project.description || "")) {
      activityEntries.push({
        activityType: "Project Description Updated",
        description: `Description for "${project.projectName}" was updated`,
        oldValue: oldValues.description,
        newValue: project.description || "",
      });
    }

    if (
      getDateOnly(oldValues.startDate) !==
      getDateOnly(project.startDate)
    ) {
      activityEntries.push({
        activityType: "Project Start Date Updated",
        description: `Start date for "${project.projectName}" was changed`,
        oldValue: oldValues.startDate,
        newValue: project.startDate,
      });
    }

    if (
      new Date(oldValues.currentDeadline).getTime() !==
      new Date(project.currentDeadline).getTime()
    ) {
      activityEntries.push({
        activityType: "Project Deadline Updated",
        description: `The deadline for "${project.projectName}" was changed`,
        oldValue: oldValues.currentDeadline,
        newValue: project.currentDeadline,
      });
    }

    if (
      oldValues.projectManager !==
      project.projectManager.toString()
    ) {
      activityEntries.push({
        activityType: "Project Manager Changed",
        description: `The Project Manager for "${project.projectName}" was changed`,
        oldValue: oldValues.projectManager,
        newValue: project.projectManager.toString(),
      });
    }

    if (activityEntries.length > 0) {
      await activityLogModel.insertMany(
        activityEntries.map((entry) => ({
          projectId: project._id,
          performedBy: req.user.id,
          ...entry,
        }))
      );
    }

    res.status(200).json({
      success: true,
      data: project,
      message: "Project updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await projectModel.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Active project not found",
      });
    }

    const isOwner =
      req.user.role === "Project Manager" &&
      project.projectManager.toString() === req.user.id;

    if (!isOwner) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to deactivate this project",
      });
    }

    project.isActive = false;
    await project.save();

    await taskModel.updateMany(
      {
        projectId: project._id,
        isActive: true,
      },
      {
        $set: { isActive: false },
      }
    );

    await activityLogModel.create({
      projectId: project._id,
      performedBy: req.user.id,
      activityType: "Project Deactivated",
      description: `Project "${project.projectName}" was deactivated along with its active tasks`,
    });

    res.status(200).json({
      success: true,
      message: "Project and its active tasks deactivated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const activateProject = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await projectModel.findOne({
      _id: req.params.id,
      isActive: false,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Deactivated project not found",
      });
    }

    const isOwner =
      req.user.role === "Project Manager" &&
      project.projectManager.toString() === req.user.id;

    if (!isOwner) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to activate this project",
      });
    }

    project.isActive = true;
    await project.save();

    await activityLogModel.create({
      projectId: project._id,
      performedBy: req.user.id,
      activityType: "Project Activated",
      description: `Project "${project.projectName}" was activated. Its tasks remain deactivated.`,
    });

    res.status(200).json({
      success: true,
      message: "Project activated successfully. Its tasks remain deactivated.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  activateProject,
};
