
const User = require("../models/userModel");
const Project = require("../models/projectModel");
const ProjectMember = require("../models/projectMemberModel");
const Task = require("../models/taskModel");

const getAdminDashboard = async (req, res, next) => {
    try {
        const [
            totalUsers,
            activeUsers,
            totalProjects,
            totalTasks,
            todoTasks,
            inProgressTasks,
            completedTasks
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ isActive: true }),
            Project.countDocuments(),
            Task.countDocuments(),
            Task.countDocuments({ status: "To Do" }),
            Task.countDocuments({ status: "In Progress" }),
            Task.countDocuments({ status: "Completed" })
        ]);

        res.status(200).json({
            success: true,
            message: "Admin dashboard retrieved successfully.",
            data: {
                totalUsers,
                activeUsers,
                inactiveUsers: totalUsers - activeUsers,
                totalProjects,
                totalTasks,
                taskStatus: {
                    todo: todoTasks,
                    inProgress: inProgressTasks,
                    completed: completedTasks
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

const getProjectManagerDashboard = async (req, res, next) => {
    try {
        const projects = await Project.find({
            projectManager: req.user._id
        }).select("_id status");

        const projectIds = projects.map(project => project._id);

        const taskFilter = {
            projectId: { $in: projectIds }
        };

        const [
            totalTasks,
            todoTasks,
            inProgressTasks,
            completedTasks,
            highPriorityTasks,
            overdueTasks
        ] = await Promise.all([
            Task.countDocuments(taskFilter),
            Task.countDocuments({
                ...taskFilter,
                status: "To Do"
            }),
            Task.countDocuments({
                ...taskFilter,
                status: "In Progress"
            }),
            Task.countDocuments({
                ...taskFilter,
                status: "Completed"
            }),
            Task.countDocuments({
                ...taskFilter,
                priority: "High",
                status: { $ne: "Completed" }
            }),
            Task.countDocuments({
                ...taskFilter,
                currentDeadline: { $lt: new Date() },
                status: { $ne: "Completed" }
            })
        ]);

        const projectStatus = {
            notStarted: projects.filter(
                project => project.status === "Not Started"
            ).length,
            inProgress: projects.filter(
                project => project.status === "In Progress"
            ).length,
            completed: projects.filter(
                project => project.status === "Completed"
            ).length
        };

        res.status(200).json({
            success: true,
            message: "Project Manager dashboard retrieved successfully.",
            data: {
                totalProjects: projects.length,
                projectStatus,
                totalTasks,
                taskStatus: {
                    todo: todoTasks,
                    inProgress: inProgressTasks,
                    completed: completedTasks
                },
                highPriorityTasks,
                overdueTasks
            }
        });
    } catch (error) {
        next(error);
    }
};

const getTeamMemberDashboard = async (req, res, next) => {
    try {
        const memberships = await ProjectMember.find({
            userId: req.user._id,
            removedAt: null
        }).select("projectId");

        const projectIds = memberships.map(member => member.projectId);

        const taskFilter = {
            assignedTo: req.user._id,
            projectId: { $in: projectIds }
        };

        const [
            totalTasks,
            todoTasks,
            inProgressTasks,
            completedTasks,
            overdueTasks,
            assignedProjectIds
        ] = await Promise.all([
            Task.countDocuments(taskFilter),
            Task.countDocuments({
                ...taskFilter,
                status: "To Do"
            }),
            Task.countDocuments({
                ...taskFilter,
                status: "In Progress"
            }),
            Task.countDocuments({
                ...taskFilter,
                status: "Completed"
            }),
            Task.countDocuments({
                ...taskFilter,
                currentDeadline: { $lt: new Date() },
                status: { $ne: "Completed" }
            }),
            Task.distinct("projectId", taskFilter)
        ]);

        res.status(200).json({
            success: true,
            message: "Team Member dashboard retrieved successfully.",
            data: {
                totalAssignedTasks: totalTasks,
                taskStatus: {
                    todo: todoTasks,
                    inProgress: inProgressTasks,
                    completed: completedTasks
                },
                overdueTasks,
                totalProjects: assignedProjectIds.length
            }
        });
    } catch (error) {
        next(error);
    }
};

const getDashboard = async (req, res, next) => {
    try {
        if (req.user.role === "Admin") {
            return getAdminDashboard(req, res, next);
        }

        if (req.user.role === "Project Manager") {
            return getProjectManagerDashboard(req, res, next);
        }

        if (req.user.role === "Team Member") {
            return getTeamMemberDashboard(req, res, next);
        }

        return res.status(403).json({
            success: false,
            message: "Invalid user role."
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboard
};
