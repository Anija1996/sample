import './DashboardPanel.css'

function DashboardPanel({ title, children }) {
  return (
    <section className="pm-dashboard-panel">
      <div className="pm-panel-heading">
        <h3>{title}</h3>
      </div>
      <div className="pm-panel-content">
        {children}
      </div>
    </section>
  )
}

export default DashboardPanel