const userModel = require("../models/userModel");
const projectModel = require("../models/projectModel");
const taskModel = require("../models/taskModel");

const getAdminDashboard = async (req, res, next) => {
  try {
    const currentDate = new Date();

    const [
      totalUsers,
      activeUsers,
      totalProjects,
      notStartedProjects,
      inProgressProjects,
      completedProjects,
      totalTasks,
      toDoTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks,
    ] = await Promise.all([
      userModel.countDocuments(),
      userModel.countDocuments({ isActive: true }),
      projectModel.countDocuments(),
      projectModel.countDocuments({ status: "Not Started" }),
      projectModel.countDocuments({ status: "In Progress" }),
      projectModel.countDocuments({ status: "Completed" }),
      taskModel.countDocuments({ isActive: true }),
      taskModel.countDocuments({ isActive: true, status: "To Do" }),
      taskModel.countDocuments({ isActive: true, status: "In Progress" }),
      taskModel.countDocuments({ isActive: true, status: "Completed" }),
      taskModel.countDocuments({
        isActive: true,
        status: { $ne: "Completed" },
        currentDeadline: { $lt: currentDate },
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: totalUsers - activeUsers,
        },
        projects: {
          total: totalProjects,
          status: {
            notStarted: notStartedProjects,
            inProgress: inProgressProjects,
            completed: completedProjects,
          },
        },
        tasks: {
          total: totalTasks,
          status: {
            toDo: toDoTasks,
            inProgress: inProgressTasks,
            completed: completedTasks,
          },
          overdue: overdueTasks,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getProjectManagerDashboard = async (req, res, next) => {
  try {
    const currentDate = new Date();

    const projects = await projectModel.find({
      projectManager: req.user.id,
    });

    const projectIds = projects.map((project) => project._id);

    const [
      totalTasks,
      toDoTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks,
    ] = await Promise.all([
      taskModel.countDocuments({
        projectId: { $in: projectIds },
        isActive: true,
      }),
      taskModel.countDocuments({
        projectId: { $in: projectIds },
        isActive: true,
        status: "To Do",
      }),
      taskModel.countDocuments({
        projectId: { $in: projectIds },
        isActive: true,
        status: "In Progress",
      }),
      taskModel.countDocuments({
        projectId: { $in: projectIds },
        isActive: true,
        status: "Completed",
      }),
      taskModel.countDocuments({
        projectId: { $in: projectIds },
        isActive: true,
        status: { $ne: "Completed" },
        currentDeadline: { $lt: currentDate },
      }),
    ]);

    const notStartedProjects = projects.filter(
      (project) => project.status === "Not Started"
    ).length;

    const inProgressProjects = projects.filter(
      (project) => project.status === "In Progress"
    ).length;

    const completedProjects = projects.filter(
      (project) => project.status === "Completed"
    ).length;

    res.status(200).json({
      success: true,
      data: {
        projects: {
          total: projects.length,
          status: {
            notStarted: notStartedProjects,
            inProgress: inProgressProjects,
            completed: completedProjects,
          },
        },
        tasks: {
          total: totalTasks,
          status: {
            toDo: toDoTasks,
            inProgress: inProgressTasks,
            completed: completedTasks,
          },
          overdue: overdueTasks,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getTeamMemberDashboard = async (req, res, next) => {
  try {
    const currentDate = new Date();

    const [
      totalTasks,
      toDoTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks,
      projects,
    ] = await Promise.all([
      taskModel.countDocuments({
        assignedTo: req.user.id,
        isActive: true,
      }),
      taskModel.countDocuments({
        assignedTo: req.user.id,
        isActive: true,
        status: "To Do",
      }),
      taskModel.countDocuments({
        assignedTo: req.user.id,
        isActive: true,
        status: "In Progress",
      }),
      taskModel.countDocuments({
        assignedTo: req.user.id,
        isActive: true,
        status: "Completed",
      }),
      taskModel.countDocuments({
        assignedTo: req.user.id,
        isActive: true,
        status: { $ne: "Completed" },
        currentDeadline: { $lt: currentDate },
      }),
      taskModel.distinct("projectId", {
        assignedTo: req.user.id,
        isActive: true,
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        projects: {
          total: projects.length,
        },
        tasks: {
          total: totalTasks,
          status: {
            toDo: toDoTasks,
            inProgress: inProgressTasks,
            completed: completedTasks,
          },
          overdue: overdueTasks,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getProjectManagerDashboard,
  getTeamMemberDashboard,
};
