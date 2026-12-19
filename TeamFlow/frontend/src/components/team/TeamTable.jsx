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

      <style>{`
        .team-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }

        .team-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 230px;
          padding: 28px;
          border: 1px dashed #ded8cd;
          border-radius: 16px;
          background: #fffdf9;
          text-align: center;
        }

        .team-empty-icon {
          display: grid;
          place-items: center;
          width: 54px;
          height: 54px;
          margin-bottom: 14px;
          border-radius: 16px;
          background: #fff0e2;
          color: #c77b40;
          font-size: 25px;
        }

        .team-empty h3 {
          margin: 0 0 7px;
          color: #302e28;
          font-size: 16px;
        }

        .team-empty p {
          margin: 0;
          color: #89857d;
          font-size: 13px;
        }

        @media (max-width: 1000px) {
          .team-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .team-grid {
            grid-template-columns: 1fr;
            gap: 12px;
          }
        }
      `}</style>
    </>
  );
}

export default TeamTable;