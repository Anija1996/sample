const projectMemberModel = require("../models/projectMemberModel");

const addProjectMember = async (req, res, next) => {
  try {
    const projectMember = await projectMemberModel.create(req.body);

    res.status(201).json({
      success: true,
      data: projectMember,
      message: "Project member added successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getProjectMembers = async (req, res, next) => {
  try {
    const projectMembers = await projectMemberModel
    .find({
    projectId: req.params.projectId,
    isActive: true,
  })
  .populate("userId", "-password");

    res.status(200).json({
      success: true,
      data: projectMembers,
      count: projectMembers.length,
    });
  } catch (error) {
    next(error);
  }
};

const getProjectMemberById = async (req, res, next) => {
  try {
    const projectMember = await projectMemberModel
      .findById(req.params.id)
      .populate("userId", "-password");

    if (!projectMember) {
      return res.status(404).json({
        success: false,
        message: "Project member not found",
      });
    }

    res.status(200).json({
      success: true,
      data: projectMember,
    });
  } catch (error) {
    next(error);
  }
};

const updateProjectMember = async (req, res, next) => {
  try {
    const { userId, isActive } = req.body;

    const updates = {};

    if (userId !== undefined) updates.userId = userId;
    if (isActive !== undefined) updates.isActive = isActive;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one project member field must be provided",
      });
    }

    const projectMember = await projectMemberModel.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true },
    );

    if (!projectMember) {
      return res.status(404).json({
        success: false,
        message: "Project member not found",
      });
    }

    res.status(200).json({
      success: true,
      data: projectMember,
      message: "Project member updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const removeProjectMember = async (req, res, next) => {
  try {
    const projectMember = await projectMemberModel.findByIdAndUpdate(
      req.params.id,
      {
        isActive: false,
        removedAt: new Date(),
      },
      { new: true },
    );

    if (!projectMember) {
      return res.status(404).json({
        success: false,
        message: "Project member not found",
      });
    }

    res.status(200).json({
      success: true,
      data: projectMember,
      message: "Project member removed successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addProjectMember,
  getProjectMembers,
  getProjectMemberById,
  updateProjectMember,
  removeProjectMember,
};
