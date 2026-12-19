
import { useMemo, useState } from "react";

import SearchBar from "../components/common/SearchBar";
import TeamTable from "../components/team/TeamTable";
import EmptyState from "../components/common/EmptyState";

import { getName } from "../utils/helpers";

function TeamPage({
  members = [],
  projects = [],
  onRemove,
  canManage = false,
}) {
  const [search, setSearch] = useState("");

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

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Team</h1>
          <p>
            View members assigned to your projects.
          </p>
        </div>
      </div>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search by name, email or project..."
      />

      {filteredMembers.length === 0 ? (
        <EmptyState
          title="No team members found"
          message="There are no matching team members."
        />
      ) : (
        <TeamTable
          members={filteredMembers}
          onRemove={canManage ? onRemove : undefined}
          canManage={canManage}
        />
      )}
    </div>
  );
}

export default TeamPage;
