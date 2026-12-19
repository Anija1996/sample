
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

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>User Management</h1>
          <p>
            Create and manage Project Manager and Team Member accounts.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreate}
        >
          Create User
        </button>
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search users..."
      />

      {filteredUsers.length === 0 ? (
        <EmptyState
          title="No users found"
          message="Create a user account or change your search."
          action={openCreate}
          actionLabel="Create User"
        />
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Designation</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((item) => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td>{item.email}</td>
                  <td>{item.role}</td>
                  <td>{item.designation || "—"}</td>
                  <td>
                    {item.isActive ? "Active" : "Inactive"}
                  </td>
                  <td>
                    {item.isActive ? (
                      <button
                        type="button"
                        className="btn btn-small btn-danger"
                        onClick={() => openDeactivate(item)}
                      >
                        Deactivate
                      </button>
                    ) : (
                      <span className="muted-text">
                        Deactivated
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
            <p className="form-error">{error}</p>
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
          <p className="form-error">{error}</p>
        )}
      </ConfirmDialog>
    </div>
  );
}

export default UserManagementPage;
