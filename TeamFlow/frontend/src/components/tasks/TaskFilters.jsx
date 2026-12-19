
import SearchBar from "../common/SearchBar";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "../../constants";

function TaskFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
}) {
  return (
    <div className="task-filters teamflow-task-filters">
      <div className="task-filter-search">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search tasks..."
        />
      </div>

      <select
        className="form-control"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        aria-label="Filter tasks by status"
      >
        <option value="">All Statuses</option>

        {TASK_STATUSES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <select
        className="form-control"
        value={priority}
        onChange={(event) => onPriorityChange(event.target.value)}
        aria-label="Filter tasks by priority"
      >
        <option value="">All Priorities</option>

        {TASK_PRIORITIES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </div>
  );
}

export default TaskFilters;
