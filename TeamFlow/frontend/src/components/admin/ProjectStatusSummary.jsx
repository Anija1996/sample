import { FolderKanban, CheckCircle2, PauseCircle } from 'lucide-react'
import './ProjectStatusSummary.css'

function ProjectStatusSummary({ projects }) {
  const active = projects.filter(
    (project) => project.status === 'Active',
  ).length

  const inactive = projects.filter(
    (project) => project.status === 'Inactive',
  ).length

  const stats = [
    {
      label: 'Total Projects',
      value: projects.length,
      icon: FolderKanban,
      color: 'purple',
    },
    {
      label: 'Active Projects',
      value: active,
      icon: CheckCircle2,
      color: 'green',
    },
    {
      label: 'Inactive Projects',
      value: inactive,
      icon: PauseCircle,
      color: 'orange',
    },
  ]

  return (
    <div className="project-summary-grid">
      {stats.map(({ label, value, icon: Icon, color }) => (
        <div className="project-summary-card" key={label}>
          <div className={`project-summary-icon ${color}`}>
            <Icon size={21} />
          </div>
          <div>
            <p>{label}</p>
            <h3>{value}</h3>
          </div>
        </div>
      ))}
    </div>
  )
}

export default ProjectStatusSummary