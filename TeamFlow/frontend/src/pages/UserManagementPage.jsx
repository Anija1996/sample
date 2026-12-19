
import { useMemo, useState } from "react";

import SearchBar from "../components/common/SearchBar";
import Field from "../components/common/Field";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import EmptyState from "../components/common/EmptyState";

const initialForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  role: "Team Member",
  designation: "",
};

function getId(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value._id || value.id || "";
}

function getInitial(name) {
  return (name || "U").charAt(0).toUpperCase();
}

function UserManagementPage({
  users = [],
  projects = [],
  onCreate,
  onDeactivate,
}) {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [replacementManagerId, setReplacementManagerId] = useState("");

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return users;

    return users.filter((item) =>
      [
        item.name,
        item.email,
        item.role,
        item.designation,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      )
    );
  }, [users, search]);

  const activeUsers = users.filter((user) => user.isActive).length;
  const inactiveUsers = users.length - activeUsers;

  const activeProjectsForSelectedManager = useMemo(() => {
    if (selectedUser?.role !== "Project Manager") {
      return [];
    }

    return projects.filter(
      (project) =>
        project.isActive &&
        getId(project.projectManager) === selectedUser._id
    );
  }, [projects, selectedUser]);

  const replacementManagers = useMemo(
    () =>
      users.filter(
        (item) =>
          item.role === "Project Manager" &&
          item.isActive &&
          item._id !== selectedUser?._id
      ),
    [users, selectedUser]
  );

  const openCreate = () => {
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    if (form.password.length < 8) {
      setError(
        "Initial password must contain at least 8 characters."
      );
      return;
    }

    setSaving(true);

    try {
      await onCreate({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        role: form.role,
        designation: form.designation.trim(),
      });

      setShowModal(false);
      setForm(initialForm);
    } catch (err) {
      setError(err.message || "Unable to create user.");
    } finally {
      setSaving(false);
    }
  };

  const openDeactivate = (user) => {
    setSelectedUser(user);
    setReplacementManagerId("");
    setError("");
  };

  const confirmDeactivate = async () => {
    if (!selectedUser) return;

    if (
      activeProjectsForSelectedManager.length > 0 &&
      !replacementManagerId
    ) {
      setError(
        "Please select a replacement Project Manager for the active projects."
      );
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onDeactivate(
        selectedUser._id,
        replacementManagerId || undefined
      );

      setSelectedUser(null);
      setReplacementManagerId("");
    } catch (err) {
      setError(
        err.message || "Unable to deactivate user."
      );
    } finally {
      setSaving(false);
    }
  };

  const closeDeactivate = () => {
    if (saving) return;

    setSelectedUser(null);
    setReplacementManagerId("");
    setError("");
  };

  const renderUserAvatar = (item) => (
    <div className="user-table-avatar">
      {item.profileImage ? (
        <img src={item.profileImage} alt={item.name} />
      ) : (
        getInitial(item.name)
      )}
    </div>
  );

  const renderUserStatus = (item) => (
    <span
      className={`user-account-status ${
        item.isActive ? "active" : "inactive"
      }`}
    >
      <span />
      {item.isActive ? "Active" : "Inactive"}
    </span>
  );

  const renderUserAction = (item) =>
    item.isActive ? (
      <button
        type="button"
        className="btn btn-small btn-danger"
        onClick={() => openDeactivate(item)}
      >
        Deactivate
      </button>
    ) : (
      <span className="muted-text">Deactivated</span>
    );

  return (
    <div className="page-container user-management-page">
      <style>{`
        .user-mobile-list {
          display: none;
        }

        @media (max-width: 700px) {
          .user-management-page .user-desktop-table {
            display: none;
          }

          .user-management-page .user-mobile-list {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .user-mobile-card {
            padding: 15px;
            background: #fffefa;
            border: 1px solid #e9e4d9;
            border-radius: 13px;
          }

          .user-mobile-card-top {
            display: flex;
            align-items: center;
            gap: 11px;
            min-width: 0;
            padding-bottom: 13px;
            border-bottom: 1px solid #f0ece4;
          }

          .user-mobile-card-person {
            flex: 1;
            min-width: 0;
          }

          .user-mobile-card-person strong {
            display: block;
            color: #39352e;
            font-size: 12px;
            overflow-wrap: anywhere;
          }

          .user-mobile-card-person span {
            display: block;
            margin-top: 4px;
            color: #898276;
            font-size: 10px;
            overflow-wrap: anywhere;
          }

          .user-mobile-card-details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 13px;
            padding: 13px 0;
          }

          .user-mobile-card-details small {
            display: block;
            margin-bottom: 5px;
            color: #99948a;
            font-size: 9px;
          }

          .user-mobile-card-details strong {
            color: #514c42;
            font-size: 10px;
            overflow-wrap: anywhere;
          }

          .user-mobile-card-bottom {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding-top: 11px;
            border-top: 1px solid #f0ece4;
          }
        }
      `}</style>

      <div className="page-heading">
        <div>
          <span className="dashboard-eyebrow">
            WORKSPACE ADMINISTRATION
          </span>

          <h1>User Management</h1>

          <p>
            Create accounts and manage Project Managers and Team Members.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreate}
        >
          + Create User
        </button>
      </div>

      <div className="user-summary-grid">
        <div className="user-summary-card">
          <span>Total Users</span>
          <strong>{users.length}</strong>
          <small>All registered accounts</small>
        </div>

        <div className="user-summary-card">
          <span>Active Users</span>
          <strong>{activeUsers}</strong>
          <small>Currently active accounts</small>
        </div>

        <div className="user-summary-card">
          <span>Inactive Users</span>
          <strong>{inactiveUsers}</strong>
          <small>Deactivated accounts</small>
        </div>
      </div>

      <section className="user-table-section">
        <div className="user-table-heading">
          <div>
            <h2>All Users</h2>
            <p>Manage workspace account access.</p>
          </div>

          <span>{filteredUsers.length} users</span>
        </div>

        <div className="user-search">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name, email, role or designation..."
          />
        </div>

        {filteredUsers.length === 0 ? (
          <EmptyState
            title="No users found"
            message="Create a user account or change your search."
            action={openCreate}
            actionLabel="Create User"
          />
        ) : (
          <>
            <div className="table-wrapper user-desktop-table">
              <table className="data-table user-data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Designation</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <div className="user-table-person">
                          {renderUserAvatar(item)}

                          <div>
                            <strong>{item.name}</strong>
                            <span>{item.email}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="user-role-label">
                          {item.role}
                        </span>
                      </td>

                      <td>{item.designation || "—"}</td>

                      <td>{renderUserStatus(item)}</td>

                      <td>{renderUserAction(item)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="user-mobile-list">
              {filteredUsers.map((item) => (
                <article className="user-mobile-card" key={item._id}>
                  <div className="user-mobile-card-top">
                    {renderUserAvatar(item)}

                    <div className="user-mobile-card-person">
                      <strong>{item.name}</strong>
                      <span>{item.email}</span>
                    </div>

                    {renderUserStatus(item)}
                  </div>

                  <div className="user-mobile-card-details">
                    <div>
                      <small>ROLE</small>
                      <strong>{item.role}</strong>
                    </div>

                    <div>
                      <small>DESIGNATION</small>
                      <strong>{item.designation || "—"}</strong>
                    </div>
                  </div>

                  <div className="user-mobile-card-bottom">
                    <span className="user-role-label">
                      {item.role}
                    </span>

                    {renderUserAction(item)}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <Modal
        title="Create User"
        isOpen={showModal}
        onClose={() => !saving && setShowModal(false)}
      >
        <form className="form-stack" onSubmit={submitForm}>
          <Field
            label="Full Name"
            name="name"
            value={form.name}
            onChange={updateField}
            required
          />

          <Field
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={updateField}
            required
          />

          <Field
            label="Initial Password"
            name="password"
            type="password"
            value={form.password}
            onChange={updateField}
            required
          />

          <Field
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={updateField}
          />

          <Field
            label="Role"
            name="role"
            type="select"
            value={form.role}
            onChange={updateField}
            options={[
              "Project Manager",
              "Team Member",
            ]}
            required
          />

          <Field
            label="Designation"
            name="designation"
            value={form.designation}
            onChange={updateField}
          />

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowModal(false)}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(selectedUser)}
        onClose={closeDeactivate}
        onConfirm={confirmDeactivate}
        title="Deactivate User"
        message={`Are you sure you want to deactivate ${selectedUser?.name || "this user"}?`}
        confirmText="Deactivate"
        isLoading={saving}
      >
        {selectedUser?.role === "Project Manager" &&
          activeProjectsForSelectedManager.length > 0 && (
            <div className="form-stack">
              <p>
                This Project Manager owns{" "}
                <strong>
                  {activeProjectsForSelectedManager.length} active project(s)
                </strong>
                . Select another active Project Manager to transfer them.
              </p>

              <div>
                <label
                  className="form-label"
                  htmlFor="replacementProjectManager"
                >
                  Replacement Project Manager
                </label>

                <select
                  id="replacementProjectManager"
                  className="form-select"
                  value={replacementManagerId}
                  onChange={(event) =>
                    setReplacementManagerId(event.target.value)
                  }
                  disabled={saving}
                >
                  <option value="">
                    Select a Project Manager
                  </option>

                  {replacementManagers.map((manager) => (
                    <option
                      key={manager._id}
                      value={manager._id}
                    >
                      {manager.name} ({manager.email})
                    </option>
                  ))}
                </select>

                {replacementManagers.length === 0 && (
                  <p className="form-error">
                    There are no other active Project Managers available.
                    Create or activate another Project Manager before continuing.
                  </p>
                )}
              </div>
            </div>
          )}

        {selectedUser?.role === "Team Member" && (
          <p>
            Deactivation will be blocked if this Team Member still has
            active project memberships or unfinished tasks. Resolve
            those responsibilities first.
          </p>
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}

export default UserManagementPage;
