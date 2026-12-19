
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
  const isTeamMember = user?.role === USER_ROLES.TEAM_MEMBER;

  return (
    <div className="page-container dashboard-page">
      <h2 className="dashboard-overview-heading">
        Overview
      </h2>

      <SummaryCards cards={cards} />

      <div className="dashboard-content">
        <div className="dashboard-main-column">
          <RecentProjects projects={projects.slice(0, 5)} />
        </div>

        <div className="dashboard-side-column">
          {!isTeamMember && (
            <RecentActivity activities={activities.slice(0, 5)} />
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
