import { useEffect, useState } from 'react'
import { X, Users } from 'lucide-react'
import './ProjectTeamModal.css'

function ProjectTeamModal({ project, onClose, onSave }) {
  const [availableMembers] = useState([])
  const [selectedMembers, setSelectedMembers] = useState([])

  useEffect(() => {
    setSelectedMembers(project?.teamMembers || [])
  }, [project])

  if (!project) return null

  const toggleMember = (member) => {
    setSelectedMembers((previous) => {
      const exists = previous.some((item) => item._id === member._id)

      return exists
        ? previous.filter((item) => item._id !== member._id)
        : [...previous, member]
    })
  }

  return (
    <div className="project-team-overlay" onMouseDown={onClose}>
      <section
        className="project-team-modal"
        role="dialog"
        aria-modal="true"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="project-team-header">
          <div>
            <h2>Manage Team</h2>
            <p>{project.name}</p>
          </div>
          <button onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="project-team-body">
          <div className="project-team-count">
            <Users size={18} />
            {selectedMembers.length} team members selected
          </div>

          {availableMembers.length ? (
            <div className="project-team-list">
              {availableMembers.map((member) => (
                <label key={member._id} className="project-team-member">
                  <input
                    type="checkbox"
                    checked={selectedMembers.some(
                      (item) => item._id === member._id,
                    )}
                    onChange={() => toggleMember(member)}
                  />
                  <span>
                    <strong>{member.name}</strong>
                    <small>{member.email}</small>
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <div className="project-team-empty">
              <Users size={30} />
              <p>Available team members will appear here.</p>
            </div>
          )}
        </div>

        <div className="project-team-footer">
          <button className="btn btn-light" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={() => onSave(selectedMembers)}
          >
            Save Team
          </button>
        </div>
      </section>
    </div>
  )
}

export default ProjectTeamModal