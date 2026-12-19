import {
  Users,
  FolderKanban,
  ListTodo,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import './AdminDashboard.css'

function AdminDashboard() {
  const stats = [
    {
      title: 'Total Users',
      value: '—',
      icon: Users,
      color: 'purple',
    },
    {
      title: 'Active Projects',
      value: '—',
      icon: FolderKanban,
      color: 'blue',
    },
    {
      title: 'Total Tasks',
      value: '—',
      icon: ListTodo,
      color: 'orange',
    },
    {
      title: 'Completed Tasks',
      value: '—',
      icon: CheckCircle2,
      color: 'green',
    },
  ]

  return (
    <div className="admin-dashboard">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your TeamFlow workspace"
      />

      <div className="dashboard-stats">
        {stats.map(({ title, value, icon: Icon, color }) => (
          <div className="stat-card" key={title}>
            <div className={`stat-icon ${color}`}>
              <Icon size={22} />
            </div>

            <div className="stat-details">
              <p>{title}</p>
              <h3>{value}</h3>
            </div>

            <ArrowUpRight className="stat-arrow" size={18} />
          </div>
        ))}
      </div>

      <div className="dashboard-sections">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <h3>Projects Overview</h3>
          </div>

          <div className="empty-state">
            <FolderKanban size={34} />
            <p>Project information will appear here.</p>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="panel-heading">
            <h3>Recent Activity</h3>
          </div>

          <div className="empty-state">
            <ListTodo size={34} />
            <p>Activity information will appear here.</p>
          </div>
        </section>
      </div>
    </div>
  )
}

export default AdminDashboard