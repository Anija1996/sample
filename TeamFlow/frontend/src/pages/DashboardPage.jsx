
import SummaryCards from "../components/dashboard/SummaryCards";
import RecentProjects from "../components/dashboard/RecentProjects";
import OverallProgress from "../components/dashboard/OverallProgress";
import TodayTasks from "../components/dashboard/TodayTasks";
import ProjectWorkload from "../components/dashboard/ProjectWorkload";

function DashboardPage({
  user,
  cards = [],
  projects = [],
  tasks = [],
}) {
  return (
    <div className="page-container dashboard-page">
      <h2 className="dashboard-overview-heading">
        Overview
      </h2>

      <SummaryCards cards={cards} />

      <div className="dashboard-main-grid">
        <RecentProjects projects={projects.slice(0, 5)} />

        <OverallProgress tasks={tasks} />
      </div>

      <div className="dashboard-bottom-grid">
        <TodayTasks
          tasks={tasks}
          projects={projects}
        />

        <ProjectWorkload
          projects={projects}
          tasks={tasks}
        />
      </div>
    </div>
  );
}

export default DashboardPage;
