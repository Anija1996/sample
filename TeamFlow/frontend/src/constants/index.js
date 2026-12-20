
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
  "Not Started",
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
    { label: "Dashboard", path: "/dashboard", icon: "▦" },
    { label: "User Management", path: "/users", icon: "♙" },
    { label: "Projects", path: "/projects", icon: "▣" },
    { label: "Tasks", path: "/tasks", icon: "✓" },
  ],

  "Project Manager": [
    { label: "Dashboard", path: "/dashboard", icon: "▦" },
    { label: "Projects", path: "/projects", icon: "▣" },
    { label: "Tasks", path: "/tasks", icon: "✓" },
    { label: "Team", path: "/team", icon: "♧" },
    { label: "Activity", path: "/activity", icon: "◷" },
  ],

  "Team Member": [
    { label: "Dashboard", path: "/dashboard", icon: "▦" },
    { label: "Projects", path: "/projects", icon: "▣" },
    { label: "Tasks", path: "/tasks", icon: "✓" },
    { label: "Activity", path: "/activity", icon: "◷" },
  ],
};
