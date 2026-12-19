
export const getId = (item) => {
  if (!item) return "";

  return item._id || item.id || "";
};

export const getName = (item) => {
  if (!item) return "Unknown";

  return item.name || item.title || "Unknown";
};

export const getInitials = (name = "") => {
  return String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
};

export const getErrorMessage = (error) => {
  return error?.message || "Something went wrong. Please try again.";
};

export const filterBySearch = (items = [], search = "", fields = []) => {
  const searchText = String(search).trim().toLowerCase();

  if (!searchText) return items;

  return items.filter((item) =>
    item &&
    fields.some((field) =>
      String(item[field] || "")
        .toLowerCase()
        .includes(searchText)
    )
  );
};

export const isOverdue = (deadline, status) => {
  if (!deadline || status === "Completed") return false;

  return (
    new Date(deadline).getTime() <
    new Date().setHours(0, 0, 0, 0)
  );
};

export const getStatusClass = (status = "") => {
  return String(status).toLowerCase().replace(/\s+/g, "-");
};

export const getPriorityClass = (priority = "") => {
  return String(priority).toLowerCase();
};
