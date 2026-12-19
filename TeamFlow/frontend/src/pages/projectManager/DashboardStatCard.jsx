import { ArrowUpRight } from 'lucide-react'
import './DashboardStatCard.css'

function DashboardStatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="pm-stat-card">
      <div className={`pm-stat-icon ${color}`}>
        <Icon size={22} />
      </div>
      <div className="pm-stat-content">
        <p>{title}</p>
        <h3>{value}</h3>
      </div>
      <ArrowUpRight className="pm-stat-arrow" size={18} />
    </div>
  )
}

export default DashboardStatCard