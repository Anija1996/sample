
import { useState } from "react";
import useAuth from "../hooks/useAuth";
import useUserManagement from "../hooks/useUserManagement";
import UserForm from "../components/team/UserForm";
import UserTable from "../components/team/UserTable";

function UserManagement() {
  const { token, user } = useAuth();
  const [showForm, setShowForm] = useState(false);

  const {
    users,
    filteredUsers,
    search,
    setSearch,
    loading,
    saving,
    error,
    message,
    handleCreateUser,
    handleDeactivate,
    handleActivate
  } = useUserManagement(token, user?._id);

  async function handleSubmit(data) {
    const created = await handleCreateUser(data);

    if (created) {
      setShowForm(false);
    }
  }

  if (loading) {
    return <p className="p-3">Loading users...</p>;
  }

  return (
    <div className="container-fluid py-3">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h3>User Management</h3>
          <p className="text-muted mb-0">
            Create and manage company user accounts.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Close Form" : "Add User"}
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {showForm && (
        <UserForm
          onSubmit={handleSubmit}
          onCancel={() => setShowForm(false)}
          loading={saving}
        />
      )}

      <div className="card p-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <h5 className="mb-0">
            Company Users ({users.length})
          </h5>

          <input
            type="search"
            className="form-control"
            style={{ maxWidth: "300px" }}
            placeholder="Search users..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <UserTable
          users={filteredUsers}
          currentUserId={user?._id}
          onDeactivate={handleDeactivate}
          onActivate={handleActivate}
        />
      </div>
    </div>
  );
}

export default UserManagement;
