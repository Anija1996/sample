
import { useMemo, useState } from "react";

import SearchBar from "../components/common/SearchBar";
import TeamTable from "../components/team/TeamTable";
import EmptyState from "../components/common/EmptyState";

import { getName } from "../utils/helpers";

function TeamPage({
  members = [],
  onRemove,
  canManage = false,
}) {
  const [search, setSearch] = useState("");

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return members;

    return members.filter((record) => {
      const member =
        record.userId || record.user || record;

      return [
        getName(member),
        member.email || "",
        member.designation || "",
        record.projectId?.projectName || "",
      ].some((value) =>
        String(value).toLowerCase().includes(query)
      );
    });
  }, [members, search]);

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
