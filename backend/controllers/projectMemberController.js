const mongoose = require("mongoose");
const projectMemberModel = require("../models/projectMemberModel");
const projectModel = require("../models/projectModel");
const userModel = require("../models/userModel");
const activityLogModel = require("../models/activityLogModel");

const checkProjectManagerAccess = async (projectId, user) => {
  const project = await projectModel.findById(projectId);

  if (!project) {
    return { allowed: false, project: null };
  }

  const allowed =
    user.role === "Admin" ||
    project.projectManager.toString() === user.id;

  return { allowed, project };
};

const addProjectMember = async (req, res, next) => {
  try {
    const { projectId, userId } = req.body;

    if (!projectId || !userId) {
      return res.status(400).json({
        success: false,
        message: "Project ID and user ID are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(projectId) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID or user ID",
      });
    }

    const { allowed } = await checkProjectManagerAccess(
      projectId,
      req.user
    );

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to manage this project team",
      });
    }

    const user = await userModel.findOne({
      _id: userId,
      role: "Team Member",
      isActive: true,
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Selected user is not an active Team Member",
      });
    }

    const existingMember = await projectMemberModel.findOne({
      projectId,
      userId,
      isActive: true,
    });

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: "This user is already a member of the project",
      });
    }

    const projectMember = await projectMemberModel.create({
      projectId,
      userId,
    });

    await activityLogModel.create({
      projectId,
      performedBy: req.user.id,
      activityType: "Team Member Added",
      description: `${user.name} was added to the project`,
    });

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
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const { allowed } = await checkProjectManagerAccess(
      projectId,
      req.user
    );

    let memberAccess = allowed;

    if (!memberAccess && req.user.role === "Team Member") {
      const membership = await projectMemberModel.findOne({
        projectId,
        userId: req.user.id,
        isActive: true,
      });

      memberAccess = !!membership;
    }

    if (!memberAccess) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this project team",
      });
    }

    const projectMembers = await projectMemberModel
      .find({ projectId, isActive: true })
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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project member ID",
      });
    }

    const projectMember = await projectMemberModel
      .findById(req.params.id)
      .populate("userId", "-password");

    if (!projectMember) {
      return res.status(404).json({
        success: false,
        message: "Project member not found",
      });
    }

    const { allowed } = await checkProjectManagerAccess(
      projectMember.projectId,
      req.user
    );

    let memberAccess = allowed;

    if (!memberAccess && req.user.role === "Team Member") {
      const membership = await projectMemberModel.findOne({
        projectId: projectMember.projectId,
        userId: req.user.id,
        isActive: true,
      });

      memberAccess = !!membership;
    }

    if (!memberAccess) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this project member",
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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project member ID",
      });
    }

    const projectMember = await projectMemberModel.findById(req.params.id);

    if (!projectMember) {
      return res.status(404).json({
        success: false,
        message: "Project member not found",
      });
    }

    const { allowed } = await checkProjectManagerAccess(
      projectMember.projectId,
      req.user
    );

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to update this project member",
      });
    }

    const { userId } = req.body;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid replacement user ID is required",
      });
    }

    const user = await userModel.findOne({
      _id: userId,
      role: "Team Member",
      isActive: true,
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Selected user is not an active Team Member",
      });
    }

    const existingMember = await projectMemberModel.findOne({
      projectId: projectMember.projectId,
      userId,
      isActive: true,
      _id: { $ne: projectMember._id },
    });

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: "This user is already a member of the project",
      });
    }

    const oldUser = await userModel.findById(projectMember.userId);

    projectMember.isActive = false;
    projectMember.removedAt = new Date();
    await projectMember.save();

    const replacement = await projectMemberModel.create({
      projectId: projectMember.projectId,
      userId,
    });

    await activityLogModel.create({
      projectId: projectMember.projectId,
      performedBy: req.user.id,
      activityType: "Team Member Replaced",
      description: `${oldUser?.name || "Previous member"} was replaced by ${user.name}`,
    });

    res.status(200).json({
      success: true,
      data: replacement,
      message: "Project member replaced successfully",
    });
  } catch (error) {
    next(error);
  }
};

const removeProjectMember = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project member ID",
      });
    }

    const projectMember = await projectMemberModel.findById(req.params.id);

    if (!projectMember) {
      return res.status(404).json({
        success: false,
        message: "Project member not found",
      });
    }

    const { allowed } = await checkProjectManagerAccess(
      projectMember.projectId,
      req.user
    );

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to remove this project member",
      });
    }

    const user = await userModel.findById(projectMember.userId);

    projectMember.isActive = false;
    projectMember.removedAt = new Date();
    await projectMember.save();

    await activityLogModel.create({
      projectId: projectMember.projectId,
      performedBy: req.user.id,
      activityType: "Team Member Removed",
      description: `${user?.name || "A team member"} was removed from the project`,
    });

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
