import SummaryCards from "../components/dashboard/SummaryCards";
import RecentProjects from "../components/dashboard/RecentProjects";
import RecentActivity from "../components/dashboard/RecentActivity";
import { USER_ROLES } from "../constants";

function DashboardPage({
  user,
  cards = [],
  projects = [],
  activities = [],
}) {
  const isTeamMember =
    user?.role === USER_ROLES.TEAM_MEMBER;

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Welcome</h1>
          <p>
            Here is an overview of your TeamFlow workspace.
          </p>
        </div>
      </div>

      <SummaryCards cards={cards} />

      <div className="dashboard-content">
        <RecentProjects projects={projects.slice(0, 5)} />

        {!isTeamMember && (
          <RecentActivity
            activities={activities.slice(0, 5)}
          />
        )}
      </div>
    </div>
  );
}

export default DashboardPage;