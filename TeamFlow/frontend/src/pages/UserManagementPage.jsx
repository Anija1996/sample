
import { useMemo, useState } from "react";
import SearchBar from "../components/common/SearchBar";
import Field from "../components/common/Field";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import EmptyState from "../components/common/EmptyState";
import { useAuth } from "../hooks/useAuth";

const initialForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  role: "Team Member",
  designation: "",
};

function UserManagementPage({
  users = [],
  onCreate,
  onEdit,
  onDeactivate,
}) {
  const { user: currentUser } = useAuth();

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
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
      ].some((value) => (value || "").toLowerCase().includes(query)),
    );
  }, [users, search]);

  const openCreate = () => {
    setEditingUser(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditingUser(item);
    setForm({
      name: item.name || "",
      email: item.email || "",
      password: "",
      phone: item.phone || "",
      role: item.role || "Team Member",
      designation: item.designation || "",
    });
    setError("");
    setShowModal(true);
  };

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    if (!editingUser && form.password.length < 8) {
      setError("Initial password must contain at least 8 characters.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
        designation: form.designation.trim(),
      };

      if (editingUser) {
        await onEdit(editingUser._id, payload);
      } else {
        await onCreate({
          ...payload,
          password: form.password,
        });
      }

      setShowModal(false);
      setForm(initialForm);
    } catch (err) {
      setError(err.message || "Unable to save user.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDeactivate = async () => {
    if (!selectedUser) return;

    setSaving(true);

    try {
      await onDeactivate(selectedUser._id);
      setSelectedUser(null);
    } catch (err) {
      setError(err.message || "Unable to deactivate user.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>User Management</h1>
          <p>Create and manage Project Manager and Team Member accounts.</p>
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
              {filteredUsers.map((item) => {
                const isCurrentUser =
                  String(item._id) === String(currentUser?._id || currentUser?.id);

                return (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.email}</td>
                    <td>{item.role}</td>
                    <td>{item.designation || "—"}</td>
                    <td>
                      {item.isActive ? "Active" : "Inactive"}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-small btn-secondary"
                          onClick={() => openEdit(item)}
                          disabled={!item.isActive}
                        >
                          Edit
                        </button>

                        {isCurrentUser ? (
                          <span className="muted-text">Your account</span>
                        ) : item.isActive ? (
                          <button
                            type="button"
                            className="btn btn-small btn-danger"
                            onClick={() => setSelectedUser(item)}
                          >
                            Deactivate
                          </button>
                        ) : (
                          <span className="muted-text">Deactivated</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        title={editingUser ? "Edit User" : "Create User"}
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

          {!editingUser && (
            <Field
              label="Initial Password"
              name="password"
              type="password"
              value={form.password}
              onChange={updateField}
              required
            />
          )}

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
            options={["Project Manager", "Team Member"]}
            required
          />

          <Field
            label="Designation"
            name="designation"
            value={form.designation}
            onChange={updateField}
          />

          {error && <p className="form-error">{error}</p>}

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
              {saving ? "Saving..." : editingUser ? "Update User" : "Create User"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(selectedUser)}
        title="Deactivate User"
        message={`Are you sure you want to deactivate ${selectedUser?.name || "this user"}?`}
        onConfirm={confirmDeactivate}
        onCancel={() => !saving && setSelectedUser(null)}
        loading={saving}
      />

      {error && !showModal && (
        <p className="form-error">{error}</p>
      )}
    </div>
  );
}

export default UserManagementPage;
