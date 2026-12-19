
import {
  getId,
  getName,
  getInitials,
} from "../../utils/helpers";

function MemberCard({
  member,
  onRemove,
  canManage = false,
}) {
  const user =
    member.userId || member.user || member;

  const memberId = getId(member);

  const projectName =
    member.projectName ||
    member.projectId?.projectName;

  return (
    <article className="member-card">
      <div className="member-avatar">
        {user.profileImage ? (
          <img
            src={user.profileImage}
            alt={getName(user)}
          />
        ) : (
          getInitials(getName(user))
        )}
      </div>

      <div className="member-info">
        <h3>{getName(user)}</h3>

        <p>{user.email || "No email available"}</p>

        <span>
          {user.designation ||
            user.role ||
            "Team Member"}
        </span>

        {projectName && (
          <span>
            Project: {projectName}
          </span>
        )}
      </div>

      {canManage && memberId && (
        <button
          type="button"
          className="btn btn-small btn-danger"
          onClick={() => onRemove?.(memberId)}
        >
          Remove from project
        </button>
      )}
    </article>
  );
}

export default MemberCard;
