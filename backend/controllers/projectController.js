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
      projectManager,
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

    const managerId =
      req.user.role === "Admin" ? projectManager : req.user.id;

    if (!managerId || !mongoose.Types.ObjectId.isValid(managerId)) {
      return res.status(400).json({
        success: false,
        message: "A valid Project Manager is required",
      });
    }

    const manager = await userModel.findOne({
      _id: managerId,
      role: "Project Manager",
      isActive: true,
    });

    if (!manager) {
      return res.status(400).json({
        success: false,
        message: "The selected Project Manager is not valid",
      });
    }

    const project = await projectModel.create({
      projectName,
      description,
      projectManager: managerId,
      startDate,
      originalDeadline,
      currentDeadline: currentDeadline || originalDeadline,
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

    let allowed =
      req.user.role === "Admin" ||
      project.projectManager._id.toString() === req.user.id;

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

    const project = await projectModel.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (
      req.user.role !== "Admin" &&
      project.projectManager.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to update this project",
      });
    }

    const {
      projectName,
      description,
      projectManager,
      startDate,
      currentDeadline,
      status,
    } = req.body;

    const updates = {};

    if (projectName !== undefined) updates.projectName = projectName;
    if (description !== undefined) updates.description = description;
    if (startDate !== undefined) updates.startDate = startDate;
    if (currentDeadline !== undefined) {
      updates.currentDeadline = currentDeadline;
    }
    if (status !== undefined) updates.status = status;

    if (projectManager !== undefined) {
      if (req.user.role !== "Admin") {
        return res.status(403).json({
          success: false,
          message: "Only Admin can change the Project Manager",
        });
      }

      const manager = await userModel.findOne({
        _id: projectManager,
        role: "Project Manager",
        isActive: true,
      });

      if (!manager) {
        return res.status(400).json({
          success: false,
          message: "The selected Project Manager is not valid",
        });
      }

      updates.projectManager = projectManager;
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
        description: `The deadline for "${project.projectName}" was extended or changed`,
        oldValue: oldDeadline,
        newValue: project.currentDeadline,
      });
    }

    if (status !== undefined) {
      await activityLogModel.create({
        projectId: project._id,
        performedBy: req.user.id,
        activityType: "Project Updated",
        description: `Project "${project.projectName}" status changed to ${status}`,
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

    const project = await projectModel.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (
      req.user.role !== "Admin" &&
      project.projectManager.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this project",
      });
    }

    await project.deleteOne();

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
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
