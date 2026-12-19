
const userModel = require("../models/userModel");
const projectModel = require("../models/projectModel");
const taskModel = require("../models/taskModel");
const projectMemberModel = require("../models/projectMemberModel");

const getAdminDashboard = async (req, res, next) => {
  try {
    const currentDate = new Date();

    const managedUserRoles = ["Project Manager", "Team Member"];

    const activeProjects = await projectModel
      .find({ isActive: true })
      .select("_id");

    const projectIds = activeProjects.map((project) => project._id);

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
      userModel.countDocuments({
        role: { $in: managedUserRoles },
      }),
      userModel.countDocuments({
        role: { $in: managedUserRoles },
        isActive: true,
      }),
      projectModel.countDocuments({ isActive: true }),
      projectModel.countDocuments({
        isActive: true,
        status: "Not Started",
      }),
      projectModel.countDocuments({
        isActive: true,
        status: "In Progress",
      }),
      projectModel.countDocuments({
        isActive: true,
        status: "Completed",
      }),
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
      isActive: true,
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

    const memberships = await projectMemberModel
      .find({
        userId: req.user.id,
        isActive: true,
      })
      .select("projectId");

    const memberProjectIds = memberships.map(
      (membership) => membership.projectId
    );

    const activeProjects = await projectModel
      .find({
        _id: { $in: memberProjectIds },
        isActive: true,
      })
      .select("_id");

    const projectIds = activeProjects.map((project) => project._id);

    const taskFilter = {
      assignedTo: req.user.id,
      projectId: { $in: projectIds },
      isActive: true,
    };

    const [
      totalTasks,
      toDoTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks,
    ] = await Promise.all([
      taskModel.countDocuments(taskFilter),
      taskModel.countDocuments({
        ...taskFilter,
        status: "To Do",
      }),
      taskModel.countDocuments({
        ...taskFilter,
        status: "In Progress",
      }),
      taskModel.countDocuments({
        ...taskFilter,
        status: "Completed",
      }),
      taskModel.countDocuments({
        ...taskFilter,
        status: { $ne: "Completed" },
        currentDeadline: { $lt: currentDate },
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        projects: {
          total: projectIds.length,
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
