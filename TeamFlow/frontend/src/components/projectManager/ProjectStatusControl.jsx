import './ProjectStatusControl.css'

function ProjectStatusControl({ status, onChange }) {
  return (
    <div className="project-status-control">
      <label htmlFor="project-status">Project Status</label>
      <select
        id="project-status"
        className="form-select"
        value={status}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
      </select>
    </div>
  )
}

export default ProjectStatusControl