import { Menu, Search, ChevronDown } from 'lucide-react'
import Logo from './Logo'
import './Header.css'

function Header({ onMenuClick }) {
  return (
    <header className="app-header">
      <div className="header-brand">
        <button
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open sidebar"
        >
          <Menu size={22} />
        </button>
        <Logo />
      </div>

      <div className="header-search">
        <Search size={18} />
        <input type="text" placeholder="Search anything..." />
      </div>

      <div className="header-actions">
        <button className="header-profile">
          <div className="profile-avatar">A</div>
          <div className="profile-info">
            <span className="profile-name">Admin</span>
            <span className="profile-role">Administrator</span>
          </div>
          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  )
}

export default Header