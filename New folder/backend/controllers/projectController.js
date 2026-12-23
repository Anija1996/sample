
const Project = require("../models/projectModel");
const ProjectMember = require("../models/projectMemberModel");
const Task = require("../models/taskModel");
const TaskComment = require("../models/taskCommentModel");
const ActivityLog = require("../models/activityLogModel");

const getTeamMemberProjectIds = async (userId) => {
    const memberships = await ProjectMember.find({
        userId,
        removedAt: null
    }).select("projectId");

    return Task.distinct("projectId", {
        assignedTo: userId,
        projectId: {
            $in: memberships.map(member => member.projectId)
        }
    });
};

const validateProjectDates = (startDate, originalDeadline, currentDeadline) => {
    return (
        !isNaN(startDate.getTime()) &&
        !isNaN(originalDeadline.getTime()) &&
        !isNaN(currentDeadline.getTime()) &&
        originalDeadline >= startDate &&
        currentDeadline >= originalDeadline
    );
};

const createProject = async (req, res, next) => {
    try {
        const {
            projectName,
            description,
            startDate,
            originalDeadline,
            currentDeadline
        } = req.body;

        if (!projectName || !startDate || !originalDeadline || !currentDeadline) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required project details."
            });
        }

        const start = new Date(startDate);
        const originalEnd = new Date(originalDeadline);
        const currentEnd = new Date(currentDeadline);

        if (!validateProjectDates(start, originalEnd, currentEnd)) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid project dates."
            });
        }

        const project = await Project.create({
            projectName,
            description,
            projectManager: req.user._id,
            startDate: start,
            originalDeadline: originalEnd,
            currentDeadline: currentEnd
        });

        await ProjectMember.create({
            projectId: project._id,
            userId: req.user._id
        });

        await ActivityLog.create({
            projectId: project._id,
            performedBy: req.user._id,
            activityType: "PROJECT_CREATED",
            description: `Project "${project.projectName}" was created.`
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully.",
            data: project
        });
    } catch (error) {
        next(error);
    }
};

const getAllProjects = async (req, res, next) => {
    try {
        const filter = {};

        if (req.user.role === "Project Manager") {
            filter.projectManager = req.user._id;
        } else if (req.user.role === "Team Member") {
            filter._id = {
                $in: await getTeamMemberProjectIds(req.user._id)
            };
        } else if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const projects = await Project.find(filter)
            .populate("projectManager", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Projects retrieved successfully.",
            count: projects.length,
            data: projects
        });
    } catch (error) {
        next(error);
    }
};

const searchProjects = async (req, res, next) => {
    try {
        const filter = {};
        const search = req.query.search?.trim();

        if (search) {
            const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            filter.$or = [
                { projectName: { $regex: safeSearch, $options: "i" } },
                { description: { $regex: safeSearch, $options: "i" } }
            ];
        }

        if (req.user.role === "Project Manager") {
            filter.projectManager = req.user._id;
        } else if (req.user.role === "Team Member") {
            filter._id = {
                $in: await getTeamMemberProjectIds(req.user._id)
            };
        } else if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const projects = await Project.find(filter)
            .populate("projectManager", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Projects retrieved successfully.",
            count: projects.length,
            data: projects
        });
    } catch (error) {
        next(error);
    }
};

const getProjectById = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("projectManager", "name email");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (req.user.role === "Project Manager") {
            if (
                !project.projectManager ||
                project.projectManager._id.toString() !== req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to view this project."
                });
            }
        } else if (req.user.role === "Team Member") {
            const projectIds = await getTeamMemberProjectIds(req.user._id);

            if (!projectIds.some(id => id.toString() === project._id.toString())) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to view this project."
                });
            }
        } else if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        res.status(200).json({
            success: true,
            message: "Project retrieved successfully.",
            data: project
        });
    } catch (error) {
        next(error);
    }
};

const updateProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (project.projectManager.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this project."
            });
        }

        const allowedFields = [
            "projectName",
            "description",
            "startDate",
            "originalDeadline",
            "currentDeadline",
            "status"
        ];

        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const startDate = new Date(updates.startDate ?? project.startDate);
        const originalDeadline = new Date(
            updates.originalDeadline ?? project.originalDeadline
        );
        const currentDeadline = new Date(
            updates.currentDeadline ?? project.currentDeadline
        );

        if (!validateProjectDates(startDate, originalDeadline, currentDeadline)) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid project dates."
            });
        }

        const tasks = await Task.find({
            projectId: project._id
        }).select("originalDeadline currentDeadline");

        const invalidTask = tasks.some(task =>
            task.originalDeadline < startDate ||
            task.currentDeadline < startDate ||
            task.currentDeadline < task.originalDeadline ||
            task.currentDeadline > currentDeadline
        );

        if (invalidTask) {
            return res.status(400).json({
                success: false,
                message: "Project dates cannot be changed because one or more task deadlines would fall outside the project dates. Update those task deadlines first."
            });
        }

        const oldStatus = project.status;
        const oldDeadline = project.currentDeadline;
        const oldOriginalDeadline = project.originalDeadline;
        const oldName = project.projectName;
        const oldDescription = project.description;

        Object.assign(project, updates);

        if (updates.status === "Completed" && oldStatus !== "Completed") {
            project.completedAt = new Date();
        } else if (updates.status && updates.status !== "Completed") {
            project.completedAt = null;
        }

        await project.save();

        if (
            oldName !== project.projectName ||
            oldDescription !== project.description
        ) {
            await ActivityLog.create({
                projectId: project._id,
                performedBy: req.user._id,
                activityType: "PROJECT_UPDATED",
                description: `Project "${project.projectName}" details were updated.`
            });
        }

        if (
            oldDeadline.getTime() !== project.currentDeadline.getTime() ||
            oldOriginalDeadline.getTime() !== project.originalDeadline.getTime()
        ) {
            await ActivityLog.create({
                projectId: project._id,
                performedBy: req.user._id,
                activityType: "PROJECT_DEADLINE_CHANGED",
                description: `Project "${project.projectName}" deadline was changed.`,
                oldValue: {
                    originalDeadline: oldOriginalDeadline,
                    currentDeadline: oldDeadline
                },
                newValue: {
                    originalDeadline: project.originalDeadline,
                    currentDeadline: project.currentDeadline
                }
            });
        }

        if (updates.status && updates.status !== oldStatus) {
            await ActivityLog.create({
                projectId: project._id,
                performedBy: req.user._id,
                activityType: "PROJECT_STATUS_CHANGED",
                description: `Project status changed from ${oldStatus} to ${project.status}.`,
                oldValue: oldStatus,
                newValue: project.status
            });
        }

        res.status(200).json({
            success: true,
            message: "Project updated successfully.",
            data: project
        });
    } catch (error) {
        next(error);
    }
};

const deleteProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (project.projectManager.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this project."
            });
        }

        const tasks = await Task.find({
            projectId: project._id
        }).select("_id");

        const taskIds = tasks.map(task => task._id);

        await TaskComment.deleteMany({
            taskId: { $in: taskIds }
        });

        await Task.deleteMany({
            projectId: project._id
        });

        await ProjectMember.deleteMany({
            projectId: project._id
        });

        await ActivityLog.create({
            projectId: project._id,
            performedBy: req.user._id,
            activityType: "PROJECT_DELETED",
            description: `Project "${project.projectName}" was deleted.`
        });

        await Project.findByIdAndDelete(project._id);

        res.status(200).json({
            success: true,
            message: "Project and its tasks were deleted successfully. Activity history has been preserved."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createProject,
    getAllProjects,
    searchProjects,
    getProjectById,
    updateProject,
    deleteProject
};
