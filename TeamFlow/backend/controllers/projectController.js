
const mongoose = require("mongoose");
const projectModel = require("../models/projectModel");
const userModel = require("../models/userModel");
const projectMemberModel = require("../models/projectMemberModel");
const activityLogModel = require("../models/activityLogModel");

const createProject = async (req, res, next) => {
  try {
    const {
      projectName,
      description,
      startDate,
      originalDeadline,
      currentDeadline,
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

    const manager = await userModel.findOne({
      _id: req.user.id,
      role: "Project Manager",
      isActive: true,
    });

    if (!manager) {
      return res.status(403).json({
        success: false,
        message: "Only active Project Managers can create projects",
      });
    }

    const project = await projectModel.create({
      projectName: projectName.trim(),
      description,
      projectManager: req.user.id,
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
    let filter = { isActive: true };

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
      project.projectManager._id.toString() === req.user.id
    ) {
      allowed = true;
    }

    if (req.user.role === "Team Member") {
      const membership = await projectMemberModel.findOne({
        projectId: project._id,
        userId: req.user.id,
        isActive: true,
      });

      allowed = !!membership;
    }

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this project",
      });
    }

    res.status(200).json({
      success: true,
      data: project,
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

    if (
      req.user.role !== "Project Manager" ||
      project.projectManager.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Only the owning Project Manager can update this project",
      });
    }

    const {
      projectName,
      description,
      startDate,
      currentDeadline,
      status,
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

    if (description !== undefined) updates.description = description;

    if (startDate !== undefined) {
      if (isNaN(new Date(startDate).getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid start date",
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

    if (status !== undefined) {
      if (!["Not Started", "In Progress", "Completed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid project status",
        });
      }

      updates.status = status;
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

    if (status === "Completed") {
      updates.completedAt = new Date();
    } else if (status !== undefined) {
      updates.completedAt = null;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one project field must be provided",
      });
    }

    const oldDeadline = project.currentDeadline;
    const oldStatus = project.status;

    Object.assign(project, updates);
    await project.save();

    if (
      currentDeadline !== undefined &&
      new Date(oldDeadline).getTime() !==
        new Date(project.currentDeadline).getTime()
    ) {
      await activityLogModel.create({
        projectId: project._id,
        performedBy: req.user.id,
        activityType: "Project Deadline Updated",
        description: `The deadline for "${project.projectName}" was changed`,
        oldValue: oldDeadline,
        newValue: project.currentDeadline,
      });
    }

    if (status !== undefined && oldStatus !== status) {
      await activityLogModel.create({
        projectId: project._id,
        performedBy: req.user.id,
        activityType: "Project Status Updated",
        description: `Project "${project.projectName}" status changed from ${oldStatus} to ${status}`,
        oldValue: oldStatus,
        newValue: status,
      });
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

    if (
      req.user.role !== "Project Manager" ||
      project.projectManager.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Only the owning Project Manager can deactivate this project",
      });
    }

    project.isActive = false;
    await project.save();

    await activityLogModel.create({
      projectId: project._id,
      performedBy: req.user.id,
      activityType: "Project Deactivated",
      description: `Project "${project.projectName}" was deactivated`,
    });

    res.status(200).json({
      success: true,
      message: "Project deactivated successfully",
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
};
