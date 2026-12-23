import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getUsers,
  createUser,
  deactivateUser,
  activateUser
} from "../services/userService";

export default function useUserManagement(token, currentUserId) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getUsers(token);
      setUsers(result.data || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleCreateUser(data) {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const result = await createUser(data, token);
      setMessage(result.message || "User created successfully.");
      await loadUsers();
      return true;
    } catch (error) {
      setError(error.message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(userId) {
    if (!window.confirm("Are you sure you want to deactivate this user?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const result = await deactivateUser(userId, token);
      setMessage(result.message || "User deactivated successfully.");
      await loadUsers();
    } catch (error) {
      setError(error.message);
    }
  }

  async function handleActivate(userId) {
    if (!window.confirm("Are you sure you want to activate this user?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const result = await activateUser(userId, token);
      setMessage(result.message || "User activated successfully.");
      await loadUsers();
    } catch (error) {
      setError(error.message);
    }
  }

  const filteredUsers = useMemo(() => {
    const searchText = search.toLowerCase();

    return users.filter((item) =>
      item.name?.toLowerCase().includes(searchText) ||
      item.email?.toLowerCase().includes(searchText) ||
      item.role?.toLowerCase().includes(searchText) ||
      item.designation?.toLowerCase().includes(searchText)
    );
  }, [users, search]);

  return {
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
    handleActivate,
    currentUserId
  };
}