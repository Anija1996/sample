
import EmptyState from "../common/EmptyState";
import { getId, getName, getInitials } from "../../utils/helpers";

function ProjectMembers({ members = [], onRemove, canManage = false }) {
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
      <style>{`
        .project-member-grid {
          min-width: 0;
        }
        .project-member-grid .project-member-card {
          min-width: 0;
        }
        .project-member-grid .member-info {
          min-width: 0;
        }
        .project-member-grid .member-info h3,
        .project-member-grid .member-info p,
        .project-member-grid .member-info span {
          overflow-wrap: anywhere;
        }
        @media (max-width: 600px) {
          .project-member-grid {
            grid-template-columns: 1fr !important;
            gap: 12px;
          }
          .project-member-grid .project-member-card {
            display: grid;
            grid-template-columns: 44px minmax(0, 1fr);
            align-items: center;
            gap: 12px;
            padding: 14px;
          }
          .project-member-grid .member-avatar {
            grid-column: 1;
            grid-row: 1;
            width: 44px;
            height: 44px;
          }
          .project-member-grid .member-info {
            grid-column: 2;
            grid-row: 1;
          }
          .project-member-grid .project-member-card > button {
            grid-column: 1 / -1;
            width: 100%;
          }
        }
      `}</style>

      {members.map((record, index) => {
        const member = record.userId || record.user || record;
        const memberId = getId(record);

        return (
          <article
            className="member-card project-member-card"
            key={memberId || `${member.email || "member"}-${index}`}
          >
            <div className="member-avatar">
              {member.profileImage ? (
                <img src={member.profileImage} alt={getName(member)} />
              ) : (
                getInitials(getName(member))
              )}
            </div>

            <div className="member-info">
              <h3>{getName(member)}</h3>
              <p>{member.email || "No email available"}</p>
              <span>
                {member.designation || member.role || "Team Member"}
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
