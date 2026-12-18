export const ROLES = {
  ADMIN: "Admin",
  PROJECT_MANAGER: "Project Manager",
  TEAM_MEMBER: "Team Member",
};

export function getPermissions(role) {
  const isAdmin = role === ROLES.ADMIN;
  const isManager = role === ROLES.PROJECT_MANAGER;
  const isMember = role === ROLES.TEAM_MEMBER;
  return {
    isAdmin,
    isManager,
    isMember,
    canManageProjects: isManager,
    canManageTasks: isManager,
    canManageUsers: isAdmin,
    canManageProjectMembers: isManager,
    canUpdateAssignedTasks: isMember,
    canComment: isManager || isMember,
    canViewActivity: isAdmin || isManager,
  };
}

export function canSeeProject(project, user, role) {
  if (role === ROLES.ADMIN) return true;
  if (role === ROLES.PROJECT_MANAGER) {
    const manager = project?.projectManager;
    return String(manager?._id || manager || "") === String(user?._id || user?.id || "");
  }
  return false;
}
