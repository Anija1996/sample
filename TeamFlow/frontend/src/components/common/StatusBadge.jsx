import './StatusBadge.css'

function StatusBadge({ status }) {
  const statusClasses = {
    'To Do': 'status-todo',
    'In Progress': 'status-progress',
    Completed: 'status-completed',
    Active: 'status-active',
    Inactive: 'status-inactive',
    Overdue: 'status-overdue',
  }

  return (
    <span className={`status-badge ${statusClasses[status] || ''}`}>
      {status || 'Unknown'}
    </span>
  )
}

export default StatusBadge