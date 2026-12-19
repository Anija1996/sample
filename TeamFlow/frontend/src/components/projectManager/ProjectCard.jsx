import { FolderKanban, Users, ListTodo } from 'lucide-react'
import StatusBadge from '../common/StatusBadge'
import './ProjectCard.css'

function ProjectCard({ project, onView, onEdit, onManageTeam }) {
  return (
    <article className="project-card">
      <div className="project-card-heading">
        <div className="project-card-icon">
          <FolderKanban size={21} />
        </div>
        <StatusBadge status={project.status} />
      </div>

      <h3>{project.name}</h3>
      <p>{project.description || 'No description provided.'}</p>

      <div className="project-card-info">
        <span><Users size={15} /> {project.teamMembers?.length || 0} members</span>
        <span><ListTodo size={15} /> {project.taskCount || 0} tasks</span>
      </div>

      <div className="project-card-actions">
        <button onClick={onView}>View</button>
        <button onClick={onEdit}>Edit</button>
        <button onClick={onManageTeam}>Manage Team</button>
      </div>
    </article>
  )
}

export default ProjectCard