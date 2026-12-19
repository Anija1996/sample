import './TaskStatusSummary.css'

function TaskStatusSummary({ tasks = [] }) {
  const statuses = [
    { label: 'To Do', className: 'todo' },
    { label: 'In Progress', className: 'progress' },
    { label: 'Completed', className: 'completed' },
  ]

  return (
    <div className="task-status-summary">
      {statuses.map(({ label, className }) => {
        const count = tasks.filter((task) => task.status === label).length

        return (
          <div className="task-status-item" key={label}>
            <span className={`task-status-indicator ${className}`} />
            <span>{label}</span>
            <strong>{count}</strong>
          </div>
        )
      })}
    </div>
  )
}

export default TaskStatusSummary