export const getId = (value) => String(value?._id || value?.id || value || "");
export const getDisplayName = (value) => typeof value === "string"
  ? value
  : value?.name || value?.title || "—";

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export const toDateInput = (value) => value ? String(value).slice(0, 10) : "";
export const toStatusClass = (value = "") => String(value).toLowerCase().replaceAll(" ", "-");

export function isOverdue(task, now = new Date()) {
  return task?.status !== "Completed" && Boolean(task?.currentDeadline) &&
    new Date(task.currentDeadline).getTime() < now.getTime();
}
