import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import './ProjectFormModal.css'

function ProjectFormModal({ show, project, onSave, onClose }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    setName(project?.name || '')
    setDescription(project?.description || '')
  }, [project, show])

  if (!show) return null

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!name.trim()) return

    onSave({
      name: name.trim(),
      description: description.trim(),
    })
  }

  return (
    <div className="project-form-overlay" onMouseDown={onClose}>
      <form
        className="project-form-modal"
        onSubmit={handleSubmit}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="project-form-header">
          <div>
            <h2>{project ? 'Edit Project' : 'Create Project'}</h2>
            <p>Enter the project information below.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="project-form-body">
          <label htmlFor="project-name">Project Name</label>
          <input
            id="project-name"
            className="form-control"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter project name"
            maxLength={100}
            required
          />

          <label htmlFor="project-description">Description</label>
          <textarea
            id="project-description"
            className="form-control"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the project"
            rows={4}
          />
        </div>

        <div className="project-form-footer">
          <button type="button" className="btn btn-light" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {project ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProjectFormModal