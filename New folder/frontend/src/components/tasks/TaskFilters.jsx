
function TaskFilters({
  search,
  status,
  priority,
  onSearchChange,
  onStatusChange,
  onPriorityChange
}) {
  return (
    <div className="row g-2 mb-4">
      <div className="col-md-4">
        <input
          type="text"
          className="form-control"
          placeholder="Search tasks, projects or assignees..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      <div className="col-md-4">
        <select
          className="form-select"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="col-md-4">
        <select
          className="form-select"
          value={priority}
          onChange={(event) => onPriorityChange(event.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>
    </div>
  );
}

export default TaskFilters;
