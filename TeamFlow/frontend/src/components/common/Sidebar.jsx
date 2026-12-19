import {
  LayoutDashboard,
  Users,
  FolderKanban,
  ListTodo,
  UserRound,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import './Sidebar.css'

function Sidebar({ role = 'admin', collapsed, onToggle, mobileOpen, onClose }) {
  const navigation = {
    admin: [
      { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'User Management', path: '/admin/users', icon: Users },
      { label: 'Projects', path: '/admin/projects', icon: FolderKanban },
      { label: 'Profile / Settings', path: '/admin/profile', icon: Settings },
    ],
    projectManager: [
      { label: 'Dashboard', path: '/pm/dashboard', icon: LayoutDashboard },
      { label: 'Projects', path: '/pm/projects', icon: FolderKanban },
      { label: 'Tasks', path: '/pm/tasks', icon: ListTodo },
      { label: 'Profile / Settings', path: '/pm/profile', icon: Settings },
    ],
    teamMember: [
      { label: 'Dashboard', path: '/member/dashboard', icon: LayoutDashboard },
      { label: 'My Projects', path: '/member/projects', icon: FolderKanban },
      { label: 'My Tasks', path: '/member/tasks', icon: ListTodo },
      { label: 'Profile / Settings', path: '/member/profile', icon: Settings },
    ],
  }

  const menuItems = navigation[role] || navigation.admin

  return (
    <>
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={onClose}></div>
      )}

      <aside
        className={`app-sidebar ${collapsed ? 'collapsed' : ''} ${
          mobileOpen ? 'mobile-open' : ''
        }`}
      >
        <div className="sidebar-top">
          <span className="sidebar-heading">
            {role === 'admin'
              ? 'ADMIN PANEL'
              : role === 'projectManager'
                ? 'PROJECT MANAGER'
                : 'TEAM MEMBER'}
          </span>

          <button
            className="sidebar-toggle"
            onClick={onToggle}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>

          <button
            className="sidebar-mobile-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              onClick={onClose}
              title={collapsed ? label : ''}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="sidebar-link logout-link" onClick={() => {}}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar