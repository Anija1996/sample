
export const APP_NAME = "TeamFlow";

export const USER_ROLES = {
  ADMIN: "Admin",
  PROJECT_MANAGER: "Project Manager",
  TEAM_MEMBER: "Team Member",
};

export const PROJECT_STATUSES = [
  "Not Started",
  "In Progress",
  "Completed",
];

export const TASK_STATUSES = [
  "To Do",
  "In Progress",
  "Completed",
];

export const TASK_PRIORITIES = [
  "Low",
  "Medium",
  "High",
];

export const SESSION_KEY = "teamflow-session";

export const NAVIGATION = {
  Admin: [
    { label: "Dashboard", path: "/dashboard", icon: "dashboard" },
    { label: "User Management", path: "/users", icon: "users" },
    { label: "Projects", path: "/projects", icon: "folder" },
    { label: "Profile / Settings", path: "/profile", icon: "settings" },
  ],

  "Project Manager": [
    { label: "Dashboard", path: "/dashboard", icon: "dashboard" },
    { label: "Projects", path: "/projects", icon: "folder" },
    { label: "Tasks", path: "/tasks", icon: "tasks" },
    { label: "Team", path: "/team", icon: "users" },
    { label: "Activity", path: "/activity", icon: "activity" },
    { label: "Profile / Settings", path: "/profile", icon: "settings" },
  ],

  "Team Member": [
    { label: "Dashboard", path: "/dashboard", icon: "dashboard" },
    { label: "Projects", path: "/projects", icon: "folder" },
    { label: "Tasks", path: "/tasks", icon: "tasks" },
    { label: "Profile / Settings", path: "/profile", icon: "settings" },
  ],
};
