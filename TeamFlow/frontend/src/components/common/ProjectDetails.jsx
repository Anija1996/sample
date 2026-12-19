import { X, CalendarDays, Users, ListTodo, UserRound } from 'lucide-react'
import StatusBadge from './StatusBadge'
import './ProjectDetails.css'

function ProjectDetails({ project, onClose }) {
  if (!project) return null

  return (
    <div className="project-details-overlay" onMouseDown={onClose}>
      <section
        className="project-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-details-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="project-details-header">
          <div>
            <span className="project-details-label">PROJECT DETAILS</span>
            <h2 id="project-details-title">{project.name}</h2>
          </div>

          <button
            className="project-details-close"
            onClick={onClose}
            aria-label="Close project details"
          >
            <X size={21} />
          </button>
        </div>

        <div className="project-details-content">
          <div className="project-details-status">
            <span>Status</span>
            <StatusBadge status={project.status} />
          </div>

          <div className="project-details-description">
            <h3>Description</h3>
            <p>{project.description || 'No description provided.'}</p>
          </div>

          <div className="project-details-info">
            <div>
              <UserRound size={18} />
              <span>
                <small>Project Manager</small>
                <strong>{project.projectManager?.name || '—'}</strong>
              </span>
            </div>

            <div>
              <Users size={18} />
              <span>
                <small>Team Members</small>
                <strong>{project.teamMembers?.length ?? 0}</strong>
              </span>
            </div>

            <div>
              <ListTodo size={18} />
              <span>
                <small>Total Tasks</small>
                <strong>{project.taskCount ?? 0}</strong>
              </span>
            </div>

            <div>
              <CalendarDays size={18} />
              <span>
                <small>Created Date</small>
                <strong>
                  {project.createdAt
                    ? new Date(project.createdAt).toLocaleDateString()
                    : '—'}
                </strong>
              </span>
            </div>
          </div>

          <div className="project-details-team">
            <h3>Team Members</h3>
            {project.teamMembers?.length ? (
              <ul>
                {project.teamMembers.map((member) => (
                  <li key={member._id}>
                    {member.name || member.email}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No team members assigned.</p>
            )}
          </div>
        </div>

        <div className="project-details-footer">
          <button className="btn btn-light" onClick={onClose}>
            Close
          </button>
        </div>
      </section>
    </div>
  )
}

export default ProjectDetails