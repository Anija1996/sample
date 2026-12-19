import './ProjectFilters.css'

function ProjectFilters({ status, onStatusChange }) {
  return (
    <select
      className="form-select project-status-filter"
      value={status}
      onChange={(event) => onStatusChange(event.target.value)}
      aria-label="Filter projects by status"
    >
      <option value="All">All Projects</option>
      <option value="Active">Active</option>
      <option value="Inactive">Inactive</option>
    </select>
  )
}

export default ProjectFilters