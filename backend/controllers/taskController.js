
const Task = require("../models/taskModel");
const Project = require("../models/projectModel");
const ProjectMember = require("../models/projectMemberModel");
const User = require("../models/userModel");
const TaskComment = require("../models/taskCommentModel");
const ActivityLog = require("../models/activityLogModel");

const validateTaskDates = (originalDeadline, currentDeadline, project) => {
    return (
        !isNaN(originalDeadline.getTime()) &&
        !isNaN(currentDeadline.getTime()) &&
        originalDeadline >= project.startDate &&
        originalDeadline <= project.currentDeadline &&
        currentDeadline >= originalDeadline &&
        currentDeadline <= project.currentDeadline
    );
};

const createTask = async (req, res, next) => {
    try {
        const {
            projectId,
            title,
            description,
            assignedTo,
            priority,
            originalDeadline
        } = req.body;

        if (!projectId || !title || !originalDeadline) {
            return res.status(400).json({
                success: false,
                message: "Project, title and deadline are required."
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        if (project.projectManager.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can create tasks only in your own projects."
            });
        }

        const deadline = new Date(originalDeadline);

        if (
            isNaN(deadline.getTime()) ||
            deadline < project.startDate ||
            deadline > project.currentDeadline
        ) {
            return res.status(400).json({
                success: false,
                message: "Task deadline must be within the project dates."
            });
        }

        if (assignedTo) {
            const user = await User.findOne({
                _id: assignedTo,
                role: "Team Member",
                isActive: true
            });

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Active Team Member not found."
                });
            }

            const membership = await ProjectMember.findOne({
                projectId,
                userId: assignedTo,
                removedAt: null
            });

            if (!membership) {
                return res.status(400).json({
                    success: false,
                    message: "The selected user is not a member of this project."
                });
            }
        }

        const task = await Task.create({
            projectId,
            title,
            description,
            assignedTo: assignedTo || null,
            createdBy: req.user._id,
            priority: priority || "Medium",
            originalDeadline: deadline,
            currentDeadline: deadline
        });

        await ActivityLog.create({
            projectId,
            taskId: task._id,
            performedBy: req.user._id,
            activityType: "TASK_CREATED",
            description: `Task "${task.title}" was created.`
        });

        res.status(201).json({
            success: true,
            message: "Task created successfully.",
            data: task
        });
    } catch (error) {
        next(error);
    }
};

const getAllTasks = async (req, res, next) => {
    try {
        const filter = {};

        if (req.user.role === "Project Manager") {
            const projects = await Project.find({
                projectManager: req.user._id
            }).select("_id");

            filter.projectId = {
                $in: projects.map(project => project._id)
            };
        } else if (req.user.role === "Team Member") {
            const memberships = await ProjectMember.find({
                userId: req.user._id,
                removedAt: null
            }).select("projectId");

            filter.projectId = {
                $in: memberships.map(member => member.projectId)
            };

            filter.assignedTo = req.user._id;
        } else if (req.user.role !== "Admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const tasks = await Task.find(filter)
            .populate("projectId", "projectName")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Tasks retrieved successfully.",
            data: tasks
        });
    } catch (error) {
        next(error);
    }
};

const getTaskById = async (req, res, next) => {
    try {
        if (!["Admin", "Project Manager", "Team Member"].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        const task = await Task.findById(req.params.id)
            .populate("projectId", "projectName projectManager")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name email");

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        if (!task.projectId) {
            return res.status(404).json({
                success: false,
                message: "Associated project not found."
            });
        }

        if (req.user.role === "Project Manager") {
            if (
                !task.projectId.projectManager ||
                task.projectId.projectManager.toString() !== req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot access this task."
                });
            }
        }

        if (req.user.role === "Team Member") {
            const membership = await ProjectMember.findOne({
                projectId: task.projectId._id,
                userId: req.user._id,
                removedAt: null
            });

            if (
                !membership ||
                !task.assignedTo ||
                task.assignedTo._id.toString() !== req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You can access only your assigned tasks in your active projects."
                });
            }
        }

        res.status(200).json({
            success: true,
            message: "Task retrieved successfully.",
            data: task
        });
    } catch (error) {
        next(error);
    }
};

const updateTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        const project = await Project.findById(task.projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Associated project not found."
            });
        }

        if (req.user.role === "Team Member") {
            const membership = await ProjectMember.findOne({
                projectId: task.projectId,
                userId: req.user._id,
                removedAt: null
            });

            if (
                !membership ||
                !task.assignedTo ||
                task.assignedTo.toString() !== req.user._id.toString()
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You can update only your assigned tasks in your active projects."
                });
            }

            if (
                Object.keys(req.body).some(field => field !== "status")
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You can update only the task status."
                });
            }

            if (!["To Do", "In Progress", "Completed"].includes(req.body.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task status."
                });
            }

            const oldStatus = task.status;

            task.status = req.body.status;
            task.completedAt = task.status === "Completed" ? new Date() : null;

            await task.save();

            if (oldStatus !== task.status) {
                await ActivityLog.create({
                    projectId: task.projectId,
                    taskId: task._id,
                    performedBy: req.user._id,
                    activityType: "TASK_STATUS_CHANGED",
                    description: `Task "${task.title}" status changed from ${oldStatus} to ${task.status}.`,
                    oldValue: oldStatus,
                    newValue: task.status
                });
            }

            return res.status(200).json({
                success: true,
                message: "Task status updated successfully.",
                data: task
            });
        }

        if (
            req.user.role !== "Project Manager" ||
            project.projectManager.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot update this task."
            });
        }

        const allowedFields = [
            "title",
            "description",
            "assignedTo",
            "priority",
            "originalDeadline",
            "currentDeadline"
        ];

        if (Object.keys(req.body).some(field => !allowedFields.includes(field))) {
            return res.status(400).json({
                success: false,
                message: "Invalid task fields."
            });
        }

        const oldTitle = task.title;
        const oldDescription = task.description;
        const oldPriority = task.priority;
        const oldStatus = task.status;
        const oldAssignee = task.assignedTo
            ? task.assignedTo.toString()
            : null;
        const oldOriginalDeadline = task.originalDeadline;
        const oldCurrentDeadline = task.currentDeadline;

        if (req.body.assignedTo) {
            const user = await User.findOne({
                _id: req.body.assignedTo,
                role: "Team Member",
                isActive: true
            });

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Active Team Member not found."
                });
            }

            const membership = await ProjectMember.findOne({
                projectId: task.projectId,
                userId: req.body.assignedTo,
                removedAt: null
            });

            if (!membership) {
                return res.status(400).json({
                    success: false,
                    message: "The selected user is not a member of this project."
                });
            }
        }

        const originalDeadline = new Date(
            req.body.originalDeadline ?? task.originalDeadline
        );

        const currentDeadline = new Date(
            req.body.currentDeadline ?? task.currentDeadline
        );

        if (!validateTaskDates(originalDeadline, currentDeadline, project)) {
            return res.status(400).json({
                success: false,
                message: "Task deadlines must be within the project dates, and the current deadline cannot be earlier than the original deadline."
            });
        }

        if (
            req.body.priority !== undefined &&
            !["Low", "Medium", "High"].includes(req.body.priority)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid task priority."
            });
        }

        if (
            req.body.status !== undefined &&
            !["To Do", "In Progress", "Completed"].includes(req.body.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid task status."
            });
        }

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                task[field] = field === "assignedTo" && !req.body[field]
                    ? null
                    : req.body[field];
            }
        });

        task.originalDeadline = originalDeadline;
        task.currentDeadline = currentDeadline;

        task.completedAt = task.status === "Completed"
            ? task.completedAt || new Date()
            : null;

        await task.save();

        if (
            oldTitle !== task.title ||
            oldDescription !== task.description ||
            oldPriority !== task.priority
        ) {
            await ActivityLog.create({
                projectId: task.projectId,
                taskId: task._id,
                performedBy: req.user._id,
                activityType: "TASK_UPDATED",
                description: `Task "${task.title}" details were updated.`
            });
        }

        if (oldStatus !== task.status) {
            await ActivityLog.create({
                projectId: task.projectId,
                taskId: task._id,
                performedBy: req.user._id,
                activityType: "TASK_STATUS_CHANGED",
                description: `Task "${task.title}" status changed from ${oldStatus} to ${task.status}.`,
                oldValue: oldStatus,
                newValue: task.status
            });
        }

        const newAssignee = task.assignedTo
            ? task.assignedTo.toString()
            : null;

        if (oldAssignee !== newAssignee) {
            await ActivityLog.create({
                projectId: task.projectId,
                taskId: task._id,
                performedBy: req.user._id,
                activityType: !oldAssignee
                    ? "TASK_ASSIGNED"
                    : !newAssignee
                        ? "TASK_UNASSIGNED"
                        : "TASK_REASSIGNED",
                description: `Task "${task.title}" assignment was changed.`,
                oldValue: oldAssignee,
                newValue: newAssignee
            });
        }

        if (
            oldOriginalDeadline.getTime() !== task.originalDeadline.getTime() ||
            oldCurrentDeadline.getTime() !== task.currentDeadline.getTime()
        ) {
            await ActivityLog.create({
                projectId: task.projectId,
                taskId: task._id,
                performedBy: req.user._id,
                activityType: "TASK_DEADLINE_CHANGED",
                description: `Task "${task.title}" deadline was changed.`,
                oldValue: {
                    originalDeadline: oldOriginalDeadline,
                    currentDeadline: oldCurrentDeadline
                },
                newValue: {
                    originalDeadline: task.originalDeadline,
                    currentDeadline: task.currentDeadline
                }
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully.",
            data: task
        });
    } catch (error) {
        next(error);
    }
};

const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found."
            });
        }

        const project = await Project.findById(task.projectId);

        if (
            !project ||
            project.projectManager.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You can delete tasks only in your own projects."
            });
        }

        await TaskComment.deleteMany({
            taskId: task._id
        });

        await ActivityLog.create({
            projectId: task.projectId,
            taskId: task._id,
            performedBy: req.user._id,
            activityType: "TASK_DELETED",
            description: `Task "${task.title}" was deleted.`
        });

        await task.deleteOne();

        res.status(200).json({
            success: true,
            message: "Task and its comments deleted successfully. Activity history has been preserved."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask
};
