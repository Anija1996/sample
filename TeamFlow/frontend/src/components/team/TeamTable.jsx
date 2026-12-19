
import MemberCard from "./MemberCard";

function TeamTable({
  members = [],
  onRemove,
  canManage = false,
}) {
  return (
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
  );
}

export default TeamTable;
