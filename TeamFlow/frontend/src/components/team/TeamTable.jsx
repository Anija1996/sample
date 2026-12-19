
import MemberCard from "./MemberCard";

function TeamTable({
  members = [],
  onRemove,
  canManage = false,
}) {
  return (
    <>
      {members.length === 0 ? (
        <div className="team-empty">
          <div className="team-empty-icon">♧</div>
          <h3>No team members yet</h3>
          <p>Team members added to this project will appear here.</p>
        </div>
      ) : (
        <div className="team-grid">
          {members.map((member, index) => {
            const user =
              member.userId || member.user || member;

            return (
              <MemberCard
                key={
                  member._id ||
                  user._id ||
                  `${user.email || "member"}-${index}`
                }
                member={member}
                onRemove={canManage ? onRemove : undefined}
                canManage={canManage}
              />
            );
          })}
        </div>
      )}
    </>
  );
}

export default TeamTable;
