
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
  const isAdmin = user?.role === USER_ROLES.ADMIN;

  return (
    <div className="page-container dashboard-page">
      <style>{`
        .dashboard-page {
          min-width: 0;
        }

        .dashboard-overview-heading {
          margin: 0 0 18px;
          color: #242424;
          font-size: 23px;
          font-weight: 600;
        }

        .dashboard-content {
          display: grid;
          grid-template-columns: minmax(0, 1.5fr) minmax(280px, 1fr);
          gap: 20px;
          margin-top: 28px;
        }

        .dashboard-main-column,
        .dashboard-side-column {
          min-width: 0;
        }

        .dashboard-side-column {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .dashboard-note {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 20px;
          border: 1px solid #e9e2d8;
          border-radius: 14px;
          background: #fff;
        }

        .dashboard-note-icon {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          border-radius: 10px;
          background: #fff0df;
          color: #e58b36;
          font-size: 20px;
        }

        .dashboard-note h3 {
          margin: 0 0 6px;
          color: #292929;
          font-size: 15px;
        }

        .dashboard-note p {
          margin: 0;
          color: #77716a;
          font-size: 13px;
          line-height: 1.6;
        }

        @media (max-width: 900px) {
          .dashboard-content {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 700px) {
          .dashboard-overview-heading {
            font-size: 21px;
          }

          .dashboard-content {
            display: flex;
            flex-direction: column;
            gap: 18px;
          }
        }
      `}</style>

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

          {isAdmin && (
            <section className="dashboard-note">
              <div className="dashboard-note-icon">✦</div>
              <div>
                <h3>Workspace overview</h3>
                <p>
                  Manage user accounts and monitor projects
                  across your organization.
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
