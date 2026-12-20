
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

function getPasswordChecks(password) {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

function getPasswordStrength(password) {
  if (!password) return { label: "", level: "none" };

  const checks = getPasswordChecks(password);
  const passed = Object.values(checks).filter(Boolean).length;

  if (passed === 5 && password.length >= 10) {
    return { label: "Strong", level: "strong" };
  }

  if (passed === 5) {
    return { label: "Medium", level: "medium" };
  }

  return { label: "Low", level: "low" };
}

function UserManagementPage({
  users = [],
  projects = [],
  onCreate,
  onDeactivate,
  onActivate,
}) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedActivationUser, setSelectedActivationUser] = useState(null);
  const [replacementManagerId, setReplacementManagerId] = useState("");

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [activatingUserId, setActivatingUserId] = useState("");
  const [error, setError] = useState("");

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.name,
          item.email,
          item.role,
          item.designation,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      const matchesRole =
        roleFilter === "All" || item.role === roleFilter;

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && Boolean(item.isActive)) ||
        (statusFilter === "Inactive" && !item.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const activeUsers = users.filter(
    (user) => Boolean(user.isActive)
  ).length;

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

  const passwordChecks = getPasswordChecks(form.password);
  const passwordStrength = getPasswordStrength(form.password);

  const clearFilters = () => {
    setSearch("");
    setRoleFilter("All");
    setStatusFilter("All");
  };

  const updateField = (event) => {
    const { name, value } = event.target;

    if (name === "phone" && !/^\d{0,10}$/.test(value)) {
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const openCreate = () => {
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    if (!/^\d{10}$/.test(form.phone)) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (
      !passwordChecks.uppercase ||
      !passwordChecks.lowercase ||
      !passwordChecks.number ||
      !passwordChecks.special
    ) {
      setError(
        "Password must contain a capital letter, a small letter, a number and a special character."
      );
      return;
    }

    if (!onCreate) {
      setError("User creation is not connected.");
      return;
    }

    setSaving(true);

    try {
      await onCreate({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone,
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
    if (!selectedUser || !onDeactivate) return;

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
      setError(err.message || "Unable to deactivate user.");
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

  const openActivate = (user) => {
    setSelectedActivationUser(user);
    setError("");
  };

  const confirmActivate = async () => {
    if (!selectedActivationUser || !onActivate) return;

    setSaving(true);
    setActivatingUserId(selectedActivationUser._id);
    setError("");

    try {
      await onActivate(selectedActivationUser._id);
      setSelectedActivationUser(null);
    } catch (err) {
      setError(err.message || "Unable to activate user.");
    } finally {
      setSaving(false);
      setActivatingUserId("");
    }
  };

  const closeActivate = () => {
    if (saving) return;

    setSelectedActivationUser(null);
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
        disabled={Boolean(activatingUserId)}
      >
        Deactivate
      </button>
    ) : (
      <button
        type="button"
        className="btn btn-small btn-primary"
        onClick={() => openActivate(item)}
        disabled={!onActivate || Boolean(activatingUserId)}
      >
        Activate
      </button>
    );

  const renderPasswordRequirement = (label, passed) => (
    <div
      key={label}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        color: passed ? "#22c55e" : "var(--muted-text, #9ca3af)",
        fontSize: "13px",
      }}
    >
      <span>{passed ? "✓" : "○"}</span>
      <span>{label}</span>
    </div>
  );

  return (
    <div className="page-container user-management-page">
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

        <div className="kanban-filters">
          <div className="kanban-search">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search users..."
            />
          </div>

          <div className="kanban-filter-field">
            <label htmlFor="user-role-filter">Role</label>

            <select
              id="user-role-filter"
              className="form-select"
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value)
              }
            >
              <option value="All">All Roles</option>
              <option value="Project Manager">
                Project Managers
              </option>
              <option value="Team Member">
                Team Members
              </option>
            </select>
          </div>

          <div className="kanban-filter-field">
            <label htmlFor="user-status-filter">Status</label>

            <select
              id="user-status-filter"
              className="form-select"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <button
            type="button"
            className="user-clear-filters"
            onClick={clearFilters}
            disabled={
              !search &&
              roleFilter === "All" &&
              statusFilter === "All"
            }
          >
            Clear Filters
          </button>
        </div>

        {error &&
          !showModal &&
          !selectedUser &&
          !selectedActivationUser && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

        {filteredUsers.length === 0 ? (
          <EmptyState
            title="No users found"
            message="There are no users matching your search or filters."
            action={clearFilters}
            actionLabel="Clear Filters"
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
                <article
                  className="user-mobile-card"
                  key={item._id}
                >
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
        <form
          className="form-stack"
          onSubmit={submitForm}
          autoComplete="off"
        >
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
            autoComplete="off"
            required
          />

          <Field
            label="Initial Password"
            name="password"
            type="password"
            value={form.password}
            onChange={updateField}
            autoComplete="new-password"
            required
          />

          {form.password && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                padding: "12px",
                borderRadius: "8px",
                background: "rgba(128, 128, 128, 0.08)",
              }}
            >
              <div style={{ fontSize: "14px" }}>
                Password Strength:{" "}
                <strong
                  style={{
                    color:
                      passwordStrength.level === "strong"
                        ? "#22c55e"
                        : passwordStrength.level === "medium"
                        ? "#eab308"
                        : "#ef4444",
                  }}
                >
                  {passwordStrength.label}
                </strong>
              </div>

              {renderPasswordRequirement(
                "At least 8 characters",
                passwordChecks.length
              )}

              {renderPasswordRequirement(
                "One capital letter (A–Z)",
                passwordChecks.uppercase
              )}

              {renderPasswordRequirement(
                "One small letter (a–z)",
                passwordChecks.lowercase
              )}

              {renderPasswordRequirement(
                "One number (0–9)",
                passwordChecks.number
              )}

              {renderPasswordRequirement(
                "One special character (@, #, $, !, etc.)",
                passwordChecks.special
              )}

              <small style={{ color: "var(--muted-text, #9ca3af)" }}>
                Use all five requirements. A password of 10 or more
                characters is rated Strong.
              </small>
            </div>
          )}

          <Field
            label="Phone Number"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={updateField}
            inputMode="numeric"
            maxLength={10}
            placeholder="Enter 10-digit phone number"
            autoComplete="off"
            required
          />

          {form.phone.length > 0 && form.phone.length !== 10 && (
            <p className="form-error">
              Enter exactly 10 digits. {10 - form.phone.length} digits
              remaining.
            </p>
          )}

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

          {error && showModal && (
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
        message={`Are you sure you want to deactivate ${
          selectedUser?.name || "this user"
        }?`}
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

        {error && selectedUser && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        isOpen={Boolean(selectedActivationUser)}
        onClose={closeActivate}
        onConfirm={confirmActivate}
        title="Activate User"
        message={`Are you sure you want to activate ${
          selectedActivationUser?.name || "this user"
        }?`}
        confirmText="Activate"
        cancelText="Cancel"
        isLoading={saving}
        danger={false}
      >
        {error && selectedActivationUser && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}

export default UserManagementPage;
