const projectModel = require("../models/projectModel");

const createProject = async (req, res, next) => {
  try {
    const project = await projectModel.create(req.body);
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
      const projects = await projectModel
  .find()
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
    const project = await projectModel
    .findById(req.params.id)
    .populate("projectManager","-password");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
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
    const {
      projectName,
      description,
      projectManager,
      startDate,
      originalDeadline,
      currentDeadline,
      status,
    } = req.body;

    const updates = {};

    if (projectName !== undefined) updates.projectName = projectName;
    if (description !== undefined) updates.description = description;
    if (projectManager !== undefined) updates.projectManager = projectManager;
    if (startDate !== undefined) updates.startDate = startDate;
    if (originalDeadline !== undefined) updates.originalDeadline = originalDeadline;
    if (currentDeadline !== undefined) updates.currentDeadline = currentDeadline;
    if (status !== undefined) updates.status = status;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "At least one project field must be provided",
        success: false,
      });
    }

    const project = await projectModel.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true },
    );

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
        success: false,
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
    const project = await projectModel.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({
        message: "Project not found",
        success: false,
      });
    }

    res.status(200).json({
      success: true,
      data: project,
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