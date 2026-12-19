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

      <style>{`
        .teamflow-task-filters {
          display: grid;
          grid-template-columns: minmax(220px, 1fr) 180px 180px;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 15px;
          border: 1px solid #ebe6dd;
          border-radius: 14px;
          background: #fff;
        }

        .teamflow-task-filters .form-control {
          min-width: 0;
          min-height: 44px;
          border: 1px solid #e8e4dc;
          border-radius: 10px;
          background: #fff;
          color: #45423b;
          font: inherit;
          font-size: 13px;
          padding: 9px 12px;
        }

        .teamflow-task-filters .form-control:focus {
          outline: none;
          border-color: #d98543;
          box-shadow: 0 0 0 3px rgba(217,133,67,.12);
        }

        @media (max-width: 760px) {
          .teamflow-task-filters {
            grid-template-columns: 1fr 1fr;
          }

          .teamflow-task-filters .task-filter-search {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 430px) {
          .teamflow-task-filters {
            grid-template-columns: 1fr;
            padding: 12px;
          }

          .teamflow-task-filters .task-filter-search {
            grid-column: auto;
          }
        }
      `}</style>
    </div>
  );
}

export default TaskFilters;