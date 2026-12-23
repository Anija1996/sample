
const Task = require("../models/taskModel");
const Project = require("../models/projectModel");
const ProjectMember = require("../models/projectMemberModel");
const TaskComment = require("../models/taskCommentModel");
const ActivityLog = require("../models/activityLogModel");

const checkTaskAccess = async (task, user) => {
    const project = await Project.findById(task.projectId);

    if (!project) {
        return false;
    }

    if (user.role === "Admin") {
        return true;
    }

    if (user.role === "Project Manager") {
        return project.projectManager?.toString() === user._id.toString();
    }

    if (user.role === "Team Member") {
        const membership = await ProjectMember.findOne({
            projectId: task.projectId,
            userId: user._id,
            removedAt: null
        });

        return (
            !!membership &&
            task.assignedTo?.toString() === user._id.toString()
        );
    }

    return false;
};

const getCommentAccess = async (taskId, user) => {
    const task = await Task.findById(taskId);

    if (!task) {
        return { error: "Task not found.", status: 404 };
    }

    const hasAccess = await checkTaskAccess(task, user);

    if (!hasAccess) {
        return {
            error: "You do not have permission to access these comments.",
            status: 403
        };
    }

    return { task };
};

const addComment = async (req, res, next) => {
    try {
        if (req.user.role === "Admin") {
            return res.status(403).json({
                success: false,
                message: "Admin can only view comments."
            });
        }

        const { comment } = req.body;

        if (!comment || !comment.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment is required."
            });
        }

        const access = await getCommentAccess(req.params.taskId, req.user);

        if (access.error) {
            return res.status(access.status).json({
                success: false,
                message: access.error
            });
        }

        const task = access.task;

        const newComment = await TaskComment.create({
            taskId: task._id,
            userId: req.user._id,
            comment: comment.trim()
        });

        await ActivityLog.create({
            projectId: task.projectId,
            taskId: task._id,
            performedBy: req.user._id,
            activityType: "COMMENT_ADDED",
            description: `A comment was added to task "${task.title}".`
        });

        const populatedComment = await TaskComment.findById(newComment._id)
            .populate("userId", "name email role");

        res.status(201).json({
            success: true,
            message: "Comment added successfully.",
            data: populatedComment
        });
    } catch (error) {
        next(error);
    }
};

const getTaskComments = async (req, res, next) => {
    try {
        const access = await getCommentAccess(req.params.taskId, req.user);

        if (access.error) {
            return res.status(access.status).json({
                success: false,
                message: access.error
            });
        }

        const comments = await TaskComment.find({
            taskId: access.task._id
        })
            .populate("userId", "name email role")
            .sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            message: "Comments retrieved successfully.",
            data: comments
        });
    } catch (error) {
        next(error);
    }
};

const updateComment = async (req, res, next) => {
    try {
        if (req.user.role === "Admin") {
            return res.status(403).json({
                success: false,
                message: "Admin can only view comments."
            });
        }

        const { comment } = req.body;

        if (!comment || !comment.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment is required."
            });
        }

        const existingComment = await TaskComment.findById(req.params.commentId);

        if (!existingComment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found."
            });
        }

        if (existingComment.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can edit only your own comments."
            });
        }

        const access = await getCommentAccess(existingComment.taskId, req.user);

        if (access.error) {
            return res.status(access.status).json({
                success: false,
                message: access.error
            });
        }

        const oldComment = existingComment.comment;

        existingComment.comment = comment.trim();
        await existingComment.save();

        await ActivityLog.create({
            projectId: access.task.projectId,
            taskId: access.task._id,
            performedBy: req.user._id,
            activityType: "COMMENT_UPDATED",
            description: `A comment was edited on task "${access.task.title}".`,
            oldValue: oldComment,
            newValue: existingComment.comment
        });

        const updatedComment = await TaskComment.findById(existingComment._id)
            .populate("userId", "name email role");

        res.status(200).json({
            success: true,
            message: "Comment updated successfully.",
            data: updatedComment
        });
    } catch (error) {
        next(error);
    }
};

const deleteComment = async (req, res, next) => {
    try {
        if (req.user.role === "Admin") {
            return res.status(403).json({
                success: false,
                message: "Admin can only view comments."
            });
        }

        const existingComment = await TaskComment.findById(req.params.commentId);

        if (!existingComment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found."
            });
        }

        if (existingComment.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can delete only your own comments."
            });
        }

        const access = await getCommentAccess(existingComment.taskId, req.user);

        if (access.error) {
            return res.status(access.status).json({
                success: false,
                message: access.error
            });
        }

        await ActivityLog.create({
            projectId: access.task.projectId,
            taskId: access.task._id,
            performedBy: req.user._id,
            activityType: "COMMENT_DELETED",
            description: `A comment was deleted from task "${access.task.title}".`,
            oldValue: existingComment.comment
        });

        await existingComment.deleteOne();

        res.status(200).json({
            success: true,
            message: "Comment deleted successfully."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addComment,
    getTaskComments,
    updateComment,
    deleteComment
};
