
import SummaryCards from "../components/dashboard/SummaryCards";
import RecentProjects from "../components/dashboard/RecentProjects";
import RecentActivity from "../components/dashboard/RecentActivity";
import { USER_ROLES } from "../constants";

function getDashboardDescription(role) {
  if (role === USER_ROLES.ADMIN) {
    return "Monitor users, projects and overall workspace activity.";
  }

  if (role === USER_ROLES.PROJECT_MANAGER) {
    return "Track your projects, tasks and team progress.";
  }

  return "Keep track of your assigned projects and tasks.";
}

function DashboardPage({
  user,
  cards = [],
  projects = [],
  activities = [],
}) {
  const isTeamMember =
    user?.role === USER_ROLES.TEAM_MEMBER;

  const isAdmin =
    user?.role === USER_ROLES.ADMIN;

  return (
    <div className="page-container dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">
            TEAMFLOW WORKSPACE
          </span>

          <h1>Welcome, {user?.name || "User"}!</h1>

          <p>{getDashboardDescription(user?.role)}</p>
        </div>
      </div>

      <SummaryCards cards={cards} />

      <div className="dashboard-content">
        <div className="dashboard-main-column">
          <RecentProjects
            projects={projects.slice(0, 5)}
          />
        </div>

        <div className="dashboard-side-column">
          {!isTeamMember && (
            <RecentActivity
              activities={activities.slice(0, 5)}
            />
          )}

          {isAdmin && (
            <section className="dashboard-note">
              <div className="dashboard-note-icon">✦</div>
              <div>
                <h3>Workspace overview</h3>
                <p>
                  Manage user accounts and monitor
                  projects across your organization.
                </p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
