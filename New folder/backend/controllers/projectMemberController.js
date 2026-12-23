const Project = require("../models/projectModel");
const ProjectMember = require("../models/projectMemberModel");
const User = require("../models/userModel");

const getManagedProject = async (projectId, userId) => {
    const project = await Project.findById(projectId);

    if (!project) {
        return { error: "Project not found.", status: 404 };
    }

    if (project.projectManager.toString() !== userId.toString()) {
        return {
            error: "You can manage members only in your own projects.",
            status: 403
        };
    }

    return { project };
};

const addProjectMember = async (req, res, next) => {
    try {
        const { userId } = req.body;
        const { projectId } = req.params;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required."
            });
        }

        const access = await getManagedProject(projectId, req.user._id);

        if (access.error) {
            return res.status(access.status).json({
                success: false,
                message: access.error
            });
        }

        const user = await User.findById(userId);

        if (!user || !user.isActive) {
            return res.status(404).json({
                success: false,
                message: "Active user not found."
            });
        }

        if (user.role !== "Team Member") {
            return res.status(400).json({
                success: false,
                message: "Only Team Members can be added to a project."
            });
        }

        let membership = await ProjectMember.findOne({ projectId, userId });

        if (membership && !membership.removedAt) {
            return res.status(409).json({
                success: false,
                message: "This user is already a member of the project."
            });
        }

        if (membership) {
            membership.assignedAt = new Date();
            membership.removedAt = null;
            await membership.save();
        } else {
            membership = await ProjectMember.create({ projectId, userId });
        }

        res.status(201).json({
            success: true,
            message: "Project member added successfully.",
            data: membership
        });
    } catch (error) {
        next(error);
    }
};

const getProjectMembers = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (req.user.role === "Team Member") {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to view the project member list."
            });
        }

        if (req.user.role === "Project Manager") {
            if (project.projectManager.toString() !== req.user._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot view members of this project."
                });
            }
        } else if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const members = await ProjectMember.find({
            projectId,
            removedAt: null
        })
            .populate("userId", "name email phone role designation")
            .sort({ assignedAt: -1 });

        res.status(200).json({
            success: true,
            message: "Project members retrieved successfully.",
            data: members
        });
    } catch (error) {
        next(error);
    }
};

const getAvailableProjectMembers = async (req, res, next) => {
    try {
        const { projectId } = req.params;

        const access = await getManagedProject(projectId, req.user._id);

        if (access.error) {
            return res.status(access.status).json({
                success: false,
                message: access.error
            });
        }

        const memberships = await ProjectMember.find({
            projectId,
            removedAt: null
        });

        const memberIds = memberships.map((member) => member.userId);

        const users = await User.find({
            role: "Team Member",
            isActive: true,
            _id: { $nin: memberIds }
        }).select("name email designation");

        res.status(200).json({
            success: true,
            message: "Available team members retrieved successfully.",
            data: users
        });
    } catch (error) {
        next(error);
    }
};

const removeProjectMember = async (req, res, next) => {
    try {
        const { projectId, userId } = req.params;

        const access = await getManagedProject(projectId, req.user._id);

        if (access.error) {
            return res.status(access.status).json({
                success: false,
                message: access.error
            });
        }

        if (access.project.projectManager.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: "The Project Manager cannot be removed from their own project."
            });
        }

        const membership = await ProjectMember.findOne({
            projectId,
            userId,
            removedAt: null
        });

        if (!membership) {
            return res.status(404).json({
                success: false,
                message: "Project membership not found."
            });
        }

        membership.removedAt = new Date();
        await membership.save();

        res.status(200).json({
            success: true,
            message: "Project member removed successfully."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addProjectMember,
    getProjectMembers,
    getAvailableProjectMembers,
    removeProjectMember
};