import { Layers } from 'lucide-react'
import './Logo.css'

function Logo() {
  return (
    <div className="d-flex align-items-center gap-2">
      <div className="logo-icon">
        <Layers size={24} />
      </div>

      <span className="logo-text">TeamFlow</span>
    </div>
  )
}

export default Logo