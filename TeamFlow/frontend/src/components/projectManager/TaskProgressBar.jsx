import './TaskProgressBar.css'

function TaskProgressBar({ completed = 0, total = 0 }) {
  const percentage = total > 0
    ? Math.min(100, Math.round((completed / total) * 100))
    : 0

  return (
    <div className="task-progress">
      <div className="task-progress-track">
        <div
          className="task-progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span>{percentage}%</span>
    </div>
  )
}

export default TaskProgressBar