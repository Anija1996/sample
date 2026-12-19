
import { getId, getName, getInitials } from "../../utils/helpers";

function MemberCard({ member, onRemove, canManage = false }) {
  const user = member.userId || member.user || member;
  const memberId = getId(member);
  const projectName = member.projectName || member.projectId?.projectName;

  return (
    <article className="member-card">
      <style>{`
        .member-card {
          min-width: 0;
        }
        .member-card .member-info {
          min-width: 0;
        }
        .member-card .member-info h3,
        .member-card .member-info p,
        .member-card .member-info span {
          overflow-wrap: anywhere;
        }
        .member-card .member-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: inherit;
        }
        @media (max-width: 600px) {
          .member-card {
            display: grid;
            grid-template-columns: 44px minmax(0, 1fr);
            align-items: center;
            gap: 12px;
            padding: 14px;
          }
          .member-card .member-avatar {
            grid-column: 1;
            grid-row: 1;
            width: 44px;
            height: 44px;
          }
          .member-card .member-info {
            grid-column: 2;
            grid-row: 1;
          }
          .member-card > button {
            grid-column: 1 / -1;
            width: 100%;
          }
        }
      `}</style>

      <div className="member-avatar">
        {user.profileImage ? (
          <img src={user.profileImage} alt={getName(user)} />
        ) : (
          getInitials(getName(user))
        )}
      </div>

      <div className="member-info">
        <h3>{getName(user)}</h3>
        <p>{user.email || "No email available"}</p>
        <span>{user.designation || user.role || "Team Member"}</span>
        {projectName && <span>Project: {projectName}</span>}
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
