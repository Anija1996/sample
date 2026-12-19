import { Routes, Route, Navigate } from 'react-router-dom'
import DashboardLayout from '../layouts/DashboardLayout'
import AdminDashboard from '../pages/admin/AdminDashboard'
import UserManagement from '../pages/admin/UserManagement'
import Projects from '../pages/admin/Projects'
import PMDashboard from '../pages/projectManager/PMDashboard'
import ProjectManagement from '../pages/projectManager/ProjectManagement'

function Login() {
  return (
    <div className="container mt-5">
      <h2>TeamFlow Login</h2>
    </div>
  )
}

function DashboardPage({ title }) {
  return (
    <div>
      <h2>{title}</h2>
      <p>Welcome to TeamFlow.</p>
    </div>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />

      <Route
        path="/admin/dashboard"
        element={
          <DashboardLayout role="admin">
            <AdminDashboard />
          </DashboardLayout>
        }
      />

      <Route
  path="/admin/users"
  element={
    <DashboardLayout role="admin">
      <UserManagement />
    </DashboardLayout>
  }
/>

      <Route
  path="/admin/projects"
  element={
    <DashboardLayout role="admin">
      <Projects />
    </DashboardLayout>
  }
/>

      <Route
  path="/pm/dashboard"
  element={
    <DashboardLayout role="projectManager">
      <PMDashboard />
    </DashboardLayout>
  }
/>

      <Route
  path="/pm/projects"
  element={
    <DashboardLayout role="projectManager">
      <ProjectManagement />
    </DashboardLayout>
  }
/>

      <Route
        path="/member/dashboard"
        element={
          <DashboardLayout role="teamMember">
            <DashboardPage title="Team Member Dashboard" />
          </DashboardLayout>
        }
      />

      <Route
        path="/member/projects"
        element={
          <DashboardLayout role="teamMember">
            <DashboardPage title="My Projects" />
          </DashboardLayout>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default AppRoutes