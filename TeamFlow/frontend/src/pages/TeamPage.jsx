
import { useMemo, useState } from "react";

import SearchBar from "../components/common/SearchBar";
import TeamTable from "../components/team/TeamTable";
import EmptyState from "../components/common/EmptyState";
import ConfirmDialog from "../components/common/ConfirmDialog";

import { getId, getName } from "../utils/helpers";

function TeamPage({
  members = [],
  projects = [],
  onRemove,
  canManage = false,
}) {
  const [search, setSearch] = useState("");
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState("");

  const membersWithProjectNames = useMemo(() => {
    return members.map((record) => {
      const projectId =
        record.projectId?._id ||
        record.projectId?.id ||
        record.projectId;

      const project = projects.find(
        (item) => String(item._id) === String(projectId)
      );

      return {
        ...record,
        projectName:
          project?.projectName ||
          record.projectId?.projectName ||
          "Unknown project",
      };
    });
  }, [members, projects]);

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return membersWithProjectNames;

    return membersWithProjectNames.filter((record) => {
      const member =
        record.userId || record.user || record;

      return [
        getName(member),
        member.email || "",
        member.designation || "",
        record.projectName || "",
      ].some((value) =>
        String(value).toLowerCase().includes(query)
      );
    });
  }, [membersWithProjectNames, search]);

  const requestRemove = (memberId) => {
    const record = membersWithProjectNames.find(
      (item) => String(getId(item)) === String(memberId)
    );

    if (!record) return;

    const member = record.userId || record.user || record;

    setRemoveError("");
    setMemberToRemove({
      id: memberId,
      name: getName(member),
      projectName: record.projectName,
    });
  };

  const closeRemoveDialog = () => {
    if (removing) return;

    setMemberToRemove(null);
    setRemoveError("");
  };

  const confirmRemove = async () => {
    if (!memberToRemove || !onRemove || removing) return;

    setRemoving(true);
    setRemoveError("");

    try {
      await onRemove(memberToRemove.id);
      setMemberToRemove(null);
    } catch (err) {
      setRemoveError(
        err.message || "Unable to remove this team member."
      );
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="page-container team-page">
      <style>{`
        @media (max-width: 600px) {
          .team-page .team-grid {
            grid-template-columns: 1fr;
            gap: 11px;
          }

          .team-page .member-card {
            display: grid;
            grid-template-columns: 46px minmax(0, 1fr);
            align-items: center;
            gap: 12px;
            padding: 15px;
          }

          .team-page .member-avatar {
            grid-column: 1;
            grid-row: 1;
            width: 46px;
            height: 46px;
          }

          .team-page .member-info {
            grid-column: 2;
            grid-row: 1;
            gap: 5px;
          }

          .team-page .member-info h3 {
            font-size: 13px;
            overflow-wrap: anywhere;
          }

          .team-page .member-info p {
            overflow-wrap: anywhere;
            line-height: 1.5;
          }

          .team-page .member-info span {
            line-height: 1.5;
            overflow-wrap: anywhere;
          }

          .team-page .member-card > button {
            grid-column: 1 / -1;
            width: 100%;
            margin-top: 2px;
          }
        }
      `}</style>

      <div className="page-heading">
        <div>
          <span className="dashboard-eyebrow">
            PEOPLE AND COLLABORATION
          </span>

          <h1>Team</h1>

          <p>
            View the people assigned to your projects.
          </p>
        </div>
      </div>

      <div className="team-summary">
        <div>
          <span>Project Memberships</span>
          <strong>{members.length}</strong>
        </div>

        <div>
          <span>Search Results</span>
          <strong>{filteredMembers.length}</strong>
        </div>
      </div>

      <div className="team-search">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by name, email or project..."
        />
      </div>

      {filteredMembers.length === 0 ? (
        <EmptyState
          title="No team members found"
          message="There are no matching team members in this project workspace."
        />
      ) : (
        <TeamTable
          members={filteredMembers}
          onRemove={canManage ? requestRemove : undefined}
          canManage={canManage}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(memberToRemove)}
        onClose={closeRemoveDialog}
        onConfirm={confirmRemove}
        title="Remove Team Member"
        message={
          memberToRemove
            ? `Are you sure you want to remove ${memberToRemove.name} from ${memberToRemove.projectName}? Unfinished tasks assigned to this member will become unassigned.`
            : ""
        }
        confirmText="Remove Member"
        isLoading={removing}
        danger
      >
        {removeError && (
          <p className="form-error" role="alert">
            {removeError}
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}

export default TeamPage;
