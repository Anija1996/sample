
const ActivityLog = require("../models/activityLogModel");
const Project = require("../models/projectModel");
const ProjectMember = require("../models/projectMemberModel");
const Task = require("../models/taskModel");

const getMyActivities = async (req, res, next) => {
    try {
        const user = req.user;
        const filter = {};

        if (user.role === "Project Manager") {
            const activeProjectIds = await Project.find({
                projectManager: user._id
            }).distinct("_id");

            const deletedProjectIds = await ActivityLog.find({
                activityType: "PROJECT_DELETED",
                performedBy: user._id
            }).distinct("projectId");

            const projectIds = [
                ...new Map(
                    [...activeProjectIds, ...deletedProjectIds].map(id => [
                        id.toString(),
                        id
                    ])
                ).values()
            ];

            filter.projectId = { $in: projectIds };
        } else if (user.role === "Team Member") {
            const projectIds = await ProjectMember.find({
                userId: user._id,
                removedAt: null
            }).distinct("projectId");

            const assignedTaskIds = await Task.find({
                projectId: { $in: projectIds },
                assignedTo: user._id
            }).distinct("_id");

            filter.taskId = { $in: assignedTaskIds };
        } else if (user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const activities = await ActivityLog.find(filter)
            .populate("performedBy", "name email role")
            .populate("taskId", "title")
            .populate("projectId", "projectName")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Activity history retrieved successfully.",
            data: activities
        });
    } catch (error) {
        next(error);
    }
};

const getProjectActivities = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const user = req.user;

        const project = await Project.findById(projectId);
        const filter = { projectId };

        if (user.role === "Project Manager") {
            if (project) {
                if (
                    project.projectManager?.toString() !==
                    user._id.toString()
                ) {
                    return res.status(403).json({
                        success: false,
                        message: "Access denied."
                    });
                }
            } else {
                const deletedProject = await ActivityLog.findOne({
                    projectId,
                    activityType: "PROJECT_DELETED",
                    performedBy: user._id
                });

                if (!deletedProject) {
                    return res.status(404).json({
                        success: false,
                        message: "Project not found."
                    });
                }
            }
        } else if (user.role === "Team Member") {
            if (!project) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found."
                });
            }

            const membership = await ProjectMember.findOne({
                projectId,
                userId: user._id,
                removedAt: null
            });

            if (!membership) {
                return res.status(403).json({
                    success: false,
                    message: "You are no longer a member of this project."
                });
            }

            const assignedTasks = await Task.find({
                projectId,
                assignedTo: user._id
            }).distinct("_id");

            if (assignedTasks.length === 0) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied."
                });
            }

            filter.taskId = { $in: assignedTasks };
        } else if (user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const activities = await ActivityLog.find(filter)
            .populate("performedBy", "name email role")
            .populate("taskId", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Activity history retrieved successfully.",
            data: activities
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMyActivities,
    getProjectActivities
};
