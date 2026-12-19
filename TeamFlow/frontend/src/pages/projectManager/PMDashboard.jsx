import {
  FolderKanban,
  ListTodo,
  Clock3,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import DashboardStatCard from '../../components/projectManager/DashboardStatCard'
import DashboardPanel from '../../components/projectManager/DashboardPanel'
import './PMDashboard.css'

function PMDashboard() {
  const stats = [
    { title: 'My Projects', value: '—', icon: FolderKanban, color: 'purple' },
    { title: 'Total Tasks', value: '—', icon: ListTodo, color: 'blue' },
    { title: 'In Progress', value: '—', icon: Clock3, color: 'orange' },
    { title: 'Completed Tasks', value: '—', icon: CheckCircle2, color: 'green' },
  ]

  return (
    <div className="pm-dashboard">
      <PageHeader
        title="Dashboard"
        subtitle="Welcome to your project workspace"
      />

      <div className="pm-dashboard-stats">
        {stats.map((stat) => (
          <DashboardStatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="pm-dashboard-grid">
        <DashboardPanel title="My Projects">
          <div className="pm-dashboard-empty">
            <FolderKanban size={34} />
            <p>Your projects will appear here.</p>
            <Link to="/pm/projects">
              View Projects <ArrowRight size={15} />
            </Link>
          </div>
        </DashboardPanel>

        <DashboardPanel title="Task Overview">
          <div className="pm-task-overview">
            <div>
              <span className="task-overview-dot todo"></span>
              <span>To Do</span>
              <strong>—</strong>
            </div>
            <div>
              <span className="task-overview-dot progress"></span>
              <span>In Progress</span>
              <strong>—</strong>
            </div>
            <div>
              <span className="task-overview-dot completed"></span>
              <span>Completed</span>
              <strong>—</strong>
            </div>
          </div>
          <Link className="pm-dashboard-link" to="/pm/tasks">
            Manage Tasks <ArrowRight size={15} />
          </Link>
        </DashboardPanel>
      </div>

      <DashboardPanel title="Recent Tasks">
        <div className="pm-recent-empty">
          <ListTodo size={30} />
          <p>Tasks from your projects will appear here.</p>
        </div>
      </DashboardPanel>
    </div>
  )
}

export default PMDashboard