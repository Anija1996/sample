
import EmptyState from "../common/EmptyState";

import {
  getId,
  getName,
  getInitials,
} from "../../utils/helpers";

function ProjectMembers({
  members = [],
  onRemove,
  canManage = false,
}) {
  if (members.length === 0) {
    return (
      <EmptyState
        title="No team members"
        message="There are no active members assigned to this project."
      />
    );
  }

  return (
    <div className="member-grid project-member-grid">
      {members.map((record, index) => {
        const member =
          record.userId || record.user || record;

        const memberId = getId(record);

        return (
          <article
            className="member-card project-member-card"
            key={
              memberId ||
              `${member.email || "member"}-${index}`
            }
          >
            <div className="member-avatar">
              {member.profileImage ? (
                <img
                  src={member.profileImage}
                  alt={getName(member)}
                />
              ) : (
                getInitials(getName(member))
              )}
            </div>

            <div className="member-info">
              <h3>{getName(member)}</h3>

              <p>{member.email || "No email available"}</p>

              <span>
                {member.designation ||
                  member.role ||
                  "Team Member"}
              </span>
            </div>

            {canManage && memberId && (
              <button
                type="button"
                className="btn btn-small btn-danger"
                onClick={() => onRemove?.(memberId)}
              >
                Remove from Project
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}

export default ProjectMembers;
