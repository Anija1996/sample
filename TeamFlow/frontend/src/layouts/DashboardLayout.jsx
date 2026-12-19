import { useState } from 'react'
import Header from '../components/common/Header'
import Sidebar from '../components/common/Sidebar'
import './DashboardLayout.css'

function DashboardLayout({ children, role = 'admin' }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggleSidebar = () => {
    setCollapsed((previous) => !previous)
  }

  const openMobileSidebar = () => {
    setMobileOpen(true)
  }

  const closeMobileSidebar = () => {
    setMobileOpen(false)
  }

  return (
    <div className="dashboard-layout">
      <Header onMenuClick={openMobileSidebar} />

      <div className="dashboard-body">
        <Sidebar
          role={role}
          collapsed={collapsed}
          onToggle={toggleSidebar}
          mobileOpen={mobileOpen}
          onClose={closeMobileSidebar}
        />

        <main className="dashboard-content">
          {children}
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout