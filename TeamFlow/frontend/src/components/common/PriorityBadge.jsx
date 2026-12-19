import './PriorityBadge.css'

function PriorityBadge({ priority }) {
  const priorityClasses = {
    Low: 'priority-low',
    Medium: 'priority-medium',
    High: 'priority-high',
  }

  return (
    <span className={`priority-badge ${priorityClasses[priority] || ''}`}>
      {priority || 'Not set'}
    </span>
  )
}

export default PriorityBadge