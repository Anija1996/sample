import { useState } from "react";

function ProjectMembers({
  members,
  availableMembers,
  isManager,
  onAdd,
  onRemove,
  loading
}) {
  const [selectedUser, setSelectedUser] = useState("");

  const handleAdd = () => {
    if (selectedUser) {
      onAdd(selectedUser);
      setSelectedUser("");
    }
  };

  return (
    <div>
      {isManager && (
        <div className="d-flex flex-wrap gap-2 mb-3">
          <select
            className="form-select"
            style={{ maxWidth: "300px" }}
            value={selectedUser}
            onChange={(event) => setSelectedUser(event.target.value)}
          >
            <option value="">Select a team member</option>

            {availableMembers.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name} - {user.email}
              </option>
            ))}
          </select>

          <button
            className="btn btn-primary"
            onClick={handleAdd}
            disabled={!selectedUser || loading}
          >
            Add Member
          </button>
        </div>
      )}

      {members.length === 0 ? (
        <p className="text-muted">No team members assigned yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-dark table-hover align-middle">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Designation</th>
                <th>Assigned Date</th>
                {isManager && <th>Action</th>}
              </tr>
            </thead>

            <tbody>
              {members.map((member) => (
                <tr key={member._id}>
                  <td>{member.userId?.name || "-"}</td>
                  <td>{member.userId?.email || "-"}</td>
                  <td>{member.userId?.designation || "-"}</td>
                  <td>
                    {member.assignedAt
                      ? new Date(member.assignedAt).toLocaleDateString("en-IN")
                      : "-"}
                  </td>

                  {isManager && (
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => onRemove(member.userId?._id)}
                        disabled={loading}
                      >
                        Remove
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ProjectMembers;