import { Navigate, Route, Routes } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import { useTeamFlow } from "../hooks/useTeamFlow";

import ProtectedRoute from "../components/common/ProtectedRoute";
import MainLayout from "../components/layout/MainLayout";
import Loading from "../components/common/Loading";
import Toast from "../components/layout/Toast";

import LandingPage from "../pages/LandingPage";
import LoginPage from "../pages/LoginPage";
import DashboardPage from "../pages/DashboardPage";
import ProjectsPage from "../pages/ProjectsPage";
import ProjectDetailsPage from "../pages/ProjectDetailsPage";
import TasksPage from "../pages/TasksPage";
import TeamPage from "../pages/TeamPage";
import ActivityPage from "../pages/ActivityPage";
import ProfilePage from "../pages/ProfilePage";
import SettingsPage from "../pages/SettingsPage";
import ChangePasswordPage from "../pages/ChangePasswordPage";
import UserManagementPage from "../pages/UserManagementPage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import NotFoundPage from "../pages/NotFoundPage";

function LoginRoute() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : <LoginPage />;
}

function PublicPasswordRoute({ children }) {
  const { isAuthenticated } = useAuth();

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : children;
}

function getDashboardCards(user, data) {
  const projects = data.projects || [];
  const tasks = data.tasks || [];
  const members = data.members || [];
  const users = data.users || [];

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const overdueTasks = tasks.filter((task) => {
    if (task.status === "Completed") return false;

    const deadline = task.currentDeadline
      ? new Date(task.currentDeadline)
      : null;

    return deadline && deadline < new Date();
  }).length;

  const activeProjects = projects.filter(
    (project) => project.isActive !== false
  ).length;

  if (user?.role === "Admin") {
    return [
      { title: "Total Users", value: users.length },
      { title: "Total Projects", value: projects.length },
      { title: "Total Tasks", value: tasks.length },
      { title: "Active Projects", value: activeProjects },
    ];
  }

  if (user?.role === "Project Manager") {
    return [
      { title: "My Projects", value: projects.length },
      { title: "Total Tasks", value: tasks.length },
      { title: "Team Members", value: members.length },
      { title: "Completed Tasks", value: completedTasks },
    ];
  }

  return [
    { title: "My Projects", value: projects.length },
    { title: "Assigned Tasks", value: tasks.length },
    { title: "Completed Tasks", value: completedTasks },
    { title: "Overdue Tasks", value: overdueTasks },
  ];
}

function WorkspaceRoutes() {
  const { user } = useAuth();
  const data = useTeamFlow();

  if (data.loading) {
    return <Loading />;
  }

  const isAdmin = user?.role === "Admin";
  const isManager = user?.role === "Project Manager";
  const isMember = user?.role === "Team Member";

  const dashboardCards = getDashboardCards(user, data);

  return (
    <>
      <MainLayout
        projects={data.projects}
        tasks={data.tasks}
      >
        <Routes>
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                user={user}
                cards={dashboardCards}
                projects={data.projects}
                tasks={data.tasks}
                activities={data.activities}
              />
            }
          />

          <Route
            path="/projects"
            element={
              <ProjectsPage
                projects={data.projects}
                users={data.users}
                onCreate={data.createProject}
                onEdit={data.updateProject}
                onDelete={data.deleteProject}
                onActivate={data.activateProject}
                canManage={isManager}
                isAdmin={isAdmin}
              />
            }
          />

          <Route
            path="/projects/:projectId"
            element={
              <ProjectDetailsPage
                projects={data.projects}
                tasks={data.tasks}
                members={data.members}
                availableUsers={data.users}
                loadProjectDetails={data.loadProjectDetails}
                onAddMember={data.addMember}
                onRemoveMember={data.removeProjectMember}
                canManage={isManager}
                canComment={!isAdmin}
                onLoadComments={data.loadTaskComments}
                comments={data.taskComments}
                onAddComment={data.addCommentAction}
                onEditComment={data.updateCommentAction}
                onDeleteComment={data.deleteCommentAction}
              />
            }
          />

          <Route
            path="/tasks"
            element={
              <ProtectedRoute
                allowedRoles={["Project Manager", "Team Member"]}
              >
                <TasksPage
                  tasks={data.tasks}
                  projects={data.projects}
                  members={data.members}
                  canManage={isManager}
                  canUpdateStatus={isMember}
                  canComment={!isAdmin}
                  onCreate={data.createTask}
                  onEdit={data.updateTask}
                  onDelete={data.deleteTask}
                  onActivate={data.activateTask}
                  onStatusChange={data.updateTaskStatus}
                  onLoadComments={data.loadTaskComments}
                  comments={data.taskComments}
                  onAddComment={data.addCommentAction}
                  onEditComment={data.updateCommentAction}
                  onDeleteComment={data.deleteCommentAction}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/team"
            element={
              <ProtectedRoute allowedRoles={["Project Manager"]}>
                <TeamPage
                  members={data.members}
                  projects={data.projects}
                  onRemove={data.removeProjectMember}
                  canManage={isManager}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/activity"
            element={
              <ProtectedRoute
                allowedRoles={["Project Manager", "Team Member"]}
              >
                <ActivityPage activities={data.activities} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProfilePage
                user={user}
                onUpdateProfile={data.updateMyProfileAction}
              />
            }
          />

          <Route
            path="/settings"
            element={
              <SettingsPage
                user={user}
                onUpdateProfile={data.updateMyProfileAction}
                onChangePassword={data.changePasswordAction}
              />
            }
          />

          <Route
            path="/change-password"
            element={
              <ChangePasswordPage
                onChangePassword={data.changePasswordAction}
              />
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <UserManagementPage
                  users={data.users}
                  projects={data.projects}
                  onCreate={data.createUser}
                  onDeactivate={data.deactivateUser}
                  onActivate={data.activateUser}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={<NotFoundPage />}
          />
        </Routes>
      </MainLayout>

      <Toast
        toast={
          data.error
            ? { type: "error", message: data.error }
            : null
        }
      />
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route
        path="/login"
        element={<LoginRoute />}
      />

      <Route
        path="/forgot-password"
        element={
          <PublicPasswordRoute>
            <ForgotPasswordPage />
          </PublicPasswordRoute>
        }
      />

      <Route
        path="/reset-password"
        element={
          <PublicPasswordRoute>
            <ResetPasswordPage />
          </PublicPasswordRoute>
        }
      />

      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <WorkspaceRoutes />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default AppRoutes;