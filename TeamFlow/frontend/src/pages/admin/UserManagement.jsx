import { useState } from 'react'
import { Search, Plus, Users, MoreVertical } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import './UserManagement.css'

function UserManagement() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('All Roles')
  const [status, setStatus] = useState('All Statuses')

  return (
    <div className="user-management">
      <PageHeader
        title="User Management"
        subtitle="Manage Project Managers and Team Members"
      >
        <button className="btn btn-primary user-add-btn">
          <Plus size={18} />
          Add User
        </button>
      </PageHeader>

      <div className="user-management-card">
        <div className="user-toolbar">
          <div className="user-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="form-select user-filter"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option>All Roles</option>
            <option>Project Manager</option>
            <option>Team Member</option>
          </select>

          <select
            className="form-select user-filter"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option>All Statuses</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>

        <div className="table-responsive">
          <table className="table user-table align-middle">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan="5">
                  <div className="user-empty-state">
                    <Users size={38} />
                    <h5>No users to display</h5>
                    <p>User accounts will appear here.</p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default UserManagement