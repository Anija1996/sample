
function UserTable({
  users,
  currentUserId,
  onDeactivate,
  onActivate
}) {
  if (!users.length) {
    return <p className="text-muted">No users found.</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-dark table-hover align-middle">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Designation</th>
            <th>Phone</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td>
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="rounded-circle bg-secondary d-flex justify-content-center align-items-center fw-semibold"
                    style={{
                      width: "36px",
                      height: "36px",
                      minWidth: "36px"
                    }}
                  >
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span>{user.name}</span>
                </div>
              </td>

              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{user.designation || "-"}</td>
              <td>{user.phone || "-"}</td>

              <td>
                <span
                  className={`badge ${
                    user.isActive ? "bg-success" : "bg-secondary"
                  }`}
                >
                  {user.isActive ? "Active" : "Inactive"}
                </span>
              </td>

              <td>
                {user._id === currentUserId ? (
                  <span className="text-muted small">
                    Current account
                  </span>
                ) : user.isActive ? (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => onDeactivate(user._id)}
                  >
                    Deactivate
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-success"
                    onClick={() => onActivate(user._id)}
                  >
                    Activate
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserTable;
